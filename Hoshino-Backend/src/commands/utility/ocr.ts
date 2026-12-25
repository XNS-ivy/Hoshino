import type { CommandContext, ICommand } from "@customTypes/command"
import { resolveAiMediaAttachments } from "@modules/baileys/utils/stickerMediaHelper"
import { runGeminiTask } from "@utils/ai"
import { logger } from "@utils/logger"

const OCR_SYSTEM_PROMPT = [
	"You are a precise OCR text-extraction engine.",
	"Extract all visible readable text from the provided image(s) faithfully, preserving line breaks and structure.",
	"Do not translate, summarize, or add commentary beyond the extracted text.",
	"If no readable text is present, reply briefly stating that no text was found.",
].join("\n")

const command: ICommand = {
	name: ["ocr", "readtext", "bacateks"],
	category: "utility",
	description:
		"Extract readable text from a replied or attached image or sticker using Gemini OCR",
	usage: ["ocr (replying to image or sticker)"],
	allowedMediaTypes: ["text", "image", "sticker"],
	executionTimeout: 60_000,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			const { attachments } = await resolveAiMediaAttachments(ctx)
			const imageAttachments = attachments.filter((a) =>
				a.mimeType.startsWith("image/"),
			)

			if (imageAttachments.length === 0) {
				await ctx.reply(
					`🔍 *OCR Text Extractor*\n\n` +
						`Reply to (or attach) an image or sticker and send:\n` +
						`• *${ctx.prefix}${ctx.commandName}*`,
				)
				return
			}

			const extracted = await runGeminiTask(
				OCR_SYSTEM_PROMPT,
				"Extract all readable text from this image.",
				imageAttachments,
			)
			await ctx.reply(`🔍 *Extracted Text*\n\n${extracted.trim()}`)
		} catch (error) {
			logger.error("/commands/utility/ocr.ts", `OCR failed: ${error}`)
			await ctx.reply("⚠️ Failed to extract text from image.")
		}
	},
}

export default command
