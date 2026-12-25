import type { CommandContext, ICommand } from "@customTypes/command"
import {
	type MessageRecord,
	messageRepository,
} from "@repositories/message.repository"
import { runGeminiTask } from "@utils/ai"
import { logger } from "@utils/logger"

const DEFAULT_SUMMARY_COUNT = 50
const MIN_SUMMARY_COUNT = 10
const MAX_SUMMARY_COUNT = 150
const MAX_TRANSCRIPT_CHARS = 12_000

/**
 * Parses and clamps the requested message count for `.summary`.
 */
export function parseSummaryCount(args: string[]): number {
	const raw = (args[0] || "").trim()
	if (!raw) return DEFAULT_SUMMARY_COUNT
	const parsed = Number.parseInt(raw, 10)
	if (!Number.isFinite(parsed)) return DEFAULT_SUMMARY_COUNT
	return Math.max(MIN_SUMMARY_COUNT, Math.min(MAX_SUMMARY_COUNT, parsed))
}

function extractMessageText(content: unknown): string {
	if (!content) return ""
	if (typeof content === "string") return content.trim()
	if (typeof content === "object") {
		const record = content as Record<string, unknown>
		const candidate = record.text ?? record.caption ?? record.body
		if (typeof candidate === "string") return candidate.trim()
	}
	return ""
}

/**
 * Formats recent database messages into a compact chronological transcript for summarization.
 */
export function formatMessagesForSummary(
	messages: MessageRecord[],
	prefix = ".",
): { transcript: string; usedCount: number } {
	const lines: string[] = []
	for (const msg of messages) {
		const text = extractMessageText(msg.content)
		if (!text) continue
		if (text.startsWith(prefix) && text.length < 40) continue
		const speaker = msg.fromMe
			? "Bot"
			: msg.pushName?.trim() || (msg.sender || "User").split("@")[0] || "User"
		const compact = text.replace(/\s+/g, " ").slice(0, 280)
		lines.push(`${speaker}: ${compact}`)
	}

	let transcript = lines.join("\n")
	if (transcript.length > MAX_TRANSCRIPT_CHARS) {
		transcript = transcript.slice(-MAX_TRANSCRIPT_CHARS)
	}
	return { transcript, usedCount: lines.length }
}

const SUMMARY_SYSTEM_PROMPT = [
	"You are a concise WhatsApp chat summarizer.",
	"Summarize the conversation transcript in the dominant language used in the chat (Indonesian or English).",
	"Format clearly with short bullet points covering:",
	"1. Main topics discussed",
	"2. Decisions, agreements, or key information shared",
	"3. Open questions or action items (if any)",
	"Do not invent facts not present in the transcript. Keep the summary brief and easy to scan on mobile.",
].join("\n")

const command: ICommand = {
	name: ["summary", "rangkum", "tldr"],
	category: "utility",
	description: "Summarize the last N messages in this chat using Google Gemini",
	usage: ["summary", "summary 80", "rangkum 100"],
	textOnly: true,
	executionTimeout: 60_000,
	execute: async (args: string[], ctx: CommandContext) => {
		const count = parseSummaryCount(args)
		try {
			const messages = await messageRepository.getRecentMessagesForChat(
				ctx.agentId,
				ctx.jid,
				count,
			)
			const { transcript, usedCount } = formatMessagesForSummary(
				messages,
				ctx.prefix,
			)

			if (usedCount < 3) {
				await ctx.reply(
					`📭 Not enough text messages to summarize yet (found ${usedCount}).`,
				)
				return
			}

			const prompt = `Summarize these ${usedCount} recent WhatsApp messages:\n\n${transcript}`
			const result = await runGeminiTask(SUMMARY_SYSTEM_PROMPT, prompt)
			await ctx.reply(
				`📝 *Chat Summary* _(last ${usedCount} message(s))_\n\n${result.trim()}`,
			)
		} catch (error) {
			logger.error("/commands/utility/summary.ts", `Summary failed: ${error}`)
			await ctx.reply("⚠️ Failed to summarize chat messages.")
		}
	},
}

export default command
