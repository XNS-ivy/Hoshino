import { socketManager } from "@modules/baileys/socket"
import { commandRepository } from "@repositories/command.repository"
import { productivityRepository } from "@repositories/productivity.repository"
import { logger } from "@utils/logger"

export class ReminderSchedulerService {
	private static instance: ReminderSchedulerService
	private intervalHandle: NodeJS.Timeout | null = null
	private isProcessing = false

	private constructor() {}

	public static getInstance(): ReminderSchedulerService {
		if (!ReminderSchedulerService.instance) {
			ReminderSchedulerService.instance = new ReminderSchedulerService()
		}
		return ReminderSchedulerService.instance
	}

	/**
	 * Starts the background reminder delivery loop (polls every 15 seconds).
	 */
	public start(intervalMs = 15_000): void {
		if (this.intervalHandle) return

		this.intervalHandle = setInterval(() => {
			void this.processDueReminders()
		}, intervalMs)

		logger.system(
			"/services/reminderScheduler.ts",
			`Reminder delivery scheduler started (interval: ${Math.round(intervalMs / 1000)}s)`,
		)
	}

	/**
	 * Stops the background reminder delivery loop cleanly.
	 */
	public stop(): void {
		if (this.intervalHandle) {
			clearInterval(this.intervalHandle)
			this.intervalHandle = null
		}
	}

	/**
	 * Checks connected WhatsApp agents and dispatches any due pending reminders.
	 */
	public async processDueReminders(): Promise<number> {
		if (this.isProcessing) return 0
		this.isProcessing = true

		let dispatched = 0
		try {
			const connectedAgentIds = socketManager
				.getAllAgentSessions()
				.filter(
					(s) =>
						s.status === "connected" &&
						Boolean(socketManager.getSock(s.agentId)),
				)
				.map((s) => s.agentId)

			if (connectedAgentIds.length === 0) return 0

			const due = await productivityRepository.claimDueReminders(
				connectedAgentIds,
				25,
			)
			for (const reminder of due) {
				const sock = socketManager.getSock(reminder.agentId)
				if (!sock) continue

				const mentionJid = commandRepository.normalizeJid(reminder.creatorJid)
				const tagDigits = mentionJid.split("@")[0] || "user"
				const isGroup = reminder.chatJid.endsWith("@g.us")

				const text = isGroup
					? `⏰ *REMINDER #${reminder.id}*\n👋 Hey @${tagDigits}, time's up!\n\n📝 ${reminder.message}`
					: `⏰ *REMINDER #${reminder.id}*\n\n📝 ${reminder.message}`

				try {
					await sock.sendMessage(reminder.chatJid, {
						text,
						...(isGroup && mentionJid ? { mentions: [mentionJid] } : {}),
					})
					dispatched++
				} catch (err) {
					logger.error(
						"/services/reminderScheduler.ts",
						`[${reminder.agentId}] Failed delivering reminder #${reminder.id} to ${reminder.chatJid}: ${err}`,
						err,
					)
				}
			}
		} catch (err) {
			logger.error(
				"/services/reminderScheduler.ts",
				`Reminder polling cycle failed: ${err}`,
				err,
			)
		} finally {
			this.isProcessing = false
		}

		return dispatched
	}
}

export const reminderScheduler = ReminderSchedulerService.getInstance()
