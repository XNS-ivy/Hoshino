import type { CommandContext, ICommand } from "@customTypes/command"
import { isExpectedUnavailableMediaError } from "@modules/baileys/socket"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import {
	resolveDownloadableMediaMessage,
	sendSoundSticker,
} from "@modules/baileys/utils/soundSticker"
import { logger } from "@utils/logger"
import {
	makeSoundSticker,
	parseStickerOptions,
	SoundStickerConversionError,
} from "@utils/sticker"
import { downloadMediaMessage, type proto, type WAMessage } from "baileys"

type TargetMediaMessage =
	WAMessage | { key: WAMessage["key"]; message: WAMessage["message"] }

async function resolveVideoTarget(
	ctx: CommandContext,
): Promise<TargetMediaMessage | null> {
	if (ctx.messageType === "video") {
		return ctx.rawMsg
	}

	if (ctx.messageType === "document") {
		const mime = ctx.rawMsg.message?.documentMessage?.mimetype || ""
		if (mime.startsWith("video/")) {
			return ctx.rawMsg
		}
	}

	const quoted = await ctx.getQuotedMessage()
	if (!quoted?.rawQuoted) {
		return null
	}

	const isQuotedVideo = Boolean(quoted.message?.videoMessage)
	const isQuotedVideoDoc = Boolean(
		quoted.message?.documentMessage?.mimetype?.startsWith("video/"),
	)

	if (!isQuotedVideo && !isQuotedVideoDoc) {
		return null
	}

	return {
		key: quoted.key,
		message: quoted.rawQuoted as proto.IMessage,
	}
}

const command: ICommand = {
	name: ["soundsticker", "ssticker", "ss", "stikersuara", "stickeraudio"],
	category: "utility",
	description:
		"Convert a video with audio into a native WhatsApp Sound Sticker",
	usage: [
		"soundsticker (send/reply video with audio)",
		"soundsticker crop",
		"soundsticker fps15 10s",
		"soundsticker PackName | AuthorName",
	],
	allowedMediaTypes: ["video", "document", "text"],
	executionTimeout: 120_000,
	execute: async (args: string[], ctx: CommandContext) => {
		try {
			const targetMsg = await resolveVideoTarget(ctx)
			if (!targetMsg) {
				await ctx.reply(
					`❌ Send or reply to a video with audio using *${ctx.prefix}soundsticker* to convert it into a Sound Sticker!\n\n💡 *Available Options:*\n• *crop* - Crop into a 1:1 square\n• *hq / lq* - High quality / Low quality\n• *cover / fill / contain* - Fit mode\n• *fps8 / fps12 / fps15 / fps24* - Frame rate\n• *1s–30s* (e.g. *5s / 10s / 15s / 30s*) - Max duration (up to 30s, <= 950 KB WebP + <= 1 MB audio)\n• *PackName | AuthorName* - Custom EXIF Metadata`,
				)
				return
			}

			const resolvedMedia = resolveDownloadableMediaMessage(
				targetMsg as WAMessage,
			)
			if (!resolvedMedia) {
				await ctx.reply(
					`❌ This message does not contain a downloadable video. If you replied to an album, please reply to a single video inside it.`,
				)
				return
			}

			const progress = await createProgressReporter(
				ctx,
				"⏳ *Converting video to WhatsApp Sound Sticker...*",
			)

			const mediaBuffer = (await downloadMediaMessage(
				resolvedMedia.targetMsg,
				"buffer",
				{},
				{
					logger: { level: "silent" } as unknown as NonNullable<
						Parameters<typeof downloadMediaMessage>[3]
					>["logger"],
					reuploadRequest: ctx.sock.updateMediaMessage,
				},
			)) as Buffer

			if (!mediaBuffer || mediaBuffer.length === 0) {
				await progress.fail("❌ Failed to download video buffer from message.")
				return
			}

			await progress.update(
				"🔊 *Encoding animated WebP + 48kHz Ogg/Opus audio...*",
			)
			const stickerOpt = parseStickerOptions(args)
			const soundSticker = await makeSoundSticker(mediaBuffer, stickerOpt)
			logger.info(
				"/commands/utility/soundsticker.ts",
				`Sending sound sticker (webp=${(soundSticker.sticker.length / 1024).toFixed(1)} KB, audio=${(soundSticker.audio.length / 1024).toFixed(1)} KB, duration=${soundSticker.durationSec.toFixed(2)}s, animated=${soundSticker.isAnimated}) to ${ctx.jid}`,
			)

			await sendSoundSticker(ctx.sock, ctx.jid, {
				sticker: soundSticker.sticker,
				audio: soundSticker.audio,
				durationMs: soundSticker.durationMs,
				isAnimated: soundSticker.isAnimated,
				quoted: ctx.rawMsg,
			})
			await progress.complete("✅ *Sound Sticker sent!*")
		} catch (error) {
			if (error instanceof SoundStickerConversionError) {
				if (error.code === "NO_AUDIO_TRACK") {
					await ctx.reply(
						`❌ That video does not contain an audio track. Use *${ctx.prefix}sticker* for silent animated stickers.`,
					)
					return
				}
				await ctx.reply(`❌ ${error.message}`)
				return
			}

			if (isExpectedUnavailableMediaError(error)) {
				logger.warn(
					"/commands/utility/soundsticker.ts",
					`Unavailable video for sound sticker request by ${ctx.senderJid}: ${error}`,
				)
				await ctx.reply(
					"❌ Video is no longer available or cannot be downloaded. Please resend the video and try again.",
				)
				return
			}

			logger.error(
				"/commands/utility/soundsticker.ts",
				`Failed to create sound sticker: ${error}`,
			)
			await ctx.reply(`❌ Failed to create sound sticker: ${error}`)
		}
	},
}

export default command
