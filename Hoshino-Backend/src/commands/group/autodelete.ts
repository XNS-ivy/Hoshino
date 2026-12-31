import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveBotIdentities,
	resolveGroupTarget,
} from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"
import { getParticipantIdentities } from "@services/contextBuilder"

const command: ICommand = {
	name: ["autodelete"],
	category: "group",
	description:
		"Add user(s) to auto-delete list (bot auto-deletes their messages in groups)",
	usage: [
		"autodelete @user",
		"autodelete @user1 @user2",
		"autodelete 6281234567890, 6289876543210",
		"autodelete (replying to message)",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention user(s) or reply to their message to add to auto-delete!\nExample: *${ctx.prefix}autodelete @user1 @user2*`,
			)
			return
		}

		let groupMeta = await ctx.getGroupMetadata()
		const botIdentities = await resolveBotIdentities(ctx.sock, groupMeta)
		const seenIdentities = new Set<string>()
		const added: string[] = []
		const skipped: string[] = []

		for (const targetJid of targets) {
			const resolved = await resolveGroupTarget(
				ctx.sock,
				ctx.jid,
				targetJid,
				groupMeta,
				true,
			)
			groupMeta = resolved.groupMeta

			if (resolved.targetIdentities.some((id) => seenIdentities.has(id))) {
				continue
			}
			for (const id of resolved.targetIdentities) {
				seenIdentities.add(id)
			}

			const displayJid = resolved.matchedParticipant?.id
				? commandRepository.normalizeJid(resolved.matchedParticipant.id)
				: resolved.preferredJid
			const displayTag = `@${displayJid.split("@")[0]}`

			if (resolved.targetIdentities.some((id) => botIdentities.includes(id))) {
				skipped.push("Bot account (cannot auto-delete self)")
				continue
			}

			const isOwner = await commandRepository.isOwner(
				ctx.agentId,
				resolved.targetIdentities,
			)
			if (isOwner) {
				skipped.push(`${displayTag} (Bot Owner)`)
				continue
			}

			const saveIdentities = resolved.matchedParticipant
				? commandRepository.normalizeJidList([
						...getParticipantIdentities(resolved.matchedParticipant),
					])
				: commandRepository.normalizeJidList([resolved.inputJid])

			await commandRepository.addAutoDelete(
				ctx.agentId,
				saveIdentities.length > 0 ? saveIdentities : [resolved.inputJid],
				ctx.jid,
			)
			added.push(displayJid)
		}

		const lines: string[] = []
		if (added.length > 0) {
			lines.push(
				`🗑️ *Added to Auto-Delete (this group):* ${added.map((j) => `*@${j.split("@")[0]}*`).join(", ")}\nBot will automatically delete all future messages from ${added.length === 1 ? "this user" : "these users"} in this group.`,
			)
		}
		if (skipped.length > 0) {
			lines.push(`ℹ️ Skipped: ${skipped.join(", ")}`)
		}

		await ctx.reply({
			text: lines.join("\n\n") || "⚠️ No users were added to Auto-Delete.",
			mentions: added,
		})
	},
}

export default command
