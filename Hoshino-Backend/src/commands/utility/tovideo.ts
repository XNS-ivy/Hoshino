import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { resolveQuotedSticker } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"
import { convertStickerWebpToMp4 } from "@utils/media"

const command: ICommand = {
	name: ["tovideo", "tomp4", "togif"],
	category: "utility",
	description:
		"Convert a replied animated sticker or Sound Sticker into an MP4 video/GIF (preserving audio)",
	usage: [
		"tovideo (replying to animated or sound sticker)",
		"tomp4 (replying to animated or sound sticker)",
		"togif (replying to animated sticker)",
	],
	textOnly: true,
	executionTimeout: 90_000,
	execute: async (_args: string[], ctx: CommandContext) => {
		const sticker = await resolveQuotedSticker(ctx)
		if (!sticker) {
			await ctx.reply(
				`❌ Please reply to an animated sticker or Sound Sticker!\n\nExample: Reply to a sticker and type *${ctx.prefix}${ctx.commandName}*`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Converting sticker to MP4 video...*",
		)

		try {
			const audioBuf = sticker.audioMessage
				? await sticker.downloadAudioBuffer()
				: null

			const result = await convertStickerWebpToMp4(sticker.buffer, audioBuf)

			if (!result.isAnimated && !result.hasAudio) {
				await ctx.sock.sendMessage(
					ctx.jid,
					{
						image: result.buffer,
						caption:
							"ℹ️ *This sticker is static (no animation or audio) — exported as PNG image.*",
						mimetype: "image/png",
					},
					{ quoted: ctx.rawMsg },
				)
				await progress.complete("✅ *Static sticker exported as PNG.*")
				return
			}

			const asGif =
				ctx.commandName.toLowerCase() === "togif" && !result.hasAudio
			await ctx.sock.sendMessage(
				ctx.jid,
				{
					video: result.buffer,
					mimetype: "video/mp4",
					gifPlayback: asGif || !result.hasAudio,
					caption: result.hasAudio
						? "🔊 *Sound Sticker converted to MP4 video with audio.*"
						: "🎞️ *Animated sticker converted to MP4.*",
				},
				{ quoted: ctx.rawMsg },
			)
			await progress.complete(
				result.hasAudio
					? "✅ *Sound Sticker exported as MP4 with audio.*"
					: "✅ *Sticker converted to MP4.*",
			)
		} catch (error) {
			logger.error(
				"/commands/utility/tovideo.ts",
				`Sticker video conversion error: ${error}`,
			)
			await progress.fail(
				"❌ Failed to convert sticker to video. Please try another sticker.",
			)
		}
	},
}

export default command
