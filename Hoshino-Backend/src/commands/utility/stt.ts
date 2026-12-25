import type { CommandContext, ICommand } from "@customTypes/command"
import { resolveAiMediaAttachments } from "@modules/baileys/utils/stickerMediaHelper"
import { runGeminiTask } from "@utils/ai"
import { logger } from "@utils/logger"

const STT_SYSTEM_PROMPT = [
	"You are an accurate speech-to-text transcription assistant.",
	"Transcribe the spoken audio verbatim in its original spoken language.",
	"Use clean punctuation and paragraphs. Do not translate, summarize, or add commentary.",
	"If the audio contains no clear speech, reply briefly stating that no intelligible speech was detected.",
].join("\n")

const command: ICommand = {
	name: ["stt", "transcribe", "transkrip"],
	category: "utility",
	description:
		"Transcribe a replied or attached WhatsApp voice note / audio message to text via Gemini",
	usage: ["stt (replying to voice note or audio)"],
	allowedMediaTypes: ["text", "audio"],
	executionTimeout: 75_000,
	execute: async (_args: string[], ctx: CommandContext) => {
		try {
			const { attachments } = await resolveAiMediaAttachments(ctx)
			const audioAttachments = attachments.filter((a) =>
				a.mimeType.startsWith("audio/"),
			)

			if (audioAttachments.length === 0) {
				await ctx.reply(
					`🎙️ *Speech-to-Text (Transcribe)*\n\n` +
						`Reply to a voice note or audio message and send:\n` +
						`• *${ctx.prefix}${ctx.commandName}*`,
				)
				return
			}

			const transcript = await runGeminiTask(
				STT_SYSTEM_PROMPT,
				"Transcribe this audio recording verbatim.",
				audioAttachments,
			)
			await ctx.reply(`🎙️ *Audio Transcript*\n\n${transcript.trim()}`)
		} catch (error) {
			logger.error("/commands/utility/stt.ts", `STT failed: ${error}`)
			await ctx.reply("⚠️ Failed to transcribe audio.")
		}
	},
}

export default command
