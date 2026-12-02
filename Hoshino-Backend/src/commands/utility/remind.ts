import type { CommandContext, ICommand } from "@customTypes/command"
import { parseEventDateTime } from "@modules/baileys/utils/interactiveMessages"
import { productivityRepository } from "@repositories/productivity.repository"
import {
	extractSenderIdentities,
	resolveUserIdentities,
} from "@services/contextBuilder"
import { logger } from "@utils/logger"

const BARE_DURATION_REGEX = /^(\d+)\s*([mhd])$/i
const MAX_REMINDER_FUTURE_MS = 365 * 24 * 60 * 60 * 1000

/**
 * Parses flexible reminder schedules supporting "+15m", "15m", "20:00", "besok 08:00", or "YYYY-MM-DD HH:MM".
 */
export function parseReminderSchedule(
	rawTime: string,
	now = new Date(),
): Date | null {
	const trimmed = rawTime.trim()
	if (!trimmed) return null
	const normalized = BARE_DURATION_REGEX.test(trimmed) ? `+${trimmed}` : trimmed
	return parseEventDateTime(normalized, now)
}

const command: ICommand = {
	name: ["remind", "reminder", "ingatkan", "reminders"],
	category: "utility",
	description:
		"Create, list, or cancel persistent scheduled WhatsApp reminders",
	usage: [
		"remind 15m | Check VPS server status",
		"remind besok 08:30 | Weekly team sync",
		"remind 2026-12-05 20:00 | Raid Night",
		"remind list",
		"remind del <id>",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const sub = (args[0] || "").toLowerCase()

		// 1. List pending reminders in current chat
		if (sub === "list") {
			const pending = await productivityRepository.listPendingReminders(
				ctx.agentId,
				ctx.jid,
			)
			if (pending.length === 0) {
				await ctx.reply(
					`⏰ No active pending reminders in this chat.\nCreate one with *${ctx.prefix}remind 15m | Your reminder text*`,
				)
				return
			}

			const lines = ["⏰ *Active Pending Reminders*", ""]
			for (const r of pending) {
				const when = new Date(r.remindAt).toLocaleString("en-GB", {
					dateStyle: "medium",
					timeStyle: "short",
				})
				const tag = commandNum(r.creatorJid)
				lines.push(`• *#${r.id}* (${when}) — ${r.message} _(by @${tag})_`)
			}
			lines.push("", `💡 Cancel anytime: *${ctx.prefix}remind del <id>*`)
			await ctx.reply(lines.join("\n"))
			return
		}

		// 2. Cancel pending reminder
		if (sub === "del" || sub === "delete" || sub === "cancel") {
			const idNum = Number.parseInt(args[1] || "", 10)
			if (!Number.isFinite(idNum) || idNum <= 0) {
				await ctx.reply(`❌ Usage: *${ctx.prefix}remind del <reminder_id>*`)
				return
			}

			const baseIds = extractSenderIdentities(
				ctx.sock,
				ctx.rawMsg,
			).senderIdentities
			const identities = await resolveUserIdentities(ctx.sock, [
				ctx.senderJid,
				...baseIds,
			])
			const ownerRole = await ctx.getOwnerRole()
			const { isAdmin } = ctx.isGroup
				? await ctx.getSenderAdminStatus()
				: { isAdmin: false }

			const cancelled = await productivityRepository.cancelReminder(
				ctx.agentId,
				idNum,
				identities,
				Boolean(ownerRole || isAdmin),
			)
			await ctx.reply(
				cancelled
					? `✅ Reminder *#${idNum}* has been cancelled.`
					: `❌ Reminder *#${idNum}* not found, already sent, or owned by another user.`,
			)
			return
		}

		// 3. Create reminder: prefer pipe syntax `<time> | <message>`, else `<shorthand> <message>`
		const rawInput = args.join(" ").trim()
		if (!rawInput) {
			await ctx.reply(
				`⏰ *Persistent WhatsApp Reminder*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}remind 15m | Check deployment*\n` +
					`• *${ctx.prefix}remind besok 09:00 | Daily standup*\n` +
					`• *${ctx.prefix}remind list* — View pending reminders\n` +
					`• *${ctx.prefix}remind del <id>* — Cancel a reminder`,
			)
			return
		}

		let timeRaw = ""
		let messageText = ""

		if (rawInput.includes("|")) {
			const [first, ...rest] = rawInput.split("|")
			timeRaw = (first || "").trim()
			messageText = rest.join("|").trim()
		} else if (args.length >= 2 && BARE_DURATION_REGEX.test(args[0] || "")) {
			timeRaw = args[0] || ""
			messageText = args.slice(1).join(" ").trim()
		} else if (args.length >= 2) {
			timeRaw = args[0] || ""
			messageText = args.slice(1).join(" ").trim()
		}

		if (!timeRaw || !messageText) {
			await ctx.reply(
				`❌ Invalid format. Use a \`|\` separator:\nExample: *${ctx.prefix}remind 30m | Take a break*`,
			)
			return
		}

		const now = new Date()
		const targetDate = parseReminderSchedule(timeRaw, now)
		if (!targetDate) {
			await ctx.reply(
				`❌ Invalid time *"${timeRaw}"*.\nTry \`15m\`, \`2h\`, \`1d\`, \`20:00\`, \`besok 08:30\`, or \`YYYY-MM-DD HH:MM\`.`,
			)
			return
		}

		const diffMs = targetDate.getTime() - now.getTime()
		if (diffMs < 15_000) {
			await ctx.reply(
				"❌ Reminder time must be at least 15 seconds in the future.",
			)
			return
		}
		if (diffMs > MAX_REMINDER_FUTURE_MS) {
			await ctx.reply(
				"❌ Reminder cannot be scheduled more than 365 days ahead.",
			)
			return
		}

		try {
			const created = await productivityRepository.createReminder({
				agentId: ctx.agentId,
				chatJid: ctx.jid,
				creatorJid: ctx.senderJid,
				message: messageText,
				remindAt: targetDate,
			})

			const when = targetDate.toLocaleString("en-GB", {
				dateStyle: "medium",
				timeStyle: "short",
			})
			await ctx.reply(
				`⏰ *Reminder #${created.id} Scheduled*\n` +
					`• *When:* ${when}\n` +
					`• *Message:* ${created.message}\n\n` +
					`_(Persisted in PostgreSQL — survives bot restarts)_`,
			)
		} catch (err) {
			logger.error(
				"/commands/utility/remind.ts",
				`[${ctx.agentId}] Failed saving reminder: ${err}`,
				err,
			)
			await ctx.reply("❌ Failed scheduling reminder.")
		}
	},
}

function commandNum(jid: string): string {
	return jid.split("@")[0] || "user"
}

export default command
