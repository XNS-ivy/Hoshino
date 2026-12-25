import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveBotIdentities,
	resolveGroupTarget,
	updateParticipantWithFallback,
} from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"
import { warningRepository } from "@repositories/warning.repository"
import { logger } from "@utils/logger"

export const MAX_WARNINGS_BEFORE_KICK = 3

/**
 * Strips leading mention tokens (`@12345`) or phone numbers from `.warn` args to extract the reason.
 */
export function extractWarnReason(args: string[]): string {
	const kept = args.filter((tok) => {
		const trimmed = tok.trim()
		if (/^@\d{5,20}$/.test(trimmed)) return false
		if (/^\+?\d{7,16},?$/.test(trimmed)) return false
		return true
	})
	return kept.join(" ").trim().slice(0, 200)
}

const command: ICommand = {
	name: ["warn", "peringatan"],
	category: "group",
	description: `Issue a warning strike to a group member (auto-kicks at ${MAX_WARNINGS_BEFORE_KICK}/${MAX_WARNINGS_BEFORE_KICK} strikes when bot is admin)`,
	usage: [
		"warn @user <reason>",
		"warn <reason> (replying to message)",
		"warn @user",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`⚠️ *Group Warning System*\n\n` +
					`Mention a member or reply to their message to issue a warning:\n` +
					`• *${ctx.prefix}warn @user [reason]*\n` +
					`• *${ctx.prefix}warn [reason]* *(replying to message)*\n\n` +
					`_(Members reaching ${MAX_WARNINGS_BEFORE_KICK}/${MAX_WARNINGS_BEFORE_KICK} warnings are automatically kicked if the bot is a group admin.)_`,
			)
			return
		}

		const targetJid = targets[0]!
		const reason = extractWarnReason(args)
		let groupMeta = await ctx.getGroupMetadata()
		const botIdentities = await resolveBotIdentities(ctx.sock, groupMeta)

		const resolved = await resolveGroupTarget(
			ctx.sock,
			ctx.jid,
			targetJid,
			groupMeta,
		)
		groupMeta = resolved.groupMeta
		const displayTag = `@${resolved.preferredJid.split("@")[0]}`

		if (resolved.targetIdentities.some((id) => botIdentities.includes(id))) {
			await ctx.reply("🛡️ Cannot warn the bot account itself.")
			return
		}

		const isTargetOwner = await commandRepository.isOwner(
			ctx.agentId,
			resolved.targetIdentities,
		)
		if (isTargetOwner) {
			await ctx.reply({
				text: `🛡️ Cannot warn ${displayTag} (Bot Owner).`,
				mentions: [resolved.preferredJid],
			})
			return
		}

		try {
			const record = await warningRepository.addWarning(
				ctx.agentId,
				ctx.jid,
				resolved.preferredJid,
				reason,
			)
			const count = record.warnCount
			const reasonLine = reason ? `\n📝 *Reason:* ${reason}` : ""

			if (count >= MAX_WARNINGS_BEFORE_KICK) {
				const isBotAdmin = Boolean(
					groupMeta?.participants?.some(
						(p) =>
							botIdentities.includes(p.id) &&
							(p.admin === "admin" || p.admin === "superadmin"),
					),
				)
				if (isBotAdmin) {
					const kickResult = await updateParticipantWithFallback(
						ctx.sock,
						ctx.jid,
						resolved.preferredJid,
						resolved.targetIdentities,
						"remove",
					)
					if (kickResult.ok) {
						await warningRepository.resetWarning(
							ctx.agentId,
							ctx.jid,
							resolved.preferredJid,
						)
						await ctx.reply({
							text:
								`🚨 *MAX WARNINGS REACHED (${count}/${MAX_WARNINGS_BEFORE_KICK})*\n` +
								`Member ${displayTag} has been removed from the group.${reasonLine}`,
							mentions: [resolved.preferredJid],
						})
						return
					}
				}

				await ctx.reply({
					text:
						`🚨 *MAX WARNINGS REACHED (${count}/${MAX_WARNINGS_BEFORE_KICK})*\n` +
						`Member ${displayTag} reached the limit, but I could not remove them (ensure the bot is a group admin).${reasonLine}`,
					mentions: [resolved.preferredJid],
				})
				return
			}

			await ctx.reply({
				text:
					`⚠️ *Warning Issued (${count}/${MAX_WARNINGS_BEFORE_KICK})*\n` +
					`👤 *Member:* ${displayTag}${reasonLine}\n\n` +
					`_${MAX_WARNINGS_BEFORE_KICK - count} warning(s) remaining before removal._`,
				mentions: [resolved.preferredJid],
			})
		} catch (error) {
			logger.error("/commands/group/warn.ts", `Failed warning user: ${error}`)
			await ctx.reply("❌ Failed to record warning.")
		}
	},
}

export default command
