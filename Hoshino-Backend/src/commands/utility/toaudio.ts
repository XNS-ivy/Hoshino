import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { resolveSourceMedia } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"
import { convertToMp3 } from "@utils/media"

const command: ICommand = {
	name: ["toaudio", "tomp3", "extractaudio"],
	category: "utility",
	description:
		"Extract audio as an MP3 file from a video, Video Note, Voice Note, or Sound Sticker",
	usage: [
		"toaudio (send/reply video or sound sticker)",
		"tomp3 (replying to video or voice note)",
	],
	allowedMediaTypes: ["video", "audio", "document", "text"],
	executionTimeout: 60_000,
	execute: async (_args: string[], ctx: CommandContext) => {
		const source = await resolveSourceMedia(ctx, [
			"video",
			"audio",
			"sticker",
			"document",
		])

		if (!source) {
			await ctx.reply(
				`❌ Send or reply to a video, Voice Note, or Sound Sticker using *${ctx.prefix}${ctx.commandName}*!`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Extracting audio stream as MP3...*",
		)

		try {
			let rawInputBuffer: Buffer | null = source.buffer
			if (source.kind === "sticker") {
				rawInputBuffer = source.stickerTarget?.downloadAudioBuffer
					? await source.stickerTarget.downloadAudioBuffer()
					: null
				if (!rawInputBuffer) {
					await progress.fail(
						"❌ That sticker does not contain an embedded Sound Sticker audio track.",
					)
					return
				}
			}

			const mp3Buffer = await convertToMp3(rawInputBuffer)
			await ctx.sock.sendMessage(
				ctx.jid,
				{
					audio: mp3Buffer,
					mimetype: "audio/mpeg",
					ptt: false,
					fileName: `hoshino_audio_${Date.now()}.mp3`,
				},
				{ quoted: ctx.rawMsg },
			)
			await progress.complete("✅ *Audio extracted and sent as MP3.*")
		} catch (error) {
			logger.error(
				"/commands/utility/toaudio.ts",
				`MP3 conversion failed: ${error}`,
			)
			await progress.fail(`❌ Failed to extract MP3 audio: ${error}`)
		}
	},
}

export default command
