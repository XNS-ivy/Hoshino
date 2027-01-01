import type { AiModelInfo, AiProviderType } from "./types"

export interface BuiltInProviderSpec {
	id: string
	providerType: AiProviderType
	displayName: string
	defaultBaseUrl: string
	envVarName: string | null
	requiresApiKey: boolean
	defaultPriority: number
	defaultModel: string
	supportsVision: boolean
	supportsAudio: boolean
}

export const BUILTIN_AI_PROVIDERS: readonly BuiltInProviderSpec[] = [
	{
		id: "gemini",
		providerType: "gemini",
		displayName: "Google Gemini",
		defaultBaseUrl: "https://generativelanguage.googleapis.com",
		envVarName: "GEMINI_API_KEY",
		requiresApiKey: true,
		defaultPriority: 10,
		defaultModel: "gemini-3.5-flash-lite",
		supportsVision: true,
		supportsAudio: true,
	},
	{
		id: "openrouter",
		providerType: "openrouter",
		displayName: "OpenRouter",
		defaultBaseUrl: "https://openrouter.ai/api/v1",
		envVarName: "OPENROUTER_API_KEY",
		requiresApiKey: true,
		defaultPriority: 20,
		defaultModel: "google/gemini-2.5-flash",
		supportsVision: true,
		supportsAudio: false,
	},
	{
		id: "groq",
		providerType: "groq",
		displayName: "Groq",
		defaultBaseUrl: "https://api.groq.com/openai/v1",
		envVarName: "GROQ_API_KEY",
		requiresApiKey: true,
		defaultPriority: 30,
		defaultModel: "llama-3.3-70b-versatile",
		supportsVision: false,
		supportsAudio: false,
	},
	{
		id: "openai",
		providerType: "openai",
		displayName: "OpenAI",
		defaultBaseUrl: "https://api.openai.com/v1",
		envVarName: "OPENAI_API_KEY",
		requiresApiKey: true,
		defaultPriority: 40,
		defaultModel: "gpt-4o-mini",
		supportsVision: true,
		supportsAudio: false,
	},
	{
		id: "anthropic",
		providerType: "anthropic",
		displayName: "Anthropic Claude",
		defaultBaseUrl: "https://api.anthropic.com",
		envVarName: "ANTHROPIC_API_KEY",
		requiresApiKey: true,
		defaultPriority: 50,
		defaultModel: "claude-sonnet-4-20250514",
		supportsVision: true,
		supportsAudio: false,
	},
	{
		id: "deepseek",
		providerType: "deepseek",
		displayName: "DeepSeek",
		defaultBaseUrl: "https://api.deepseek.com/v1",
		envVarName: "DEEPSEEK_API_KEY",
		requiresApiKey: true,
		defaultPriority: 60,
		defaultModel: "deepseek-chat",
		supportsVision: false,
		supportsAudio: false,
	},
	{
		id: "local_llm",
		providerType: "local_llm",
		displayName: "Local LLM (On-Device)",
		defaultBaseUrl: "http://127.0.0.1:8081",
		envVarName: null,
		requiresApiKey: false,
		defaultPriority: 90,
		defaultModel: "qwen2.5-1.5b-instruct",
		supportsVision: false,
		supportsAudio: false,
	},
] as const

export function getBuiltInProviderSpec(
	id: string,
): BuiltInProviderSpec | undefined {
	return BUILTIN_AI_PROVIDERS.find((p) => p.id === id)
}

/**
 * Infers multimodal and reasoning capabilities from model IDs when provider APIs omit explicit flags.
 */
export function inferModelCapabilities(
	modelId: string,
	providerType: AiProviderType,
): Pick<AiModelInfo, "supportsVision" | "supportsAudio" | "supportsReasoning"> {
	const id = modelId.toLowerCase()
	const supportsVision =
		providerType === "gemini" ||
		id.includes("vision") ||
		id.includes("gpt-4o") ||
		id.includes("gpt-4.1") ||
		id.includes("gpt-5") ||
		id.includes("claude-3") ||
		id.includes("claude-sonnet") ||
		id.includes("claude-opus") ||
		id.includes("claude-haiku") ||
		id.includes("gemini") ||
		id.includes("qwen-vl") ||
		id.includes("qwen2.5-vl") ||
		id.includes("llava") ||
		id.includes("pixtral")
	const supportsAudio =
		(providerType === "gemini" && !id.includes("embedding")) ||
		id.includes("gpt-4o-audio") ||
		id.includes("whisper")
	const supportsReasoning =
		id.includes("thinking") ||
		id.includes("reasoner") ||
		id.includes("r1") ||
		/^o[134](?:-|$)/.test(id) ||
		id.includes("/o1") ||
		id.includes("/o3") ||
		id.includes("/o4")

	return { supportsVision, supportsAudio, supportsReasoning }
}

/**
 * Fallback static Anthropic catalog used if a proxy/key lacks `/v1/models` list permission.
 */
export const ANTHROPIC_FALLBACK_MODELS: readonly AiModelInfo[] = [
	{
		id: "claude-sonnet-4-20250514",
		name: "Claude Sonnet 4",
		contextLength: 200_000,
		supportsVision: true,
		supportsAudio: false,
		supportsReasoning: true,
	},
	{
		id: "claude-3-7-sonnet-20250219",
		name: "Claude 3.7 Sonnet",
		contextLength: 200_000,
		supportsVision: true,
		supportsAudio: false,
		supportsReasoning: true,
	},
	{
		id: "claude-3-5-haiku-20241022",
		name: "Claude 3.5 Haiku",
		contextLength: 200_000,
		supportsVision: true,
		supportsAudio: false,
		supportsReasoning: false,
	},
]
