import { socketManager } from "@modules/baileys/socket"
import { agentRepository } from "@repositories/agent.repository"
import { birthdayRepository } from "@repositories/birthday.repository"
import { gachaRepository } from "@repositories/gacha.repository"
import { generateBirthdayBanner } from "@utils/birthdayBanner"
import {
	BIRTHDAY_ANNOUNCEMENT_HOURS,
	type BirthdayCharacterGroup,
	buildBirthdayAnnouncementText,
	formatBirthdayDateLabel,
	formatStudentNameList,
	getBirthdayCharactersForDate,
	getUpcomingBirthdays,
	getZonedDateParts,
	isWithinAnnouncementWindow,
} from "@utils/birthdayHelper"
import { logger } from "@utils/logger"
import { getSchaleStudents } from "@utils/schaledb"
import type { AnyMessageContent, WASocket } from "baileys"

function getShortTimeZoneLabel(timeZone: string): string {
	if (timeZone === "Asia/Jakarta") return "WIB"
	if (timeZone === "Asia/Makassar") return "WITA"
	if (timeZone === "Asia/Jayapura") return "WIT"
	return timeZone
}

function buildQuickReplyButtons(
	characters: readonly BirthdayCharacterGroup[],
	prefix: string,
): Array<{ type: "quick_reply"; id: string; text: string }> {
	if (characters.length === 1) {
		const first = characters[0]!
		return [
			{
				type: "quick_reply",
				id: `${prefix}birthdayclaim ${first.characterKey}`,
				text: `🎂 Wish ${first.displayName}`,
			},
			{
				type: "quick_reply",
				id: `${prefix}birthdays`,
				text: "📅 Upcoming",
			},
		]
	}

	if (characters.length === 2) {
		const first = characters[0]!
		const second = characters[1]!
		return [
			{
				type: "quick_reply",
				id: `${prefix}birthdayclaim all`,
				text: "🎂 Wish Both!",
			},
			{
				type: "quick_reply",
				id: `${prefix}birthdayclaim ${first.characterKey}`,
				text: `🎉 ${first.displayName}`,
			},
			{
				type: "quick_reply",
				id: `${prefix}birthdayclaim ${second.characterKey}`,
				text: `🎉 ${second.displayName}`,
			},
		]
	}

	return [
		{
			type: "quick_reply",
			id: `${prefix}birthdayclaim all`,
			text: `🎂 Wish All (${characters.length})!`,
		},
		{
			type: "quick_reply",
			id: `${prefix}birthdays`,
			text: "📅 Upcoming",
		},
	]
}

async function sendBirthdayAnnouncementToGroup(params: {
	agentId: string
	sock: WASocket
	groupJid: string
	prefix: string
	characters: readonly BirthdayCharacterGroup[]
	slotHour: number
	rewardPyroxenes: number
	timeZoneLabel: string
	interactiveButtonsEnabled: boolean
	bannerBuffer: Buffer | null
	captionText: string
}): Promise<string | undefined> {
	const {
		agentId,
		sock,
		groupJid,
		prefix,
		characters,
		bannerBuffer,
		captionText,
		interactiveButtonsEnabled,
	} = params

	const first = characters[0]
	const dateLabel = first
		? formatBirthdayDateLabel(first.month, first.day)
		: "Today"
	const namesText = formatStudentNameList(characters)

	const fallbackPayload: AnyMessageContent = bannerBuffer
		? { image: bannerBuffer, caption: captionText }
		: { text: captionText }

	if (!interactiveButtonsEnabled) {
		const sent = await sock.sendMessage(groupJid, fallbackPayload)
		return sent?.key?.id ?? undefined
	}

	const interactivePayload: AnyMessageContent = {
		interactive: {
			header: {
				title:
					characters.length === 1
						? `🎂 Happy Birthday, ${namesText}!`
						: `🎂 ${characters.length}× Student Birthdays!`,
				subtitle: `${dateLabel} · Schale Celebration`,
				...(bannerBuffer ? { image: bannerBuffer } : {}),
			},
			body: captionText,
			footer: "Claim 1× per student per day",
			nativeFlow: {
				buttons: buildQuickReplyButtons(characters, prefix),
			},
		},
	}

	try {
		const sent = await sock.sendMessage(groupJid, interactivePayload)
		return sent?.key?.id ?? undefined
	} catch (err) {
		logger.warn(
			"/services/birthdayScheduler.ts",
			`[${agentId}] Interactive birthday send failed for ${groupJid}, falling back to image/text: ${err}`,
		)
		const sent = await sock.sendMessage(groupJid, fallbackPayload)
		return sent?.key?.id ?? undefined
	}
}

/**
 * Background scheduler dispatching Blue Archive student birthday announcements
 * at `06:00`, `12:00`, and `18:00` in each connected agent's configured timezone.
 */
export class BirthdaySchedulerService {
	private static instance: BirthdaySchedulerService
	private intervalHandle: NodeJS.Timeout | null = null
	private isProcessing = false

	private constructor() {}

	public static getInstance(): BirthdaySchedulerService {
		if (!BirthdaySchedulerService.instance) {
			BirthdaySchedulerService.instance = new BirthdaySchedulerService()
		}
		return BirthdaySchedulerService.instance
	}

	/**
	 * Starts the background birthday announcement polling loop (default: every 30 seconds).
	 */
	public start(intervalMs = 30_000): void {
		if (this.intervalHandle) return

		this.intervalHandle = setInterval(() => {
			void this.processDueAnnouncements()
		}, intervalMs)

		logger.system(
			"/services/birthdayScheduler.ts",
			`Student birthday scheduler started (slots: ${BIRTHDAY_ANNOUNCEMENT_HOURS.join(", ")}:00, interval: ${Math.round(intervalMs / 1000)}s)`,
		)
	}

	/**
	 * Stops the background birthday announcement polling loop cleanly.
	 */
	public stop(): void {
		if (this.intervalHandle) {
			clearInterval(this.intervalHandle)
			this.intervalHandle = null
		}
	}

	/**
	 * Evaluates connected agents and broadcasts due birthday announcements to enabled groups.
	 */
	public async processDueAnnouncements(now = new Date()): Promise<number> {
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

			const enabledGroups =
				await birthdayRepository.getEnabledBirthdayGroups(connectedAgentIds)
			if (enabledGroups.length === 0) return 0

			const groupsByAgent = new Map<string, typeof enabledGroups>()
			for (const grp of enabledGroups) {
				const list = groupsByAgent.get(grp.agentId) ?? []
				list.push(grp)
				groupsByAgent.set(grp.agentId, list)
			}

			const students = await getSchaleStudents()
			const bannerCache = new Map<string, Buffer | null>()

			for (const [agentId, groups] of groupsByAgent.entries()) {
				const sock = socketManager.getSock(agentId)
				if (!sock) continue

				const agent = await agentRepository.findAgentById(agentId)
				const timeZone = agent?.aiTimezone || "Asia/Jakarta"
				const zoned = getZonedDateParts(now, timeZone)
				const slotHour = isWithinAnnouncementWindow(
					zoned.hour,
					zoned.minute,
					BIRTHDAY_ANNOUNCEMENT_HOURS,
					15,
				)
				if (slotHour === null) continue

				const todayChars = getBirthdayCharactersForDate(
					students,
					zoned.month,
					zoned.day,
				)
				if (todayChars.length === 0) continue

				const baSettings = await gachaRepository.getBlueArchiveSettings(agentId)
				const rewardPyroxenes = Math.max(
					0,
					Math.floor(baSettings.birthdayRewardPyroxenes ?? 600),
				)
				const upcoming = getUpcomingBirthdays(
					students,
					zoned.year,
					zoned.month,
					zoned.day,
					14,
					1,
				)
				const timeZoneLabel = getShortTimeZoneLabel(timeZone)
				const characterKeys = todayChars.map((c) => c.characterKey)
				const bannerCacheKey = `${zoned.month}-${zoned.day}:${rewardPyroxenes}`

				let bannerBuffer = bannerCache.get(bannerCacheKey)
				if (bannerBuffer === undefined) {
					bannerBuffer = await generateBirthdayBanner({
						characters: todayChars,
						rewardPyroxenes,
					})
					bannerCache.set(bannerCacheKey, bannerBuffer)
				}

				for (const grp of groups) {
					const reserved = await birthdayRepository.tryClaimAnnouncementSlot({
						agentId,
						groupJid: grp.jid,
						dayKey: zoned.dayKey,
						slotHour,
						characterKeys,
					})
					if (!reserved) continue

					const prefix = grp.customPrefix || agent?.prefix || "."
					const captionText = buildBirthdayAnnouncementText({
						characters: todayChars,
						slotHour,
						rewardPyroxenes,
						prefix,
						timeZoneLabel,
						upcoming,
					})

					try {
						const msgId = await sendBirthdayAnnouncementToGroup({
							agentId,
							sock,
							groupJid: grp.jid,
							prefix,
							characters: todayChars,
							slotHour,
							rewardPyroxenes,
							timeZoneLabel,
							interactiveButtonsEnabled:
								agent?.interactiveButtonsEnabled !== false,
							bannerBuffer,
							captionText,
						})
						if (msgId) {
							await birthdayRepository.recordAnnouncementMessageId(
								agentId,
								grp.jid,
								zoned.dayKey,
								slotHour,
								msgId,
							)
						}
						dispatched++
						logger.info(
							"/services/birthdayScheduler.ts",
							`[${agentId}] Dispatched birthday announcement (${characterKeys.join(", ")}, slot ${slotHour}:00) to ${grp.jid}`,
						)
					} catch (err) {
						await birthdayRepository.releaseAnnouncementSlot(
							agentId,
							grp.jid,
							zoned.dayKey,
							slotHour,
						)
						logger.error(
							"/services/birthdayScheduler.ts",
							`[${agentId}] Failed dispatching birthday announcement to ${grp.jid}: ${err}`,
							err,
						)
					}

					if (groups.length > 1) {
						await new Promise((r) => setTimeout(r, 750))
					}
				}
			}
		} catch (err) {
			logger.error(
				"/services/birthdayScheduler.ts",
				`Birthday scheduler cycle failed: ${err}`,
				err,
			)
		} finally {
			this.isProcessing = false
		}

		return dispatched
	}
}

export const birthdayScheduler = BirthdaySchedulerService.getInstance()
