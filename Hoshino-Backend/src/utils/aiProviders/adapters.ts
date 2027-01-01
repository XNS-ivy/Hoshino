import { isPrivateOrReservedHost } from "@utils/networkGuard"
import {
	ANTHROPIC_FALLBACK_MODELS,
	inferModelCapabilities,
} from "./catalog"
import type {
	AiCompletionRequest,
	AiCompletionResult,
	AiModelInfo,
	AiProviderType,
} from "./types"

export interface AdapterTargetConfig {
	providerId: string
	providerType: AiProviderType
	baseUrl: string
	apiKey: string | null
	allowPrivateUrl: boolean
}

function normalizeBaseUrl(raw: string): string {
	return raw.trim().replace(/\/+$/, "")
}

/**
 * Validates provider base URL against SSRF rules.
 * Loopback / private LAN URLs are allowed ONLY for `local_llm` or explicit `allowPrivateUrl: true`.
 */
export function validateProviderBaseUrl(
	rawUrl: string,
	providerType: AiProviderType,
	allowPrivateUrl: boolean,
): string {
	const cleaned = normalizeBaseUrl(rawUrl)
	let parsed: URL
	try {
		parsed = new URL(cleaned)
	} catch {
		throw new Error(`Invalid provider base URL: "${rawUrl}"`)
	}
	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
		throw new Error(`Unsupported URL scheme "${parsed.protocol}" (use http/https)`)
	}
	if (parsed.username || parsed.password) {
		throw new Error("Embedded credentials in provider base URL are not allowed")
	}

	const isLocalOrPrivate = isPrivateOrReservedHost(parsed.hostname)
	if (isLocalOrPrivate && providerType !== "local_llm" && !allowPrivateUrl) {
		throw new Error(
			"Private/LAN URLs are blocked by SSRF guard. Enable 'Allow private/LAN URL' for local Ollama/LM Studio endpoints.",
		)
	}
	return cleaned
}

function buildOpenAiCompatEndpoint(baseUrl: string, suffix: string): string {
	const clean = normalizeBaseUrl(baseUrl)
	if (clean.endsWith("/v1")) return `${clean}${suffix}`
	if (clean.includes("/api/v1")) return `${clean}${suffix}`
	if (clean.endsWith("/openai/v1")) return `${clean}${suffix}`
	return `${clean}/v1${suffix}`
}

/**
 * Fetches live model catalog entries from Gemini, Anthropic, or any OpenAI-compatible provider.
 */
export async function fetchModelsFromProvider(
	target: AdapterTargetConfig,
	timeoutMs = 12_000,
): Promise<AiModelInfo[]> {
	const baseUrl = validateProviderBaseUrl(
		target.baseUrl,
		target.providerType,
		target.allowPrivateUrl,
	)

	if (target.providerType === "gemini") {
		if (!target.apiKey) {
			throw new Error("Gemini API key is required to fetch models.")
		}
		const url = `${baseUrl}/v1beta/models?key=${encodeURIComponent(target.apiKey)}&pageSize=200`
		const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) })
		if (!res.ok) {
			throw new Error(`Gemini returned HTTP ${res.status}: ${await res.text()}`)
		}
		const data = (await res.json()) as {
			models?: Array<{
				name?: string
				displayName?: string
				description?: string
				inputTokenLimit?: number
				supportedGenerationMethods?: string[]
			}>
		}
		const models: AiModelInfo[] = []
		for (const item of data.models ?? []) {
			const methods = item.supportedGenerationMethods ?? []
			if (methods.length > 0 && !methods.includes("generateContent")) continue
			const rawName = item.name?.replace(/^models\//, "") ?? ""
			if (!rawName) continue
			const caps = inferModelCapabilities(rawName, "gemini")
			models.push({
				id: rawName,
				name: item.displayName || rawName,
				contextLength: item.inputTokenLimit,
				description: item.description?.slice(0, 140),
				...caps,
			})
		}
		return models.sort((a, b) => a.id.localeCompare(b.id))
	}

	if (target.providerType === "anthropic") {
		if (!target.apiKey) {
			throw new Error("Anthropic API key is required to fetch models.")
		}
		try {
			const url = `${baseUrl}/v1/models`
			const res = await fetch(url, {
				headers: {
					"x-api-key": target.apiKey,
					"anthropic-version": "2023-06-01",
				},
				signal: AbortSignal.timeout(timeoutMs),
			})
			if (res.ok) {
				const data = (await res.json()) as {
					data?: Array<{ id?: string; display_name?: string }>
				}
				const liveModels: AiModelInfo[] = []
				for (const item of data.data ?? []) {
					if (!item.id) continue
					liveModels.push({
						id: item.id,
						name: item.display_name || item.id,
						contextLength: 200_000,
						...inferModelCapabilities(item.id, "anthropic"),
					})
				}
				if (liveModels.length > 0) {
					return liveModels.sort((a, b) => a.id.localeCompare(b.id))
				}
			}
		} catch {
			// Fall back to curated static catalog if endpoint is restricted
		}
		return [...ANTHROPIC_FALLBACK_MODELS]
	}

	// OpenAI-compatible catalog (OpenAI, OpenRouter, Groq, DeepSeek, Custom, Local LLM)
	const url = buildOpenAiCompatEndpoint(baseUrl, "/models")
	const headers: Record<string, string> = {}
	if (target.apiKey) {
		headers.Authorization = `Bearer ${target.apiKey}`
	}
	const res = await fetch(url, {
		headers,
		signal: AbortSignal.timeout(timeoutMs),
	})
	if (!res.ok) {
		throw new Error(
			`${target.providerId} returned HTTP ${res.status}: ${await res.text()}`,
		)
	}
	const data = (await res.json()) as {
		data?: Array<{
			id?: string
			name?: string
			context_length?: number
			pricing?: { prompt?: string; completion?: string }
			architecture?: { input_modalities?: string[] }
			description?: string
		}>
	}
	const models: AiModelInfo[] = []
	for (const item of data.data ?? []) {
		if (!item.id) continue
		const inferred = inferModelCapabilities(item.id, target.providerType)
		const modalities = item.architecture?.input_modalities ?? []
		const promptPrice = Number(item.pricing?.prompt)
		const compPrice = Number(item.pricing?.completion)
		const isFree =
			target.providerType === "local_llm" ||
			(Number.isFinite(promptPrice) &&
				Number.isFinite(compPrice) &&
				promptPrice === 0 &&
				compPrice === 0) ||
			item.id.endsWith(":free")

		models.push({
			id: item.id,
			name: item.name || item.id,
			contextLength: item.context_length,
			supportsVision: inferred.supportsVision || modalities.includes("image"),
			supportsAudio: inferred.supportsAudio || modalities.includes("audio"),
			supportsReasoning: inferred.supportsReasoning,
			isFree: target.providerType === "openrouter" || target.providerType === "local_llm" ? isFree : undefined,
			description: item.description?.slice(0, 140),
		})
	}
	return models.sort((a, b) => a.id.localeCompare(b.id))
}

/**
 * Executes a normalized text chat completion against Gemini, Anthropic, or any OpenAI-compatible API.
 */
export async function executeProviderCompletion(
	target: AdapterTargetConfig,
	request: AiCompletionRequest,
	model: string,
): Promise<AiCompletionResult> {
	const baseUrl = validateProviderBaseUrl(
		target.baseUrl,
		target.providerType,
		target.allowPrivateUrl,
	)
	const timeoutMs = request.timeoutMs ?? 20_000
	const maxTokens = request.maxTokens ?? 1024
	const temperature = request.temperature ?? 0.7
	const startedAt = Date.now()

	if (target.providerType === "gemini") {
		if (!target.apiKey) {
			throw new Error("Gemini API key is not configured.")
		}
		const contents = request.messages
			.filter((m) => m.role !== "system")
			.map((m) => ({
				role: m.role === "assistant" ? "model" : "user",
				parts: [{ text: m.content }],
			}))

		const sysText =
			request.systemInstruction ||
			request.messages.find((m) => m.role === "system")?.content ||
			undefined

		const url = `${baseUrl}/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(target.apiKey)}`
		const res = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				contents,
				...(sysText ? { systemInstruction: { parts: [{ text: sysText }] } } : {}),
				generationConfig: {
					temperature,
					maxOutputTokens: Math.max(maxTokens, 1024),
				},
			}),
			signal: AbortSignal.timeout(timeoutMs),
		})

		if (!res.ok) {
			throw new Error(`Gemini HTTP ${res.status}: ${await res.text()}`)
		}
		const data = (await res.json()) as {
			candidates?: Array<{
				content?: { parts?: Array<{ text?: string; thought?: boolean }> }
				finishReason?: string
			}>
			usageMetadata?: {
				promptTokenCount?: number
				candidatesTokenCount?: number
				totalTokenCount?: number
			}
		}
		const candidate = data.candidates?.[0]
		const parts = candidate?.content?.parts ?? []
		const nonThought = parts
			.filter((p) => !p.thought && typeof p.text === "string")
			.map((p) => p.text ?? "")
			.join("")
			.trim()
		const text =
			nonThought ||
			parts
				.map((p) => p.text ?? "")
				.join("")
				.trim()

		return {
			text,
			providerId: target.providerId,
			providerType: target.providerType,
			model,
			latencyMs: Date.now() - startedAt,
			finishReason: candidate?.finishReason?.toLowerCase() ?? null,
			promptTokens: data.usageMetadata?.promptTokenCount,
			completionTokens: data.usageMetadata?.candidatesTokenCount,
			totalTokens: data.usageMetadata?.totalTokenCount,
		}
	}

	if (target.providerType === "anthropic") {
		if (!target.apiKey) {
			throw new Error("Anthropic API key is not configured.")
		}
		const sysText =
			request.systemInstruction ||
			request.messages.find((m) => m.role === "system")?.content ||
			undefined
		const messages = request.messages
			.filter((m) => m.role !== "system")
			.map((m) => ({
				role: m.role === "assistant" ? "assistant" : "user",
				content: m.content,
			}))

		const res = await fetch(`${baseUrl}/v1/messages`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-api-key": target.apiKey,
				"anthropic-version": "2023-06-01",
			},
			body: JSON.stringify({
				model,
				max_tokens: maxTokens,
				temperature,
				...(sysText ? { system: sysText } : {}),
				messages,
			}),
			signal: AbortSignal.timeout(timeoutMs),
		})
		if (!res.ok) {
			throw new Error(`Anthropic HTTP ${res.status}: ${await res.text()}`)
		}
		const data = (await res.json()) as {
			content?: Array<{ type?: string; text?: string }>
			stop_reason?: string
			usage?: { input_tokens?: number; output_tokens?: number }
		}
		const text = (data.content ?? [])
			.filter((c) => c.type === "text" && typeof c.text === "string")
			.map((c) => c.text ?? "")
			.join("")
			.trim()
		const promptTokens = data.usage?.input_tokens
		const completionTokens = data.usage?.output_tokens

		return {
			text,
			providerId: target.providerId,
			providerType: target.providerType,
			model,
			latencyMs: Date.now() - startedAt,
			finishReason: data.stop_reason ?? null,
			promptTokens,
			completionTokens,
			totalTokens:
				promptTokens !== undefined && completionTokens !== undefined
					? promptTokens + completionTokens
					: undefined,
		}
	}

	// OpenAI-compatible chat completions
	const messages: Array<{ role: string; content: string }> = []
	const sysText = request.systemInstruction
	if (sysText) {
		messages.push({ role: "system", content: sysText })
	}
	for (const m of request.messages) {
		if (m.role === "system" && sysText) continue
		messages.push({ role: m.role, content: m.content })
	}

	const url = buildOpenAiCompatEndpoint(baseUrl, "/chat/completions")
	const headers: Record<string, string> = {
		"Content-Type": "application/json",
	}
	if (target.apiKey) {
		headers.Authorization = `Bearer ${target.apiKey}`
	}
	if (target.providerType === "openrouter") {
		headers["HTTP-Referer"] = "https://github.com/XNS-ivy/Hoshino"
		headers["X-Title"] = "Hoshino Console"
	}

	const res = await fetch(url, {
		method: "POST",
		headers,
		body: JSON.stringify({
			model,
			messages,
			temperature,
			max_tokens: maxTokens,
		}),
		signal: AbortSignal.timeout(timeoutMs),
	})
	if (!res.ok) {
		throw new Error(
			`${target.providerId} HTTP ${res.status}: ${await res.text()}`,
		)
	}
	const data = (await res.json()) as {
		choices?: Array<{
			message?: { content?: string | null }
			finish_reason?: string | null
		}>
		usage?: {
			prompt_tokens?: number
			completion_tokens?: number
			total_tokens?: number
		}
	}
	const choice = data.choices?.[0]
	const text = (choice?.message?.content ?? "").trim()
	return {
		text,
		providerId: target.providerId,
		providerType: target.providerType,
		model,
		latencyMs: Date.now() - startedAt,
		finishReason: choice?.finish_reason ?? null,
		promptTokens: data.usage?.prompt_tokens,
		completionTokens: data.usage?.completion_tokens,
		totalTokens: data.usage?.total_tokens,
	}
}
