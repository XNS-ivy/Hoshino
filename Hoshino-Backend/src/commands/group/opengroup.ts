import type { CommandContext, ICommand } from "@customTypes/command"

const command: ICommand = {
	name: ["opengroup", "open", "buka"],
	category: "group",
	description: "Open group chat so all members can send messages",
	usage: ["opengroup", "open"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			await ctx.sock.groupSettingUpdate(ctx.jid, "not_announcement")
			await ctx.reply(
				"🔓 *Group Chat Opened*\n✅ All group members can now send messages.",
			)
		} catch (error) {
			await ctx.reply(`❌ Failed to open group chat: ${error}`)
		}
	},
}

export default command
