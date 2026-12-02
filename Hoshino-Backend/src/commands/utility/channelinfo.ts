import type { CommandContext, ICommand } from "@customTypes/command"
import {
	formatNewsletterSummary,
	parseNewsletterTarget,
} from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"

const command: ICommand = {
	name: ["channelinfo", "newsletter", "chinfo", "saluran"],
	category: "utility",
	description:
		"Fetch public metadata for a WhatsApp Channel / Newsletter link or @newsletter JID",
	usage: [
		"channelinfo https://whatsapp.com/channel/0029Va...",
		"channelinfo 120363...@newsletter",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const rawInput = args.join(" ").trim()
		const target = parseNewsletterTarget(rawInput)

		if (!target) {
			await ctx.reply(
				`📢 *WhatsApp Channel Lookup*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <channel invite URL or @newsletter JID>*\n\n` +
					`📌 *Examples:*\n` +
					`• *${ctx.prefix}channelinfo https://whatsapp.com/channel/0029Va...*\n` +
					`• *${ctx.prefix}channelinfo 120363123456789012@newsletter*`,
			)
			return
		}

		try {
			const meta = await ctx.getNewsletterMetadata(rawInput)
			if (!meta) {
				await ctx.reply(
					`❌ Could not find metadata for \`${target.key}\`. Ensure the channel link/JID is valid and public.`,
				)
				return
			}

			const { text, imageUrl } = formatNewsletterSummary(meta)
			if (imageUrl) {
				try {
					await ctx.sock.sendMessage(
						ctx.jid,
						{
							image: { url: imageUrl },
							caption: text,
						},
						{ quoted: ctx.rawMsg },
					)
					return
				} catch {
					// Fallback to plain text summary if CDN preview fails
				}
			}

			await ctx.reply(text)
		} catch (error) {
			logger.error(
				"/commands/utility/channelinfo.ts",
				`channelinfo failed: ${error}`,
			)
			await ctx.reply(`❌ Failed fetching Channel info: ${error}`)
		}
	},
}

export default command
