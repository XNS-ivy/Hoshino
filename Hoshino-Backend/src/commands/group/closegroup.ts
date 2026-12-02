import type { CommandContext, ICommand } from "@customTypes/command"

const command: ICommand = {
	name: ["closegroup", "close", "tutup"],
	category: "group",
	description: "Close group chat so only Group Admins can send messages",
	usage: ["closegroup", "close"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			await ctx.sock.groupSettingUpdate(ctx.jid, "announcement")
			await ctx.reply(
				"🔒 *Group Chat Closed*\n🛡️ Only Group Admins can send messages until reopened.",
			)
		} catch (error) {
			await ctx.reply(`❌ Failed to close group chat: ${error}`)
		}
	},
}

export default command
