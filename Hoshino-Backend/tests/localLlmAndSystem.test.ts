import { afterEach, describe, expect, test } from "bun:test"
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import type { MessageRecord } from "../src/repositories/message.repository"
import type {
	CrashEventRecord,
	CrashIssueRecord,
} from "../src/services/crashlytics"
import {
	resolveFrontendBundleDir,
	resolveSafeStaticFilePath,
	serveFrontendAssetOrSpa,
} from "../src/utils/frontendHost"
import {
	completeLocalChat,
	LocalLlmUnavailableError,
	probeLocalLlmHealth,
	resolveLocalLlmConfig,
} from "../src/utils/localLlm"
import {
	formatChatDigestMessages,
	formatCrashTriageMessages,
	parseChatDigestResponse,
	parseCrashTriageResponse,
} from "../src/utils/privacyTriage"

const tempDirs: string[] = []
const originalEnvFrontendDir = process.env.HOSHINO_FRONTEND_DIR

afterEach(() => {
	while (tempDirs.length > 0) {
		const dir = tempDirs.pop()
		if (dir) rmSync(dir, { recursive: true, force: true })
	}
	if (originalEnvFrontendDir === undefined) {
		delete process.env.HOSHINO_FRONTEND_DIR
	} else {
		process.env.HOSHINO_FRONTEND_DIR = originalEnvFrontendDir
	}
})

describe("Local LLM Client & Privacy Triage", () => {
	test("resolveLocalLlmConfig normalizes URLs and validates protocols", () => {
		const def = resolveLocalLlmConfig("http://127.0.0.1:8081///", "qwen-0.5b")
		expect(def.endpoint).toBe("http://127.0.0.1:8081")
		expect(def.model).toBe("qwen-0.5b")

		expect(() => resolveLocalLlmConfig("file:///tmp/llm.sock")).toThrow(
			LocalLlmUnavailableError,
		)
	})

	test("probeLocalLlmHealth handles /health, /v1/models fallback, and offline state", async () => {
		const okFetch = (async () =>
			new Response("ok", { status: 200 })) as unknown as typeof fetch
		const healthy = await probeLocalLlmHealth(
			1000,
			okFetch,
			"http://127.0.0.1:8081",
		)
		expect(healthy.available).toBe(true)

		let callCount = 0
		const fallbackFetch = (async (url: string) => {
			callCount++
			if (String(url).endsWith("/health")) {
				return new Response("not found", { status: 404 })
			}
			return new Response(JSON.stringify({ data: [] }), { status: 200 })
		}) as unknown as typeof fetch
		const fallback = await probeLocalLlmHealth(
			1000,
			fallbackFetch,
			"http://127.0.0.1:8081",
		)
		expect(fallback.available).toBe(true)
		expect(callCount).toBe(2)

		const offlineFetch = (async () => {
			throw new Error("ECONNREFUSED")
		}) as unknown as typeof fetch
		const offline = await probeLocalLlmHealth(
			1000,
			offlineFetch,
			"http://127.0.0.1:8081",
		)
		expect(offline.available).toBe(false)
		expect(offline.reason).toContain("ECONNREFUSED")
	})

	test("completeLocalChat parses completions and throws cleanly on failure", async () => {
		const okFetch = (async () =>
			new Response(
				JSON.stringify({
					model: "qwen2.5-1.5b-q4",
					choices: [{ message: { content: '  {"summary":"All clear"}  ' } }],
					usage: { prompt_tokens: 42, completion_tokens: 18 },
				}),
				{ status: 200 },
			)) as unknown as typeof fetch

		const res = await completeLocalChat(
			[{ role: "user", content: "Summarize" }],
			{ fetchImpl: okFetch, endpoint: "http://127.0.0.1:8081" },
		)
		expect(res.text).toBe('{"summary":"All clear"}')
		expect(res.model).toBe("qwen2.5-1.5b-q4")
		expect(res.promptTokens).toBe(42)

		const errFetch = (async () =>
			new Response(JSON.stringify({ error: { message: "Model unloaded" } }), {
				status: 503,
			})) as unknown as typeof fetch

		await expect(
			completeLocalChat([{ role: "user", content: "Hi" }], {
				fetchImpl: errFetch,
				endpoint: "http://127.0.0.1:8081",
			}),
		).rejects.toThrow("Model unloaded")
	})

	test("formatChatDigestMessages & parseChatDigestResponse handle JSON, fenced JSON, and fallback", () => {
		const msgs: MessageRecord[] = [
			{
				id: "m1",
				agentId: "hoshino",
				jid: "120363@g.us",
				fromMe: false,
				sender: "6281234567890@s.whatsapp.net",
				pushName: "Shiroko",
				messageType: "text",
				content: {
					text: "Meeting at 14:00, token AIzaSyDummySecretValue1234567890",
				},
				status: "received",
				timestamp: new Date(),
			},
		]

		const prompt = formatChatDigestMessages("Abydos Council", 3, msgs)
		expect(prompt.analyzedCount).toBe(1)
		expect(prompt.messages[1]?.content).not.toContain(
			"AIzaSyDummySecretValue1234567890",
		)

		const fenced = parseChatDigestResponse(
			'```json\n{"summary":"Discussed schedule.","keyTopics":["Meeting 14:00"],"actionItems":["Confirm room"]}\n```',
			1,
			3,
			"qwen-0.5b",
			120,
		)
		expect(fenced.summary).toBe("Discussed schedule.")
		expect(fenced.keyTopics).toEqual(["Meeting 14:00"])
		expect(fenced.actionItems).toEqual(["Confirm room"])

		const plain = parseChatDigestResponse(
			"Plain fallback summary from 0.5B model.",
			1,
			3,
			"qwen-0.5b",
			90,
		)
		expect(plain.summary).toBe("Plain fallback summary from 0.5B model.")
		expect(plain.keyTopics).toEqual([])
	})

	test("formatCrashTriageMessages & parseCrashTriageResponse handle stack, redaction, and fallback", () => {
		const issue: CrashIssueRecord = {
			id: 7,
			fingerprint: "abc",
			platform: "backend",
			severity: "fatal",
			status: "open",
			errorName: "Error",
			message: "Failed connecting with ?key=AIzaSyDummySecretValue1234567890",
			source: "/utils/db.ts",
			agentId: "hoshino",
			occurrenceCount: 4,
			firstSeenAt: new Date().toISOString(),
			lastSeenAt: new Date().toISOString(),
			resolvedAt: null,
			sampleStack: "Error: boom\n    at connect (/app/db.ts:12:5)",
			sampleMetadata: {},
		}
		const ev: CrashEventRecord = {
			id: 1,
			issueId: 7,
			platform: "backend",
			severity: "fatal",
			errorName: "Error",
			message: issue.message,
			stack: issue.sampleStack,
			source: "/utils/db.ts",
			agentId: "hoshino",
			metadata: {},
			breadcrumbs: [
				{
					timestamp: "2026-12-11T10:00:00Z",
					level: "error",
					source: "db.ts",
					message: "Connection refused on 5432",
				},
			],
			occurredAt: new Date().toISOString(),
		}

		const prompt = formatCrashTriageMessages(issue, ev)
		expect(prompt[1]?.content).not.toContain("AIzaSyDummySecretValue1234567890")
		expect(prompt[1]?.content).toContain("Breadcrumbs")

		const parsed = parseCrashTriageResponse(
			'{"rootCause":"DB port down","impactedModule":"src/utils/db.ts","severityAssessment":"Critical","suggestedFix":"Start Postgres/PGlite","confidence":"high"}',
			"qwen-1.5b",
			210,
			"/utils/db.ts",
		)
		expect(parsed.confidence).toBe("high")
		expect(parsed.impactedModule).toBe("src/utils/db.ts")

		const fallback = parseCrashTriageResponse(
			"Unstructured hint",
			"qwen-0.5b",
			100,
			"/utils/db.ts",
		)
		expect(fallback.confidence).toBe("low")
		expect(fallback.impactedModule).toBe("/utils/db.ts")
	})
})

describe("Android Static Frontend Host Helpers", () => {
	test("resolves HOSHINO_FRONTEND_DIR, serves SPA routes, and blocks path traversal", async () => {
		const dir = mkdtempSync(path.join(os.tmpdir(), "hoshino-frontend-host-"))
		tempDirs.push(dir)
		mkdirSync(path.join(dir, "assets"), { recursive: true })
		writeFileSync(
			path.join(dir, "index.html"),
			"<html><body>Hoshino</body></html>",
		)
		writeFileSync(path.join(dir, "assets", "app.js"), "console.log('ok')")

		process.env.HOSHINO_FRONTEND_DIR = dir
		expect(resolveFrontendBundleDir()).toBe(path.resolve(dir))

		expect(await serveFrontendAssetOrSpa(dir, "/api/agents")).toBeNull()

		const rootRes = await serveFrontendAssetOrSpa(dir, "/")
		expect(rootRes?.status).toBe(200)
		expect(await rootRes?.text()).toContain("Hoshino")

		const spaRes = await serveFrontendAssetOrSpa(dir, "/console/agents/hoshino")
		expect(spaRes?.status).toBe(200)
		expect(await spaRes?.text()).toContain("Hoshino")

		const assetRes = await serveFrontendAssetOrSpa(dir, "/assets/app.js")
		expect(assetRes?.status).toBe(200)
		expect(assetRes?.headers.get("Cache-Control")).toContain("immutable")

		const missingAsset = await serveFrontendAssetOrSpa(
			dir,
			"/assets/missing.js",
		)
		expect(missingAsset?.status).toBe(404)

		expect(resolveSafeStaticFilePath(dir, "/../../etc/passwd")).toBeNull()
		const traversal = await serveFrontendAssetOrSpa(
			dir,
			"/%2e%2e/%2e%2e/secret",
		)
		expect(traversal?.status).toBe(403)
	})
})
