import { sendMediaAlbumFromUrls } from "@modules/baileys/utils/albumHelper"
import type { WAMessage, WASocket } from "baileys"
import { aio, igdl, threads } from "btch-downloader"
import youtubedl from "youtube-dl-exec"
import { logger } from "./logger"
import { transcodeForWhatsapp } from "./media"
import {
	assertSafeExternalUrl,
	fetchBoundedBuffer,
	withTimeout,
} from "./networkGuard"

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
	/^(https?:\/\/)?(www\.|m\.)?(instagram\.com\/(p|reel|reels|tv|stories|share)\/[A-Za-z0-9._-]+|instagr\.am\/[A-Za-z0-9._/-]+|threads\.(?:net|com)\/(?:@[A-Za-z0-9._-]+\/)?post\/[A-Za-z0-9._-]+|threads\.(?:net|com)\/t\/[A-Za-z0-9._-]+)/i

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

function inferMediaKindFromUrl(url: string): "image" | "video" {
	const lower = url.toLowerCase()
	if (
		VIDEO_EXT_PATTERN.test(lower) ||
		lower.includes("mime_type=video") ||
		lower.includes("/video/") ||
		lower.includes("_video")
	) {
		return "video"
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

export interface YtdlpMediaNode {
	url?: string
	ext?: string
	formats?: YtdlpFormatEntry[]
	requested_formats?: YtdlpFormatEntry[]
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

/**
 * Extracts public Instagram (Posts, Reels, Carousels) or Threads media URLs cleanly.
 */
export async function extractInstagramOrThreadsMedia(
	rawUrl: string,
): Promise<InstagramDownloadResult> {
	const cleanUrl = normalizeSocialUrl(rawUrl)
	const threadsPost = isThreadsUrl(cleanUrl)

	if (!isValidInstagramOrThreadsUrl(cleanUrl)) {
		throw new Error("Invalid Instagram or Threads URL format.")
	}

	const collected: InstagramMediaItem[] = []
	let caption: string | undefined
	let author: string | undefined

	// 1. Primary provider via btch-downloader
	try {
		if (threadsPost) {
			const res = await withTimeout(
				threads(cleanUrl),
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
						if (typeof v === "string") collected.push({ kind: "video", url: v })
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
				igdl(cleanUrl),
				20_000,
				"Instagram download lookup timed out after 20s",
				"DownloaderError",
			)
			const list = Array.isArray(res?.result) ? res.result : []
			for (const entry of list) {
				if (entry?.url) {
					collected.push({
						kind: inferMediaKindFromUrl(entry.url),
						url: entry.url,
						thumbnail: entry.thumbnail,
					})
				}
			}
		}
	} catch (err) {
		logger.warn(
			"/utils/instagram.ts",
			`Primary btch-downloader failed for ${cleanUrl}, trying fallbacks: ${err}`,
		)
	}

	// 2. Fallback A: btch-downloader all-in-one extractor if primary returned nothing
	if (collected.length === 0) {
		try {
			const aioRes = (await withTimeout(
				aio(cleanUrl),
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
			if (aioRes?.result?.title) caption = aioRes.result.title
			if (aioRes?.result?.author) author = aioRes.result.author

			for (const media of medias) {
				if (media?.url) {
					collected.push({
						kind:
							media.type === "video"
								? "video"
								: inferMediaKindFromUrl(media.url),
						url: media.url,
					})
				}
			}
			if (collected.length === 0 && aioRes?.result?.url) {
				collected.push({
					kind: inferMediaKindFromUrl(aioRes.result.url),
					url: aioRes.result.url,
				})
			}
		} catch (err) {
			logger.warn(
				"/utils/instagram.ts",
				`AIO fallback failed for ${cleanUrl}: ${err}`,
			)
		}
	}

	// 3. Fallback B: yt-dlp metadata extraction for Instagram Reels/Posts
	if (collected.length === 0 && !threadsPost) {
		try {
			const ytdlInfo = (await withTimeout(
				youtubedl(cleanUrl, {
					dumpSingleJson: true,
					noWarnings: true,
					format: "b[ext=mp4]/b",
				}) as Promise<Record<string, unknown>>,
				25_000,
				"yt-dlp Instagram extraction timed out after 25s",
				"DownloaderError",
			)) as {
				url?: string
				ext?: string
				title?: string
				uploader?: string
				description?: string
				formats?: YtdlpFormatEntry[]
				requested_formats?: YtdlpFormatEntry[]
				entries?: YtdlpMediaNode[]
			}

			if (ytdlInfo.description || ytdlInfo.title) {
				caption = (ytdlInfo.description || ytdlInfo.title || "").slice(0, 600)
			}
			if (ytdlInfo.uploader) {
				author = ytdlInfo.uploader
			}
			if (Array.isArray(ytdlInfo.entries) && ytdlInfo.entries.length > 0) {
				for (const entry of ytdlInfo.entries) {
					const picked = pickYtdlpEntryUrl(entry)
					if (picked) collected.push(picked)
				}
			} else {
				const picked = pickYtdlpEntryUrl(ytdlInfo)
				if (picked) collected.push(picked)
			}
		} catch (err) {
			logger.warn(
				"/utils/instagram.ts",
				`yt-dlp Instagram fallback failed for ${cleanUrl}: ${err}`,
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
		const count = await sendMediaAlbumFromUrls(
			sock,
			jid,
			result.items.map((item) => ({
				kind: item.kind,
				url: item.url,
			})),
			{
				quoted,
				headerCaption: fullCaption,
				maxItems: 10,
			},
		)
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

	const downloaded = await fetchBoundedBuffer(first.url, {
		timeoutMs: 30_000,
		maxBytes: 60 * 1024 * 1024,
		headers: {
			"User-Agent":
				"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
		},
		validateExternalHost: false,
	})

	const contentType = downloaded.contentType || ""
	const isVideo =
		first.kind === "video" || contentType.toLowerCase().startsWith("video/")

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

	await sock.sendMessage(
		jid,
		{
			image: downloaded.buffer,
			mimetype: contentType.startsWith("image/") ? contentType : "image/jpeg",
			caption: fullCaption,
		},
		quoted ? { quoted } : undefined,
	)
	return { deliveredCount: 1, mediaSummary: "image" }
}
