import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { withYtdlpCookies } from "./cookies"
import { logger } from "./logger"
import { convertToMp3 } from "./media"
import { formatDuration, sanitizeFileName } from "./youtube"
import { runYtdlpDownload, runYtdlpJson } from "./ytdlp"

export interface SoundcloudMetadata {
	id: string
	title: string
	url: string
	duration: string
	durationSeconds: number
	uploader: string
	thumbnail?: string
	genre?: string
	views?: number
	likes?: number
}

export interface SoundcloudDownloadResult {
	buffer: Buffer
	meta: SoundcloudMetadata
	mimetype: string
	fileName: string
	sizeBytes: number
}

const ALLOWED_SOUNDCLOUD_HOSTS = new Set([
	"soundcloud.com",
	"www.soundcloud.com",
	"m.soundcloud.com",
	"on.soundcloud.com",
])

const TRACKING_QUERY_PARAMS = new Set([
	"ref",
	"p",
	"c",
	"si",
	"in",
	"utm_source",
	"utm_medium",
	"utm_campaign",
	"utm_term",
	"utm_content",
])

const NON_TRACK_FIRST_SEGMENTS = new Set([
	"discover",
	"feed",
	"you",
	"stream",
	"search",
	"settings",
	"messages",
	"notifications",
	"upload",
	"charts",
	"tags",
	"pages",
	"terms-of-use",
	"pro",
	"go",
])

const MAX_DURATION_SECONDS = 20 * 60

function parseSoundcloudUrl(input: string): URL | null {
	const trimmed = input.trim()
	if (!trimmed || /\s/.test(trimmed)) return null

	const candidate = /^https?:\/\//i.test(trimmed)
		? trimmed
		: `https://${trimmed}`

	let parsed: URL
	try {
		parsed = new URL(candidate)
	} catch {
		return null
	}

	if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
		return null
	}
	if (parsed.username || parsed.password) {
		return null
	}

	const host = parsed.hostname.toLowerCase()
	if (!ALLOWED_SOUNDCLOUD_HOSTS.has(host)) {
		return null
	}

	return parsed
}

/**
 * Checks whether the given string is a valid SoundCloud track or short-share URL.
 */
export function isValidSoundcloudUrl(input: string): boolean {
	const parsed = parseSoundcloudUrl(input)
	if (!parsed) return false

	const host = parsed.hostname.toLowerCase()
	const segments = parsed.pathname.split("/").filter(Boolean)

	if (host === "on.soundcloud.com") {
		return segments.length >= 1 && /^[a-zA-Z0-9_-]+$/.test(segments[0] || "")
	}

	// Standard track URLs require at least /<artist>/<track> (and optional /<secret-token>)
	if (segments.length < 2) return false

	const first = (segments[0] || "").toLowerCase()
	const second = (segments[1] || "").toLowerCase()
	if (NON_TRACK_FIRST_SEGMENTS.has(first)) return false
	if (second === "sets" || second === "likes" || second === "reposts") {
		return false
	}

	return true
}

/**
 * Normalizes a SoundCloud mobile/desktop/short URL to HTTPS and strips share tracking query parameters.
 */
export function normalizeSoundcloudUrl(input: string): string | null {
	if (!isValidSoundcloudUrl(input)) return null
	const parsed = parseSoundcloudUrl(input)
	if (!parsed) return null

	const host = parsed.hostname.toLowerCase()
	parsed.protocol = "https:"
	parsed.hash = ""

	if (host === "m.soundcloud.com" || host === "www.soundcloud.com") {
		parsed.hostname = "soundcloud.com"
	}

	for (const key of Array.from(parsed.searchParams.keys())) {
		if (
			TRACKING_QUERY_PARAMS.has(key.toLowerCase()) ||
			key.toLowerCase().startsWith("utm_")
		) {
			parsed.searchParams.delete(key)
		}
	}

	return parsed.toString()
}

/**
 * Fetches SoundCloud track metadata via `yt-dlp` (handles `on.soundcloud.com`, `m.soundcloud.com`, and desktop URLs).
 */
export async function fetchSoundcloudMetadata(
	inputUrl: string,
): Promise<SoundcloudMetadata | null> {
	const normalized = normalizeSoundcloudUrl(inputUrl)
	if (!normalized) return null

	try {
		const ytdlOpts = await withYtdlpCookies("soundcloud", {
			dumpSingleJson: true,
			noWarnings: true,
			noCheckCertificates: true,
			noPlaylist: true,
			socketTimeout: 12,
			retries: 2,
		})
		const rawInfo = await runYtdlpJson<Record<string, unknown>>(
			normalized,
			ytdlOpts,
			25_000,
			"SoundCloud metadata extraction timed out",
		)

		const entries = rawInfo.entries as Record<string, unknown>[] | undefined
		if (rawInfo._type === "playlist" && (!entries || entries.length === 0)) {
			return null
		}
		const info = entries?.[0] ?? rawInfo

		const id = String(info.id ?? "")
		const title = String(info.title ?? "SoundCloud Track").trim()
		const url = String(info.webpage_url ?? info.original_url ?? normalized)
		if (!/^https?:\/\//i.test(url)) {
			return null
		}

		const durationSeconds = Number(info.duration) || 0
		const duration =
			(typeof info.duration_string === "string" && info.duration_string) ||
			formatDuration(durationSeconds)
		const uploader = String(
			info.uploader ?? info.creator ?? info.artist ?? "Unknown Artist",
		).trim()
		const thumbnail =
			typeof info.thumbnail === "string" ? info.thumbnail : undefined
		const genre =
			typeof info.genre === "string" && info.genre.trim()
				? info.genre.trim()
				: undefined
		const views = Number(info.view_count) || undefined
		const likes = Number(info.like_count) || undefined

		return {
			id,
			title: title || "SoundCloud Track",
			url,
			duration,
			durationSeconds,
			uploader: uploader || "Unknown Artist",
			thumbnail,
			genre,
			views,
			likes,
		}
	} catch (err) {
		logger.warn(
			"/utils/soundcloud.ts",
			`SoundCloud metadata lookup failed for "${normalized}": ${err}`,
		)
		return null
	}
}

/**
 * Downloads a SoundCloud track as MP3 via `yt-dlp` (with automatic temp directory cleanup).
 */
export async function downloadSoundcloudTrack(
	inputUrl: string,
): Promise<SoundcloudDownloadResult> {
	const normalized = normalizeSoundcloudUrl(inputUrl)
	if (!normalized) {
		throw new Error("Invalid SoundCloud track URL.")
	}

	const meta = await fetchSoundcloudMetadata(normalized)
	if (!meta) {
		throw new Error("Track not found or is inaccessible.")
	}

	if (meta.durationSeconds > MAX_DURATION_SECONDS) {
		throw new Error(
			`Track duration too long (${meta.duration}). Maximum allowed is 20 minutes.`,
		)
	}

	const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_sc_"))
	const safeTitle = sanitizeFileName(meta.title) || "soundcloud_track"

	try {
		const ytdlOpts = await withYtdlpCookies("soundcloud", {
			format: "bestaudio/best",
			extractAudio: true,
			audioFormat: "mp3",
			audioQuality: 0,
			noWarnings: true,
			noCheckCertificates: true,
			noPlaylist: true,
			socketTimeout: 15,
			retries: 2,
		})

		const downloaded = await runYtdlpDownload(
			meta.url,
			ytdlOpts,
			workDir,
			["mp3", "m4a", "opus", "ogg", "aac", "webm"],
			65_000,
			"SoundCloud audio download timed out",
		)

		const finalBuffer =
			downloaded.ext === "mp3"
				? downloaded.buffer
				: await convertToMp3(downloaded.buffer)

		return {
			buffer: finalBuffer,
			meta,
			mimetype: "audio/mpeg",
			fileName: `${safeTitle}.mp3`,
			sizeBytes: finalBuffer.length,
		}
	} finally {
		await fs.rm(workDir, { recursive: true, force: true }).catch(() => {})
	}
}
