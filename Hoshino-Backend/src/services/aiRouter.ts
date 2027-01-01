import { aiConfigRepository } from "@repositories/aiConfig.repository"
import { executeProviderCompletion } from "@utils/aiProviders/adapters"
import { getBuiltInProviderSpec } from "@utils/aiProviders/catalog"
import type {
	AiCapability,
	AiCompletionRequest,
	AiCompletionResult,
	AiProviderRecord,
} from "@utils/aiProviders/types"
import { isAndroidContainerMode } from "@utils/androidShim"
import { resolveLocalLlmConfig } from "@utils/localLlm"
import { logger } from "@utils/logger"

const cooldownUntil = new Map<string, number>()

function isCoolingDown(key: string): boolean {
	const exp = cooldownUntil.get(key)
	if (!exp) return false
	if (Date.now() >= exp) {
		cooldownUntil.delete(key)
		return false
	}
	return true
}

function markCooldown(key: string, errMsg: string): void {
	const durationMs = errMsg.includes("404")
		? 15 * 60_000
		: errMsg.includes("ECONNREFUSED") || errMsg.includes("Unable to connect")
			? 5 * 60_000
			: errMsg.includes("401") || errMsg.includes("403")
				? 60_000
				: errMsg.includes("429")
					? 30_000
					: 15_000
	cooldownUntil.set(key, Date.now() + durationMs)
}

/**
 * Resolves the effective base URL for a provider record (respecting `LOCAL_LLM_URL` for Android).
 */
export function resolveEffectiveBaseUrl(record: AiProviderRecord): string {
	if (record.baseUrl?.trim()) return record.baseUrl.trim()
	if (record.providerType === "local_llm") {
		try {
			return resolveLocalLlmConfig().endpoint
		} catch {
			return "http://127.0.0.1:8081"
		}
	}
	return getBuiltInProviderSpec(record.id)?.defaultBaseUrl ?? ""
}

/**
 * Resolves the active Gemini API key dynamically (`DB vault` -> `.env` fallback).
 */
export async function resolveActiveGeminiApiKey(): Promise<string | null> {
	try {
		const record = await aiConfigRepository.getProviderById("gemini")
		if (record) {
			const cred = aiConfigRepository.resolveCredential(record)
			if (cred.apiKey) return cred.apiKey
		}
	} catch {
		// DB may not be initialized during standalone unit tests
	}
	return process.env.GEMINI_API_KEY?.trim() || null
}

/**
 * Builds the ordered list of candidate `(provider, model)` targets for a capability.
 */
export async function resolveCandidateChain(
	capability: AiCapability,
): Promise<Array<{ record: AiProviderRecord; model: string; apiKey: string | null }>> {
	const [providers, routing] = await Promise.all([
		aiConfigRepository.listProviders(),
		aiConfigRepository.getRoutingSettings("global"),
	])

	const preferredId =
		capability === "chat"
			? routing.chatProviderId
			: capability === "vision"
				? routing.visionProviderId
				: capability === "audio"
					? routing.audioProviderId
					: routing.utilityProviderId
	const preferredModel =
		capability === "chat"
			? routing.chatModel
			: capability === "vision"
				? routing.visionModel
				: capability === "audio"
					? routing.audioModel
					: routing.utilityModel

	const ordered: AiProviderRecord[] = []
	if (preferredId) {
		const hit = providers.find((p) => p.id === preferredId && p.enabled)
		if (hit) ordered.push(hit)
	}
	for (const p of providers) {
		if (!p.enabled || ordered.some((o) => o.id === p.id)) continue
		ordered.push(p)
	}

	const candidates: Array<{
		record: AiProviderRecord
		model: string
		apiKey: string | null
	}> = []

	for (const record of ordered) {
		if (capability === "vision" && !record.supportsVision) continue
		if (capability === "audio" && !record.supportsAudio) continue

		// Never auto-probe local loopback llama.cpp on VPS/desktop unless explicitly configured
		if (
			record.providerType === "local_llm" &&
			!isAndroidContainerMode() &&
			!process.env.LOCAL_LLM_URL?.trim() &&
			!record.baseUrl?.trim()
		) {
			continue
		}

		const spec = getBuiltInProviderSpec(record.id)
		const cred = aiConfigRepository.resolveCredential(record)
		const requiresKey = spec?.requiresApiKey ?? false
		if (requiresKey && !cred.apiKey) continue
		if (!resolveEffectiveBaseUrl(record)) continue

		const primaryModel =
			record.id === preferredId && preferredModel
				? preferredModel
				: record.selectedModel || spec?.defaultModel || ""

		if (primaryModel) {
			candidates.push({ record, model: primaryModel, apiKey: cred.apiKey })
		}
		if (record.fallbackModel && record.fallbackModel !== primaryModel) {
			candidates.push({
				record,
				model: record.fallbackModel,
				apiKey: cred.apiKey,
			})
		}
		if (record.providerType === "gemini") {
			for (const fallbackId of [
				"gemini-3.5-flash-lite",
				"gemini-3-flash-preview",
				"gemini-flash-latest",
			]) {
				if (fallbackId !== primaryModel && fallbackId !== record.fallbackModel) {
					candidates.push({
						record,
						model: fallbackId,
						apiKey: cred.apiKey,
					})
				}
			}
		}
	}

	return candidates
}

/**
 * Executes a text completion across the configured multi-provider failover chain.
 */
export async function completeWithAiRouter(
	capability: AiCapability,
	request: AiCompletionRequest,
): Promise<AiCompletionResult> {
	const candidates = await resolveCandidateChain(capability)
	if (candidates.length === 0) {
		throw new Error(
			`No configured AI provider available for capability "${capability}". Open AI Studio in the Web Console to add an API key.`,
		)
	}

	let lastError: Error | null = null
	for (const item of candidates) {
		const cooldownKey = `${item.record.id}:${item.model}`
		if (isCoolingDown(cooldownKey)) continue

		try {
			const result = await executeProviderCompletion(
				{
					providerId: item.record.id,
					providerType: item.record.providerType,
					baseUrl: resolveEffectiveBaseUrl(item.record),
					apiKey: item.apiKey,
					allowPrivateUrl: item.record.allowPrivateUrl,
				},
				request,
				item.model,
			)
			if (result.text) {
				cooldownUntil.delete(cooldownKey)
				return result
			}
			lastError = new Error(
				`${item.record.id} (${item.model}) returned an empty response.`,
			)
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err)
			markCooldown(cooldownKey, msg)
			logger.warn(
				"/services/aiRouter.ts",
				`AI provider ${item.record.id} (${item.model}) failed for ${capability}: ${msg}`,
			)
			lastError = err instanceof Error ? err : new Error(msg)
		}
	}

	throw lastError || new Error("All configured AI providers failed.")
}
