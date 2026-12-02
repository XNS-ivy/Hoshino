import type { CommandContext, ICommand } from "@customTypes/command"
import { createProgressReporter } from "@modules/baileys/utils/progressMessage"
import { publishWhatsAppStory } from "@modules/baileys/utils/socketAutomations"
import { resolveSourceMedia } from "@modules/baileys/utils/stickerMediaHelper"
import { logger } from "@utils/logger"
import type { AnyMessageContent } from "baileys"

const command: ICommand = {
	name: ["story", "poststatus", "wastatus"],
	category: "owner",
	description:
		"Publish a WhatsApp Status (Story) as text, image, video, or audio to all known contacts & owners",
	usage: [
		"story Hello from Hoshino Bot!",
		"story --bg=#0f1420 --font=2 Good morning everyone!",
		"story Caption here (sending/replying image or video)",
	],
	access: "owner",
	allowedMediaTypes: ["text", "image", "video", "audio"],
	executionTimeout: 60_000,
	execute: async (args: string[], ctx: CommandContext) => {
		let rawText = args.join(" ").trim()
		let backgroundColor = "#0f1420"
		let font = 1

		const bgMatch = rawText.match(/(?:^|\s)--bg=(#[0-9a-fA-F]{6,8})(?=\s|$)/)
		if (bgMatch?.[1]) {
			backgroundColor = bgMatch[1]
			rawText = rawText
				.replace(/(?:^|\s)--bg=#[0-9a-fA-F]{6,8}(?=\s|$)/g, " ")
				.trim()
		}

		const fontMatch = rawText.match(/(?:^|\s)--font=(\d+)(?=\s|$)/)
		if (fontMatch?.[1]) {
			font = Number.parseInt(fontMatch[1], 10) || 1
			rawText = rawText.replace(/(?:^|\s)--font=\d+(?=\s|$)/g, " ").trim()
		}

		const media = await resolveSourceMedia(ctx, ["image", "video", "audio"])

		if (!media && !rawText) {
			await ctx.reply(
				`📢 *Publish WhatsApp Status (Story)*\n\n` +
					`💡 *Usage:*\n` +
					`• *${ctx.prefix}${ctx.commandName} <status text>* _(optional \`--bg=#0f1420\` \`--font=2\`)_\n` +
					`• Send or reply to an image, video, or audio with *${ctx.prefix}${ctx.commandName} [caption]*`,
			)
			return
		}

		const progress = await createProgressReporter(
			ctx,
			"⏳ *Publishing WhatsApp Status (Story)...*",
		)

		try {
			let content: AnyMessageContent
			if (media?.kind === "image") {
				content = {
					image: media.buffer,
					caption: rawText || undefined,
				}
			} else if (media?.kind === "video") {
				content = {
					video: media.buffer,
					caption: rawText || undefined,
				}
			} else if (media?.kind === "audio") {
				content = {
					audio: media.buffer,
					mimetype: media.mimetype || "audio/ogg; codecs=opus",
					ptt: true,
				}
			} else {
				content = {
					text: rawText,
				}
			}

			const { recipientCount } = await publishWhatsAppStory(
				ctx.agentId,
				ctx.sock,
				content,
				{
					backgroundColor,
					font,
				},
			)

			await progress.complete(
				`✅ *WhatsApp Status published!* Delivered to *${recipientCount}* known contact(s) & owner(s).`,
			)
		} catch (error) {
			logger.error("/commands/owner/story.ts", `Story publish failed: ${error}`)
			await progress.fail(`❌ Failed publishing WhatsApp Status: ${error}`)
		}
	},
}

export default command
