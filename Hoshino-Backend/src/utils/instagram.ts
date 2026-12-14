import { sendMediaAlbumFromUrls } from "@modules/baileys/utils/albumHelper"
import type { WAMessage, WASocket } from "baileys"
import { aio, igdl, threads } from "btch-downloader"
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
import { runYtdlpJson } from "./ytdlp"

export interface InstagramMediaItem {
	kind: "image" | "video"
	url: string
	thumbnail?: string
}

export interface InstagramDownloadResult {
	source: "instagram" | "threads"
	items: InstagramMediaItem[]
	caption?: string
	author?: string
	url: string
}

const INSTAGRAM_OR_THREADS_REGEX =
	/^(https?:\/\/)?(www\.|m\.)?(instagram\.com\/(?:[A-Za-z0-9._-]+\/)?(p|reel|reels|tv|stories)\/[A-Za-z0-9._-]+|instagram\.com\/share\/(?:(?:p|reel|s)\/)?[A-Za-z0-9._-]+|instagr\.am\/[A-Za-z0-9._/-]+|threads\.(?:net|com)\/(?:@[A-Za-z0-9._-]+\/)?post\/[A-Za-z0-9._-]+|threads\.(?:net|com)\/t\/[A-Za-z0-9._-]+)/i

const VIDEO_EXT_PATTERN = /\.(mp4|mov|webm|mkv|m4v)(?:$|[?#])/i

/**
 * Checks whether input matches a supported public Instagram or Threads post/reel URL.
 */
export function isValidInstagramOrThreadsUrl(input: string): boolean {
	return INSTAGRAM_OR_THREADS_REGEX.test(input.trim())
}

/**
 * Checks whether a URL belongs to Meta Threads rather than Instagram.
 */
export function isThreadsUrl(input: string): boolean {
	try {
		const parsed = new URL(
			input.trim().startsWith("http")
				? input.trim()
				: `https://${input.trim()}`,
		)
		const host = parsed.hostname.toLowerCase()
		return (
			host === "threads.net" ||
			host.endsWith(".threads.net") ||
			host === "threads.com" ||
			host.endsWith(".threads.com")
		)
	} catch {
		return /threads\.(?:net|com)/i.test(input)
	}
}

/**
 * Normalizes a candidate Instagram/Threads URL by adding HTTPS when omitted and stripping tracking fragments.
 */
export function normalizeSocialUrl(raw: string): string {
	const trimmed = raw.trim()
	const withProtocol = /^https?:\/\//i.test(trimmed)
		? trimmed
		: `https://${trimmed}`
	return assertSafeExternalUrl(withProtocol)
}

function hasVideoUrlHint(value: string): boolean {
	const lower = value.toLowerCase()
	return (
		VIDEO_EXT_PATTERN.test(lower) ||
		lower.includes("mime_type=video") ||
		lower.includes("/video/") ||
		lower.includes("_video")
	)
}

/**
 * Infers whether a media URL points to a video or image, inspecting wrapped JWT `token` payloads
 * (such as RapidCDN/SnapSave links returned by `btch-downloader`) when the outer URL omits extensions.
 */
export function inferMediaKindFromUrl(url: string): "image" | "video" {
	if (hasVideoUrlHint(url)) {
		return "video"
	}

	try {
		const parsed = new URL(url)
		const wrappedUrl =
			parsed.searchParams.get("url") || parsed.searchParams.get("filename")
		if (wrappedUrl && hasVideoUrlHint(wrappedUrl)) {
			return "video"
		}

		const token = parsed.searchParams.get("token")
		if (token) {
			const segments = token.split(".")
			if (segments.length >= 2 && segments[1]) {
				const payloadJson = Buffer.from(segments[1], "base64url").toString(
					"utf8",
				)
				const payload = JSON.parse(payloadJson) as {
					url?: unknown
					filename?: unknown
				}
				if (
					(typeof payload.filename === "string" &&
						hasVideoUrlHint(payload.filename)) ||
					(typeof payload.url === "string" && hasVideoUrlHint(payload.url))
				) {
					return "video"
				}
			}
		}
	} catch {
		// Ignore malformed query parameters or non-JSON tokens
	}

	return "image"
}

function deduplicateMediaItems(
	items: InstagramMediaItem[],
): InstagramMediaItem[] {
	const seen = new Set<string>()
	const out: InstagramMediaItem[] = []
	for (const item of items) {
		const rawUrl = item.url?.trim()
		if (!rawUrl || !/^https?:\/\//i.test(rawUrl)) continue
		try {
			const safe = assertSafeExternalUrl(rawUrl)
			if (seen.has(safe)) continue
			seen.add(safe)
			out.push({
				kind: item.kind,
				url: safe,
				thumbnail: item.thumbnail,
			})
		} catch {
			// Skip unsafe or malformed media URLs
		}
	}
	return out
}

interface YtdlpFormatEntry {
	url?: string
	ext?: string
	vcodec?: string
	acodec?: string
}

export interface YtdlpThumbnailEntry {
	url?: string
	width?: number
	height?: number
}

export interface YtdlpMediaNode {
	url?: string
	ext?: string
	formats?: YtdlpFormatEntry[]
	requested_formats?: YtdlpFormatEntry[]
	thumbnails?: YtdlpThumbnailEntry[]
}

/**
 * Resolves a playable progressive MP4/image URL from a yt-dlp item when top-level `.url` is omitted for DASH streams.
 */
export function pickYtdlpEntryUrl(node: YtdlpMediaNode): {
	url: string
	kind: "image" | "video"
} | null {
	if (node.url) {
		const kind =
			node.ext === "mp4" || inferMediaKindFromUrl(node.url) === "video"
				? "video"
				: "image"
		return { url: node.url, kind }
	}

	const formats = node.formats || []
	// Prefer muxed/progressive MP4 candidates (exclude audio-only DASH tracks and video-only streams where both audio+video exist)
	const progressiveMp4 = [...formats]
		.reverse()
		.find(
			(f) =>
				Boolean(f.url) &&
				f.ext === "mp4" &&
				f.vcodec !== "none" &&
				(f.acodec === undefined || f.acodec !== "none"),
		)
	if (progressiveMp4?.url) {
		return { url: progressiveMp4.url, kind: "video" }
	}

	const videoRequested = node.requested_formats?.find(
		(f) => Boolean(f.url) && f.vcodec !== "none",
	)
	if (videoRequested?.url) {
		return { url: videoRequested.url, kind: "video" }
	}

	const anyFallback = [...formats]
		.reverse()
		.find((f) => Boolean(f.url) && f.vcodec !== "none")
	if (anyFallback?.url) {
		return {
			url: anyFallback.url,
			kind:
				anyFallback.ext === "mp4" ||
				inferMediaKindFromUrl(anyFallback.url) === "video"
					? "video"
					: "image",
		}
	}

	return null
}

function pickYtdlpEntryOrImage(node: YtdlpMediaNode): {
	url: string
	kind: "image" | "video"
} | null {
	const direct = pickYtdlpEntryUrl(node)
	if (direct) return direct

	const thumbs = (node.thumbnails || []).filter((t) => Boolean(t.url))
	if (thumbs.length > 0) {
		thumbs.sort(
			(a, b) =>
				(b.width ?? 0) * (b.height ?? 0) - (a.width ?? 0) * (a.height ?? 0),
		)
		if (thumbs[0]?.url) {
			return { url: thumbs[0].url, kind: "image" }
		}
	}

	return null
}

interface YtdlpExtractionOutput {
	items: InstagramMediaItem[]
	caption?: string
	author?: string
}

async function extractInstagramWithYtdlp(
	cleanUrl: string,
): Promise<YtdlpExtractionOutput> {
	const ytdlOpts = await withYtdlpCookies("instagram", {
		dumpSingleJson: true,
		skipDownload: true,
		ignoreNoFormatsError: true,
		noWarnings: true,
		socketTimeout: 10,
		retries: 2,
		format: "b[ext=mp4]/b",
	})
	const ytdlInfo = await runYtdlpJson<{
		url?: string
		ext?: string
		title?: string
		uploader?: string
		description?: string
		formats?: YtdlpFormatEntry[]
		requested_formats?: YtdlpFormatEntry[]
		entries?: YtdlpMediaNode[]
	}>(
		cleanUrl,
		ytdlOpts,
		25_000,
		"yt-dlp Instagram extraction timed out after 25s",
	)

	const items: InstagramMediaItem[] = []
	const caption =
		ytdlInfo.description || ytdlInfo.title
			? (ytdlInfo.description || ytdlInfo.title || "").slice(0, 600)
			: undefined
	const author = ytdlInfo.uploader || undefined

	if (Array.isArray(ytdlInfo.entries) && ytdlInfo.entries.length > 0) {
		for (const entry of ytdlInfo.entries) {
			const picked = pickYtdlpEntryOrImage(entry)
			if (picked) items.push(picked)
		}
	} else {
		const picked = pickYtdlpEntryOrImage(ytdlInfo)
		if (picked) items.push(picked)
	}

	return {
		items: deduplicateMediaItems(items),
		caption,
		author,
	}
}

async function fetchAndSniffMedia(item: InstagramMediaItem) {
	const downloaded = await fetchBoundedBuffer(item.url, {
		timeoutMs: 30_000,
		maxBytes: 60 * 1024 * 1024,
		headers: {
			"User-Agent":
				"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
		},
		validateExternalHost: false,
	})
	const sniffed = sniffMediaBuffer(
		downloaded.buffer,
		downloaded.contentType,
		downloaded.contentDisposition,
	)
	if (
		sniffed.kind === "invalid" ||
		(sniffed.kind === "unknown" && item.kind !== "video")
	) {
		throw new Error(
			"Instagram/Threads CDN returned an invalid or non-media payload instead of an image or video.",
		)
	}
	return { downloaded, sniffed }
}

function decodeEscapedHtmlUrl(raw: string): string {
	return raw
		.replace(/\\u0026/gi, "&")
		.replace(/\\u003d/gi, "=")
		.replace(/\\u002f/gi, "/")
		.replace(/\\\//g, "/")
		.replace(/&amp;/gi, "&")
		.trim()
}

function isInstagramPlaceholderUrl(rawUrl: string): boolean {
	const lower = rawUrl.toLowerCase()
	return (
		lower.includes("/rsrc.php") ||
		lower.includes("static.cdninstagram.com") ||
		lower.includes("favicon")
	)
}

async function extractInstagramFromCrawlerHtml(cleanUrl: string): Promise<{
	items: InstagramMediaItem[]
	caption?: string
}> {
	const cookieHeader = await readHttpCookieHeader("instagram", cleanUrl)
	const crawlerUas = [
		"facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
		"WhatsApp/2.23.20.0",
	]

	for (const ua of crawlerUas) {
		try {
			const res = await fetchBoundedBuffer(cleanUrl, {
				timeoutMs: 12_000,
				maxBytes: 4 * 1024 * 1024,
				headers: {
					"User-Agent": ua,
					Accept:
						"text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
					...(cookieHeader ? { Cookie: cookieHeader } : {}),
				},
			})
			const html = res.buffer.toString("utf8")
			const items: InstagramMediaItem[] = []

			const ogVideoMatch =
				/<meta[^>]+property=["']og:video(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i.exec(
					html,
				) ||
				/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:video(?::secure_url)?["']/i.exec(
					html,
				)
			if (ogVideoMatch?.[1]) {
				const videoUrl = decodeEscapedHtmlUrl(ogVideoMatch[1])
				if (videoUrl && !isInstagramPlaceholderUrl(videoUrl)) {
					items.push({ kind: "video", url: videoUrl })
				}
			}

			const ogImageMatches = [
				...html.matchAll(
					/<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/gi,
				),
				...html.matchAll(
					/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image(?::secure_url)?["']/gi,
				),
			]
			for (const match of ogImageMatches) {
				if (!match[1]) continue
				const imgUrl = decodeEscapedHtmlUrl(match[1])
				if (imgUrl && !isInstagramPlaceholderUrl(imgUrl)) {
					items.push({ kind: "image", url: imgUrl })
				}
			}

			const titleMatch =
				/<meta[^>]+property=["'](?:og:description|og:title)["'][^>]+content=["']([^"']+)["']/i.exec(
					html,
				)
			const caption = titleMatch?.[1]
				? decodeEscapedHtmlUrl(titleMatch[1]).slice(0, 600)
				: undefined

			const deduped = deduplicateMediaItems(items)
			if (deduped.length > 0) {
				return { items: deduped, caption }
			}
		} catch {
			// Try next crawler User-Agent
		}
	}

	return { items: [] }
}

export interface InstagramExtractorDeps {
	ytdlp?: typeof extractInstagramWithYtdlp
	threadsFn?: typeof threads
	igdlFn?: typeof igdl
	aioFn?: typeof aio
	crawlerHtmlFn?: typeof extractInstagramFromCrawlerHtml
}

/**
 * Extracts public Instagram (Posts, Reels, Carousels) or Threads media URLs cleanly.
 */
export async function extractInstagramOrThreadsMedia(
	rawUrl: string,
	deps?: InstagramExtractorDeps,
): Promise<InstagramDownloadResult> {
	const cleanUrl = normalizeSocialUrl(rawUrl)
	const threadsPost = isThreadsUrl(cleanUrl)

	if (!isValidInstagramOrThreadsUrl(cleanUrl)) {
		throw new Error("Invalid Instagram or Threads URL format.")
	}

	const runYtdlp = deps?.ytdlp ?? extractInstagramWithYtdlp
	const runThreads = deps?.threadsFn ?? threads
	const runIgdl = deps?.igdlFn ?? igdl
	const runAio = deps?.aioFn ?? aio
	const runCrawlerHtml = deps?.crawlerHtmlFn ?? extractInstagramFromCrawlerHtml

	const collected: InstagramMediaItem[] = []
	let caption: string | undefined
	let author: string | undefined
	const mayBeCarousel = !threadsPost && !/\/(?:reel|reels|tv)\//i.test(cleanUrl)

	// 1. For Instagram: try yt-dlp first (automatically uses cookies/instagram-cookie.txt if present)
	if (!threadsPost) {
		try {
			const ytdl = await runYtdlp(cleanUrl)
			if (!caption && ytdl.caption) caption = ytdl.caption
			if (!author && ytdl.author) author = ytdl.author
			collected.push(...ytdl.items)
		} catch (err) {
			logger.warn(
				"/utils/instagram.ts",
				`yt-dlp primary Instagram extraction failed for ${cleanUrl}, trying provider fallbacks: ${err}`,
			)
		}
	}

	// 2. Threads primary or Instagram photo/carousel/block fallback via btch-downloader
	// Also run for /p/ or /share/ URLs when yt-dlp returned <= 1 item (mixed video+photo carousels)
	if (collected.length === 0 || (mayBeCarousel && collected.length <= 1)) {
		try {
			if (threadsPost) {
				const res = await withTimeout(
					runThreads(cleanUrl),
					20_000,
					"Threads download lookup timed out after 20s",
					"DownloaderError",
				)
				const r = res?.result as
					| {
							type?: "image" | "video"
							image?: string
							video?: string
							images?: string[]
							videos?: string[]
					  }
					| Array<{
							type?: "image" | "video"
							image?: string
							video?: string
							url?: string
					  }>
					| undefined

				const list = Array.isArray(r) ? r : r ? [r] : []
				for (const entry of list) {
					if (entry.video) {
						collected.push({
							kind: "video",
							url: entry.video,
							thumbnail: entry.image,
						})
					} else if (entry.image) {
						collected.push({ kind: "image", url: entry.image })
					} else if ("url" in entry && typeof entry.url === "string") {
						collected.push({
							kind: inferMediaKindFromUrl(entry.url),
							url: entry.url,
						})
					}
					if ("videos" in entry && Array.isArray(entry.videos)) {
						for (const v of entry.videos) {
							if (typeof v === "string")
								collected.push({ kind: "video", url: v })
						}
					}
					if ("images" in entry && Array.isArray(entry.images)) {
						for (const img of entry.images) {
							if (typeof img === "string") {
								collected.push({ kind: "image", url: img })
							}
						}
					}
				}
			} else {
				const res = await withTimeout(
					runIgdl(cleanUrl),
					20_000,
					"Instagram download lookup timed out after 20s",
					"DownloaderError",
				)
				const list = Array.isArray(res?.result) ? res.result : []
				const igdlItems: InstagramMediaItem[] = []
				for (const entry of list) {
					if (entry?.url) {
						igdlItems.push({
							kind: inferMediaKindFromUrl(entry.url),
							url: entry.url,
							thumbnail: entry.thumbnail,
						})
					}
				}
				const dedupedIgdl = deduplicateMediaItems(igdlItems)
				if (dedupedIgdl.length > collected.length) {
					collected.length = 0
					collected.push(...dedupedIgdl)
				} else if (collected.length === 0) {
					collected.push(...dedupedIgdl)
				}
			}
		} catch (err) {
			logger.warn(
				"/utils/instagram.ts",
				`btch-downloader lookup failed for ${cleanUrl}, trying AIO fallback: ${err}`,
			)
		}
	}

	// 3. Fallback B: btch-downloader all-in-one extractor if still empty or single item on a potential carousel
	if (collected.length === 0 || (mayBeCarousel && collected.length <= 1)) {
		try {
			const aioRes = (await withTimeout(
				runAio(cleanUrl),
				20_000,
				"AIO fallback lookup timed out after 20s",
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
			if (!caption && aioRes?.result?.title) caption = aioRes.result.title
			if (!author && aioRes?.result?.author) author = aioRes.result.author

			const aioItems: InstagramMediaItem[] = []
			for (const media of medias) {
				if (media?.url) {
					aioItems.push({
						kind:
							media.type === "video"
								? "video"
								: inferMediaKindFromUrl(media.url),
						url: media.url,
					})
				}
			}
			if (aioItems.length === 0 && aioRes?.result?.url) {
				aioItems.push({
					kind: inferMediaKindFromUrl(aioRes.result.url),
					url: aioRes.result.url,
				})
			}

			const dedupedAio = deduplicateMediaItems(aioItems)
			if (dedupedAio.length > collected.length) {
				collected.length = 0
				collected.push(...dedupedAio)
			} else if (collected.length === 0) {
				collected.push(...dedupedAio)
			}
		} catch (err) {
			logger.warn(
				"/utils/instagram.ts",
				`AIO fallback failed for ${cleanUrl}: ${err}`,
			)
		}
	}

	// 4. Fallback C: Social crawler OpenGraph HTML extraction for Instagram when yt-dlp/btch are rate-limited or photo-blocked
	if (collected.length === 0 && !threadsPost) {
		try {
			const crawlerRes = await runCrawlerHtml(cleanUrl)
			if (!caption && crawlerRes.caption) caption = crawlerRes.caption
			collected.push(...crawlerRes.items)
		} catch (err) {
			logger.warn(
				"/utils/instagram.ts",
				`Crawler OpenGraph fallback failed for ${cleanUrl}: ${err}`,
			)
		}
	}

	const items = deduplicateMediaItems(collected)
	if (items.length === 0) {
		throw new Error(
			"No downloadable media found. The post may be private, expired, or blocked by Instagram.",
		)
	}

	return {
		source: threadsPost ? "threads" : "instagram",
		items,
		caption,
		author,
		url: cleanUrl,
	}
}

/**
 * Downloads and delivers a single or multi-slide Instagram/Threads post into a WhatsApp chat.
 */
export async function deliverInstagramOrThreadsMedia(params: {
	sock: WASocket
	jid: string
	quoted?: WAMessage
	result: InstagramDownloadResult
}): Promise<{ deliveredCount: number; mediaSummary: string }> {
	const { sock, jid, quoted, result } = params
	const headerLabel =
		result.source === "threads"
			? "🧵 *THREADS DOWNLOADER*"
			: "📸 *INSTAGRAM DOWNLOADER*"

	const captionLines = [headerLabel]
	if (result.author) captionLines.push(`👤 *Author:* ${result.author}`)
	if (result.caption) {
		captionLines.push(`📝 *Caption:* ${result.caption.slice(0, 400)}`)
	}
	const fullCaption = captionLines.join("\n")

	if (result.items.length > 1) {
		const albumHeaders =
			result.source === "threads"
				? { Referer: "https://www.threads.net/" }
				: { Referer: "https://www.instagram.com/" }
		let count = await sendMediaAlbumFromUrls(
			sock,
			jid,
			result.items.map((item) => ({
				kind: item.kind,
				url: item.url,
				headers: albumHeaders,
			})),
			{
				quoted,
				headerCaption: fullCaption,
				maxItems: 10,
			},
		)
		if (count === 0 && result.source === "instagram") {
			logger.warn(
				"/utils/instagram.ts",
				`Primary carousel download yielded 0 slides for ${result.url}, retrying via yt-dlp`,
			)
			const ytdlFallback = await extractInstagramWithYtdlp(result.url).catch(
				() => null,
			)
			if (ytdlFallback && ytdlFallback.items.length > 0) {
				count = await sendMediaAlbumFromUrls(
					sock,
					jid,
					ytdlFallback.items.map((item) => ({
						kind: item.kind,
						url: item.url,
						headers: albumHeaders,
					})),
					{
						quoted,
						headerCaption: fullCaption,
						maxItems: 10,
					},
				)
			}
		}
		if (count === 0) {
			throw new Error("Failed downloading any media items from carousel.")
		}
		return {
			deliveredCount: count,
			mediaSummary: `${count} carousel item(s)`,
		}
	}

	const first = result.items[0]
	if (!first) {
		throw new Error("Instagram/Threads item list was unexpectedly empty.")
	}

	let targetItem = first
	let downloaded: Awaited<ReturnType<typeof fetchAndSniffMedia>>["downloaded"]
	let sniffed: Awaited<ReturnType<typeof fetchAndSniffMedia>>["sniffed"]

	try {
		;({ downloaded, sniffed } = await fetchAndSniffMedia(targetItem))
	} catch (primaryErr) {
		if (result.source !== "instagram") {
			throw primaryErr
		}
		logger.warn(
			"/utils/instagram.ts",
			`Primary IG CDN fetch failed for ${result.url}, retrying via yt-dlp: ${primaryErr}`,
		)
		const ytdlFallback = await extractInstagramWithYtdlp(result.url).catch(
			() => null,
		)
		const fallbackItem = ytdlFallback?.items[0]
		if (!fallbackItem || fallbackItem.url === targetItem.url) {
			throw primaryErr
		}
		targetItem = fallbackItem
		;({ downloaded, sniffed } = await fetchAndSniffMedia(targetItem))
	}

	const isVideo =
		sniffed.kind === "video" ||
		(sniffed.kind === "unknown" && targetItem.kind === "video")

	if (isVideo) {
		let videoBuffer = downloaded.buffer
		try {
			videoBuffer = await transcodeForWhatsapp(downloaded.buffer, false)
		} catch (transcodeErr) {
			logger.warn(
				"/utils/instagram.ts",
				`Transcode skipped, using raw MP4 buffer: ${transcodeErr}`,
			)
		}

		await sock.sendMessage(
			jid,
			{
				video: videoBuffer,
				mimetype: "video/mp4",
				caption: fullCaption,
			},
			quoted ? { quoted } : undefined,
		)
		return { deliveredCount: 1, mediaSummary: "video" }
	}

	const normalizedImage = await normalizeImageForWhatsapp(
		downloaded.buffer,
		sniffed.mimetype.startsWith("image/") ? sniffed.mimetype : "image/jpeg",
	)
	await sock.sendMessage(
		jid,
		{
			image: normalizedImage.buffer,
			mimetype: normalizedImage.mimetype,
			caption: fullCaption,
		},
		quoted ? { quoted } : undefined,
	)
	return { deliveredCount: 1, mediaSummary: "image" }
}
