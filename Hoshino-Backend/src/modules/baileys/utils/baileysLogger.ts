import { Writable } from "node:stream"
import { logger } from "@utils/logger"
import type { Logger } from "pino"
import P from "pino"

export interface BaileysLogSink {
	log(
		source: string,
		message: string | object | Error,
		level?: "info" | "warn" | "error" | "system" | "debug",
		extraError?: unknown,
	): void
}

const SKIPPED_PINO_KEYS = new Set([
	"level",
	"time",
	"pid",
	"hostname",
	"msg",
	"message",
	"err",
	"error",
	"class",
	"v",
	"trace",
])

const BENIGN_RECONNECT_NOISE_RE =
	/\b(Connection Closed|Connection Terminated|not connected|Stream Errored \(restart required\))\b/i

function extractErrorObject(
	record: Record<string, unknown>,
): Error | undefined {
	const rawErr = record.err ?? record.error
	if (!rawErr) return undefined

	if (rawErr instanceof Error) {
		return rawErr
	}

	if (typeof rawErr === "object") {
		const errObj = rawErr as Record<string, unknown>
		const errMsg =
			typeof errObj.message === "string"
				? errObj.message
				: typeof errObj.msg === "string"
					? errObj.msg
					: undefined
		const errType =
			typeof errObj.type === "string"
				? errObj.type
				: typeof errObj.name === "string"
					? errObj.name
					: "BaileysError"
		const errStack = typeof errObj.stack === "string" ? errObj.stack : undefined

		if (errMsg || errStack) {
			const reconstructed = new Error(errMsg ?? errType)
			reconstructed.name = errType
			if (errStack) {
				reconstructed.stack = errStack
			}
			return reconstructed
		}
	}

	if (typeof rawErr === "string" && rawErr.trim().length > 0) {
		return new Error(rawErr)
	}

	return undefined
}

function summarizeRecordContext(record: Record<string, unknown>): string {
	const parts: string[] = []
	for (const [key, val] of Object.entries(record)) {
		if (SKIPPED_PINO_KEYS.has(key) || val === undefined || val === null) {
			continue
		}
		if (
			typeof val === "string" ||
			typeof val === "number" ||
			typeof val === "boolean"
		) {
			parts.push(`${key}=${String(val)}`)
		} else if (typeof val === "object" && "remoteJid" in val && "id" in val) {
			const keyObj = val as { remoteJid?: unknown; id?: unknown }
			parts.push(
				`${key}=${String(keyObj.remoteJid ?? "")}:${String(keyObj.id ?? "")}`,
			)
		}
		if (parts.length >= 4) break
	}
	return parts.join(", ")
}

/**
 * Routes a single parsed Pino JSON record emitted by Baileys into Hoshino's
 * operational logger and Crashlytics telemetry pipeline.
 */
export function forwardBaileysPinoRecord(
	agentId: string,
	record: Record<string, unknown>,
	sink: BaileysLogSink = logger,
): void {
	const pinoLevel = typeof record.level === "number" ? record.level : 40
	const cls =
		typeof record.class === "string" && record.class.length > 0
			? record.class
			: "baileys"
	const baseMsg =
		typeof record.msg === "string"
			? record.msg
			: typeof record.message === "string"
				? record.message
				: "Baileys internal event"

	const attachedErr = extractErrorObject(record)
	const context = summarizeRecordContext(record)

	let summary = `[${agentId}] ${baseMsg}`
	if (attachedErr?.message && !baseMsg.includes(attachedErr.message)) {
		summary += `: ${attachedErr.message}`
	}
	if (context.length > 0) {
		summary += ` (${context})`
	}

	let level: "warn" | "error" = pinoLevel >= 50 ? "error" : "warn"
	if (level === "error" && BENIGN_RECONNECT_NOISE_RE.test(summary)) {
		level = "warn"
	}

	sink.log(
		`/modules/baileys/${cls}`,
		summary,
		level,
		level === "error" ? attachedErr : undefined,
	)
}

/**
 * Creates a Pino-compatible logger for Baileys sockets that forwards `warn`
 * and `error` events (decryption errors, buffer timeouts, patch failures)
 * directly to Hoshino's logger and Crashlytics without console spam.
 */
export function createBaileysLogger(
	agentId: string,
	sink: BaileysLogSink = logger,
	level: string = process.env.BAILEYS_LOG_LEVEL || "warn",
): Logger {
	let lineBuffer = ""

	const handleLine = (rawLine: string) => {
		const trimmed = rawLine.trim()
		if (!trimmed) return

		try {
			const parsed = JSON.parse(trimmed) as unknown
			if (parsed && typeof parsed === "object") {
				forwardBaileysPinoRecord(
					agentId,
					parsed as Record<string, unknown>,
					sink,
				)
				return
			}
		} catch {
			// Fallback below if non-JSON line is emitted
		}

		sink.log("/modules/baileys/baileys", `[${agentId}] ${trimmed}`, "warn")
	}

	const stream = new Writable({
		write(chunk, _encoding, callback) {
			lineBuffer +=
				typeof chunk === "string" ? chunk : Buffer.from(chunk).toString("utf8")
			const lines = lineBuffer.split("\n")
			lineBuffer = lines.pop() ?? ""
			for (const line of lines) {
				handleLine(line)
			}
			callback()
		},
		final(callback) {
			if (lineBuffer.trim().length > 0) {
				handleLine(lineBuffer)
				lineBuffer = ""
			}
			callback()
		},
	})

	return P({ level }, stream)
}
