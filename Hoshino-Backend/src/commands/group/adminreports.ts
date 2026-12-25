import type { CommandContext, ICommand } from "@customTypes/command"
import { logger } from "@utils/logger"
import type { GroupAdminReport } from "baileys"

export type AdminReportsAction =
	| { type: "list" }
	| { type: "toggle"; allow: boolean }
	| { type: "invalid"; raw: string }

/**
 * Parses the optional sub-command for `.adminreports` (`list`, `on`, or `off`).
 */
export function parseAdminReportsAction(args: string[]): AdminReportsAction {
	const token = (args[0] || "").trim().toLowerCase()
	if (!token || token === "list" || token === "view" || token === "cek") {
		return { type: "list" }
	}
	if (token === "on" || token === "enable" || token === "true") {
		return { type: "toggle", allow: true }
	}
	if (token === "off" || token === "disable" || token === "false") {
		return { type: "toggle", allow: false }
	}
	return { type: "invalid", raw: token }
}

/**
 * Formats WhatsApp native group admin reports into a readable summary with mention JIDs.
 */
export function formatGroupAdminReportsText(
	reports: GroupAdminReport[],
	prefix: string,
): { text: string; mentions: string[] } {
	if (reports.length === 0) {
		return {
			text:
				`✅ *Group Admin Reports*\n\n` +
				`No messages have been reported to admins in this group.\n` +
				`💡 Toggle member reporting with *${prefix}adminreports on* or *${prefix}adminreports off*.`,
			mentions: [],
		}
	}

	const mentions = new Set<string>()
	const lines: string[] = [
		`🚩 *Group Admin Reports* (${reports.length})`,
		`───────────────────────────`,
	]

	for (const [index, report] of reports.slice(0, 15).entries()) {
		const reporterTags = report.reporters.map((r) => {
			if (r.jid) mentions.add(r.jid)
			const user = (r.jid || "unknown").split("@")[0] || "unknown"
			return `@${user}`
		})
		lines.push(
			`${index + 1}. *Msg ID:* \`${report.messageId}\`\n` +
				`   *Reporters (${reporterTags.length}):* ${reporterTags.join(", ") || "Unknown"}`,
		)
	}

	if (reports.length > 15) {
		lines.push(`\n_…and ${reports.length - 15} more reported message(s)._`)
	}

	return {
		text: lines.join("\n"),
		mentions: Array.from(mentions),
	}
}

const command: ICommand = {
	name: ["adminreports", "reports"],
	category: "group",
	description:
		"View messages reported to group admins or toggle member reporting (on/off)",
	usage: ["adminreports", "adminreports on", "adminreports off"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const action = parseAdminReportsAction(args)

		if (action.type === "invalid") {
			await ctx.reply(
				`⚠️ Unknown option *"${action.raw}"*.\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}adminreports* — View reported messages\n` +
					`• *${ctx.prefix}adminreports on* — Allow members to report messages\n` +
					`• *${ctx.prefix}adminreports off* — Disable member reporting`,
			)
			return
		}

		try {
			if (action.type === "toggle") {
				await ctx.sock.groupAllowAdminReports(ctx.jid, action.allow)
				await ctx.reply(
					action.allow
						? `✅ Member-to-admin message reporting is now *ENABLED*.\nMembers can reply to a message with *${ctx.prefix}reportadmin*.`
						: `🔒 Member-to-admin message reporting is now *DISABLED*.`,
				)
				return
			}

			const reports = await ctx.sock.groupFetchAdminReports(ctx.jid)
			const formatted = formatGroupAdminReportsText(reports, ctx.prefix)
			await ctx.reply({
				text: formatted.text,
				mentions: formatted.mentions,
			})
		} catch (error) {
			logger.warn(
				"/commands/group/adminreports.ts",
				`Admin reports action "${action.type}" failed in ${ctx.jid}: ${error}`,
			)
			await ctx.reply(
				`⚠️ Failed to manage group admin reports. Ensure the bot is a group admin when toggling settings.`,
			)
		}
	},
}

export default command
