import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveBotIdentities,
	resolveGroupTarget,
	updateParticipantWithFallback,
} from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["kick"],
	category: "group",
	description: "Kick target user from group chat",
	usage: ["kick @user", "kick (replying to message)"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		const targetJid = targets[0]

		if (!targetJid) {
			await ctx.reply(
				`❌ Mention user or reply to their message to kick!\nExample: *${ctx.prefix}kick @user*`,
			)
			return
		}

		const initialMeta = await ctx.getGroupMetadata()
		const resolved = await resolveGroupTarget(
			ctx.sock,
			ctx.jid,
			targetJid,
			initialMeta,
		)
		const botIdentities = await resolveBotIdentities(
			ctx.sock,
			resolved.groupMeta,
		)

		if (resolved.targetIdentities.some((id) => botIdentities.includes(id))) {
			await ctx.reply("❌ Bot cannot kick itself!")
			return
		}

		const isTargetOwner = await commandRepository.isOwner(
			ctx.agentId,
			resolved.targetIdentities,
		)
		if (isTargetOwner) {
			await ctx.reply("❌ Cannot kick Bot Owner!")
			return
		}

		const result = await updateParticipantWithFallback(
			ctx.sock,
			ctx.jid,
			resolved.preferredJid,
			resolved.targetIdentities,
			"remove",
		)

		if (result.ok) {
			await ctx.reply({
				text: `✅ Successfully kicked *@${result.usedJid.split("@")[0]}* from group.`,
				mentions: [result.usedJid],
			})
			return
		}

		await ctx.reply(
			`❌ Failed to kick user (${result.error || `status ${result.status}`}).`,
		)
	},
}

export default command
