import type { CommandContext, ICommand } from "@customTypes/command"
import { isExpectedUnavailableMediaError } from "@modules/baileys/socket"
import { resolveDownloadableMediaMessage } from "@modules/baileys/utils/soundSticker"
import { logger } from "@utils/logger"
import {
	getWebpDimensions,
	isAnimatedWebpBuffer,
	makeAnimatedSticker,
	makeSticker,
	parseStickerOptions,
} from "@utils/sticker"
import { downloadMediaMessage, type proto, type WAMessage } from "baileys"

const command: ICommand = {
	name: ["sticker", "s", "stiker", "stc"],
	category: "utility",
	description: "Convert photo/image/video/GIF into a WhatsApp sticker",
	usage: [
		"sticker",
		"sticker crop",
		"sticker crop hq",
		"sticker cover",
		"sticker fps15 15s",
		"sticker PackName | AuthorName",
	],
	allowedMediaTypes: ["image", "video", "document", "text"],
	executionTimeout: 120_000,
	execute: async (args: string[], ctx: CommandContext) => {
		try {
			const quoted = await ctx.getQuotedMessage()
			let targetMsg:
				| WAMessage
				| { key: WAMessage["key"]; message: WAMessage["message"] }
				| null = null
			let isAnimated = false

			if (ctx.messageType === "image") {
				targetMsg = ctx.rawMsg
			} else if (ctx.messageType === "video") {
				targetMsg = ctx.rawMsg
				isAnimated = true
			} else if (ctx.messageType === "document") {
				const doc = ctx.rawMsg.message?.documentMessage
				const mime = doc?.mimetype || ""
				if (mime.startsWith("video/") || mime === "image/gif") {
					isAnimated = true
				}
				targetMsg = ctx.rawMsg
			} else if (quoted?.rawQuoted) {
				targetMsg = {
					key: quoted.key,
					message: quoted.rawQuoted as proto.IMessage,
				}
				if (quoted.message?.videoMessage) {
					isAnimated = true
				}
				if (quoted.message?.documentMessage) {
					const doc = quoted.message.documentMessage
					const mime = doc?.mimetype || ""
					if (mime.startsWith("video/") || mime === "image/gif") {
						isAnimated = true
					}
				}
			}

			if (!targetMsg) {
				await ctx.reply(
					`❌ Send or reply to an image/video/GIF with *${ctx.prefix}sticker* to convert it into a sticker!\n\n💡 *Available Options:*\n• *crop* - Crop into a 1:1 square\n• *hq / lq* - High quality / Low quality\n• *cover / fill / contain* - Image fit mode\n• *fps8 / fps12 / fps15 / fps24* - Animated frame rate\n• *1s–30s* (e.g. *5s / 10s / 15s / 30s*) - Max animation duration (up to 30s, <= 950 KB WebP)\n• *PackName | AuthorName* - Custom EXIF Metadata`,
				)
				return
			}

			const resolvedMedia = resolveDownloadableMediaMessage(
				targetMsg as WAMessage,
			)
			if (!resolvedMedia) {
				await ctx.reply(
					`❌ This message does not contain downloadable media. If you replied to an album, please reply to a single photo or video inside it.`,
				)
				return
			}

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
				await ctx.reply("❌ Failed to download media buffer from message.")
				return
			}

			const stickerOpt = parseStickerOptions(args)

			const stickerBuffer = isAnimated
				? await makeAnimatedSticker(mediaBuffer, stickerOpt)
				: await makeSticker(mediaBuffer, stickerOpt)

			if (!stickerBuffer || stickerBuffer.length === 0) {
				await ctx.reply("❌ Failed to generate sticker WebP buffer.")
				return
			}

			const isAnimatedOutput = isAnimated && isAnimatedWebpBuffer(stickerBuffer)
			const { width, height } = getWebpDimensions(stickerBuffer)
			logger.info(
				"/commands/utility/sticker.ts",
				`Sending ${isAnimatedOutput ? "animated" : "static"} sticker (${(stickerBuffer.length / 1024).toFixed(1)} KB, ${width}x${height}) to ${ctx.jid}`,
			)
			await ctx.sock.sendMessage(
				ctx.jid,
				{
					sticker: stickerBuffer,
					...(isAnimatedOutput ? { isAnimated: true } : {}),
					width,
					height,
				},
				{ quoted: ctx.rawMsg },
			)
		} catch (error) {
			if (isExpectedUnavailableMediaError(error)) {
				logger.warn(
					"/commands/utility/sticker.ts",
					`Unavailable media for sticker request by ${ctx.senderJid}: ${error}`,
				)
				await ctx.reply(
					"❌ Media is no longer available or cannot be downloaded. Please resend the image/video and try again.",
				)
				return
			}
			logger.error(
				"/commands/utility/sticker.ts",
				`Failed to create sticker for ${ctx.senderJid}`,
				error,
			)
			await ctx.reply(`❌ Failed to create sticker: ${error}`)
		}
	},
}

export default command
