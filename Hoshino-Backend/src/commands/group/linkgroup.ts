import type { CommandContext, ICommand } from "@customTypes/command"

const command: ICommand = {
	name: ["linkgroup", "grouplink", "invitelink"],
	category: "group",
	description: "Retrieve the active WhatsApp invite link for this group",
	usage: ["linkgroup"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			const code = await ctx.getGroupInviteCode()
			if (!code) {
				await ctx.reply("❌ Unable to fetch invite link for this group.")
				return
			}

			const groupMeta = await ctx.getGroupMetadata()
			const subject = groupMeta?.subject || "WhatsApp Group"

			await ctx.reply(
				`🔗 *Group Invite Link*\n• *Group:* ${subject}\n• *URL:* https://chat.whatsapp.com/${code}`,
			)
		} catch (error) {
			await ctx.reply(`❌ Failed to retrieve group invite link: ${error}`)
		}
	},
}

export default command
