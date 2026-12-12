export interface LocalLlmMessage {
	role: "system" | "user" | "assistant"
	content: string
}

export interface LocalLlmConfig {
	endpoint: string
	model: string
}

export interface LocalLlmHealth {
	available: boolean
	endpoint: string
	model: string
	latencyMs: number
	reason?: string
}

export interface LocalLlmCompletionOptions {
	maxTokens?: number
	temperature?: number
	timeoutMs?: number
	model?: string
	endpoint?: string
	fetchImpl?: typeof fetch
}

export interface LocalLlmCompletionResult {
	text: string
	model: string
	endpoint: string
	durationMs: number
	promptTokens?: number
	completionTokens?: number
}

interface OpenAiChatResponse {
	model?: unknown
	choices?: Array<{
		message?: {
			content?: unknown
		}
		text?: unknown
	}>
	usage?: {
		prompt_tokens?: unknown
		completion_tokens?: unknown
	}
	error?: {
		message?: unknown
	}
}

const DEFAULT_LOCAL_LLM_URL = "http://127.0.0.1:8081"
const DEFAULT_LOCAL_LLM_MODEL = "qwen2.5-1.5b-instruct"

/**
 * Error thrown when the local on-device LLM server (e.g. Android llama.cpp loopback) is unreachable or returns an error.
 */
export class LocalLlmUnavailableError extends Error {
	public readonly endpoint: string

	constructor(message: string, endpoint: string) {
		super(message)
		this.name = "LocalLlmUnavailableError"
		this.endpoint = endpoint
	}
}

/**
 * Resolves and normalizes the OpenAI-compatible local inference endpoint and default model ID.
 */
export function resolveLocalLlmConfig(
	endpointOverride?: string,
	modelOverride?: string,
): LocalLlmConfig {
	const rawEndpoint = (
		endpointOverride ||
		process.env.LOCAL_LLM_URL ||
		DEFAULT_LOCAL_LLM_URL
	).trim()
	let parsed: URL
	try {
		parsed = new URL(rawEndpoint)
	} catch {
		throw new LocalLlmUnavailableError(
			`Invalid LOCAL_LLM_URL configuration: "${rawEndpoint}"`,
			rawEndpoint,
		)
	}

	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
		throw new LocalLlmUnavailableError(
			`Unsupported LOCAL_LLM_URL protocol "${parsed.protocol}"`,
			rawEndpoint,
		)
	}

	const normalizedEndpoint = parsed.toString().replace(/\/+$/, "")
	const model = (
		modelOverride ||
		process.env.LOCAL_LLM_MODEL ||
		DEFAULT_LOCAL_LLM_MODEL
	).trim()

	return {
		endpoint: normalizedEndpoint,
		model: model || DEFAULT_LOCAL_LLM_MODEL,
	}
}

/**
 * Executes an async fetch probe against the local LLM endpoint with a hard AbortController timeout.
 */
async function fetchWithTimeout(
	fetchImpl: typeof fetch,
	url: string,
	init: RequestInit,
	timeoutMs: number,
): Promise<Response> {
	const controller = new AbortController()
	const timer = setTimeout(() => {
		controller.abort()
	}, timeoutMs)
	try {
		return await fetchImpl(url, {
			...init,
			signal: controller.signal,
		})
	} finally {
		clearTimeout(timer)
	}
}

/**
 * Checks whether the local inference server is accepting connections cleanly without throwing.
 */
export async function probeLocalLlmHealth(
	timeoutMs = 1500,
	fetchImpl: typeof fetch = fetch,
	endpointOverride?: string,
): Promise<LocalLlmHealth> {
	const startedAt = Date.now()
	let cfg: LocalLlmConfig
	try {
		cfg = resolveLocalLlmConfig(endpointOverride)
	} catch (error) {
		return {
			available: false,
			endpoint: endpointOverride || DEFAULT_LOCAL_LLM_URL,
			model: DEFAULT_LOCAL_LLM_MODEL,
			latencyMs: Date.now() - startedAt,
			reason: error instanceof Error ? error.message : String(error),
		}
	}

	const probePaths = ["/health", "/v1/models"]
	let lastReason = "Connection failed"
	for (const pathSuffix of probePaths) {
		try {
			const res = await fetchWithTimeout(
				fetchImpl,
				`${cfg.endpoint}${pathSuffix}`,
				{ method: "GET" },
				timeoutMs,
			)
			if (res.ok) {
				return {
					available: true,
					endpoint: cfg.endpoint,
					model: cfg.model,
					latencyMs: Date.now() - startedAt,
				}
			}
			lastReason = `HTTP ${res.status} from ${pathSuffix}`
			if (res.status !== 404) break
		} catch (error) {
			lastReason =
				error instanceof Error && error.name === "AbortError"
					? `Timed out after ${timeoutMs}ms`
					: error instanceof Error
						? error.message
						: String(error)
			break
		}
	}

	return {
		available: false,
		endpoint: cfg.endpoint,
		model: cfg.model,
		latencyMs: Date.now() - startedAt,
		reason: lastReason,
	}
}

/**
 * Calls an OpenAI-compatible local `/v1/chat/completions` inference endpoint strictly on-device / loopback.
 */
export async function completeLocalChat(
	messages: LocalLlmMessage[],
	options: LocalLlmCompletionOptions = {},
): Promise<LocalLlmCompletionResult> {
	const cfg = resolveLocalLlmConfig(options.endpoint, options.model)
	const fetchImpl = options.fetchImpl ?? fetch
	const timeoutMs = options.timeoutMs ?? 25_000
	const maxTokens = options.maxTokens ?? 480
	const temperature = options.temperature ?? 0.2
	const startedAt = Date.now()

	let res: Response
	try {
		res = await fetchWithTimeout(
			fetchImpl,
			`${cfg.endpoint}/v1/chat/completions`,
			{
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					model: cfg.model,
					messages,
					max_tokens: maxTokens,
					temperature,
					stream: false,
				}),
			},
			timeoutMs,
		)
	} catch (error) {
		const reason =
			error instanceof Error && error.name === "AbortError"
				? `Local LLM request timed out after ${Math.round(timeoutMs / 1000)}s`
				: `Local LLM endpoint (${cfg.endpoint}) is unreachable: ${error instanceof Error ? error.message : String(error)}`
		throw new LocalLlmUnavailableError(reason, cfg.endpoint)
	}

	let parsedBody: OpenAiChatResponse | null = null
	try {
		parsedBody = (await res.json()) as OpenAiChatResponse
	} catch {
		parsedBody = null
	}

	if (!res.ok) {
		const errDetail =
			typeof parsedBody?.error?.message === "string"
				? parsedBody.error.message
				: `HTTP ${res.status}`
		throw new LocalLlmUnavailableError(
			`Local LLM server returned ${errDetail}`,
			cfg.endpoint,
		)
	}

	const firstChoice = parsedBody?.choices?.[0]
	const rawContent =
		typeof firstChoice?.message?.content === "string"
			? firstChoice.message.content
			: typeof firstChoice?.text === "string"
				? firstChoice.text
				: ""

	const cleaned = rawContent.trim()
	if (!cleaned) {
		throw new LocalLlmUnavailableError(
			"Local LLM returned an empty completion response",
			cfg.endpoint,
		)
	}

	const responseModel =
		typeof parsedBody?.model === "string" && parsedBody.model.trim()
			? parsedBody.model.trim()
			: cfg.model

	return {
		text: cleaned,
		model: responseModel,
		endpoint: cfg.endpoint,
		durationMs: Date.now() - startedAt,
		promptTokens:
			typeof parsedBody?.usage?.prompt_tokens === "number"
				? parsedBody.usage.prompt_tokens
				: undefined,
		completionTokens:
			typeof parsedBody?.usage?.completion_tokens === "number"
				? parsedBody.usage.completion_tokens
				: undefined,
	}
}
