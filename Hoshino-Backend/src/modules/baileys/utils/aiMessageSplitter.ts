import type { WAMessage, WASocket } from "baileys"

const DEFAULT_MAX_TOTAL_DELAY_MS = 6_000
const MIN_BUBBLE_DELAY_MS = 700
const MAX_BUBBLE_DELAY_MS = 2_500
const BASE_DELAY_MS = 500
const MS_PER_CHAR = 18

const PROTECTED_ABBREVIATIONS = [
	"dr",
	"mr",
	"mrs",
	"ms",
	"prof",
	"dll",
	"dsb",
	"dst",
	"dkk",
	"no",
	"lv",
	"rp",
	"vs",
	"etc",
	"tgl",
	"hlm",
	"pt",
	"cv",
]

export interface SplitBubbleOptions {
	enabled?: boolean
	maxBubbles?: number
}

/**
 * Splits an AI reply into human-like WhatsApp message bubbles safely.
 * Protects fenced code blocks, bullet lists, ellipsis (`...`), abbreviations,
 * decimals, and URLs. Prefers explicit `|||` delimiters emitted by the model.
 */
export function splitAiReplyIntoBubbles(
	rawText: string,
	options?: SplitBubbleOptions,
): string[] {
	const normalized = rawText.replace(/\r\n/g, "\n").trim()
	if (!normalized) return []

	const maxBubbles = Math.max(1, Math.min(5, options?.maxBubbles ?? 3))
	if (!options?.enabled || maxBubbles <= 1) {
		return [
			normalized
				.replace(/\s*\|\|\|\s*/g, "\n\n")
				.replace(/\n{3,}/g, "\n\n")
				.trim(),
		].filter(Boolean)
	}

	// Keep code blocks and multi-line structured lists intact as a single bubble
	const hasCodeBlock = normalized.includes("```")
	const bulletLineCount = (normalized.match(/^\s*(?:[-*•]|\d+\.)\s+/gm) || [])
		.length
	if (hasCodeBlock || bulletLineCount >= 2) {
		return [normalized.replace(/\s*\|\|\|\s*/g, "\n\n").trim()].filter(Boolean)
	}

	let parts: string[]
	if (normalized.includes("|||")) {
		parts = normalized
			.split(/\s*\|\|\|\s*/)
			.map((p) => p.trim())
			.filter(Boolean)
	} else {
		parts = splitSafeSentences(normalized)
	}

	if (parts.length <= 1) {
		return parts.length === 1 ? parts : [normalized]
	}

	// Merge overflow into the final bubble so groups never get flooded
	if (parts.length > maxBubbles) {
		const head = parts.slice(0, maxBubbles - 1)
		const tail = parts.slice(maxBubbles - 1).join(" ")
		parts = [...head, tail.trim()].filter(Boolean)
	}

	return parts
}

function splitSafeSentences(text: string): string[] {
	const results: string[] = []
	let bufferStart = 0

	for (let i = 0; i < text.length; i++) {
		const ch = text[i]
		if (ch !== "." && ch !== "!" && ch !== "?") continue

		// Skip ellipsis ("..." or "..") and repeated punctuation
		if (text[i + 1] === ch || text[i - 1] === ch) continue

		// Require whitespace followed by an uppercase letter / opening quote
		const nextChar = text[i + 1]
		if (!nextChar || !/\s/.test(nextChar)) continue

		let lookahead = i + 1
		while (lookahead < text.length && /\s/.test(text[lookahead] ?? "")) {
			lookahead++
		}
		const afterSpace = text[lookahead]
		if (!afterSpace || !/[A-Z"“'(*_]/.test(afterSpace)) continue

		// Guard against decimals or numeric lists (e.g. "3. 1" or "v1.2")
		const prevChar = text[i - 1] ?? ""
		if (ch === "." && /\d/.test(prevChar)) {
			const beforeToken = text.slice(bufferStart, i).trim().split(/\s+/).pop()
			if (!beforeToken || /^\d+$/.test(beforeToken)) continue
		}

		// Guard against common Indonesian/English abbreviations before "."
		if (ch === ".") {
			const segmentBefore = text.slice(bufferStart, i)
			const lastWord = (segmentBefore.split(/[\s([{"'“]+/).pop() || "")
				.toLowerCase()
				.replace(/[^a-z.]/g, "")
			if (
				PROTECTED_ABBREVIATIONS.includes(lastWord) ||
				lastWord.length === 1 ||
				lastWord.includes(".")
			) {
				continue
			}
		}

		const chunk = text.slice(bufferStart, i + 1).trim()
		if (chunk.length >= 2) {
			results.push(chunk)
			bufferStart = lookahead
			i = lookahead - 1
		}
	}

	const remainder = text.slice(bufferStart).trim()
	if (remainder) {
		results.push(remainder)
	}
	return results
}

/**
 * Calculates a realistic clamped typing delay per bubble while honoring the
 * overall reply delay budget so multi-bubble messages stay responsive.
 */
export function calculateBubbleTypingDelayMs(
	text: string,
	remainingBudgetMs = DEFAULT_MAX_TOTAL_DELAY_MS,
): number {
	if (remainingBudgetMs <= 0) return 0
	const raw = BASE_DELAY_MS + text.length * MS_PER_CHAR
	const clamped = Math.max(
		MIN_BUBBLE_DELAY_MS,
		Math.min(MAX_BUBBLE_DELAY_MS, raw),
	)
	return Math.min(clamped, remainingBudgetMs)
}

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms))
}

export interface SendSplitAiRepliesParams {
	sock: WASocket
	jid: string
	quotedMsg: WAMessage
	bubbles: string[]
	typingIndicator?: boolean
	maxTotalDelayMs?: number
	sleepImpl?: (ms: number) => Promise<void>
	onBubbleSent?: (sent: WAMessage, text: string, index: number) => Promise<void>
}

/**
 * Sends one or more chat bubbles sequentially with clamped `composing` presence
 * delays. Only the first bubble quotes the user's trigger message.
 */
export async function sendSplitAiReplies(
	params: SendSplitAiRepliesParams,
): Promise<WAMessage[]> {
	const {
		sock,
		jid,
		quotedMsg,
		bubbles,
		typingIndicator = true,
		maxTotalDelayMs = DEFAULT_MAX_TOTAL_DELAY_MS,
		sleepImpl = sleep,
		onBubbleSent,
	} = params

	const cleanBubbles = bubbles.map((b) => b.trim()).filter(Boolean)
	if (cleanBubbles.length === 0) return []

	const sentMessages: WAMessage[] = []
	let remainingBudget = maxTotalDelayMs

	try {
		for (let i = 0; i < cleanBubbles.length; i++) {
			const bubbleText = cleanBubbles[i] as string
			const delayMs =
				cleanBubbles.length > 1 || typingIndicator
					? calculateBubbleTypingDelayMs(bubbleText, remainingBudget)
					: 0

			if (delayMs > 0) {
				if (typingIndicator) {
					await sock.sendPresenceUpdate("composing", jid).catch(() => {})
				}
				await sleepImpl(delayMs)
				remainingBudget -= delayMs
			}

			const sendOpts = i === 0 ? { quoted: quotedMsg } : undefined
			const sent = await sock.sendMessage(jid, { text: bubbleText }, sendOpts)
			if (sent) {
				sentMessages.push(sent)
				if (onBubbleSent) {
					await onBubbleSent(sent, bubbleText, i).catch(() => {})
				}
			}
		}
	} finally {
		if (typingIndicator) {
			await sock.sendPresenceUpdate("paused", jid).catch(() => {})
		}
	}

	return sentMessages
}
