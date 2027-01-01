import { describe, expect, test } from "bun:test"
import {
	classifySpeedTier,
	extractAndValidateJson,
} from "@services/aiDiagnostics"
import { validateProviderBaseUrl } from "@utils/aiProviders/adapters"
import {
	BUILTIN_AI_PROVIDERS,
	inferModelCapabilities,
} from "@utils/aiProviders/catalog"
import { redactSensitiveText } from "@utils/logger"
import { decryptSecret, encryptSecret, maskApiKey } from "@utils/secretBox"

describe("secretBox encryption & masking", () => {
	test("encrypts and decrypts API keys round-trip via AES-256-GCM", () => {
		const original = "AIzaSyTEST_FAKE_KEY_1234567890abcdef"
		const encrypted = encryptSecret(original)
		expect(encrypted.startsWith("v1:")).toBe(true)
		expect(encrypted).not.toContain(original)
		expect(decryptSecret(encrypted)).toBe(original)
	})

	test("rejects tampered ciphertext payloads cleanly", () => {
		const encrypted = encryptSecret("sk-proj-testkey1234567890123456")
		const tampered = `${encrypted.slice(0, -2)}ff`
		expect(decryptSecret(tampered)).toBeNull()
		expect(decryptSecret("bad-format")).toBeNull()
		expect(decryptSecret(null)).toBeNull()
	})

	test("masks API keys safely without revealing secrets", () => {
		expect(maskApiKey("AIzaSyTEST1234567890WXYZ")).toBe("AIza…WXYZ")
		expect(maskApiKey("short")).toBe("••••••")
		expect(maskApiKey("")).toBeNull()
	})
})

describe("multi-provider redaction", () => {
	test("redacts Gemini, OpenAI, Anthropic, OpenRouter, and Groq keys in logs", () => {
		const raw = [
			"gemini=AIzaSyFakeKeyValue1234567890abcdef",
			"openai=sk-proj-1234567890abcdefghijklmnop",
			"claude=sk-ant-api03-1234567890abcdefghijklmn",
			"openrouter=sk-or-v1-1234567890abcdefghijklmn",
			"groq=gsk_1234567890abcdefghijklmnop",
			'headers={"x-api-key":"my-secret-header-value"}',
		].join(" ")
		const clean = redactSensitiveText(raw)
		expect(clean).not.toContain("AIzaSyFakeKeyValue")
		expect(clean).not.toContain("sk-proj-1234567890")
		expect(clean).not.toContain("sk-ant-api03-1234567890")
		expect(clean).not.toContain("sk-or-v1-1234567890")
		expect(clean).not.toContain("gsk_1234567890")
		expect(clean).not.toContain("my-secret-header-value")
	})
})

describe("AI provider catalog & SSRF guard", () => {
	test("lists all built-in providers including local_llm", () => {
		const ids = BUILTIN_AI_PROVIDERS.map((p) => p.id)
		expect(ids).toContain("gemini")
		expect(ids).toContain("openai")
		expect(ids).toContain("anthropic")
		expect(ids).toContain("openrouter")
		expect(ids).toContain("groq")
		expect(ids).toContain("deepseek")
		expect(ids).toContain("local_llm")
		const gemini = BUILTIN_AI_PROVIDERS.find((p) => p.id === "gemini")
		expect(gemini?.defaultModel).toBe("gemini-3.5-flash-lite")
	})

	test("infers vision, audio, and reasoning capabilities from model IDs", () => {
		expect(inferModelCapabilities("gemini-2.5-flash", "gemini")).toEqual({
			supportsVision: true,
			supportsAudio: true,
			supportsReasoning: false,
		})
		expect(inferModelCapabilities("deepseek-reasoner", "deepseek")).toEqual({
			supportsVision: false,
			supportsAudio: false,
			supportsReasoning: true,
		})
		expect(inferModelCapabilities("gpt-4o-mini", "openai").supportsVision).toBe(
			true,
		)
	})

	test("blocks private/LAN URLs unless local_llm or allowPrivateUrl opt-in", () => {
		expect(() =>
			validateProviderBaseUrl("http://127.0.0.1:11434/v1", "custom", false),
		).toThrow()
		expect(
			validateProviderBaseUrl("http://127.0.0.1:11434/v1", "custom", true),
		).toBe("http://127.0.0.1:11434/v1")
		expect(
			validateProviderBaseUrl("http://127.0.0.1:8081", "local_llm", false),
		).toBe("http://127.0.0.1:8081")
		expect(() =>
			validateProviderBaseUrl("file:///etc/passwd", "custom", true),
		).toThrow()
	})
})

describe("diagnostics helpers", () => {
	test("classifies latency speed tiers accurately", () => {
		expect(classifySpeedTier(650)).toBe("fast")
		expect(classifySpeedTier(2400)).toBe("normal")
		expect(classifySpeedTier(5200)).toBe("slow")
	})

	test("validates strict JSON probe payloads with or without code fences", () => {
		expect(
			extractAndValidateJson('{"ok":true,"student":"Hoshino","school":"Abydos"}'),
		).toBe(true)
		expect(
			extractAndValidateJson(
				'```json\n{"ok":true,"student":"Hoshino"}\n```',
			),
		).toBe(true)
		expect(extractAndValidateJson('{"ok":false}')).toBe(false)
		expect(extractAndValidateJson("not json")).toBe(false)
	})
})
