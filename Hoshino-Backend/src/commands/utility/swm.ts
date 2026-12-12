import type { CommandContext, ICommand } from "@customTypes/command"
import { sendSoundSticker } from "@modules/baileys/utils/soundSticker"
import { resolveQuotedSticker } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"
import {
	getWebpDimensions,
	parseStickerOptions,
	writeExif,
} from "@utils/sticker"

const command: ICommand = {
	name: ["swm", "take", "wm", "steal", "renamepack"],
	category: "utility",
	description:
		"Change a WhatsApp sticker's EXIF Pack Name & Author watermark (preserving Sound Sticker audio)",
	usage: [
		"swm PackName | AuthorName (replying to sticker)",
		"take My Pack | Sensei (replying to sticker)",
	],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		const sticker = await resolveQuotedSticker(ctx)
		if (!sticker) {
			await ctx.reply(
				`❌ Reply to the sticker you want to re-tag!\n\n💡 *Usage:*\n• *${ctx.prefix}${ctx.commandName} PackName | AuthorName*`,
			)
			return
		}

		const opt = parseStickerOptions(args)
		if (!opt.packname && !opt.publisher) {
			await ctx.reply(
				`💡 Provide a Pack Name and optional Author!\nExample: *${ctx.prefix}${ctx.commandName} Abydos Pack | Hoshino*`,
			)
			return
		}

		try {
			const taggedSticker = await writeExif(
				sticker.buffer,
				opt.packname || "Hoshino Bot",
				opt.publisher || ctx.pushName || "Sensei",
			)

			if (sticker.audioMessage) {
				const audioBuf = await sticker.downloadAudioBuffer()
				if (audioBuf && audioBuf.length > 0) {
					const seconds = sticker.audioMessage.seconds || 3
					const probedDurationMs = Math.max(200, Math.round(seconds * 1000))
					await sendSoundSticker(ctx.sock, ctx.jid, {
						sticker: taggedSticker,
						audio: audioBuf,
						durationMs: probedDurationMs,
						isAnimated: sticker.isAnimated,
						quoted: ctx.rawMsg,
					})
					return
				}
			}

			// Preserve non-sound static/animated sticker
			const { width, height } = getWebpDimensions(taggedSticker)
			await ctx.sock.sendMessage(
				ctx.jid,
				{
					sticker: taggedSticker,
					...(sticker.isAnimated ? { isAnimated: true } : {}),
					width,
					height,
				},
				{ quoted: ctx.rawMsg },
			)
		} catch (error) {
			logger.error(
				"/commands/utility/swm.ts",
				`Sticker watermark error: ${error}`,
			)
			await ctx.reply(`❌ Failed to rewrite sticker watermark: ${error}`)
		}
	},
}

export default command
