import type { MessageRecord } from "@repositories/message.repository"
import type { CrashEventRecord, CrashIssueRecord } from "@services/crashlytics"
import type { LocalLlmMessage } from "@utils/localLlm"
import { redactSensitiveText } from "@utils/logger"

export interface ChatUnreadSummaryResult {
	summary: string
	keyTopics: string[]
	actionItems: string[]
	analyzedCount: number
	unreadCount: number
	model: string
	durationMs: number
	privacyNotice: string
}

export interface CrashTriageResult {
	rootCause: string
	impactedModule: string
	severityAssessment: string
	suggestedFix: string
	confidence: "high" | "medium" | "low"
	model: string
	durationMs: number
	privacyNotice: string
}

const MAX_CHAT_PROMPT_CHARS = 5500
const MAX_STACK_LINES = 18
const MAX_BREADCRUMBS = 8
const PRIVACY_NOTICE =
	"Processed locally on loopback inference endpoint — zero external cloud upload."

/**
 * Extracts a compact, human-readable text preview from stored WhatsApp message JSONB payloads.
 */
export function extractMessageSnippet(
	msg: Pick<MessageRecord, "messageType" | "content">,
): string {
	const content = msg.content ?? {}
	const candidates = [
		content.text,
		content.caption,
		content.title,
		content.fileName,
		content.pollName,
		content.name,
	]
	for (const candidate of candidates) {
		if (typeof candidate === "string" && candidate.trim()) {
			return candidate.trim().replace(/\s+/g, " ").slice(0, 220)
		}
	}
	return `[${msg.messageType} message]`
}

function formatSenderLabel(msg: MessageRecord): string {
	if (msg.fromMe) return "Agent"
	if (msg.pushName?.trim()) return msg.pushName.trim().slice(0, 28)
	if (msg.sender?.trim()) {
		const raw = msg.sender.split("@")[0] ?? msg.sender
		return raw.length > 6 ? `User..${raw.slice(-4)}` : raw
	}
	return "Member"
}

/**
 * Builds compact on-device chat summarization messages bounded for 0.5B-3B small LLMs.
 */
export function formatChatDigestMessages(
	chatName: string,
	unreadCount: number,
	messages: MessageRecord[],
): { messages: LocalLlmMessage[]; analyzedCount: number } {
	const recent = messages.slice(-40)
	const lines: string[] = []
	let totalChars = 0

	for (const msg of recent) {
		const snippet = redactSensitiveText(extractMessageSnippet(msg))
		const line = `- ${formatSenderLabel(msg)}: ${snippet}`
		if (totalChars + line.length > MAX_CHAT_PROMPT_CHARS && lines.length > 0) {
			break
		}
		lines.push(line)
		totalChars += line.length + 1
	}

	const systemPrompt = [
		"You summarize WhatsApp messages privately on-device.",
		"Return valid JSON only with exact keys:",
		'{"summary":"2-3 sentence concise recap matching the conversation language","keyTopics":["topic 1","topic 2"],"actionItems":["action if any"]}',
		"Keep lists short (max 4 items each). Never invent facts missing from the logs.",
	].join(" ")

	const userPrompt = [
		`Chat: ${chatName}`,
		`Unread count: ${unreadCount}`,
		`Messages (${lines.length} shown):`,
		...lines,
	].join("\n")

	return {
		messages: [
			{ role: "system", content: systemPrompt },
			{ role: "user", content: userPrompt },
		],
		analyzedCount: lines.length,
	}
}

/**
 * Extracts a JSON object embedded anywhere in small-LLM output (raw or fenced Markdown).
 */
function tryExtractJsonObject(rawText: string): Record<string, unknown> | null {
	const trimmed = rawText.trim()
	const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)
	const candidate = (fencedMatch?.[1] ?? trimmed).trim()

	try {
		const parsed = JSON.parse(candidate)
		if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
			return parsed as Record<string, unknown>
		}
	} catch {
		const firstBrace = candidate.indexOf("{")
		const lastBrace = candidate.lastIndexOf("}")
		if (firstBrace !== -1 && lastBrace > firstBrace) {
			try {
				const sliced = JSON.parse(candidate.slice(firstBrace, lastBrace + 1))
				if (sliced && typeof sliced === "object" && !Array.isArray(sliced)) {
					return sliced as Record<string, unknown>
				}
			} catch {
				return null
			}
		}
	}
	return null
}

function normalizeStringList(raw: unknown, maxItems = 4): string[] {
	if (!Array.isArray(raw)) return []
	return raw
		.filter(
			(item): item is string =>
				typeof item === "string" && item.trim().length > 0,
		)
		.map((item) => item.trim())
		.slice(0, maxItems)
}

/**
 * Parses small-LLM chat summary output gracefully whether structured JSON or plain prose is returned.
 */
export function parseChatDigestResponse(
	rawText: string,
	analyzedCount: number,
	unreadCount: number,
	model: string,
	durationMs: number,
): ChatUnreadSummaryResult {
	const json = tryExtractJsonObject(rawText)
	if (json) {
		const summary =
			typeof json.summary === "string" && json.summary.trim()
				? json.summary.trim()
				: rawText.trim()
		return {
			summary,
			keyTopics: normalizeStringList(json.keyTopics),
			actionItems: normalizeStringList(json.actionItems),
			analyzedCount,
			unreadCount,
			model,
			durationMs,
			privacyNotice: PRIVACY_NOTICE,
		}
	}

	return {
		summary: rawText.trim(),
		keyTopics: [],
		actionItems: [],
		analyzedCount,
		unreadCount,
		model,
		durationMs,
		privacyNotice: PRIVACY_NOTICE,
	}
}

/**
 * Builds privacy-redacted Crashlytics prompt payload from issue summary, stack trace, and recent breadcrumbs.
 */
export function formatCrashTriageMessages(
	issue: CrashIssueRecord,
	latestEvent: CrashEventRecord | null,
): LocalLlmMessage[] {
	const rawStack = latestEvent?.stack || issue.sampleStack || ""
	const stackPreview = redactSensitiveText(
		rawStack.split("\n").slice(0, MAX_STACK_LINES).join("\n"),
	)
	const rawBreadcrumbs = latestEvent?.breadcrumbs?.slice(-MAX_BREADCRUMBS) ?? []
	const crumbLines = rawBreadcrumbs.map(
		(c) =>
			`[${c.level}] ${c.source}: ${redactSensitiveText(c.message).slice(0, 140)}`,
	)

	const systemPrompt = [
		"You triage Node/Bun/TypeScript and WhatsApp Baileys runtime crashes concisely.",
		"Return valid JSON only with exact keys:",
		'{"rootCause":"1-2 sentence likely cause","impactedModule":"file or module path","severityAssessment":"impact level and risk","suggestedFix":"1-2 concrete remediation steps","confidence":"high|medium|low"}',
	].join(" ")

	const userPrompt = [
		`Issue #${issue.id} (${issue.platform} / ${issue.severity}, occurrences: ${issue.occurrenceCount})`,
		`Error: ${issue.errorName}: ${redactSensitiveText(issue.message)}`,
		`Source: ${issue.source}`,
		stackPreview ? `Stack Trace:\n${stackPreview}` : "Stack Trace: (none)",
		crumbLines.length > 0
			? `Recent Breadcrumbs:\n${crumbLines.join("\n")}`
			: "",
	]
		.filter(Boolean)
		.join("\n\n")

	return [
		{ role: "system", content: systemPrompt },
		{ role: "user", content: userPrompt },
	]
}

/**
 * Parses small-LLM crash triage output into normalized UI card fields.
 */
export function parseCrashTriageResponse(
	rawText: string,
	model: string,
	durationMs: number,
	fallbackSource: string,
): CrashTriageResult {
	const json = tryExtractJsonObject(rawText)
	if (json) {
		const rawConf =
			typeof json.confidence === "string"
				? json.confidence.toLowerCase().trim()
				: ""
		const confidence: "high" | "medium" | "low" =
			rawConf === "high" || rawConf === "low" ? rawConf : "medium"
		return {
			rootCause:
				typeof json.rootCause === "string" && json.rootCause.trim()
					? json.rootCause.trim()
					: rawText.trim(),
			impactedModule:
				typeof json.impactedModule === "string" && json.impactedModule.trim()
					? json.impactedModule.trim()
					: fallbackSource,
			severityAssessment:
				typeof json.severityAssessment === "string" &&
				json.severityAssessment.trim()
					? json.severityAssessment.trim()
					: "Review occurrence trend and affected endpoint",
			suggestedFix:
				typeof json.suggestedFix === "string" && json.suggestedFix.trim()
					? json.suggestedFix.trim()
					: "Inspect stack frames around the source module and add defensive validation.",
			confidence,
			model,
			durationMs,
			privacyNotice: PRIVACY_NOTICE,
		}
	}

	return {
		rootCause: rawText.trim(),
		impactedModule: fallbackSource,
		severityAssessment: "Unstructured local model response — review details",
		suggestedFix: "Inspect stack frames and recent breadcrumbs listed below.",
		confidence: "low",
		model,
		durationMs,
		privacyNotice: PRIVACY_NOTICE,
	}
}
