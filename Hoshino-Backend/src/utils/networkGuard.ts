import { spawn } from "node:child_process"
import { resolveNativeBinary } from "@utils/androidShim"

const DEFAULT_FETCH_TIMEOUT_MS = 20_000
const DEFAULT_MAX_BYTES = 50 * 1024 * 1024 // 50 MB

function isPrivateIPv4(ip: string): boolean {
	const parts = ip.split(".").map((segment) => Number.parseInt(segment, 10))
	if (
		parts.length !== 4 ||
		parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)
	) {
		return false
	}
	const [a, b] = parts
	if (a === undefined || b === undefined) return false

	if (a === 0 || a === 10 || a === 127) return true
	if (a === 169 && b === 254) return true
	if (a === 172 && b >= 16 && b <= 31) return true
	if (a === 192 && b === 168) return true
	if (a === 100 && b >= 64 && b <= 127) return true
	return false
}

/**
 * Checks whether a hostname or IP literal targets loopback, private LAN, link-local, or cloud metadata ranges.
 */
export function isPrivateOrReservedHost(hostname: string): boolean {
	const clean = hostname
		.trim()
		.toLowerCase()
		.replace(/^\[|\]$/g, "")
	if (!clean) return true

	if (
		clean === "localhost" ||
		clean === "metadata.google.internal" ||
		clean.endsWith(".localhost") ||
		clean.endsWith(".local") ||
		clean.endsWith(".internal")
	) {
		return true
	}

	if (isPrivateIPv4(clean)) {
		return true
	}

	if (clean === "::" || clean === "::1") return true
	if (
		clean.startsWith("fe80:") ||
		clean.startsWith("fc") ||
		clean.startsWith("fd")
	) {
		return true
	}

	const mappedV4Match = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(clean)
	if (mappedV4Match?.[1] && isPrivateIPv4(mappedV4Match[1])) {
		return true
	}

	return false
}

/**
 * Validates that an external URL uses strictly http(s) and does not point to private/loopback/metadata networks.
 */
export function assertSafeExternalUrl(rawUrl: string): string {
	const trimmed = rawUrl.trim()
	if (!trimmed) {
		throw new Error("URL must not be empty")
	}

	let parsed: URL
	try {
		parsed = new URL(trimmed)
	} catch {
		throw new Error("Invalid URL format")
	}

	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
		throw new Error("URL must use http:// or https://")
	}

	if (isPrivateOrReservedHost(parsed.hostname)) {
		throw new Error(
			"Blocked external URL pointing to private or reserved network",
		)
	}

	return parsed.toString()
}

/**
 * Races any promise against a strict wall-clock deadline and cleans up its timer reliably.
 */
export async function withTimeout<T>(
	promise: Promise<T>,
	timeoutMs: number,
	timeoutMessage: string,
	errorName = "RequestTimeoutError",
): Promise<T> {
	let timer: ReturnType<typeof setTimeout> | undefined
	const timeoutPromise = new Promise<never>((_, reject) => {
		timer = setTimeout(() => {
			const err = new Error(timeoutMessage)
			err.name = errorName
			reject(err)
		}, timeoutMs)
	})

	try {
		return await Promise.race([promise, timeoutPromise])
	} finally {
		if (timer) clearTimeout(timer)
	}
}

/**
 * Performs an SSRF-safe external HTTP fetch with AbortSignal timeout and streaming byte cap.
 */
export async function fetchBoundedBuffer(
	rawUrl: string,
	options: {
		timeoutMs?: number
		maxBytes?: number
		headers?: Record<string, string>
		validateExternalHost?: boolean
	} = {},
): Promise<{
	buffer: Buffer
	contentType?: string
	contentDisposition?: string
}> {
	const targetUrl =
		options.validateExternalHost === false
			? rawUrl.trim()
			: assertSafeExternalUrl(rawUrl)
	const timeoutMs = options.timeoutMs ?? DEFAULT_FETCH_TIMEOUT_MS
	const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES

	const res = await fetch(targetUrl, {
		headers: options.headers,
		signal: AbortSignal.timeout(timeoutMs),
	})
	if (!res.ok) {
		throw new Error(`HTTP request failed (${res.status})`)
	}

	const contentLength = Number(res.headers.get("content-length") || 0)
	if (Number.isFinite(contentLength) && contentLength > maxBytes) {
		throw new Error(`Response exceeds maximum allowed size (${maxBytes} bytes)`)
	}

	if (!res.body) {
		const fallbackBuf = Buffer.from(await res.arrayBuffer())
		if (fallbackBuf.length === 0 || fallbackBuf.length > maxBytes) {
			throw new Error("Fetched payload is empty or exceeds size limit")
		}
		return {
			buffer: fallbackBuf,
			contentType: res.headers.get("content-type")?.split(";")[0]?.trim(),
			contentDisposition: res.headers.get("content-disposition") || undefined,
		}
	}

	const reader = res.body.getReader()
	const chunks: Uint8Array[] = []
	let totalBytes = 0

	while (true) {
		const { done, value } = await reader.read()
		if (done) break
		if (!value) continue
		totalBytes += value.byteLength
		if (totalBytes > maxBytes) {
			await reader.cancel().catch(() => {})
			throw new Error(
				`Downloaded media exceeds maximum ${maxBytes} bytes limit`,
			)
		}
		chunks.push(value)
	}

	const buffer = Buffer.concat(chunks)
	if (buffer.length === 0) {
		throw new Error("Fetched response body is empty")
	}

	return {
		buffer,
		contentType: res.headers.get("content-type")?.split(";")[0]?.trim(),
		contentDisposition: res.headers.get("content-disposition") || undefined,
	}
}

/**
 * Runs a subprocess command with an enforced timeout, killing stalled child processes cleanly.
 */
export async function runCommandWithTimeout(
	cmd: string[],
	timeoutMs = 35_000,
): Promise<{ ok: boolean; exitCode: number; stdout: string; stderr: string }> {
	const [rawBin, ...args] = cmd
	const bin = resolveNativeBinary(rawBin || "")
	const bunGlobal = (
		globalThis as {
			Bun?: {
				spawn?: (opts: { cmd: string[]; stdout: "pipe"; stderr: "pipe" }) => {
					stdout: ReadableStream<Uint8Array>
					stderr: ReadableStream<Uint8Array>
					exited: Promise<number>
					kill: () => void
				}
			}
		}
	).Bun

	if (bunGlobal?.spawn) {
		const proc = bunGlobal.spawn({
			cmd: [bin, ...args],
			stdout: "pipe",
			stderr: "pipe",
		})

		let timedOut = false
		const timer = setTimeout(() => {
			timedOut = true
			try {
				proc.kill()
			} catch {
				// Process already exited
			}
		}, timeoutMs)

		try {
			const [stdout, stderr, exitCode] = await Promise.all([
				new Response(proc.stdout).text(),
				new Response(proc.stderr).text(),
				proc.exited,
			])

			if (timedOut) {
				const err = new Error(
					`Media subprocess "${cmd[0] || "command"}" timed out after ${Math.round(timeoutMs / 1000)}s`,
				)
				err.name = "MediaConversionError"
				throw err
			}

			return {
				ok: exitCode === 0,
				exitCode,
				stdout,
				stderr: stderr.trim(),
			}
		} finally {
			clearTimeout(timer)
		}
	}

	return await new Promise((resolve, reject) => {
		const child = spawn(bin, args, { stdio: ["ignore", "pipe", "pipe"] })
		const outChunks: Buffer[] = []
		const errChunks: Buffer[] = []
		let timedOut = false

		const timer = setTimeout(() => {
			timedOut = true
			try {
				child.kill("SIGKILL")
			} catch {
				// Process already exited
			}
		}, timeoutMs)

		child.stdout.on("data", (chunk: Buffer) => outChunks.push(chunk))
		child.stderr.on("data", (chunk: Buffer) => errChunks.push(chunk))
		child.on("error", (err) => {
			clearTimeout(timer)
			reject(err)
		})
		child.on("close", (code) => {
			clearTimeout(timer)
			if (timedOut) {
				const err = new Error(
					`Media subprocess "${cmd[0] || "command"}" timed out after ${Math.round(timeoutMs / 1000)}s`,
				)
				err.name = "MediaConversionError"
				reject(err)
				return
			}
			const exitCode = code ?? 1
			resolve({
				ok: exitCode === 0,
				exitCode,
				stdout: Buffer.concat(outChunks).toString("utf8"),
				stderr: Buffer.concat(errChunks).toString("utf8").trim(),
			})
		})
	})
}
