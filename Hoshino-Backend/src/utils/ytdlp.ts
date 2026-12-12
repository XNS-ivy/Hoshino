import fs from "node:fs/promises"
import path from "node:path"
import { isAndroidContainerMode, resolveNativeBinary } from "@utils/androidShim"
import type { Flags } from "youtube-dl-exec"
import youtubedl from "youtube-dl-exec"

function getYtdlpClient() {
	if (isAndroidContainerMode()) {
		const bin =
			process.env.YTDLP_BINARY_PATH?.trim() || resolveNativeBinary("yt-dlp")
		if (bin && bin !== "yt-dlp") {
			return youtubedl.create(bin)
		}
	}
	return youtubedl
}

export interface ResolvedTempMediaFile {
	filePath: string
	ext: string
	buffer: Buffer
}

const INCOMPLETE_DOWNLOAD_EXTS = new Set([".part", ".ytdl", ".temp", ".tmp"])

function createDownloaderError(message: string): Error {
	const err = new Error(message)
	err.name = "DownloaderError"
	return err
}

function killSubprocessSafely(proc: {
	kill?: (signal?: NodeJS.Signals | number) => boolean
}): void {
	if (typeof proc.kill !== "function") return
	try {
		proc.kill("SIGKILL")
	} catch {
		try {
			proc.kill()
		} catch {
			// Process already exited
		}
	}
}

/**
 * Executes `yt-dlp` via `youtubedl.exec()` with an enforced wall-clock deadline.
 * Kills the spawned subprocess cleanly on timeout so stalled downloads never leak orphan processes.
 */
export async function execYtdlpWithTimeout(
	target: string,
	flags: Flags,
	timeoutMs: number,
	timeoutMessage: string,
): Promise<{ stdout: string; stderr: string }> {
	const subprocess = getYtdlpClient().exec(target, flags)
	let timedOut = false
	let timer: ReturnType<typeof setTimeout> | undefined

	const timeoutPromise = new Promise<never>((_, reject) => {
		timer = setTimeout(() => {
			timedOut = true
			killSubprocessSafely(subprocess)
			reject(createDownloaderError(timeoutMessage))
		}, timeoutMs)
	})

	try {
		const res = await Promise.race([subprocess, timeoutPromise])
		return {
			stdout:
				typeof res.stdout === "string" ? res.stdout : String(res.stdout ?? ""),
			stderr:
				typeof res.stderr === "string" ? res.stderr : String(res.stderr ?? ""),
		}
	} catch (error) {
		if (timedOut) {
			// Prevent unhandled rejection when killed subprocess settles slightly later
			void Promise.resolve(subprocess).catch(() => {})
			throw error
		}
		const errObj = error as { stderr?: string; message?: string }
		const detail = errObj?.stderr?.trim() || errObj?.message || String(error)
		throw createDownloaderError(detail)
	} finally {
		if (timer) clearTimeout(timer)
	}
}

/**
 * Runs `yt-dlp --dump-single-json` with subprocess timeout cleanup and parses the JSON payload.
 */
export async function runYtdlpJson<T = Record<string, unknown>>(
	target: string,
	flags: Flags,
	timeoutMs: number,
	timeoutMessage: string,
): Promise<T> {
	const { stdout } = await execYtdlpWithTimeout(
		target,
		flags,
		timeoutMs,
		timeoutMessage,
	)
	const trimmed = stdout.trim()
	if (!trimmed.startsWith("{")) {
		throw createDownloaderError("yt-dlp did not return valid JSON metadata.")
	}
	return JSON.parse(trimmed) as T
}

/**
 * Scans an isolated temporary download directory for the produced media file,
 * ignoring incomplete `.part`/`.ytdl` artifacts and preferring expected extensions.
 */
export async function resolveDownloadedMediaFile(
	workDir: string,
	preferredExtensions: readonly string[],
): Promise<ResolvedTempMediaFile> {
	const entries = await fs.readdir(workDir, { withFileTypes: true })
	const normalizedPreferred = preferredExtensions.map((ext) =>
		ext.toLowerCase().replace(/^\./, ""),
	)

	const candidates: Array<{ filePath: string; ext: string; priority: number }> =
		[]

	for (const entry of entries) {
		if (!entry.isFile()) continue
		const fullPath = path.join(workDir, entry.name)
		const rawExt = path.extname(entry.name).toLowerCase()
		if (INCOMPLETE_DOWNLOAD_EXTS.has(rawExt)) continue

		const stat = await fs.stat(fullPath).catch(() => null)
		if (!stat || stat.size <= 0) continue

		const cleanExt = rawExt.replace(/^\./, "")
		const prefIdx = normalizedPreferred.indexOf(cleanExt)
		candidates.push({
			filePath: fullPath,
			ext: cleanExt,
			priority: prefIdx === -1 ? normalizedPreferred.length : prefIdx,
		})
	}

	candidates.sort((a, b) => a.priority - b.priority)
	const picked = candidates[0]
	if (!picked) {
		throw createDownloaderError(
			"yt-dlp finished without producing a non-empty media file.",
		)
	}

	const buffer = await fs.readFile(picked.filePath)
	if (buffer.length === 0) {
		throw createDownloaderError("Downloaded media file is empty.")
	}

	return {
		filePath: picked.filePath,
		ext: picked.ext,
		buffer,
	}
}

/**
 * Runs `yt-dlp` into an isolated directory using `media.%(ext)s` and returns the resolved buffer.
 */
export async function runYtdlpDownload(
	target: string,
	flags: Flags,
	workDir: string,
	preferredExtensions: readonly string[],
	timeoutMs: number,
	timeoutMessage: string,
): Promise<ResolvedTempMediaFile> {
	const outputTemplate = path.join(workDir, "media.%(ext)s")
	await execYtdlpWithTimeout(
		target,
		{
			...flags,
			output: outputTemplate,
			noPart: true,
		},
		timeoutMs,
		timeoutMessage,
	)

	return resolveDownloadedMediaFile(workDir, preferredExtensions)
}
