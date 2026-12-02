import type { CommandContext, ICommand } from "@customTypes/command"

const command: ICommand = {
	name: ["revokelink", "resetlink", "revokeinvite"],
	category: "group",
	description:
		"Reset the group invite code, invalidating previous invite links",
	usage: ["revokelink"],
	inGroup: true,
	inGroupAccess: "admin",
	botAdminRequired: true,
	textOnly: true,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			const newCode = await ctx.sock.groupRevokeInvite(ctx.jid)
			if (!newCode) {
				await ctx.reply(
					"✅ Group invite link revoked, though WhatsApp did not return a replacement code.",
				)
				return
			}

			await ctx.reply(
				`♻️ *Group Invite Link Reset*\nOld invite links are now invalid.\n\n🔗 *New Link:* https://chat.whatsapp.com/${newCode}`,
			)
		} catch (error) {
			await ctx.reply(`❌ Failed to reset group invite link: ${error}`)
		}
	},
}

export default command
