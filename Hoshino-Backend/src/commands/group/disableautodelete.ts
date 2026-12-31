import type { CommandContext, ICommand } from "@customTypes/command"
import {
	extractTargetJidsFromContext,
	resolveGroupTarget,
} from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["disableautodelete", "delautodelete"],
	category: "group",
	description: "Remove user(s) from auto-delete list",
	usage: [
		"disableautodelete @user",
		"disableautodelete @user1 @user2",
		"delautodelete 6281234567890, 6289876543210",
		"disableautodelete (replying to message)",
	],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention user(s) or reply to their message to remove from auto-delete!\nExample: *${ctx.prefix}disableautodelete @user1 @user2*`,
			)
			return
		}

		let groupMeta = await ctx.getGroupMetadata()
		const seenIdentities = new Set<string>()
		const removed: string[] = []

		for (const targetJid of targets) {
			const resolved = await resolveGroupTarget(
				ctx.sock,
				ctx.jid,
				targetJid,
				groupMeta,
			)
			groupMeta = resolved.groupMeta

			if (resolved.targetIdentities.some((id) => seenIdentities.has(id))) {
				continue
			}
			for (const id of resolved.targetIdentities) {
				seenIdentities.add(id)
			}

			const targetDigits =
				resolved.inputJid.split("@")[0]?.replace(/[^0-9]/g, "") || ""
			const fallbackCandidates = commandRepository.normalizeJidList([
				resolved.inputJid,
				...(targetDigits.length >= 6 && !resolved.inputJid.endsWith("@lid")
					? [`${targetDigits}@lid`, `${targetDigits}@s.whatsapp.net`]
					: []),
			])

			await commandRepository.removeAutoDelete(
				ctx.agentId,
				resolved.targetIdentities.length > 0
					? resolved.targetIdentities
					: fallbackCandidates,
				ctx.jid,
			)

			const displayJid = resolved.matchedParticipant?.id
				? commandRepository.normalizeJid(resolved.matchedParticipant.id)
				: resolved.preferredJid
			removed.push(displayJid)
		}

		await ctx.reply({
			text: `✅ *Removed from Auto-Delete (this group):* ${removed.map((j) => `*@${j.split("@")[0]}*`).join(", ")}`,
			mentions: removed,
		})
	},
}

export default command
