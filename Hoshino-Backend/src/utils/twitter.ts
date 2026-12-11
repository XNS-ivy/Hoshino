import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { aio, twitter as btchTwitter } from "btch-downloader"
import { readHttpCookieHeader, withYtdlpCookies } from "./cookies"
import { logger } from "./logger"
import {
	normalizeImageForWhatsapp,
	sniffMediaBuffer,
	transcodeForWhatsapp,
} from "./media"
import {
	assertSafeExternalUrl,
	fetchBoundedBuffer,
	withTimeout,
} from "./networkGuard"
import { runYtdlpDownload, runYtdlpJson } from "./ytdlp"

export interface TwitterMediaItem {
	kind: "image" | "video" | "gif"
	url: string
}

export interface TwitterMediaResult {
	type: "video" | "image" | "images" | "album" | "gif"
	buffer?: Buffer
	mimetype?: string
	images?: string[]
	items?: TwitterMediaItem[]
	title: string
	uploader: string
	duration?: string
	url: string
	fileName: string
	sizeBytes?: number
}

const TWITTER_REGEX =
	/^(https?:\/\/)?(www\.|mobile\.)?(twitter\.com|x\.com|fxtwitter\.com|vxtwitter\.com|fixupx\.com)\/([a-zA-Z0-9_]+)\/status\/([0-9]+)/i

const TWITTER_USER_AGENT =
	"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

/**
 * Checks if the given string is a valid Twitter / X URL.
 */
export function isValidTwitterUrl(input: string): boolean {
	return TWITTER_REGEX.test(input.trim())
}

/**
 * Extracts username and tweet ID from a Twitter / X URL.
 */
export function extractTwitterInfo(
	input: string,
): { username: string; id: string } | null {
	const match = input.trim().match(TWITTER_REGEX)
	if (!match?.[4] || !match?.[5]) return null
	return { username: match[4], id: match[5] }
}

function upscaleTwitterPhotoUrl(rawUrl: string): string {
	const trimmed = rawUrl.trim()
	if (trimmed.includes("pbs.twimg.com/media/")) {
		const base = trimmed.split("?")[0]
		if (base) {
			return `${base}?format=jpg&name=large`
		}
	}
	return trimmed
}

function deduplicateTwitterItems(
	items: TwitterMediaItem[],
): TwitterMediaItem[] {
	const seen = new Set<string>()
	const out: TwitterMediaItem[] = []
	for (const item of items) {
		const normalizedUrl =
			item.kind === "image"
				? upscaleTwitterPhotoUrl(item.url)
				: item.url.trim()
		if (!normalizedUrl) continue
		try {
			const safe = assertSafeExternalUrl(normalizedUrl)
			if (seen.has(safe)) continue
			seen.add(safe)
			out.push({ kind: item.kind, url: safe })
		} catch {
			// Skip unsafe or malformed URLs
		}
	}
	return out
}

interface FxMediaVariant {
	bitrate?: number
	content_type?: string
	url?: string
}

interface FxMediaEntry {
	type?: string
	url?: string
	duration?: number
	variants?: FxMediaVariant[]
}

export interface ParsedTweetPayload {
	items: TwitterMediaItem[]
	title?: string
	uploader?: string
	duration?: string
}

function pickBestTwitterVideoVariant(entry: FxMediaEntry): string | undefined {
	const variants = (entry.variants || []).filter(
		(v) =>
			Boolean(v.url) &&
			(!v.content_type || v.content_type.toLowerCase().includes("mp4")),
	)
	if (variants.length > 0) {
		variants.sort((a, b) => (b.bitrate ?? 0) - (a.bitrate ?? 0))
		if (variants[0]?.url) return variants[0].url
	}
	return entry.url
}

/**
 * Normalizes FixTweet (`api.fxtwitter.com`) JSON responses into ordered multi-media items.
 */
export function parseFxTwitterResponse(
	payload: unknown,
	fallbackUsername = "Twitter User",
): ParsedTweetPayload | null {
	const data = payload as {
		tweet?: {
			text?: string
			author?: { screen_name?: string; name?: string }
			media?: {
				all?: FxMediaEntry[]
				photos?: FxMediaEntry[]
				videos?: FxMediaEntry[]
			}
		}
	} | null

	const tweet = data?.tweet
	if (!tweet?.media) return null

	const rawList: FxMediaEntry[] =
		Array.isArray(tweet.media.all) && tweet.media.all.length > 0
			? tweet.media.all
			: [...(tweet.media.photos || []), ...(tweet.media.videos || [])]

	const items: TwitterMediaItem[] = []
	let duration: string | undefined

	for (const entry of rawList) {
		const rawType = (entry.type || "").toLowerCase()
		if (rawType === "photo" || rawType === "image") {
			if (entry.url) items.push({ kind: "image", url: entry.url })
			continue
		}
		if (rawType === "gif") {
			const gifUrl = pickBestTwitterVideoVariant(entry)
			if (gifUrl) items.push({ kind: "gif", url: gifUrl })
			continue
		}
		if (rawType === "video") {
			const videoUrl = pickBestTwitterVideoVariant(entry)
			if (videoUrl) items.push({ kind: "video", url: videoUrl })
			if (!duration && typeof entry.duration === "number" && entry.duration > 0) {
				duration = `${Math.round(entry.duration)}s`
			}
		}
	}

	const deduped = deduplicateTwitterItems(items)
	if (deduped.length === 0) return null

	const handle = tweet.author?.screen_name || fallbackUsername
	return {
		items: deduped,
		title: tweet.text?.trim() || undefined,
		uploader: handle.startsWith("@") ? handle : `@${handle}`,
		duration,
	}
}

/**
 * Normalizes VxTwitter (`api.vxtwitter.com`) JSON responses into ordered multi-media items.
 */
export function parseVxTwitterResponse(
	payload: unknown,
	fallbackUsername = "Twitter User",
): ParsedTweetPayload | null {
	const data = payload as {
		text?: string
		user_screen_name?: string
		media_extended?: Array<{
			type?: string
			url?: string
			duration_millis?: number
		}>
		mediaURLs?: string[]
	} | null
	if (!data) return null

	const items: TwitterMediaItem[] = []
	let duration: string | undefined

	if (Array.isArray(data.media_extended) && data.media_extended.length > 0) {
		for (const entry of data.media_extended) {
			if (!entry.url) continue
			const t = (entry.type || "").toLowerCase()
			if (t === "image" || t === "photo") {
				items.push({ kind: "image", url: entry.url })
			} else if (t === "gif") {
				items.push({ kind: "gif", url: entry.url })
			} else if (t === "video") {
				items.push({ kind: "video", url: entry.url })
				if (
					!duration &&
					typeof entry.duration_millis === "number" &&
					entry.duration_millis > 0
				) {
					duration = `${Math.round(entry.duration_millis / 1000)}s`
				}
			}
		}
	} else if (Array.isArray(data.mediaURLs)) {
		for (const url of data.mediaURLs) {
			if (!url) continue
			const lower = url.toLowerCase()
			if (lower.includes("video.twimg.com/tweet_video")) {
				items.push({ kind: "gif", url })
			} else if (lower.includes("video.twimg.com") || /\.mp4/i.test(lower)) {
				items.push({ kind: "video", url })
			} else {
				items.push({ kind: "image", url })
			}
		}
	}

	const deduped = deduplicateTwitterItems(items)
	if (deduped.length === 0) return null

	const handle = data.user_screen_name || fallbackUsername
	return {
		items: deduped,
		title: data.text?.trim() || undefined,
		uploader: handle.startsWith("@") ? handle : `@${handle}`,
		duration,
	}
}

async function fetchStructuredTweetMedia(
	username: string,
	tweetId: string,
): Promise<ParsedTweetPayload | null> {
	const endpoints: Array<{
		url: string
		parser: (
			json: unknown,
			fallbackUser: string,
		) => ParsedTweetPayload | null
	}> = [
		{
			url: `https://api.fxtwitter.com/${encodeURIComponent(username)}/status/${tweetId}`,
			parser: parseFxTwitterResponse,
		},
		{
			url: `https://api.vxtwitter.com/${encodeURIComponent(username)}/status/${tweetId}`,
			parser: parseVxTwitterResponse,
		},
	]

	for (const endpoint of endpoints) {
		try {
			const res = await fetch(endpoint.url, {
				headers: {
					"User-Agent": TWITTER_USER_AGENT,
					Accept: "application/json",
				},
				signal: AbortSignal.timeout(10_000),
			})
			if (!res.ok) continue
			const json = (await res.json()) as unknown
			const parsed = endpoint.parser(json, username)
			if (parsed && parsed.items.length > 0) {
				return parsed
			}
		} catch (err) {
			logger.warn(
				"/utils/twitter.ts",
				`Tweet metadata API lookup failed (${endpoint.url}): ${err}`,
			)
		}
	}

	return null
}

async function resolveSingleTwitterItem(params: {
	item: TwitterMediaItem
	tweetId: string
	title: string
	uploader: string
	duration?: string
	sourceUrl: string
	cookieHeader?: string
}): Promise<TwitterMediaResult> {
	const { item, tweetId, title, uploader, duration, sourceUrl, cookieHeader } =
		params
	const headers: Record<string, string> = {
		"User-Agent": TWITTER_USER_AGENT,
	}
	if (cookieHeader) {
		headers.Cookie = cookieHeader
	}

	const fetched = await fetchBoundedBuffer(item.url, {
		timeoutMs: 25_000,
		maxBytes: 75 * 1024 * 1024,
		headers,
	})

	const sniffed = sniffMediaBuffer(
		fetched.buffer,
		fetched.contentType,
		fetched.contentDisposition,
	)

	if (
		item.kind === "image" &&
		sniffed.kind !== "video" &&
		sniffed.kind !== "invalid"
	) {
		const normalized = await normalizeImageForWhatsapp(
			fetched.buffer,
			sniffed.mimetype.startsWith("image/") ? sniffed.mimetype : "image/jpeg",
		)
		return {
			type: "image",
			buffer: normalized.buffer,
			mimetype: normalized.mimetype,
			title,
			uploader,
			url: sourceUrl,
			fileName: `twitter_${tweetId}.jpg`,
			sizeBytes: normalized.buffer.length,
		}
	}

	if (sniffed.kind === "invalid") {
		throw new Error("Twitter CDN returned an invalid non-media payload.")
	}

	const isGif = item.kind === "gif"
	const finalBuffer = await transcodeForWhatsapp(fetched.buffer, isGif)
	return {
		type: isGif ? "gif" : "video",
		buffer: finalBuffer,
		title,
		uploader,
		duration,
		url: sourceUrl,
		fileName: `twitter_${tweetId}.mp4`,
		sizeBytes: finalBuffer.length,
	}
}

interface YtdlpTweetFormat {
	url?: string
	ext?: string
	vcodec?: string
	acodec?: string
}

interface YtdlpTweetEntry {
	url?: string
	ext?: string
	formats?: YtdlpTweetFormat[]
	requested_formats?: YtdlpTweetFormat[]
}

function pickYtdlpVideoUrl(entry: YtdlpTweetEntry): string | null {
	if (entry.url) return entry.url
	const progressive = [...(entry.formats || [])]
		.reverse()
		.find(
			(f) =>
				Boolean(f.url) &&
				f.ext === "mp4" &&
				f.vcodec !== "none" &&
				(f.acodec === undefined || f.acodec !== "none"),
		)
	if (progressive?.url) return progressive.url
	const req = entry.requested_formats?.find(
		(f) => Boolean(f.url) && f.vcodec !== "none",
	)
	if (req?.url) return req.url
	const fallback = [...(entry.formats || [])]
		.reverse()
		.find((f) => Boolean(f.url) && f.vcodec !== "none")
	return fallback?.url || null
}

/**
 * Downloads media from a Twitter / X post (Video, GIF, Photo, or Multi-Media Album) with automated routing.
 */
export async function downloadTwitterMedia(
	url: string,
): Promise<TwitterMediaResult> {
	const raw = url.trim()
	if (!isValidTwitterUrl(raw)) {
		throw new Error("Invalid Twitter / X link format.")
	}

	const info = extractTwitterInfo(raw)
	const tweetId = info?.id || Date.now().toString()
	const username = info?.username || "Twitter User"
	const canonicalUrl = `https://x.com/${username}/status/${tweetId}`
	const clean = assertSafeExternalUrl(
		/^https?:\/\//i.test(raw) ? raw : `https://${raw}`,
	)

	// ──────────────────────────────────────────
	// Step 1: Structured FxTwitter / VxTwitter Extraction (Supports 1-4 photos, videos, GIFs, & mixed albums)
	// ──────────────────────────────────────────
	const structured = await fetchStructuredTweetMedia(username, tweetId)
	if (structured && structured.items.length > 1) {
		const photoUrls = structured.items
			.filter((i) => i.kind === "image")
			.map((i) => i.url)
		return {
			type: "album",
			items: structured.items,
			images: photoUrls,
			title: structured.title || `Tweet by @${username}`,
			uploader: structured.uploader || `@${username}`,
			duration: structured.duration,
			url: clean,
			fileName: `twitter_${tweetId}.jpg`,
		}
	}

	if (structured && structured.items.length === 1 && structured.items[0]) {
		try {
			const cookieHeader = await readHttpCookieHeader(
				"twitter",
				structured.items[0].url,
			)
			return await resolveSingleTwitterItem({
				item: structured.items[0],
				tweetId,
				title: structured.title || `Tweet by @${username}`,
				uploader: structured.uploader || `@${username}`,
				duration: structured.duration,
				sourceUrl: clean,
				cookieHeader,
			})
		} catch (singleErr) {
			logger.warn(
				"/utils/twitter.ts",
				`Structured single tweet media download failed for ${tweetId}, falling back to yt-dlp: ${singleErr}`,
			)
		}
	}

	// ──────────────────────────────────────────
	// Step 2: yt-dlp (supports cookie-authenticated / NSFW / age-gated tweets & multi-video entries)
	// ──────────────────────────────────────────
	const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_tw_"))
	let videoError: unknown

	try {
		const infoOpts = await withYtdlpCookies("twitter", {
			dumpSingleJson: true,
			noWarnings: true,
			noCheckCertificates: true,
			socketTimeout: 10,
			retries: 2,
		})
		const rawInfo = await runYtdlpJson<
			Record<string, unknown> & { entries?: YtdlpTweetEntry[] }
		>(
			canonicalUrl,
			infoOpts,
			15_000,
			"Twitter metadata extraction timed out",
		)

		const title =
			(rawInfo.title as string) ||
			(rawInfo.description as string) ||
			`Tweet from @${username}`
		const uploader =
			(rawInfo.uploader as string) ||
			(rawInfo.channel as string) ||
			`@${username}`
		const duration = (rawInfo.duration_string as string) || undefined

		if (Array.isArray(rawInfo.entries) && rawInfo.entries.length > 1) {
			const entryItems: TwitterMediaItem[] = []
			for (const entry of rawInfo.entries) {
				const pickedUrl = pickYtdlpVideoUrl(entry)
				if (pickedUrl) {
					entryItems.push({ kind: "video", url: pickedUrl })
				}
			}
			const deduped = deduplicateTwitterItems(entryItems)
			if (deduped.length > 1) {
				return {
					type: "album",
					items: deduped,
					title,
					uploader,
					duration,
					url: clean,
					fileName: `twitter_${tweetId}.mp4`,
				}
			}
		}

		const durationSeconds = Number(rawInfo.duration) || 0
		const isGif =
			rawInfo.is_gif === true ||
			(durationSeconds > 0 && durationSeconds <= 5 && rawInfo.acodec === "none")

		const dlOpts = await withYtdlpCookies("twitter", {
			format:
				"bestvideo[vcodec^=avc1][height<=720]+bestaudio[acodec^=mp4a]/best[height<=720][ext=mp4]/best[ext=mp4]/best",
			noWarnings: true,
			noCheckCertificates: true,
			socketTimeout: 10,
			retries: 2,
		})
		const downloaded = await runYtdlpDownload(
			canonicalUrl,
			dlOpts,
			workDir,
			["mp4", "mkv", "webm"],
			25_000,
			"Twitter video download timed out",
		)

		const finalBuffer = await transcodeForWhatsapp(downloaded.buffer, isGif)

		return {
			type: isGif ? "gif" : "video",
			buffer: finalBuffer,
			title,
			uploader,
			duration,
			url: clean,
			fileName: `twitter_${tweetId}.mp4`,
			sizeBytes: finalBuffer.length,
		}
	} catch (err) {
		videoError = err
	} finally {
		await fs.rm(workDir, { recursive: true, force: true }).catch(() => {})
	}

	// ──────────────────────────────────────────
	// Step 3: btch-downloader aio() & twitter() fallback
	// ──────────────────────────────────────────
	try {
		const aioRes = (await withTimeout(
			aio(canonicalUrl),
			15_000,
			"Twitter AIO fallback timed out",
			"DownloaderError",
		)) as {
			result?: {
				url?: string
				title?: string
				author?: string
				medias?: Array<{ url?: string; type?: string }>
			}
			medias?: Array<{ url?: string; type?: string }>
		}
		const medias = aioRes?.result?.medias || aioRes?.medias || []
		const aioItems: TwitterMediaItem[] = []
		for (const m of medias) {
			if (!m?.url) continue
			aioItems.push({
				kind: m.type === "video" ? "video" : "image",
				url: m.url,
			})
		}
		const dedupedAio = deduplicateTwitterItems(aioItems)
		if (dedupedAio.length > 1) {
			return {
				type: "album",
				items: dedupedAio,
				images: dedupedAio
					.filter((i) => i.kind === "image")
					.map((i) => i.url),
				title: aioRes?.result?.title || `Tweet by @${username}`,
				uploader: aioRes?.result?.author || `@${username}`,
				url: clean,
				fileName: `twitter_${tweetId}.jpg`,
			}
		}
		if (dedupedAio.length === 1 && dedupedAio[0]) {
			return await resolveSingleTwitterItem({
				item: dedupedAio[0],
				tweetId,
				title: aioRes?.result?.title || `Tweet by @${username}`,
				uploader: aioRes?.result?.author || `@${username}`,
				sourceUrl: clean,
			})
		}
	} catch (aioErr) {
		logger.warn(
			"/utils/twitter.ts",
			`Twitter AIO fallback failed for ${tweetId}: ${aioErr}`,
		)
	}

	try {
		const btchRes = await withTimeout(
			btchTwitter(canonicalUrl),
			15_000,
			"Twitter btch fallback timed out",
			"DownloaderError",
		)
		if (btchRes?.url) {
			return await resolveSingleTwitterItem({
				item: { kind: "video", url: btchRes.url },
				tweetId,
				title: btchRes.title || `Tweet by @${username}`,
				uploader: `@${username}`,
				sourceUrl: clean,
			})
		}
	} catch (btchErr) {
		logger.warn(
			"/utils/twitter.ts",
			`Twitter btch fallback failed for ${tweetId}: ${btchErr}`,
		)
	}

	const errStr = String(videoError)
	if (errStr.includes("Private") || errStr.includes("protected")) {
		throw new Error("This Twitter/X post is from a private account.")
	}
	throw new Error(
		"No media (video, GIF, or photo) found in this Twitter/X post.",
	)
}

// Backward compatibility alias
export const downloadTwitterVideo = downloadTwitterMedia
