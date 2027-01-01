import { aiConfigRepository } from "@repositories/aiConfig.repository"
import { parseHoshinoAgentResponse } from "@utils/ai"
import {
	executeProviderCompletion,
	fetchModelsFromProvider,
} from "@utils/aiProviders/adapters"
import { getBuiltInProviderSpec } from "@utils/aiProviders/catalog"
import type {
	AiChatMessage,
	AiCompareEntry,
	AiCompletionResult,
	AiModelInfo,
	AiProviderType,
	AiQualityCheckItem,
	AiQualityReport,
	AiSpeedTier,
	AiTestStatus,
} from "@utils/aiProviders/types"
import { resolveEffectiveBaseUrl, completeWithAiRouter } from "./aiRouter"

export function classifySpeedTier(latencyMs: number): AiSpeedTier {
	if (latencyMs < 1500) return "fast"
	if (latencyMs < 4000) return "normal"
	return "slow"
}

export function extractAndValidateJson(raw: string): boolean {
	const cleaned = raw
		.replace(/^```(?:json)?\s*/i, "")
		.replace(/\s*```$/i, "")
		.trim()
	try {
		const parsed = JSON.parse(cleaned) as Record<string, unknown>
		return (
			typeof parsed === "object" &&
			parsed !== null &&
			parsed.ok === true &&
			typeof parsed.student === "string"
		)
	} catch {
		return false
	}
}

/**
 * Fetches live models for a saved provider (or an unsaved draft key/baseUrl override) and caches results.
 */
export async function fetchProviderModelsLive(
	providerId: string,
	overrides?: {
		apiKey?: string
		baseUrl?: string
		providerType?: AiProviderType
		allowPrivateUrl?: boolean
	},
): Promise<AiModelInfo[]> {
	const record = await aiConfigRepository.getProviderById(providerId)
	const spec = getBuiltInProviderSpec(providerId)

	const providerType =
		overrides?.providerType ?? record?.providerType ?? spec?.providerType ?? "custom"
	const baseUrl =
		overrides?.baseUrl?.trim() ||
		(record ? resolveEffectiveBaseUrl(record) : spec?.defaultBaseUrl ?? "")
	const apiKey =
		overrides?.apiKey?.trim() ||
		(record ? aiConfigRepository.resolveCredential(record).apiKey : null)
	const allowPrivateUrl =
		overrides?.allowPrivateUrl ??
		record?.allowPrivateUrl ??
		providerType === "local_llm"

	const models = await fetchModelsFromProvider({
		providerId,
		providerType,
		baseUrl,
		apiKey,
		allowPrivateUrl,
	})

	// Only persist cache when using a saved provider without transient draft credentials
	if (record && !overrides?.apiKey && !overrides?.baseUrl) {
		await aiConfigRepository.saveModelsCache(providerId, models)
	}

	return models
}

/**
 * Runs a `quick`, `quality` (Indonesian + JSON + Hoshino Persona), or `custom` probe against a provider.
 */
export async function runProviderProbe(params: {
	providerId: string
	mode: "quick" | "quality" | "custom"
	model?: string
	customPrompt?: string
	apiKeyOverride?: string
	baseUrlOverride?: string
	allowPrivateUrlOverride?: boolean
}): Promise<AiQualityReport> {
	const {
		providerId,
		mode,
		model: modelOverride,
		customPrompt,
		apiKeyOverride,
		baseUrlOverride,
		allowPrivateUrlOverride,
	} = params
	const record = await aiConfigRepository.getProviderById(providerId)
	if (!record) {
		throw new Error(`Provider "${providerId}" not found.`)
	}
	const spec = getBuiltInProviderSpec(providerId)
	const cred = aiConfigRepository.resolveCredential(record)
	const target = {
		providerId: record.id,
		providerType: record.providerType,
		baseUrl: baseUrlOverride?.trim() || resolveEffectiveBaseUrl(record),
		apiKey: apiKeyOverride?.trim() || cred.apiKey,
		allowPrivateUrl: allowPrivateUrlOverride ?? record.allowPrivateUrl,
	}
	const model =
		modelOverride?.trim() || record.selectedModel || spec?.defaultModel || ""

	const checks: AiQualityCheckItem[] = []
	let totalLatency = 0
	let latestText = ""
	let latestFinish: string | null = null
	let totalPromptTokens = 0
	let totalCompTokens = 0

	const recordUsage = (p?: number, c?: number) => {
		if (p) totalPromptTokens += p
		if (c) totalCompTokens += c
	}

	try {
		if (mode === "quick" || mode === "custom") {
			const prompt =
				mode === "custom" && customPrompt?.trim()
					? customPrompt.trim()
					: "Balas singkat dengan 'OK' lalu sapa Sensei dalam 1 kalimat bahasa Indonesia."
			const res = await executeProviderCompletion(
				target,
				{
					messages: [{ role: "user", content: prompt }],
					maxTokens: 256,
					temperature: 0.4,
					timeoutMs: 25_000,
				},
				model,
			)
			totalLatency = res.latencyMs
			latestText = res.text
			latestFinish = res.finishReason
			recordUsage(res.promptTokens, res.completionTokens)

			const truncated = res.finishReason === "length" || res.finishReason === "max_tokens"
			checks.push({
				id: mode,
				label: mode === "custom" ? "Custom Prompt" : "Connectivity & Auth",
				status: !res.text ? "fail" : truncated ? "warn" : "pass",
				latencyMs: res.latencyMs,
				detail: !res.text
					? "Returned empty output."
					: truncated
						? `Completed in ${res.latencyMs}ms (truncated at token limit).`
						: `Responded cleanly in ${res.latencyMs}ms.`,
				preview: res.text.slice(0, 320),
			})
		} else {
			// 1. Indonesian Naturalness Check
			const idRes = await executeProviderCompletion(
				target,
				{
					messages: [
						{
							role: "user",
							content: "Jelaskan siapa Takanashi Hoshino dalam 1 kalimat singkat berbahasa Indonesia.",
						},
					],
					maxTokens: 220,
					temperature: 0.4,
					timeoutMs: 25_000,
				},
				model,
			)
			totalLatency += idRes.latencyMs
			latestText = idRes.text
			latestFinish = idRes.finishReason
			recordUsage(idRes.promptTokens, idRes.completionTokens)
			const idTruncated =
				idRes.finishReason === "length" || idRes.finishReason === "max_tokens"
			checks.push({
				id: "indonesian",
				label: "Indonesian Fluency",
				status: !idRes.text ? "fail" : idTruncated ? "warn" : "pass",
				latencyMs: idRes.latencyMs,
				detail: !idRes.text
					? "Empty response."
					: idTruncated
						? "Response truncated."
						: `Answered fluently in ${idRes.latencyMs}ms.`,
				preview: idRes.text.slice(0, 220),
			})

			// 2. Structured JSON Check
			const jsonRes = await executeProviderCompletion(
				target,
				{
					messages: [
						{
							role: "user",
							content:
								'Return ONLY raw valid JSON (no markdown fences): {"ok":true,"student":"Hoshino","school":"Abydos"}',
						},
					],
					maxTokens: 120,
					temperature: 0,
					timeoutMs: 25_000,
				},
				model,
			)
			totalLatency += jsonRes.latencyMs
			recordUsage(jsonRes.promptTokens, jsonRes.completionTokens)
			const jsonOk = extractAndValidateJson(jsonRes.text)
			checks.push({
				id: "json",
				label: "Structured JSON",
				status: jsonOk ? "pass" : "warn",
				latencyMs: jsonRes.latencyMs,
				detail: jsonOk
					? "Strict JSON parsed successfully."
					: "Output did not match strict JSON contract.",
				preview: jsonRes.text.slice(0, 180),
			})

			// 3. Hoshino Persona Check
			const personaRes = await executeProviderCompletion(
				target,
				{
					systemInstruction:
						"Kamu adalah Takanashi Hoshino dari Blue Archive (santai, akrab, panggil user 'Sensei', kadang menyelipkan 'Uhe~'). Jawab singkat 1-2 kalimat.",
					messages: [{ role: "user", content: "Pagi Hoshino, semangat kerja!" }],
					maxTokens: 180,
					temperature: 0.7,
					timeoutMs: 25_000,
				},
				model,
			)
			totalLatency += personaRes.latencyMs
			latestText = personaRes.text || latestText
			recordUsage(personaRes.promptTokens, personaRes.completionTokens)
			const hasPersonaCue = /sensei|uhe|oji-?san|abydos|pagi/i.test(
				personaRes.text,
			)
			checks.push({
				id: "persona",
				label: "Hoshino Persona",
				status: !personaRes.text ? "fail" : hasPersonaCue ? "pass" : "warn",
				latencyMs: personaRes.latencyMs,
				detail: hasPersonaCue
					? "Matched Hoshino tone and Sensei greeting."
					: "Replied cleanly, weak persona cues.",
				preview: personaRes.text.slice(0, 220),
			})
		}

		const passCount = checks.filter((c) => c.status === "pass").length
		const failCount = checks.filter((c) => c.status === "fail").length
		const avgLatency =
			checks.length > 0 ? Math.round(totalLatency / checks.length) : totalLatency
		const score =
			checks.length > 0
				? Math.round(
						checks.reduce(
							(acc, c) =>
								acc + (c.status === "pass" ? 100 : c.status === "warn" ? 60 : 0),
							0,
						) / checks.length,
					)
				: 0
		const overallStatus: AiTestStatus =
			failCount > 0 ? "fail" : passCount === checks.length ? "pass" : "warn"

		const report: AiQualityReport = {
			mode,
			providerId: record.id,
			model,
			status: overallStatus,
			score,
			speedTier: classifySpeedTier(avgLatency),
			latencyMs: avgLatency,
			finishReason: latestFinish,
			promptTokens: totalPromptTokens || undefined,
			completionTokens: totalCompTokens || undefined,
			checks,
			previewText: latestText.slice(0, 600),
			testedAt: new Date().toISOString(),
		}

		if (!apiKeyOverride && !baseUrlOverride) {
			await aiConfigRepository.saveTestReport(record.id, report)
		}
		return report
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err)
		const report: AiQualityReport = {
			mode,
			providerId: record.id,
			model,
			status: "fail",
			score: 0,
			speedTier: "slow",
			latencyMs: totalLatency,
			finishReason: null,
			checks: [
				{
					id: "error",
					label: "Connectivity",
					status: "fail",
					latencyMs: totalLatency,
					detail: message.slice(0, 260),
				},
			],
			previewText: "",
			error: message.slice(0, 400),
			testedAt: new Date().toISOString(),
		}
		if (!apiKeyOverride && !baseUrlOverride) {
			await aiConfigRepository.saveTestReport(record.id, report)
		}
		return report
	}
}

/**
 * Benchmarks 2–4 provider/model pairs side by side on the exact same prompt.
 */
export async function compareAiProviders(params: {
	targets: Array<{ providerId: string; model?: string }>
	prompt: string
	systemInstruction?: string
}): Promise<AiCompareEntry[]> {
	const safeTargets = params.targets.slice(0, 4)
	const results = await Promise.all(
		safeTargets.map(async (entry): Promise<AiCompareEntry> => {
			const record = await aiConfigRepository.getProviderById(entry.providerId)
			if (!record) {
				return {
					providerId: entry.providerId,
					displayName: entry.providerId,
					model: entry.model || "unknown",
					status: "fail",
					speedTier: "slow",
					latencyMs: 0,
					finishReason: null,
					text: "",
					error: "Provider not found",
				}
			}
			const spec = getBuiltInProviderSpec(record.id)
			const cred = aiConfigRepository.resolveCredential(record)
			const model =
				entry.model?.trim() || record.selectedModel || spec?.defaultModel || ""

			try {
				const res = await executeProviderCompletion(
					{
						providerId: record.id,
						providerType: record.providerType,
						baseUrl: resolveEffectiveBaseUrl(record),
						apiKey: cred.apiKey,
						allowPrivateUrl: record.allowPrivateUrl,
					},
					{
						systemInstruction: params.systemInstruction,
						messages: [{ role: "user", content: params.prompt }],
						maxTokens: 600,
						temperature: 0.6,
						timeoutMs: 30_000,
					},
					model,
				)
				const truncated =
					res.finishReason === "length" || res.finishReason === "max_tokens"
				return {
					providerId: record.id,
					displayName: record.displayName,
					model: res.model,
					status: !res.text ? "fail" : truncated ? "warn" : "pass",
					speedTier: classifySpeedTier(res.latencyMs),
					latencyMs: res.latencyMs,
					finishReason: res.finishReason,
					promptTokens: res.promptTokens,
					completionTokens: res.completionTokens,
					text: res.text,
				}
			} catch (err) {
				return {
					providerId: record.id,
					displayName: record.displayName,
					model,
					status: "fail",
					speedTier: "slow",
					latencyMs: 0,
					finishReason: null,
					text: "",
					error: err instanceof Error ? err.message : String(err),
				}
			}
		}),
	)
	return results
}

export interface PlaygroundChatResponse {
	reply: string
	rawText: string
	providerId: string
	model: string
	latencyMs: number
	speedTier: AiSpeedTier
	finishReason: string | null
	promptTokens?: number
	completionTokens?: number
	mood?: string
	action?: { command: string; args: string[] } | null
}

/**
 * Interactive multi-turn Web Console chatbot tester supporting Hoshino Persona,
 * General Assistant, custom system prompts, and explicit provider/model or Auto Router.
 */
export async function runPlaygroundChat(params: {
	providerId: string // "auto" or specific provider ID
	model?: string
	mode: "hoshino_concise" | "hoshino_normal" | "general" | "custom"
	customSystemPrompt?: string
	messages: AiChatMessage[]
	temperature?: number
}): Promise<PlaygroundChatResponse> {
	const systemInstruction =
		params.mode === "hoshino_concise"
			? "Kamu adalah Takanashi Hoshino dari Blue Archive — siswi Abydos yang santai, akrab, hangat, suka bilang 'Uhe~' sesekali dan memanggil user 'Sensei'. Balas SINGKAT, natural seperti chat WhatsApp (1-3 kalimat). Jika diminta menjalankan command bot, sertakan tag [[EXECUTE_CMD: nama_command | args]] di akhir. Akhiri dengan [[MOOD: <mood>]]."
			: params.mode === "hoshino_normal"
				? "Kamu adalah Takanashi Hoshino dari Blue Archive — siswi kelas 3 Abydos, santai ('Oji-san'), tapi cerdas & suportif kepada 'Sensei'. Balas lengkap dan natural dalam bahasa Indonesia. Jika diminta menjalankan command bot, sertakan tag [[EXECUTE_CMD: nama_command | args]]. Akhiri dengan [[MOOD: <mood>]]."
				: params.mode === "custom"
					? params.customSystemPrompt?.trim() || undefined
					: "You are a helpful, concise AI assistant. Match the user's language (Indonesian/English)."

	const request = {
		systemInstruction,
		messages: params.messages.slice(-16),
		maxTokens: params.mode === "hoshino_concise" ? 512 : 1200,
		temperature: params.temperature ?? 0.7,
		timeoutMs: 30_000,
	}

	let result: AiCompletionResult
	if (!params.providerId || params.providerId === "auto") {
		result = await completeWithAiRouter("chat", request)
	} else {
		const record = await aiConfigRepository.getProviderById(params.providerId)
		if (!record) {
			throw new Error(`Provider "${params.providerId}" not found.`)
		}
		const spec = getBuiltInProviderSpec(record.id)
		const cred = aiConfigRepository.resolveCredential(record)
		const model =
			params.model?.trim() || record.selectedModel || spec?.defaultModel || ""
		result = await executeProviderCompletion(
			{
				providerId: record.id,
				providerType: record.providerType,
				baseUrl: resolveEffectiveBaseUrl(record),
				apiKey: cred.apiKey,
				allowPrivateUrl: record.allowPrivateUrl,
			},
			request,
			model,
		)
	}

	const isHoshino =
		params.mode === "hoshino_concise" || params.mode === "hoshino_normal"
	const parsed = isHoshino ? parseHoshinoAgentResponse(result.text) : null

	return {
		reply: parsed ? parsed.reply : result.text,
		rawText: result.text,
		providerId: result.providerId,
		model: result.model,
		latencyMs: result.latencyMs,
		speedTier: classifySpeedTier(result.latencyMs),
		finishReason: result.finishReason,
		promptTokens: result.promptTokens,
		completionTokens: result.completionTokens,
		mood: parsed?.mood,
		action: parsed?.action ?? null,
	}
}
