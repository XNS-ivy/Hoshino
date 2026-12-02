import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { resolveSourceMedia } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"
import { convertStickerWebpToMp4, convertToVideoNote } from "@utils/media"

const command: ICommand = {
	name: ["toptv", "ptv", "videonote"],
	category: "utility",
	description:
		"Convert a video or animated sticker into a circular WhatsApp Video Note (PTV)",
	usage: [
		"toptv (send/reply video or animated sticker)",
		"ptv (replying to video)",
	],
	allowedMediaTypes: ["video", "document", "text"],
	executionTimeout: 60_000,
	execute: async (_args: string[], ctx: CommandContext) => {
		const source = await resolveSourceMedia(ctx, [
			"video",
			"sticker",
			"document",
		])

		if (!source) {
			await ctx.reply(
				`❌ Send or reply to a video or animated sticker using *${ctx.prefix}${ctx.commandName}*!`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Rendering square 512x512 WhatsApp Video Note...*",
		)

		try {
			let videoSourceBuffer = source.buffer

			if (source.kind === "sticker") {
				const audioBuf = source.stickerTarget?.downloadAudioBuffer
					? await source.stickerTarget.downloadAudioBuffer()
					: null
				const converted = await convertStickerWebpToMp4(source.buffer, audioBuf)
				if (!converted.isAnimated && !converted.hasAudio) {
					await progress.fail(
						"❌ Cannot convert a static sticker into a circular Video Note.",
					)
					return
				}
				videoSourceBuffer = converted.buffer
			}

			const ptvMp4 = await convertToVideoNote(videoSourceBuffer, 60)

			await ctx.sock.sendMessage(
				ctx.jid,
				{
					video: ptvMp4,
					ptv: true,
					mimetype: "video/mp4",
				},
				{ quoted: ctx.rawMsg },
			)
			await progress.complete("✅ *Circular Video Note sent.*")
		} catch (error) {
			logger.error(
				"/commands/utility/toptv.ts",
				`Video Note encoding failed: ${error}`,
			)
			await progress.fail(`❌ Failed to create Video Note: ${error}`)
		}
	},
}

export default command
