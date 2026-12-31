import type { CommandContext, ICommand } from "@customTypes/command"
import { extractTargetJidsFromContext } from "@modules/baileys/utils/groupHelper"
import { syncWhatsAppBlockStatus } from "@modules/baileys/utils/socketAutomations"
import { commandRepository } from "@repositories/command.repository"
import { resolveUserIdentities } from "@services/contextBuilder"

const command: ICommand = {
	name: ["whitelist", "unblockuser"],
	category: "owner",
	description: "Remove user(s) from bot blacklist",
	usage: [
		"whitelist @user",
		"whitelist @user1 @user2",
		"unblockuser 6281234567890, 6289876543210",
	],
	access: "owner",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const targets = await extractTargetJidsFromContext(ctx, args)
		if (targets.length === 0) {
			await ctx.reply(
				`❌ Mention user(s) or reply to their message to whitelist!\nExample: *${ctx.prefix}whitelist @user1 @user2*`,
			)
			return
		}

		const groupMeta = ctx.isGroup ? await ctx.getGroupMetadata() : null
		const seenIdentities = new Set<string>()
		const whitelisted: string[] = []
		let waUnblockedCount = 0

		for (const targetJid of targets) {
			const targetIdentities = await resolveUserIdentities(
				ctx.sock,
				[targetJid],
				groupMeta,
				true,
			)
			const identities =
				targetIdentities.length > 0 ? targetIdentities : [targetJid]

			if (identities.some((id) => seenIdentities.has(id))) {
				continue
			}
			for (const id of identities) {
				seenIdentities.add(id)
			}

			await commandRepository.removeBlacklist(ctx.agentId, identities)
			const unblockedJids = await syncWhatsAppBlockStatus(
				ctx.sock,
				identities,
				"unblock",
			)
			waUnblockedCount += unblockedJids.length
			whitelisted.push(targetJid)
		}

		const waNote =
			waUnblockedCount > 0 ? "\n🔓 _Also unblocked on WhatsApp._" : ""
		await ctx.reply({
			text: `✅ *Removed from Blacklist:* ${whitelisted.map((j) => `*@${j.split("@")[0]}*`).join(", ")}${waNote}`,
			mentions: whitelisted,
		})
	},
}

export default command
