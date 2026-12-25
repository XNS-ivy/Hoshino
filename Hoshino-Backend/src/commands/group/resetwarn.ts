import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveGroupTarget,
} from "@modules/baileys/utils/groupHelper"
import { warningRepository } from "@repositories/warning.repository"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["resetwarn", "unwarn", "clearwarn"],
	category: "group",
	description: "Clear all warning strikes for a group member",
	usage: ["resetwarn @user", "resetwarn (replying to message)"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention a member or reply to their message to reset warnings.\nExample: *${ctx.prefix}resetwarn @user*`,
			)
			return
		}

		try {
			const resolved = await resolveGroupTarget(
				ctx.sock,
				ctx.jid,
				targets[0]!,
				await ctx.getGroupMetadata(),
			)
			const deleted = await warningRepository.resetWarning(
				ctx.agentId,
				ctx.jid,
				resolved.preferredJid,
			)
			const displayTag = `@${resolved.preferredJid.split("@")[0]}`
			await ctx.reply({
				text: deleted
					? `✅ Cleared all warnings for ${displayTag}.`
					: `ℹ️ ${displayTag} has no active warnings.`,
				mentions: [resolved.preferredJid],
			})
		} catch (error) {
			logger.error(
				"/commands/group/resetwarn.ts",
				`Failed resetting warning: ${error}`,
			)
			await ctx.reply("❌ Failed to reset warning.")
		}
	},
}

export default command
