import type { CommandContext, ICommand } from "@customTypes/command"
import { parseToggleFlag } from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["antilink"],
	category: "group",
	description:
		"Enable, disable, or check automatic external URL & group link deletion",
	usage: ["antilink on", "antilink off", "antilink"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const toggle = parseToggleFlag(ctx.commandName, args)

		if (toggle === true) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiLinkEnabled: true,
			})
			const { isBotAdmin } = await ctx.getSenderAdminStatus()
			const adminNote = isBotAdmin
				? "✅ Non-admin messages containing external or invite links will now be deleted automatically."
				: "⚠️ Setting saved, but *Bot is not Group Admin yet* — promote the bot to Admin so it can delete links."
			await ctx.reply(`🛡️ *Anti-Link: ENABLED (ON)*\n${adminNote}`)
			return
		}

		if (toggle === false) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiLinkEnabled: false,
			})
			await ctx.reply(
				"🔕 *Anti-Link: DISABLED (OFF)*\n🚫 Bot will no longer auto-delete external links in this group.",
			)
			return
		}

		const current = await commandRepository.getGroupSettings(
			ctx.agentId,
			ctx.jid,
		)
		await ctx.reply(
			`📌 Anti-Link in this group is currently: *${current.antiLinkEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}*\n\n💡 Usage: *${ctx.prefix}antilink on* or *${ctx.prefix}antilink off*`,
		)
	},
}

export default command
