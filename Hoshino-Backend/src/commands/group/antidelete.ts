import type { CommandContext, ICommand } from "@customTypes/command"
import { parseToggleFlag } from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["antidelete", "antirevoke"],
	category: "group",
	description:
		"Enable, disable, or check hybrid Anti-Delete alerts for this group or DM/LID chat",
	usage: ["antidelete on", "antidelete off", "antidelete"],
	inGroup: false,
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const ownerRole = await ctx.getOwnerRole()

		if (ctx.isGroup) {
			const { isAdmin } = await ctx.getSenderAdminStatus()
			if (!ownerRole && !isAdmin) {
				await ctx.reply(
					"❌ Only Group Admins or Bot Owners can toggle Anti-Delete in this group.",
				)
				return
			}
		} else if (!ownerRole) {
			await ctx.reply(
				"❌ Only Bot Owners can toggle Anti-Delete in DM / LID chats.",
			)
			return
		}

		const toggle = parseToggleFlag(ctx.commandName, args)
		const scopeLabel = ctx.isGroup ? "this group" : "this DM/LID chat"

		if (toggle === true) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiDeleteEnabled: true,
			})
			await ctx.reply(
				`🛡️ *Anti-Delete: ENABLED (ON)*\n` +
					`• Deleted text, location, contact, poll & event messages are recovered from database (restart-safe).\n` +
					`• Deleted media is re-sent if still cached in RAM; otherwise a warning notice with sender & metadata is sent.\n` +
					`• Bot-owned & moderation deletes are automatically ignored.`,
			)
			return
		}

		if (toggle === false) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiDeleteEnabled: false,
			})
			await ctx.reply(
				`🔕 *Anti-Delete: DISABLED (OFF)*\n🚫 Bot will no longer report deleted messages in ${scopeLabel}.`,
			)
			return
		}

		const current = await commandRepository.getGroupSettings(
			ctx.agentId,
			ctx.jid,
		)
		await ctx.reply(
			`📌 Anti-Delete in ${scopeLabel} is currently: *${current.antiDeleteEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}*\n\n💡 Usage: *${ctx.prefix}antidelete on* or *${ctx.prefix}antidelete off*`,
		)
	},
}

export default command
