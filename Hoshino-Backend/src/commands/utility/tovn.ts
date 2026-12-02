import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { resolveSourceMedia } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"
import { convertToVoiceNote } from "@utils/media"
import { getAudioWaveform } from "baileys"

const command: ICommand = {
	name: ["tovn", "ptt", "voicenote"],
	category: "utility",
	description:
		"Convert an audio file, video, or Sound Sticker into a native WhatsApp Voice Note (Ogg/Opus PTT)",
	usage: [
		"tovn (send/reply audio, video, or sound sticker)",
		"ptt (replying to MP3 or video)",
	],
	allowedMediaTypes: ["audio", "video", "document", "text"],
	executionTimeout: 60_000,
	execute: async (_args: string[], ctx: CommandContext) => {
		const source = await resolveSourceMedia(ctx, [
			"audio",
			"video",
			"sticker",
			"document",
		])

		if (!source) {
			await ctx.reply(
				`❌ Send or reply to an audio file, video, or Sound Sticker using *${ctx.prefix}${ctx.commandName}*!`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Encoding Ogg/Opus WhatsApp Voice Note...*",
		)

		try {
			let rawInputBuffer: Buffer | null = source.buffer
			if (source.kind === "sticker") {
				rawInputBuffer = source.stickerTarget?.downloadAudioBuffer
					? await source.stickerTarget.downloadAudioBuffer()
					: null
				if (!rawInputBuffer) {
					await progress.fail(
						"❌ That sticker does not have an embedded Sound Sticker audio track.",
					)
					return
				}
			}

			const { buffer, durationSec } = await convertToVoiceNote(rawInputBuffer)
			const waveform = await getAudioWaveform(buffer).catch(() => undefined)

			await ctx.sock.sendMessage(
				ctx.jid,
				{
					audio: buffer,
					mimetype: "audio/ogg; codecs=opus",
					ptt: true,
					seconds: durationSec,
					...(waveform ? { waveform } : {}),
				},
				{ quoted: ctx.rawMsg },
			)
			await progress.complete("✅ *Voice Note sent.*")
		} catch (error) {
			logger.error(
				"/commands/utility/tovn.ts",
				`Voice Note encoding failed: ${error}`,
			)
			await progress.fail(`❌ Failed to create Voice Note: ${error}`)
		}
	},
}

export default command
