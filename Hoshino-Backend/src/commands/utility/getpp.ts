import type { CommandContext, ICommand } from "@customTypes/command"
import { resolveLookupTargetJid } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["getpp", "pp", "avatar", "pfp"],
	category: "utility",
	description:
		"Fetch and send the HD WhatsApp profile picture of a user, phone number, or current group",
	usage: [
		"getpp",
		"getpp @user",
		"getpp 6281234567890",
		"getpp group",
		"pp (replying to message)",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const sub = (args[0] || "").trim().toLowerCase()
		let targetJid: string
		let captionLabel: string
		let mentions: string[] = []

		if ((sub === "group" || sub === "gc" || sub === "grup") && ctx.isGroup) {
			targetJid = ctx.jid
			const meta = await ctx.getGroupMetadata()
			captionLabel = `🖼️ *Group Profile Picture*\n📛 *Group:* ${meta?.subject || ctx.jid}`
		} else {
			const resolved = await resolveLookupTargetJid(args, ctx)
			targetJid = resolved.pnJid || resolved.targetJid
			captionLabel = `🖼️ *Profile Picture*\n👤 *User:* @${resolved.displayNumber}`
			mentions = [targetJid]
		}

		try {
			let picUrl = await ctx.getProfilePicUrl(targetJid)
			if (!picUrl && targetJid !== ctx.jid) {
				const resolved = await resolveLookupTargetJid(args, ctx)
				if (resolved.targetJid !== targetJid) {
					picUrl = await ctx.getProfilePicUrl(resolved.targetJid)
				}
			}

			if (!picUrl) {
				await ctx.reply({
					text: `🔒 No public profile picture found (user/group may hide their avatar or have none set).`,
					mentions,
				})
				return
			}

			try {
				await ctx.sock.sendMessage(
					ctx.jid,
					{
						image: { url: picUrl },
						caption: captionLabel,
						mentions,
					},
					{ quoted: ctx.rawMsg },
				)
			} catch {
				await ctx.reply({
					text: `${captionLabel}\n🔗 ${picUrl}`,
					mentions,
				})
			}
		} catch (error) {
			logger.error("/commands/utility/getpp.ts", `getpp failed: ${error}`)
			await ctx.reply(`❌ Failed to fetch profile picture: ${error}`)
		}
	},
}

export default command
