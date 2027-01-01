import {
	BUILTIN_AI_PROVIDERS,
	getBuiltInProviderSpec,
} from "@utils/aiProviders/catalog"
import type {
	AiModelInfo,
	AiProviderPublicView,
	AiProviderRecord,
	AiProviderType,
	AiQualityReport,
	AiRoutingSettings,
	AiTestStatus,
} from "@utils/aiProviders/types"
import { isAndroidContainerMode } from "@utils/androidShim"
import { sql } from "@utils/db"
import { decryptSecret, encryptSecret, maskApiKey } from "@utils/secretBox"

function parseJsonArray<T>(raw: unknown): T[] {
	if (Array.isArray(raw)) return raw as T[]
	if (typeof raw === "string") {
		try {
			const parsed = JSON.parse(raw)
			return Array.isArray(parsed) ? (parsed as T[]) : []
		} catch {
			return []
		}
	}
	return []
}

function parseJsonObject<T>(raw: unknown): T | null {
	if (!raw) return null
	if (typeof raw === "object") return raw as T
	if (typeof raw === "string") {
		try {
			return JSON.parse(raw) as T
		} catch {
			return null
		}
	}
	return null
}

function mapProviderRow(r: Record<string, unknown>): AiProviderRecord {
	return {
		id: String(r.id),
		providerType: String(r.provider_type) as AiProviderType,
		displayName: String(r.display_name),
		baseUrl: r.base_url ? String(r.base_url) : null,
		encryptedApiKey: r.encrypted_api_key ? String(r.encrypted_api_key) : null,
		keyHint: r.key_hint ? String(r.key_hint) : null,
		enabled: Boolean(r.enabled),
		priority: Number(r.priority ?? 100),
		selectedModel: r.selected_model ? String(r.selected_model) : null,
		fallbackModel: r.fallback_model ? String(r.fallback_model) : null,
		supportsVision: Boolean(r.supports_vision),
		supportsAudio: Boolean(r.supports_audio),
		allowPrivateUrl: Boolean(r.allow_private_url),
		lastModelsCache: parseJsonArray<AiModelInfo>(r.last_models_cache),
		lastModelsFetchedAt: r.last_models_fetched_at
			? new Date(String(r.last_models_fetched_at)).toISOString()
			: null,
		lastTestStatus: r.last_test_status
			? (String(r.last_test_status) as AiTestStatus)
			: null,
		lastTestLatencyMs:
			r.last_test_latency_ms !== null && r.last_test_latency_ms !== undefined
				? Number(r.last_test_latency_ms)
				: null,
		lastTestSummary: parseJsonObject<AiQualityReport>(r.last_test_summary),
		lastTestedAt: r.last_tested_at
			? new Date(String(r.last_tested_at)).toISOString()
			: null,
		updatedAt: r.updated_at ? new Date(String(r.updated_at)).toISOString() : null,
	}
}

export interface ResolvedProviderCredential {
	apiKey: string | null
	source: "db" | "env" | "none"
	keyHint: string | null
}

/**
 * Owns all PostgreSQL/PGlite persistence for the multi-provider AI API key vault
 * and per-capability model routing settings.
 */
export class AiConfigRepository {
	private static instance: AiConfigRepository

	private constructor() {}

	public static getInstance(): AiConfigRepository {
		if (!AiConfigRepository.instance) {
			AiConfigRepository.instance = new AiConfigRepository()
		}
		return AiConfigRepository.instance
	}

	/**
	 * Resolves plaintext credential at runtime (`DB encrypted` -> `.env` fallback).
	 */
	public resolveCredential(record: AiProviderRecord): ResolvedProviderCredential {
		const decrypted = decryptSecret(record.encryptedApiKey)
		if (decrypted) {
			return {
				apiKey: decrypted,
				source: "db",
				keyHint: record.keyHint || maskApiKey(decrypted),
			}
		}
		const spec = getBuiltInProviderSpec(record.id)
		const envVal = spec?.envVarName ? process.env[spec.envVarName]?.trim() : ""
		if (envVal) {
			return {
				apiKey: envVal,
				source: "env",
				keyHint: maskApiKey(envVal),
			}
		}
		return { apiKey: null, source: "none", keyHint: null }
	}

	/**
	 * Converts an internal record into a secret-safe view for Web Console responses.
	 */
	public toPublicView(record: AiProviderRecord): AiProviderPublicView {
		const spec = getBuiltInProviderSpec(record.id)
		const cred = this.resolveCredential(record)
		const requiresApiKey = spec?.requiresApiKey ?? false
		const configured =
			record.providerType === "local_llm"
				? true
				: requiresApiKey
					? cred.apiKey !== null
					: Boolean(record.baseUrl || spec?.defaultBaseUrl)

		return {
			id: record.id,
			providerType: record.providerType,
			displayName: record.displayName,
			baseUrl: record.baseUrl,
			defaultBaseUrl: spec?.defaultBaseUrl ?? null,
			envVarName: spec?.envVarName ?? null,
			configured,
			keySource: cred.source,
			keyHint: cred.keyHint,
			requiresApiKey,
			enabled: record.enabled,
			priority: record.priority,
			selectedModel: record.selectedModel || spec?.defaultModel || null,
			fallbackModel: record.fallbackModel,
			supportsVision: record.supportsVision,
			supportsAudio: record.supportsAudio,
			allowPrivateUrl: record.allowPrivateUrl,
			isCustom: !spec,
			lastModelsCache: record.lastModelsCache,
			lastModelsFetchedAt: record.lastModelsFetchedAt,
			lastTestStatus: record.lastTestStatus,
			lastTestLatencyMs: record.lastTestLatencyMs,
			lastTestSummary: record.lastTestSummary,
			lastTestedAt: record.lastTestedAt,
		}
	}

	/**
	 * Lists all providers (merging built-in defaults seamlessly even on a fresh database).
	 */
	public async listProviders(): Promise<AiProviderRecord[]> {
		const rows = await sql`
			SELECT * FROM public.ai_providers
			ORDER BY priority ASC, id ASC
		`
		const dbMap = new Map<string, AiProviderRecord>()
		for (const raw of rows as Record<string, unknown>[]) {
			const mapped = mapProviderRow(raw)
			dbMap.set(mapped.id, mapped)
		}

		const merged: AiProviderRecord[] = []
		for (const spec of BUILTIN_AI_PROVIDERS) {
			const existing = dbMap.get(spec.id)
			if (existing) {
				merged.push(existing)
				dbMap.delete(spec.id)
			} else {
				merged.push({
					id: spec.id,
					providerType: spec.providerType,
					displayName: spec.displayName,
					baseUrl: null,
					encryptedApiKey: null,
					keyHint: null,
					enabled:
						spec.providerType === "local_llm"
							? isAndroidContainerMode() ||
								Boolean(process.env.LOCAL_LLM_URL?.trim())
							: true,
					priority: spec.defaultPriority,
					selectedModel: spec.defaultModel,
					fallbackModel: null,
					supportsVision: spec.supportsVision,
					supportsAudio: spec.supportsAudio,
					allowPrivateUrl: spec.providerType === "local_llm",
					lastModelsCache: [],
					lastModelsFetchedAt: null,
					lastTestStatus: null,
					lastTestLatencyMs: null,
					lastTestSummary: null,
					lastTestedAt: null,
				})
			}
		}

		// Append any custom OpenAI-compatible providers
		for (const custom of dbMap.values()) {
			merged.push(custom)
		}

		return merged.sort((a, b) => a.priority - b.priority || a.id.localeCompare(b.id))
	}

	public async getProviderById(id: string): Promise<AiProviderRecord | null> {
		const list = await this.listProviders()
		return list.find((p) => p.id === id) ?? null
	}

	/**
	 * Inserts or updates a provider entry. Omit `apiKey` to preserve the stored encrypted secret.
	 */
	public async upsertProvider(
		id: string,
		input: {
			providerType?: AiProviderType
			displayName?: string
			baseUrl?: string | null
			apiKey?: string | null
			clearApiKey?: boolean
			enabled?: boolean
			priority?: number
			selectedModel?: string | null
			fallbackModel?: string | null
			supportsVision?: boolean
			supportsAudio?: boolean
			allowPrivateUrl?: boolean
		},
	): Promise<AiProviderRecord> {
		const current = await this.getProviderById(id)
		const spec = getBuiltInProviderSpec(id)
		const providerType: AiProviderType =
			input.providerType ?? current?.providerType ?? spec?.providerType ?? "custom"
		const displayName =
			input.displayName?.trim() || current?.displayName || spec?.displayName || id
		const baseUrl =
			input.baseUrl !== undefined
				? input.baseUrl?.trim() || null
				: (current?.baseUrl ?? null)

		let encryptedApiKey = current?.encryptedApiKey ?? null
		let keyHint = current?.keyHint ?? null
		if (input.clearApiKey) {
			encryptedApiKey = null
			keyHint = null
		} else if (typeof input.apiKey === "string" && input.apiKey.trim()) {
			const cleanKey = input.apiKey.trim()
			encryptedApiKey = encryptSecret(cleanKey)
			keyHint = maskApiKey(cleanKey)
		}

		const enabled = input.enabled ?? current?.enabled ?? true
		const priority =
			input.priority !== undefined
				? input.priority
				: (current?.priority ?? spec?.defaultPriority ?? 80)
		const selectedModel =
			input.selectedModel !== undefined
				? input.selectedModel?.trim() || null
				: (current?.selectedModel ?? spec?.defaultModel ?? null)
		const fallbackModel =
			input.fallbackModel !== undefined
				? input.fallbackModel?.trim() || null
				: (current?.fallbackModel ?? null)
		const supportsVision =
			input.supportsVision ?? current?.supportsVision ?? spec?.supportsVision ?? false
		const supportsAudio =
			input.supportsAudio ?? current?.supportsAudio ?? spec?.supportsAudio ?? false
		const allowPrivateUrl =
			input.allowPrivateUrl ??
			current?.allowPrivateUrl ??
			providerType === "local_llm"

		await sql`
			INSERT INTO public.ai_providers (
				id, provider_type, display_name, base_url,
				encrypted_api_key, key_hint, enabled, priority,
				selected_model, fallback_model, supports_vision, supports_audio,
				allow_private_url, updated_at
			)
			VALUES (
				${id}, ${providerType}, ${displayName}, ${baseUrl},
				${encryptedApiKey}, ${keyHint}, ${enabled}, ${priority},
				${selectedModel}, ${fallbackModel}, ${supportsVision}, ${supportsAudio},
				${allowPrivateUrl}, CURRENT_TIMESTAMP
			)
			ON CONFLICT (id) DO UPDATE SET
				provider_type = EXCLUDED.provider_type,
				display_name = EXCLUDED.display_name,
				base_url = EXCLUDED.base_url,
				encrypted_api_key = EXCLUDED.encrypted_api_key,
				key_hint = EXCLUDED.key_hint,
				enabled = EXCLUDED.enabled,
				priority = EXCLUDED.priority,
				selected_model = EXCLUDED.selected_model,
				fallback_model = EXCLUDED.fallback_model,
				supports_vision = EXCLUDED.supports_vision,
				supports_audio = EXCLUDED.supports_audio,
				allow_private_url = EXCLUDED.allow_private_url,
				updated_at = CURRENT_TIMESTAMP
		`

		const updated = await this.getProviderById(id)
		if (!updated) throw new Error(`Failed loading saved provider "${id}"`)
		return updated
	}

	public async deleteProvider(id: string): Promise<"deleted" | "cleared"> {
		const spec = getBuiltInProviderSpec(id)
		if (spec) {
			await this.upsertProvider(id, { clearApiKey: true })
			return "cleared"
		}
		await sql`DELETE FROM public.ai_providers WHERE id = ${id}`
		return "deleted"
	}

	public async saveModelsCache(
		id: string,
		models: AiModelInfo[],
	): Promise<void> {
		const ensured = await this.upsertProvider(id, {})
		await sql`
			UPDATE public.ai_providers
			SET
				last_models_cache = ${JSON.stringify(models)}::jsonb,
				last_models_fetched_at = CURRENT_TIMESTAMP,
				updated_at = CURRENT_TIMESTAMP
			WHERE id = ${ensured.id}
		`
	}

	public async saveTestReport(
		id: string,
		report: AiQualityReport,
	): Promise<void> {
		const ensured = await this.upsertProvider(id, {})
		await sql`
			UPDATE public.ai_providers
			SET
				last_test_status = ${report.status},
				last_test_latency_ms = ${Math.round(report.latencyMs)},
				last_test_summary = ${JSON.stringify(report)}::jsonb,
				last_tested_at = CURRENT_TIMESTAMP,
				updated_at = CURRENT_TIMESTAMP
			WHERE id = ${ensured.id}
		`
	}

	public async getRoutingSettings(
		scopeId = "global",
	): Promise<AiRoutingSettings> {
		const rows = await sql`
			SELECT
				scope_id as "scopeId",
				chat_provider_id as "chatProviderId",
				chat_model as "chatModel",
				vision_provider_id as "visionProviderId",
				vision_model as "visionModel",
				audio_provider_id as "audioProviderId",
				audio_model as "audioModel",
				utility_provider_id as "utilityProviderId",
				utility_model as "utilityModel",
				updated_at as "updatedAt"
			FROM public.ai_routing_settings
			WHERE scope_id = ${scopeId}
			LIMIT 1
		`
		if (rows.length === 0) {
			return {
				scopeId,
				chatProviderId: "gemini",
				chatModel: null,
				visionProviderId: "gemini",
				visionModel: null,
				audioProviderId: "gemini",
				audioModel: null,
				utilityProviderId: "gemini",
				utilityModel: null,
			}
		}
		return rows[0] as unknown as AiRoutingSettings
	}

	public async updateRoutingSettings(
		partial: Partial<AiRoutingSettings>,
		scopeId = "global",
	): Promise<AiRoutingSettings> {
		const current = await this.getRoutingSettings(scopeId)
		const merged: AiRoutingSettings = {
			scopeId,
			chatProviderId:
				partial.chatProviderId !== undefined
					? partial.chatProviderId?.trim() || null
					: current.chatProviderId,
			chatModel:
				partial.chatModel !== undefined
					? partial.chatModel?.trim() || null
					: current.chatModel,
			visionProviderId:
				partial.visionProviderId !== undefined
					? partial.visionProviderId?.trim() || null
					: current.visionProviderId,
			visionModel:
				partial.visionModel !== undefined
					? partial.visionModel?.trim() || null
					: current.visionModel,
			audioProviderId:
				partial.audioProviderId !== undefined
					? partial.audioProviderId?.trim() || null
					: current.audioProviderId,
			audioModel:
				partial.audioModel !== undefined
					? partial.audioModel?.trim() || null
					: current.audioModel,
			utilityProviderId:
				partial.utilityProviderId !== undefined
					? partial.utilityProviderId?.trim() || null
					: current.utilityProviderId,
			utilityModel:
				partial.utilityModel !== undefined
					? partial.utilityModel?.trim() || null
					: current.utilityModel,
		}

		await sql`
			INSERT INTO public.ai_routing_settings (
				scope_id, chat_provider_id, chat_model,
				vision_provider_id, vision_model,
				audio_provider_id, audio_model,
				utility_provider_id, utility_model, updated_at
			)
			VALUES (
				${scopeId}, ${merged.chatProviderId}, ${merged.chatModel},
				${merged.visionProviderId}, ${merged.visionModel},
				${merged.audioProviderId}, ${merged.audioModel},
				${merged.utilityProviderId}, ${merged.utilityModel}, CURRENT_TIMESTAMP
			)
			ON CONFLICT (scope_id) DO UPDATE SET
				chat_provider_id = EXCLUDED.chat_provider_id,
				chat_model = EXCLUDED.chat_model,
				vision_provider_id = EXCLUDED.vision_provider_id,
				vision_model = EXCLUDED.vision_model,
				audio_provider_id = EXCLUDED.audio_provider_id,
				audio_model = EXCLUDED.audio_model,
				utility_provider_id = EXCLUDED.utility_provider_id,
				utility_model = EXCLUDED.utility_model,
				updated_at = CURRENT_TIMESTAMP
		`

		return this.getRoutingSettings(scopeId)
	}
}

export const aiConfigRepository = AiConfigRepository.getInstance()
