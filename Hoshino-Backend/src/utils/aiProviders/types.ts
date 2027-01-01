export type AiProviderType =
	| "gemini"
	| "openai"
	| "anthropic"
	| "openrouter"
	| "groq"
	| "deepseek"
	| "local_llm"
	| "custom"

export type AiCapability = "chat" | "vision" | "audio" | "utility"

export type AiKeySource = "db" | "env" | "none"

export type AiTestStatus = "pass" | "warn" | "fail"

export type AiSpeedTier = "fast" | "normal" | "slow"

export interface AiModelInfo {
	id: string
	name: string
	contextLength?: number
	supportsVision: boolean
	supportsAudio: boolean
	supportsReasoning: boolean
	isFree?: boolean
	description?: string
}

export interface AiProviderRecord {
	id: string
	providerType: AiProviderType
	displayName: string
	baseUrl: string | null
	encryptedApiKey: string | null
	keyHint: string | null
	enabled: boolean
	priority: number
	selectedModel: string | null
	fallbackModel: string | null
	supportsVision: boolean
	supportsAudio: boolean
	allowPrivateUrl: boolean
	lastModelsCache: AiModelInfo[]
	lastModelsFetchedAt: string | null
	lastTestStatus: AiTestStatus | null
	lastTestLatencyMs: number | null
	lastTestSummary: AiQualityReport | null
	lastTestedAt: string | null
	updatedAt?: string | null
}

/** Safe public view returned to the Web Console (never includes plaintext or encrypted key bytes). */
export interface AiProviderPublicView {
	id: string
	providerType: AiProviderType
	displayName: string
	baseUrl: string | null
	defaultBaseUrl: string | null
	envVarName: string | null
	configured: boolean
	keySource: AiKeySource
	keyHint: string | null
	requiresApiKey: boolean
	enabled: boolean
	priority: number
	selectedModel: string | null
	fallbackModel: string | null
	supportsVision: boolean
	supportsAudio: boolean
	allowPrivateUrl: boolean
	isCustom: boolean
	lastModelsCache: AiModelInfo[]
	lastModelsFetchedAt: string | null
	lastTestStatus: AiTestStatus | null
	lastTestLatencyMs: number | null
	lastTestSummary: AiQualityReport | null
	lastTestedAt: string | null
}

export interface AiRoutingSettings {
	scopeId: string
	chatProviderId: string | null
	chatModel: string | null
	visionProviderId: string | null
	visionModel: string | null
	audioProviderId: string | null
	audioModel: string | null
	utilityProviderId: string | null
	utilityModel: string | null
	updatedAt?: string | null
}

export interface AiChatMessage {
	role: "system" | "user" | "assistant"
	content: string
}

export interface AiCompletionRequest {
	systemInstruction?: string
	messages: AiChatMessage[]
	maxTokens?: number
	temperature?: number
	timeoutMs?: number
	model?: string
}

export interface AiCompletionResult {
	text: string
	providerId: string
	providerType: AiProviderType
	model: string
	latencyMs: number
	finishReason: string | null
	promptTokens?: number
	completionTokens?: number
	totalTokens?: number
}

export interface AiQualityCheckItem {
	id: string
	label: string
	status: AiTestStatus
	latencyMs: number
	detail: string
	preview?: string
}

export interface AiQualityReport {
	mode: "quick" | "quality" | "custom"
	providerId: string
	model: string
	status: AiTestStatus
	score: number
	speedTier: AiSpeedTier
	latencyMs: number
	finishReason: string | null
	promptTokens?: number
	completionTokens?: number
	checks: AiQualityCheckItem[]
	previewText: string
	error?: string
	testedAt: string
}

export interface AiCompareEntry {
	providerId: string
	displayName: string
	model: string
	status: AiTestStatus
	speedTier: AiSpeedTier
	latencyMs: number
	finishReason: string | null
	promptTokens?: number
	completionTokens?: number
	jsonValid?: boolean
	text: string
	error?: string
}
