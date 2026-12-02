import type { CommandContext, ICommand } from "@customTypes/command"
import { resolveSourceMedia } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"
import { jidNormalizedUser } from "baileys"

const command: ICommand = {
	name: ["botprofile", "setbotprofile"],
	category: "owner",
	description:
		"Update the bot WhatsApp account's profile picture, About/Bio status, or push name",
	usage: [
		"botprofile bio Guarding Kivotos with Hoshino Bot",
		"botprofile name Hoshino Assistant",
		"botprofile pp (send or reply to an image)",
		"botprofile pp remove",
	],
	access: "owner",
	allowedMediaTypes: ["text", "image"],
	execute: async (args: string[], ctx: CommandContext) => {
		const sub = (args[0] || "").trim().toLowerCase()
		const payloadText = args.slice(1).join(" ").trim()

		if (!sub || !["pp", "avatar", "bio", "about", "name"].includes(sub)) {
			await ctx.reply(
				`🪪 *Bot WhatsApp Profile Settings*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}botprofile bio <new bio>* — Update WhatsApp About/Bio\n` +
					`• *${ctx.prefix}botprofile name <new name>* — Update WhatsApp display name\n` +
					`• *${ctx.prefix}botprofile pp* — Update profile picture (attach or reply image)\n` +
					`• *${ctx.prefix}botprofile pp remove* — Remove current profile picture`,
			)
			return
		}

		try {
			if (sub === "bio" || sub === "about") {
				if (!payloadText) {
					await ctx.reply(
						`❌ Provide the new bio text.\nExample: *${ctx.prefix}botprofile bio Sleeping in Abydos~*`,
					)
					return
				}
				await ctx.sock.updateProfileStatus(payloadText)
				await ctx.reply(`✅ *Bot About/Bio updated:*\n_${payloadText}_`)
				return
			}

			if (sub === "name") {
				if (!payloadText) {
					await ctx.reply(
						`❌ Provide the new display name.\nExample: *${ctx.prefix}botprofile name Hoshino Bot*`,
					)
					return
				}
				await ctx.sock.updateProfileName(payloadText)
				await ctx.reply(`✅ *Bot profile name updated:* *${payloadText}*`)
				return
			}

			const meRaw = ctx.sock.authState?.creds?.me?.id || ctx.sock.user?.id || ""
			const meJid = meRaw ? jidNormalizedUser(meRaw) : ""
			if (!meJid) {
				await ctx.reply("❌ Unable to determine authenticated bot JID.")
				return
			}

			if (payloadText.toLowerCase() === "remove") {
				await ctx.sock.removeProfilePicture(meJid)
				await ctx.reply("✅ *Bot profile picture removed.*")
				return
			}

			const source = await resolveSourceMedia(ctx, ["image"])
			if (!source) {
				await ctx.reply(
					`❌ Attach or reply to an image to set the bot profile picture.\nExample: Reply to a photo with *${ctx.prefix}botprofile pp*`,
				)
				return
			}

			await ctx.sock.updateProfilePicture(meJid, source.buffer)
			await ctx.reply("✅ *Bot profile picture updated successfully.*")
		} catch (error) {
			logger.error(
				"/commands/owner/botprofile.ts",
				`Bot profile update failed: ${error}`,
			)
			await ctx.reply(`❌ Failed updating bot profile: ${error}`)
		}
	},
}

export default command
