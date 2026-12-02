import type { CommandContext, ICommand } from "@customTypes/command"
import { parseToggleFlag } from "@modules/baileys/utils/groupHelper"
import { commandRepository } from "@repositories/command.repository"

const command: ICommand = {
	name: ["antiviewonce", "antivo"],
	category: "group",
	description:
		"Enable, disable, or check automatic ViewOnce media reveal in this group",
	usage: ["antiviewonce on", "antiviewonce off", "antiviewonce"],
	inGroup: true,
	inGroupAccess: "admin",
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const toggle = parseToggleFlag(ctx.commandName, args)

		if (toggle === true) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiViewOnceEnabled: true,
			})
			await ctx.reply(
				"🔓 *Anti-ViewOnce: ENABLED (ON)*\n✅ ViewOnce photos, videos, and voice notes sent in this group will now be automatically revealed.",
			)
			return
		}

		if (toggle === false) {
			await commandRepository.updateGroupSettings(ctx.agentId, ctx.jid, {
				antiViewOnceEnabled: false,
			})
			await ctx.reply(
				"🔕 *Anti-ViewOnce: DISABLED (OFF)*\n🚫 Automatic ViewOnce revealing is turned off for this group.",
			)
			return
		}

		const current = await commandRepository.getGroupSettings(
			ctx.agentId,
			ctx.jid,
		)
		await ctx.reply(
			`📌 Anti-ViewOnce in this group is currently: *${current.antiViewOnceEnabled ? "ENABLED (ON)" : "DISABLED (OFF)"}*\n\n💡 Usage: *${ctx.prefix}antiviewonce on* or *${ctx.prefix}antiviewonce off*`,
		)
	},
}

export default command
