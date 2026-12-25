import type { CommandContext, ICommand } from "@customTypes/command"
import { messageRepository } from "@repositories/message.repository"
import { logger } from "@utils/logger"

const DEFAULT_DAYS = 7
const MIN_DAYS = 1
const MAX_DAYS = 90

/**
 * Parses and clamps the rolling day window for `.topchat` (`1..90`, default `7`).
 */
export function parseTopChatDays(args: string[]): number {
	const raw = (args[0] || "").trim()
	if (!raw) return DEFAULT_DAYS
	const parsed = Number.parseInt(raw, 10)
	if (!Number.isFinite(parsed)) return DEFAULT_DAYS
	return Math.max(MIN_DAYS, Math.min(MAX_DAYS, parsed))
}

/**
 * Formats the group activity leaderboard text and mentions list.
 */
export function formatTopChattersText(
	rows: { sender: string; pushName: string | null; count: number }[],
	days: number,
): { text: string; mentions: string[] } {
	if (rows.length === 0) {
		return {
			text: `📊 *Top Active Members* _(last ${days} day(s))_\n\nNo recorded member messages in this window yet.`,
			mentions: [],
		}
	}

	const medals = ["🥇", "🥈", "🥉"]
	const mentions: string[] = []
	const lines: string[] = [
		`📊 *Top Active Members* _(last ${days} day(s))_`,
		`───────────────────────────`,
	]

	for (const [index, row] of rows.entries()) {
		mentions.push(row.sender)
		const rank = medals[index] || `${index + 1}.`
		const user = row.sender.split("@")[0] || "member"
		const name = row.pushName?.trim()
		const label = name ? `${name} (@${user})` : `@${user}`
		lines.push(`${rank} ${label} — *${row.count.toLocaleString("en-US")}* msg`)
	}

	return {
		text: lines.join("\n"),
		mentions,
	}
}

const command: ICommand = {
	name: ["topchat", "leaderboard", "aktif"],
	category: "group",
	description:
		"Show the most active members in this group over the last N days (default 7, max 90)",
	usage: ["topchat", "topchat 30"],
	inGroup: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const days = parseTopChatDays(args)
		try {
			const rows = await messageRepository.getGroupTopChatters(
				ctx.agentId,
				ctx.jid,
				days,
				10,
			)
			const formatted = formatTopChattersText(rows, days)
			await ctx.reply({
				text: formatted.text,
				mentions: formatted.mentions,
			})
		} catch (error) {
			logger.error(
				"/commands/group/topchat.ts",
				`Failed fetching topchat: ${error}`,
			)
			await ctx.reply("❌ Failed to load group leaderboard.")
		}
	},
}

export default command
