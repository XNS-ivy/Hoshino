import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveGroupTarget,
} from "@modules/baileys/utils/groupHelper"
import {
	type GroupWarningRecord,
	warningRepository,
} from "@repositories/warning.repository"
import { logger } from "@utils/logger"
import { MAX_WARNINGS_BEFORE_KICK } from "./warn"

/**
 * Formats a list of group warning records into a readable summary with mention JIDs.
 */
export function formatGroupWarningsList(records: GroupWarningRecord[]): {
	text: string
	mentions: string[]
} {
	if (records.length === 0) {
		return {
			text: `✅ *Group Warnings*\n\nNo members currently have active warnings in this group.`,
			mentions: [],
		}
	}

	const mentions: string[] = []
	const lines: string[] = [
		`⚠️ *Group Warning List* (${records.length})`,
		`───────────────────────────`,
	]
	for (const [index, record] of records.entries()) {
		mentions.push(record.userJid)
		const user = record.userJid.split("@")[0] || "member"
		const lastReason =
			record.reasons.length > 0
				? ` — _${record.reasons[record.reasons.length - 1]}_`
				: ""
		lines.push(
			`${index + 1}. @${user}: *${record.warnCount}/${MAX_WARNINGS_BEFORE_KICK}*${lastReason}`,
		)
	}
	return { text: lines.join("\n"), mentions }
}

const command: ICommand = {
	name: ["warns", "cekwarn", "warnlist"],
	category: "group",
	description:
		"Check warning strikes for a group member or list all warned members in this group",
	usage: ["warns", "warns @user", "warns (replying to message)"],
	inGroup: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		try {
			const targets = await extractTargetJidsFromContext(ctx, args)

			if (targets.length > 0) {
				const resolved = await resolveGroupTarget(
					ctx.sock,
					ctx.jid,
					targets[0]!,
					await ctx.getGroupMetadata(),
				)
				const record = await warningRepository.getWarning(
					ctx.agentId,
					ctx.jid,
					resolved.preferredJid,
				)
				const displayTag = `@${resolved.preferredJid.split("@")[0]}`

				if (!record || record.warnCount === 0) {
					await ctx.reply({
						text: `✅ ${displayTag} has *0/${MAX_WARNINGS_BEFORE_KICK}* warnings.`,
						mentions: [resolved.preferredJid],
					})
					return
				}

				const reasonLines =
					record.reasons.length > 0
						? `\n\n📝 *Recent Reasons:*\n${record.reasons.map((r, i) => `${i + 1}. ${r}`).join("\n")}`
						: ""
				await ctx.reply({
					text:
						`⚠️ *Warnings for ${displayTag}:* *${record.warnCount}/${MAX_WARNINGS_BEFORE_KICK}*` +
						reasonLines,
					mentions: [resolved.preferredJid],
				})
				return
			}

			const list = await warningRepository.listGroupWarnings(
				ctx.agentId,
				ctx.jid,
			)
			const formatted = formatGroupWarningsList(list)
			await ctx.reply({
				text: formatted.text,
				mentions: formatted.mentions,
			})
		} catch (error) {
			logger.error(
				"/commands/group/warns.ts",
				`Failed listing warnings: ${error}`,
			)
			await ctx.reply("❌ Failed to fetch group warnings.")
		}
	},
}

export default command
