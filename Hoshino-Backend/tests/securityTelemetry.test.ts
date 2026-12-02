import { describe, expect, test } from "bun:test"
import { databaseRepository } from "../src/repositories/database.repository"
import {
	cleanLoggerStackFrames,
	inferSemanticErrorName,
	redactSensitiveText,
} from "../src/utils/logger"
import {
	assertSafeExternalUrl,
	isPrivateOrReservedHost,
	runCommandWithTimeout,
	withTimeout,
} from "../src/utils/networkGuard"

describe("Security Hardening, Timeouts & Crashlytics Error Classification", () => {
	test("inferSemanticErrorName eliminates generic LoggedError across runtime scenarios", () => {
		expect(
			inferSemanticErrorName(
				'[agent_nay] Command "tomp4" timed out after 60s for 62812@s.whatsapp.net',
				"/services/commandLoader.ts",
			),
		).toBe("CommandTimeoutError")

		expect(
			inferSemanticErrorName(
				"Failed to unwrap ViewOnce: Error: No valid media URL or directPath present in message",
				"/commands/utility/viewonce.ts",
			),
		).toBe("MediaDecryptionError")

		expect(
			inferSemanticErrorName(
				"AI Error: The operation timed out.",
				"/commands/utility/ai.ts",
			),
		).toBe("CommandTimeoutError")

		expect(
			inferSemanticErrorName(
				"GEMINI_API_KEY is not configured",
				"/commands/utility/ai.ts",
			),
		).toBe("AIServiceError")

		expect(
			inferSemanticErrorName(
				"Sticker video conversion error: ffmpeg exited with code 1",
				"/commands/utility/tovideo.ts",
			),
		).toBe("MediaConversionError")

		expect(
			inferSemanticErrorName(
				"Facebook download failed for URL",
				"/commands/downloaders/facebook.ts",
			),
		).toBe("DownloaderError")

		expect(
			inferSemanticErrorName(
				"Failed to prune messages",
				"/repositories/database.repository.ts",
			),
		).toBe("DatabaseError")

		expect(
			inferSemanticErrorName("Unknown route glitch", "/routes/agents.ts"),
		).toBe("RouteHandlerError")
	})

	test("cleanLoggerStackFrames strips internal logger frames cleanly", () => {
		const synthetic = [
			"Error: Failed to unwrap ViewOnce",
			"    at log (/root/Hoshino/Hoshino-Backend/src/utils/logger.ts:252:34)",
			"    at error (/root/Hoshino/Hoshino-Backend/src/utils/logger.ts:296:9)",
			"    at <anonymous> (/root/Hoshino/Hoshino-Backend/src/commands/utility/viewonce.ts:46:11)",
		].join("\n")

		const cleaned = cleanLoggerStackFrames(synthetic)
		expect(cleaned).not.toContain("src/utils/logger.ts")
		expect(cleaned).toContain("viewonce.ts:46:11")
	})

	test("redactSensitiveText masks query keys, Gemini keys, and bearer tokens", () => {
		const raw =
			"Fetch failed: https://generativelanguage.googleapis.com/v1beta?key=AIzaSyDummySecretValue1234567890 & Authorization: Bearer secretToken123"
		const safe = redactSensitiveText(raw)
		expect(safe).not.toContain("AIzaSyDummySecretValue1234567890")
		expect(safe).not.toContain("secretToken123")
		expect(safe).toContain("[REDACTED]")
	})

	test("SSRF guard blocks private, loopback, IPv6, metadata, and non-HTTP URLs", () => {
		expect(isPrivateOrReservedHost("localhost")).toBe(true)
		expect(isPrivateOrReservedHost("127.0.0.1")).toBe(true)
		expect(isPrivateOrReservedHost("169.254.169.254")).toBe(true)
		expect(isPrivateOrReservedHost("10.0.0.5")).toBe(true)
		expect(isPrivateOrReservedHost("172.16.4.2")).toBe(true)
		expect(isPrivateOrReservedHost("192.168.1.50")).toBe(true)
		expect(isPrivateOrReservedHost("[::1]")).toBe(true)
		expect(isPrivateOrReservedHost("[::ffff:127.0.0.1]")).toBe(true)
		expect(isPrivateOrReservedHost("cdn.example.com")).toBe(false)

		expect(() =>
			assertSafeExternalUrl("http://127.0.0.1:3040/api/agents"),
		).toThrow("private or reserved")
		expect(() =>
			assertSafeExternalUrl("http://169.254.169.254/latest"),
		).toThrow("private or reserved")
		expect(() => assertSafeExternalUrl("file:///etc/passwd")).toThrow(
			"http:// or https://",
		)
		expect(assertSafeExternalUrl("https://cdn.example.com/photo.jpg")).toBe(
			"https://cdn.example.com/photo.jpg",
		)
	})

	test("withTimeout and runCommandWithTimeout abort stalled operations deterministically", async () => {
		await expect(
			withTimeout(
				new Promise((resolve) => setTimeout(resolve, 200)),
				25,
				"Operation timed out cleanly",
				"CustomTimeoutError",
			),
		).rejects.toMatchObject({
			name: "CustomTimeoutError",
			message: "Operation timed out cleanly",
		})

		await expect(
			runCommandWithTimeout(["bun", "-e", "setTimeout(() => {}, 5000)"], 120),
		).rejects.toMatchObject({
			name: "MediaConversionError",
		})
	})

	test("databaseRepository.runVacuum rejects non-allowlisted SQL table names", async () => {
		await expect(
			databaseRepository.runVacuum("messages; DROP TABLE agents"),
		).rejects.toThrow("Invalid or unsupported table name")
	})
})
