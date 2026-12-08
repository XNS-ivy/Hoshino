import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { withYtdlpCookies } from "./cookies"
import { logger } from "./logger"
import { convertToMp3, transcodeForWhatsapp } from "./media"
import { runYtdlpDownload, runYtdlpJson } from "./ytdlp"

export interface YoutubeMetadata {
	id: string
	title: string
	url: string
	duration: string
	durationSeconds: number
	uploader: string
	thumbnail?: string
	views?: number
	description?: string
}

export interface YoutubeDownloadResult {
	buffer: Buffer
	meta: YoutubeMetadata
	mimetype: string
	fileName: string
	sizeBytes: number
}

const YOUTUBE_REGEX =
	/^(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com\/(watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i

/**
 * Checks if the given string is a valid YouTube URL.
 */
export function isValidYoutubeUrl(input: string): boolean {
	return YOUTUBE_REGEX.test(input.trim())
}

/**
 * Extracts YouTube Video ID from a URL.
 */
export function extractYoutubeId(input: string): string | null {
	const match = input.trim().match(YOUTUBE_REGEX)
	return match?.[5] ?? null
}

/**
 * Formats view count into human-readable string (e.g. 1.2M, 450K).
 */
export function formatViews(views?: number): string {
	if (!views || Number.isNaN(views)) return "N/A"
	if (views >= 1_000_000_000) {
		return `${(views / 1_000_000_000).toFixed(1)}B`
	}
	if (views >= 1_000_000) {
		return `${(views / 1_000_000).toFixed(1)}M`
	}
	if (views >= 1_000) {
		return `${(views / 1_000).toFixed(1)}K`
	}
	return views.toLocaleString("en-US")
}

/**
 * Formats duration in seconds to MM:SS or HH:MM:SS.
 */
export function formatDuration(seconds?: number): string {
	if (!seconds || Number.isNaN(seconds)) return "0:00"
	const hrs = Math.floor(seconds / 3600)
	const mins = Math.floor((seconds % 3600) / 60)
	const secs = Math.floor(seconds % 60)

	const paddedSecs = secs.toString().padStart(2, "0")
	if (hrs > 0) {
		const paddedMins = mins.toString().padStart(2, "0")
		return `${hrs}:${paddedMins}:${paddedSecs}`
	}
	return `${mins}:${paddedSecs}`
}

/**
 * Sanitizes a title for use in filenames.
 */
export function sanitizeFileName(name: string): string {
	return name
		.replace(/[\\/:*?"<>|]+/g, "")
		.trim()
		.slice(0, 80)
}

/**
 * Builds an idempotent `yt-dlp` target from a YouTube URL or search query
 * without double-prefixing `ytsearch1:`.
 */
export function buildYoutubeSearchTarget(queryOrUrl: string): string {
	const clean = queryOrUrl.trim()
	if (isValidYoutubeUrl(clean) || /^ytsearch\d*:/i.test(clean)) {
		return clean
	}
	return `ytsearch1:${clean}`
}

/**
 * Fetches YouTube video metadata from a direct URL or search query.
 */
export async function fetchYoutubeMetadata(
	queryOrUrl: string,
): Promise<YoutubeMetadata | null> {
	const clean = queryOrUrl.trim()
	if (!clean) return null
	const target = buildYoutubeSearchTarget(clean)
	const isDirectUrl = isValidYoutubeUrl(target)

	try {
		const ytdlOpts = await withYtdlpCookies("youtube", {
			dumpSingleJson: true,
			noWarnings: true,
			noCheckCertificates: true,
			preferFreeFormats: true,
			...(isDirectUrl ? { noPlaylist: true } : {}),
			socketTimeout: 10,
			retries: 2,
		})
		const rawInfo = await runYtdlpJson<Record<string, unknown>>(
			target,
			ytdlOpts,
			15_000,
			"YouTube metadata extraction timed out",
		)

		const entries = rawInfo.entries as Record<string, unknown>[] | undefined
		if (rawInfo._type === "playlist" && (!entries || entries.length === 0)) {
			return null
		}
		const info = entries?.[0] ?? rawInfo

		const id = (info.id as string) || ""
		const title = (info.title as string) || "YouTube Video"
		const url =
			(info.webpage_url as string) ||
			(info.url as string) ||
			(id ? `https://www.youtube.com/watch?v=${id}` : "")
		if (!/^https?:\/\//i.test(url)) {
			return null
		}
		const durationSeconds = Number(info.duration) || 0
		const duration =
			(info.duration_string as string) || formatDuration(durationSeconds)
		const uploader =
			(info.uploader as string) || (info.channel as string) || "Unknown Creator"
		const thumbnail = info.thumbnail as string | undefined
		const views = Number(info.view_count) || undefined
		const description = info.description as string | undefined

		return {
			id,
			title,
			url,
			duration,
			durationSeconds,
			uploader,
			thumbnail,
			views,
			description,
		}
	} catch (err) {
		logger.warn("/utils/youtube.ts", `YouTube metadata lookup failed: ${err}`)
		return null
	}
}

/**
 * Downloads a YouTube video (MP4) or audio (MP3) into a buffer with automated cleanup.
 */
export async function downloadYoutubeMedia(
	queryOrUrl: string,
	type: "video" | "audio",
): Promise<YoutubeDownloadResult> {
	const clean = queryOrUrl.trim()

	// 1. Fetch metadata first
	const meta = await fetchYoutubeMetadata(clean)
	if (!meta) {
		throw new Error("Video not found or is inaccessible.")
	}

	// Guard: Maximum duration limit (e.g. 20 minutes) to prevent server strain & payload overflow
	const MAX_DURATION_SECONDS = 20 * 60
	if (meta.durationSeconds > MAX_DURATION_SECONDS) {
		throw new Error(
			`Video duration too long (${meta.duration}). Maximum allowed is 20 minutes.`,
		)
	}

	const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_yt_"))
	const safeTitle = sanitizeFileName(meta.title) || "youtube_media"
	const ext = type === "video" ? "mp4" : "mp3"

	try {
		if (type === "video") {
			const ytdlOpts = await withYtdlpCookies("youtube", {
				format:
					"bestvideo[vcodec^=avc1][height<=720]+bestaudio[acodec^=mp4a]/bestvideo[height<=720]+bestaudio/best[height<=720][ext=mp4]/best[height<=720]/best",
				mergeOutputFormat: "mp4",
				noWarnings: true,
				noCheckCertificates: true,
				noPlaylist: true,
				socketTimeout: 10,
				retries: 2,
			})
			const downloaded = await runYtdlpDownload(
				meta.url,
				ytdlOpts,
				workDir,
				["mp4", "mkv", "webm"],
				35_000,
				"YouTube video download timed out",
			)
			const finalBuffer = await transcodeForWhatsapp(downloaded.buffer, false)

			return {
				buffer: finalBuffer,
				meta,
				mimetype: "video/mp4",
				fileName: `${safeTitle}.${ext}`,
				sizeBytes: finalBuffer.length,
			}
		}

		const ytdlOpts = await withYtdlpCookies("youtube", {
			extractAudio: true,
			audioFormat: "mp3",
			audioQuality: 0,
			noWarnings: true,
			noCheckCertificates: true,
			noPlaylist: true,
			socketTimeout: 10,
			retries: 2,
		})
		const downloaded = await runYtdlpDownload(
			meta.url,
			ytdlOpts,
			workDir,
			["mp3", "m4a", "opus", "ogg", "aac", "webm"],
			35_000,
			"YouTube audio download timed out",
		)
		const finalBuffer =
			downloaded.ext === "mp3"
				? downloaded.buffer
				: await convertToMp3(downloaded.buffer)

		return {
			buffer: finalBuffer,
			meta,
			mimetype: "audio/mpeg",
			fileName: `${safeTitle}.${ext}`,
			sizeBytes: finalBuffer.length,
		}
	} finally {
		await fs.rm(workDir, { recursive: true, force: true }).catch(() => {})
	}
}
