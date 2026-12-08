import type { ComposerMessageType } from "../../types"

export const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"]

export const ACCEPT_BY_MODE: Partial<Record<ComposerMessageType, string>> = {
	image: "image/*",
	video: "video/*,image/gif,.gif",
	document: "*/*",
	sticker: "image/*,video/*,.gif,.webp",
	audio: "audio/*,.ogg,.opus,.mp3,.wav,.m4a,.webm",
}

/** Parses stringified or object message content safely into a plain dictionary. */
export function parseContentObject(content: unknown): Record<string, unknown> {
	if (!content) return {}
	if (typeof content === "string") {
		try {
			const parsed = JSON.parse(content)
			return parsed && typeof parsed === "object"
				? (parsed as Record<string, unknown>)
				: {}
		} catch {
			return {}
		}
	}
	if (typeof content === "object" && content !== null) {
		return content as Record<string, unknown>
	}
	return {}
}

/** Extracts displayable body, caption, or poll/event name text from a message payload. */
export function getContentText(content: unknown): string {
	if (!content) return ""
	if (typeof content === "string") {
		const parsed = parseContentObject(content)
		if (Object.keys(parsed).length > 0) {
			return String(parsed.text || parsed.caption || parsed.name || "")
		}
		return content
	}
	const obj = parseContentObject(content)
	return String(obj.text || obj.caption || obj.name || "")
}

/** Extracts a string field from parsed message content metadata. */
export function getMediaField(content: unknown, field: string): string {
	const obj = parseContentObject(content)
	return String(obj[field] || "")
}

/** Extracts non-empty poll option labels from a poll message payload. */
export function getPollOptions(content: unknown): string[] {
	const obj = parseContentObject(content)
	if (!Array.isArray(obj.options)) return []
	return obj.options.map((item) => String(item || "")).filter(Boolean)
}

/** Returns quoted reply context metadata if embedded in the message content. */
export function getQuotedObj(
	content: unknown,
): { id?: string; text?: string; participant?: string } | null {
	const obj = parseContentObject(content)
	if (obj.quoted && typeof obj.quoted === "object") {
		return obj.quoted as { id?: string; text?: string; participant?: string }
	}
	return null
}

/** Aggregates per-emoji reaction counts from a WhatsApp message reaction map. */
export function groupReactions(
	contentObj: Record<string, unknown>,
): Array<{ emoji: string; count: number }> {
	const raw = contentObj.reactions
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return []
	const counts = new Map<string, number>()
	for (const val of Object.values(raw as Record<string, unknown>)) {
		if (typeof val === "string" && val) {
			counts.set(val, (counts.get(val) || 0) + 1)
		}
	}
	return Array.from(counts.entries()).map(([emoji, count]) => ({ emoji, count }))
}

/** Formats recording timer seconds into mm:ss display strings. */
export function formatDuration(sec: number): string {
	const mins = Math.floor(sec / 60)
	const rem = sec % 60
	return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`
}
