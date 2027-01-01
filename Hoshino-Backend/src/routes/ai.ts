import { aiConfigRepository } from "@repositories/aiConfig.repository"
import {
	compareAiProviders,
	fetchProviderModelsLive,
	runPlaygroundChat,
	runProviderProbe,
} from "@services/aiDiagnostics"
import { validateProviderBaseUrl } from "@utils/aiProviders/adapters"
import type { AiProviderType } from "@utils/aiProviders/types"
import { logger } from "@utils/logger"
import { Elysia, t } from "elysia"

const PROVIDER_TYPE_SCHEMA = t.Union([
	t.Literal("gemini"),
	t.Literal("openai"),
	t.Literal("anthropic"),
	t.Literal("openrouter"),
	t.Literal("groq"),
	t.Literal("deepseek"),
	t.Literal("local_llm"),
	t.Literal("custom"),
])

export const aiRoutes = new Elysia({ prefix: "/api/ai" })
	// GET /api/ai/providers - List all built-in and custom AI providers (keys always masked)
	.get("/providers", async ({ set }) => {
		try {
			const list = await aiConfigRepository.listProviders()
			return {
				success: true,
				data: list.map((r) => aiConfigRepository.toPublicView(r)),
			}
		} catch (error) {
			set.status = 500
			logger.error("/routes/ai.ts", `Failed listing AI providers: ${error}`)
			return {
				success: false,
				message: error instanceof Error ? error.message : String(error),
			}
		}
	})

	// PUT /api/ai/providers/:id - Create or update provider settings (omit apiKey to preserve stored secret)
	.put(
		"/providers/:id",
		async ({ params, body, set }) => {
			try {
				const id = decodeURIComponent(params.id).trim()
				if (body.baseUrl?.trim()) {
					const existing = await aiConfigRepository.getProviderById(id)
					const pType: AiProviderType =
						body.providerType ?? existing?.providerType ?? "custom"
					validateProviderBaseUrl(
						body.baseUrl,
						pType,
						body.allowPrivateUrl ?? existing?.allowPrivateUrl ?? false,
					)
				}
				const saved = await aiConfigRepository.upsertProvider(id, body)
				return {
					success: true,
					data: aiConfigRepository.toPublicView(saved),
					message: `Saved ${saved.displayName} configuration`,
				}
			} catch (error) {
				set.status = 400
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				providerType: t.Optional(PROVIDER_TYPE_SCHEMA),
				displayName: t.Optional(t.String()),
				baseUrl: t.Optional(t.Nullable(t.String())),
				apiKey: t.Optional(t.Nullable(t.String())),
				clearApiKey: t.Optional(t.Boolean()),
				enabled: t.Optional(t.Boolean()),
				priority: t.Optional(t.Integer()),
				selectedModel: t.Optional(t.Nullable(t.String())),
				fallbackModel: t.Optional(t.Nullable(t.String())),
				supportsVision: t.Optional(t.Boolean()),
				supportsAudio: t.Optional(t.Boolean()),
				allowPrivateUrl: t.Optional(t.Boolean()),
			}),
		},
	)

	// POST /api/ai/providers/custom - Add a custom OpenAI-compatible provider
	.post(
		"/providers/custom",
		async ({ body, set }) => {
			try {
				const slug = body.displayName
					.toLowerCase()
					.replace(/[^a-z0-9]+/g, "_")
					.replace(/^_+|_+$/g, "")
					.slice(0, 32)
				const id = `custom:${slug || Date.now()}`
				validateProviderBaseUrl(
					body.baseUrl,
					"custom",
					Boolean(body.allowPrivateUrl),
				)
				const saved = await aiConfigRepository.upsertProvider(id, {
					providerType: "custom",
					displayName: body.displayName.trim(),
					baseUrl: body.baseUrl.trim(),
					apiKey: body.apiKey ?? null,
					selectedModel: body.selectedModel ?? null,
					supportsVision: Boolean(body.supportsVision),
					supportsAudio: Boolean(body.supportsAudio),
					allowPrivateUrl: Boolean(body.allowPrivateUrl),
					enabled: true,
					priority: body.priority ?? 80,
				})
				set.status = 201
				return {
					success: true,
					data: aiConfigRepository.toPublicView(saved),
					message: `Added custom provider ${saved.displayName}`,
				}
			} catch (error) {
				set.status = 400
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				displayName: t.String({ minLength: 1, maxLength: 80 }),
				baseUrl: t.String({ minLength: 8 }),
				apiKey: t.Optional(t.Nullable(t.String())),
				selectedModel: t.Optional(t.Nullable(t.String())),
				supportsVision: t.Optional(t.Boolean()),
				supportsAudio: t.Optional(t.Boolean()),
				allowPrivateUrl: t.Optional(t.Boolean()),
				priority: t.Optional(t.Integer()),
			}),
		},
	)

	// DELETE /api/ai/providers/:id - Delete custom provider or clear saved DB key on built-in provider
	.delete("/providers/:id", async ({ params, set }) => {
		try {
			const id = decodeURIComponent(params.id).trim()
			const action = await aiConfigRepository.deleteProvider(id)
			return {
				success: true,
				data: { id, action },
				message:
					action === "deleted"
						? `Removed custom provider ${id}`
						: `Cleared stored API key for ${id} (reverts to .env fallback if set)`,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: error instanceof Error ? error.message : String(error),
			}
		}
	})

	// POST /api/ai/providers/:id/models - Live fetch model catalog (accepts unsaved draft overrides)
	.post(
		"/providers/:id/models",
		async ({ params, body, set }) => {
			try {
				const id = decodeURIComponent(params.id).trim()
				const models = await fetchProviderModelsLive(id, {
					apiKey: body?.apiKey || undefined,
					baseUrl: body?.baseUrl || undefined,
					providerType: body?.providerType,
					allowPrivateUrl: body?.allowPrivateUrl,
				})
				return {
					success: true,
					data: models,
					message: `Fetched ${models.length} models`,
				}
			} catch (error) {
				set.status = 400
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Optional(
				t.Object({
					apiKey: t.Optional(t.String()),
					baseUrl: t.Optional(t.String()),
					providerType: t.Optional(PROVIDER_TYPE_SCHEMA),
					allowPrivateUrl: t.Optional(t.Boolean()),
				}),
			),
		},
	)

	// POST /api/ai/providers/:id/test - Run quick, quality suite, or custom response quality probe
	.post(
		"/providers/:id/test",
		async ({ params, body, set }) => {
			try {
				const id = decodeURIComponent(params.id).trim()
				const report = await runProviderProbe({
					providerId: id,
					mode: body.mode,
					model: body.model,
					customPrompt: body.customPrompt,
					apiKeyOverride: body.apiKey,
					baseUrlOverride: body.baseUrl,
					allowPrivateUrlOverride: body.allowPrivateUrl,
				})
				return {
					success: report.status !== "fail",
					data: report,
					message:
						report.status === "fail"
							? report.error || "Provider test failed"
							: `Test ${report.status.toUpperCase()} (${report.score}/100 · ${report.latencyMs}ms)`,
				}
			} catch (error) {
				set.status = 400
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				mode: t.Union([
					t.Literal("quick"),
					t.Literal("quality"),
					t.Literal("custom"),
				]),
				model: t.Optional(t.String()),
				customPrompt: t.Optional(t.String()),
				apiKey: t.Optional(t.String()),
				baseUrl: t.Optional(t.String()),
				allowPrivateUrl: t.Optional(t.Boolean()),
			}),
		},
	)

	// POST /api/ai/compare - Side-by-side benchmark across 2–4 provider/model pairs
	.post(
		"/compare",
		async ({ body, set }) => {
			try {
				const entries = await compareAiProviders({
					targets: body.targets,
					prompt: body.prompt,
					systemInstruction: body.systemInstruction,
				})
				return { success: true, data: entries }
			} catch (error) {
				set.status = 400
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				targets: t.Array(
					t.Object({
						providerId: t.String(),
						model: t.Optional(t.String()),
					}),
					{ minItems: 1, maxItems: 4 },
				),
				prompt: t.String({ minLength: 1, maxLength: 4000 }),
				systemInstruction: t.Optional(t.String()),
			}),
		},
	)

	// POST /api/ai/playground - Interactive Web Console chatbot tester
	.post(
		"/playground",
		async ({ body, set }) => {
			try {
				const result = await runPlaygroundChat({
					providerId: body.providerId,
					model: body.model,
					mode: body.mode,
					customSystemPrompt: body.customSystemPrompt,
					messages: body.messages,
					temperature: body.temperature,
				})
				return { success: true, data: result }
			} catch (error) {
				set.status = 400
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				providerId: t.String(),
				model: t.Optional(t.String()),
				mode: t.Union([
					t.Literal("hoshino_concise"),
					t.Literal("hoshino_normal"),
					t.Literal("general"),
					t.Literal("custom"),
				]),
				customSystemPrompt: t.Optional(t.String()),
				temperature: t.Optional(t.Number({ minimum: 0, maximum: 2 })),
				messages: t.Array(
					t.Object({
						role: t.Union([
							t.Literal("system"),
							t.Literal("user"),
							t.Literal("assistant"),
						]),
						content: t.String({ minLength: 1, maxLength: 8000 }),
					}),
					{ minItems: 1, maxItems: 24 },
				),
			}),
		},
	)

	// GET /api/ai/routing - Read global capability routing settings
	.get("/routing", async ({ set }) => {
		try {
			const routing = await aiConfigRepository.getRoutingSettings("global")
			return { success: true, data: routing }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: error instanceof Error ? error.message : String(error),
			}
		}
	})

	// PUT /api/ai/routing - Update global capability routing settings
	.put(
		"/routing",
		async ({ body, set }) => {
			try {
				const updated = await aiConfigRepository.updateRoutingSettings(
					body,
					"global",
				)
				return {
					success: true,
					data: updated,
					message: "AI routing settings updated",
				}
			} catch (error) {
				set.status = 400
				return {
					success: false,
					message: error instanceof Error ? error.message : String(error),
				}
			}
		},
		{
			body: t.Object({
				chatProviderId: t.Optional(t.Nullable(t.String())),
				chatModel: t.Optional(t.Nullable(t.String())),
				visionProviderId: t.Optional(t.Nullable(t.String())),
				visionModel: t.Optional(t.Nullable(t.String())),
				audioProviderId: t.Optional(t.Nullable(t.String())),
				audioModel: t.Optional(t.Nullable(t.String())),
				utilityProviderId: t.Optional(t.Nullable(t.String())),
				utilityModel: t.Optional(t.Nullable(t.String())),
			}),
		},
	)
