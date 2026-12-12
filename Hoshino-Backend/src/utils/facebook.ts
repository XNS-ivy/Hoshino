import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { aio, fbdown } from "btch-downloader"
import { getLinkPreview } from "link-preview-js"
import { readHttpCookieHeader, withYtdlpCookies } from "./cookies"
import { logger } from "./logger"
import { normalizeImageForWhatsapp, transcodeForWhatsapp } from "./media"
import {
	assertSafeExternalUrl,
	fetchBoundedBuffer,
	withTimeout,
} from "./networkGuard"
import { runYtdlpDownload, runYtdlpJson } from "./ytdlp"

export interface FacebookMediaResult {
	type: "video" | "image" | "images"
	buffer?: Buffer
	mimetype?: string
	images?: string[]
	title: string
	uploader: string
	duration?: string
	url: string
	fileName: string
	sizeBytes?: number
}

const FB_REGEX =
	/^(https?:\/\/)?(www\.|web\.|m\.|mbasic\.|mobile\.)?(facebook\.com|fb\.watch|fb\.com)\/(watch\/?\?v=[0-9]+|reel\/[0-9a-zA-Z_-]+|share\/(?:(?:v|r|p)\/)?[0-9a-zA-Z_-]+|permalink\.php\?[^\s]+|story\.php\?[^\s]+|[a-zA-Z0-9._-]+\/(videos|posts|photos)\/[a-zA-Z0-9._-]+|photo(\.php)?\?fbid=[0-9]+|[a-zA-Z0-9._-]+)/i

const FB_CRAWLER_USER_AGENTS = [
	"facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
	"WhatsApp/2.23.20.0",
	"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
]

const FB_PLACEHOLDER_PATTERNS = [
	"/rsrc.php",
	"fb_icon",
	"facebook_icon",
	"facebook_logo",
	"fb-logo",
	"favicon",
	"apple-touch-icon",
	"/images/errors/",
	"/images/blank",
	"/images/assets",
	"/emoji/",
	"/sprites/",
	"/pixel",
	"safe_image.php",
]

/**
 * Validates whether the given string is a valid Facebook video, reel, or photo link.
 */
export function isValidFacebookUrl(input: string): boolean {
	return FB_REGEX.test(input.trim())
}

/**
 * Checks if the Facebook URL explicitly targets a photo / album permalink.
 */
function isFacebookPhotoUrl(url: string): boolean {
	const lower = url.toLowerCase()
	return (
		lower.includes("/photo") ||
		lower.includes("/photos/") ||
		lower.includes("fbid=") ||
		lower.includes("/share/p/")
	)
}

/**
 * Identifies static Facebook UI icons, logos, sprites, and placeholder images so they are never sent as post media.
 */
export function isFacebookPlaceholderImageUrl(rawUrl: string): boolean {
	const trimmed = rawUrl.trim()
	if (!trimmed) return true

	let parsed: URL
	try {
		parsed = new URL(trimmed)
	} catch {
		return true
	}

	if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
		return true
	}

	const host = parsed.hostname.toLowerCase()
	const fullLower = trimmed.toLowerCase()

	if (host === "static.xx.fbcdn.net" || host.endsWith(".xx.fbcdn.net")) {
		if (
			parsed.pathname.toLowerCase().includes("/rsrc.php") ||
			parsed.pathname.toLowerCase().includes("/images/")
		) {
			return true
		}
	}

	if (
		(host === "www.facebook.com" ||
			host === "facebook.com" ||
			host === "m.facebook.com") &&
		parsed.pathname.toLowerCase().startsWith("/images/")
	) {
		return true
	}

	for (const marker of FB_PLACEHOLDER_PATTERNS) {
		if (fullLower.includes(marker)) {
			return true
		}
	}

	if (
		/[?&](?:w|width|h|height)=(?:1|16|24|32|48|50|64|72|96)\b/i.test(
			parsed.search,
		)
	) {
		return true
	}

	return false
}

function isTrustedFacebookPhotoHost(rawUrl: string): boolean {
	try {
		const parsed = new URL(rawUrl)
		const host = parsed.hostname.toLowerCase()
		return host.includes("scontent") || host.endsWith(".fbcdn.net")
	} catch {
		return false
	}
}

function decodeHtmlAndJsonUrl(raw: string): string {
	return raw
		.replace(/\\u0026/gi, "&")
		.replace(/\\u003d/gi, "=")
		.replace(/\\u0025/gi, "%")
		.replace(/\\u002f/gi, "/")
		.replace(/\\\//g, "/")
		.replace(/&amp;/gi, "&")
		.trim()
}

function extractMetaContent(html: string, keys: string[]): string | undefined {
	for (const key of keys) {
		const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
		const patterns = [
			new RegExp(
				`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["'][^>]*>`,
				"i",
			),
			new RegExp(
				`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,
				"i",
			),
		]
		for (const re of patterns) {
			const match = re.exec(html)
			if (match?.[1]) {
				const decoded = decodeHtmlAndJsonUrl(match[1])
				if (decoded) return decoded
			}
		}
	}
	return undefined
}

function extractAllMetaContents(html: string, keys: string[]): string[] {
	const results: string[] = []
	for (const key of keys) {
		const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
		const patterns = [
			new RegExp(
				`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']+)["'][^>]*>`,
				"gi",
			),
			new RegExp(
				`<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,
				"gi",
			),
		]
		for (const re of patterns) {
			let match: RegExpExecArray | null = re.exec(html)
			while (match !== null) {
				if (match[1]) {
					results.push(decodeHtmlAndJsonUrl(match[1]))
				}
				match = re.exec(html)
			}
		}
	}
	return results
}

function deduplicateFacebookPhotoUrls(candidates: string[]): string[] {
	const seenExact = new Set<string>()
	const seenPathKeys = new Set<string>()
	const out: string[] = []

	for (const candidate of candidates) {
		const clean = decodeHtmlAndJsonUrl(candidate)
		if (!clean || isFacebookPlaceholderImageUrl(clean)) continue
		try {
			const safe = assertSafeExternalUrl(clean)
			if (seenExact.has(safe)) continue
			const parsed = new URL(safe)
			const fileName = parsed.pathname.split("/").pop() || ""
			// Deduplicate identical FB CDN asset filenames across varying query signatures
			const pathKey =
				parsed.hostname.includes("scontent") && fileName.length > 8
					? `${parsed.hostname}:${fileName}`
					: safe
			if (seenPathKeys.has(pathKey)) continue
			seenExact.add(safe)
			seenPathKeys.add(pathKey)
			out.push(safe)
		} catch {
			// Ignore malformed or unsafe URLs
		}
	}

	return out
}

/**
 * Extracts non-placeholder Facebook photo URLs and post metadata from server-rendered HTML/OpenGraph markup.
 */
export function extractFacebookPhotoCandidatesFromHtml(html: string): {
	images: string[]
	title?: string
} {
	const title =
		extractMetaContent(html, ["og:description", "og:title", "twitter:title"]) ||
		undefined

	const rawCandidates: string[] = []

	// 1. High-priority OpenGraph / crawler media tags
	rawCandidates.push(
		...extractAllMetaContents(html, [
			"og:image",
			"og:image:url",
			"og:image:secure_url",
			"twitter:image",
		]),
	)

	// 2. Embedded full-resolution JSON image blocks in Facebook HTML payloads
	const jsonUriPattern =
		/"(?:full_resolution_image|photo_image|image|viewer_image)"\s*:\s*\{\s*"uri"\s*:\s*"(https?:[^"]+)"/gi
	let jsonMatch: RegExpExecArray | null = jsonUriPattern.exec(html)
	while (jsonMatch !== null) {
		if (jsonMatch[1]) {
			rawCandidates.push(jsonMatch[1])
		}
		jsonMatch = jsonUriPattern.exec(html)
	}

	// 3. Direct scontent CDN image URLs (excluding tiny avatar/thumbnail paths)
	const scontentPattern =
		/https?:(?:\\\/\\\/|\/\/)scontent[^"'\s<>\\]+\.(?:jpe?g|png|webp)[^"'\s<>\\]*/gi
	let scontentMatch: RegExpExecArray | null = scontentPattern.exec(html)
	while (scontentMatch !== null) {
		const candidate = decodeHtmlAndJsonUrl(scontentMatch[0])
		if (!/\/(?:p|s)(?:24|32|40|48|50|60|64|75|80|100)x\d+\//i.test(candidate)) {
			rawCandidates.push(candidate)
		}
		scontentMatch = scontentPattern.exec(html)
	}

	return {
		images: deduplicateFacebookPhotoUrls(rawCandidates),
		title,
	}
}

async function fetchValidatedFacebookImage(
	imageUrl: string,
	cookieHeader?: string,
): Promise<{ buffer: Buffer; mimetype: string }> {
	const headers: Record<string, string> = {
		"User-Agent":
			"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
		Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
	}
	if (cookieHeader) {
		headers.Cookie = cookieHeader
	}

	const fetched = await fetchBoundedBuffer(imageUrl, {
		timeoutMs: 15_000,
		maxBytes: 25 * 1024 * 1024,
		headers,
	})

	const normalized = await normalizeImageForWhatsapp(
		fetched.buffer,
		fetched.contentType || "image/jpeg",
	)

	const width = normalized.width
	const height = normalized.height
	if (width !== undefined && height !== undefined) {
		if (width < 120 || height < 120) {
			throw new Error(
				`Rejected tiny Facebook icon/tracking pixel (${width}x${height}).`,
			)
		}
		if (
			width === 325 &&
			height === 325 &&
			!isTrustedFacebookPhotoHost(imageUrl)
		) {
			throw new Error("Rejected default 325x325 Facebook logo fallback.")
		}
	}

	return {
		buffer: normalized.buffer,
		mimetype: normalized.mimetype,
	}
}

async function extractFacebookPhotos(
	cleanUrl: string,
): Promise<FacebookMediaResult | null> {
	const cookieHeader = await readHttpCookieHeader("facebook", cleanUrl)
	let extractedImages: string[] = []
	let title = "Facebook Photo"

	// Strategy 1: Fetch HTML using social-crawler UAs (returns og:image + scontent photos instead of SPA shell)
	const collectedCandidates: string[] = []
	for (const ua of FB_CRAWLER_USER_AGENTS) {
		try {
			const safeUrl = assertSafeExternalUrl(cleanUrl)
			const headers: Record<string, string> = {
				"User-Agent": ua,
				Accept:
					"text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
				"Accept-Language": "en-US,en;q=0.9",
			}
			if (cookieHeader) {
				headers.Cookie = cookieHeader
			}

			const htmlRes = await fetchBoundedBuffer(safeUrl, {
				timeoutMs: 12_000,
				maxBytes: 4 * 1024 * 1024,
				headers,
			})
			const html = htmlRes.buffer.toString("utf8")
			const parsed = extractFacebookPhotoCandidatesFromHtml(html)
			if (parsed.title && parsed.title.toLowerCase() !== "facebook") {
				title = parsed.title
			}
			if (parsed.images.length > 0) {
				collectedCandidates.push(...parsed.images)
				if (parsed.images.some(isTrustedFacebookPhotoHost)) {
					break
				}
			}
		} catch {
			// Try next crawler User-Agent
		}
	}
	if (collectedCandidates.length > 0) {
		const deduped = deduplicateFacebookPhotoUrls(collectedCandidates)
		const trusted = deduped.filter(isTrustedFacebookPhotoHost)
		const untrusted = deduped.filter((u) => !isTrustedFacebookPhotoHost(u))
		extractedImages = [...trusted, ...untrusted]
	}

	// Strategy 2: getLinkPreview with crawler UA and strict icon filtering
	if (extractedImages.length === 0) {
		try {
			const preview = (await withTimeout(
				getLinkPreview(cleanUrl, {
					followRedirects: "follow",
					headers: {
						"User-Agent": FB_CRAWLER_USER_AGENTS[0]!,
						...(cookieHeader ? { Cookie: cookieHeader } : {}),
					},
				}),
				12_000,
				"Facebook photo metadata lookup timed out",
				"DownloaderError",
			)) as Record<string, unknown>

			const rawImages = Array.isArray(preview.images)
				? (preview.images as string[])
				: []
			const filtered = deduplicateFacebookPhotoUrls(rawImages)
			if (filtered.length > 0) {
				extractedImages = filtered
				const previewTitle =
					(preview.description as string) || (preview.title as string)
				if (previewTitle && previewTitle.toLowerCase() !== "facebook") {
					title = previewTitle
				}
			}
		} catch (previewErr) {
			logger.warn(
				"/utils/facebook.ts",
				`Facebook crawler preview fallback failed for ${cleanUrl}: ${previewErr}`,
			)
		}
	}

	// Strategy 3: btch-downloader aio() fallback for public photo posts
	if (extractedImages.length === 0) {
		try {
			const aioRes = (await withTimeout(
				aio(cleanUrl),
				15_000,
				"Facebook AIO photo fallback timed out",
				"DownloaderError",
			)) as {
				result?: {
					url?: string
					title?: string
					medias?: Array<{ url?: string; type?: string }>
				}
				medias?: Array<{ url?: string; type?: string }>
			}

			const medias = aioRes?.result?.medias || aioRes?.medias || []
			const candidateUrls: string[] = []
			for (const item of medias) {
				if (item?.url && item.type !== "video") {
					candidateUrls.push(item.url)
				}
			}
			if (candidateUrls.length === 0 && aioRes?.result?.url) {
				candidateUrls.push(aioRes.result.url)
			}

			extractedImages = deduplicateFacebookPhotoUrls(candidateUrls)
			if (aioRes?.result?.title && title === "Facebook Photo") {
				title = aioRes.result.title
			}
		} catch (aioErr) {
			logger.warn(
				"/utils/facebook.ts",
				`Facebook AIO fallback failed for ${cleanUrl}: ${aioErr}`,
			)
		}
	}

	if (extractedImages.length === 0) {
		return null
	}

	if (extractedImages.length === 1 && extractedImages[0]) {
		try {
			const validated = await fetchValidatedFacebookImage(
				extractedImages[0],
				cookieHeader,
			)
			return {
				type: "image",
				buffer: validated.buffer,
				mimetype: validated.mimetype,
				title,
				uploader: "Facebook User",
				url: cleanUrl,
				fileName: `facebook_${Date.now()}.jpg`,
				sizeBytes: validated.buffer.length,
			}
		} catch (err) {
			logger.warn(
				"/utils/facebook.ts",
				`Rejected extracted Facebook photo candidate (${extractedImages[0]}): ${err}`,
			)
			return null
		}
	}

	// For multi-photo posts, filter out URLs that fail placeholder/dimension validation
	const verifiedUrls: string[] = []
	for (const candidateUrl of extractedImages.slice(0, 10)) {
		if (isTrustedFacebookPhotoHost(candidateUrl)) {
			verifiedUrls.push(candidateUrl)
			continue
		}
		try {
			await fetchValidatedFacebookImage(candidateUrl, cookieHeader)
			verifiedUrls.push(candidateUrl)
		} catch {
			// Skip non-photo / icon candidate
		}
	}

	if (verifiedUrls.length === 0) {
		return null
	}

	if (verifiedUrls.length === 1 && verifiedUrls[0]) {
		try {
			const validated = await fetchValidatedFacebookImage(
				verifiedUrls[0],
				cookieHeader,
			)
			return {
				type: "image",
				buffer: validated.buffer,
				mimetype: validated.mimetype,
				title,
				uploader: "Facebook User",
				url: cleanUrl,
				fileName: `facebook_${Date.now()}.jpg`,
				sizeBytes: validated.buffer.length,
			}
		} catch {
			return null
		}
	}

	return {
		type: "images",
		images: verifiedUrls,
		title,
		uploader: "Facebook User",
		url: cleanUrl,
		fileName: `facebook_${Date.now()}.jpg`,
	}
}

/**
 * Downloads a public Facebook video, reel, or photo into a buffer with automated routing.
 */
export async function downloadFacebookMedia(
	url: string,
): Promise<FacebookMediaResult> {
	const raw = url.trim()
	if (!isValidFacebookUrl(raw)) {
		throw new Error("Invalid Facebook link format.")
	}
	const clean = assertSafeExternalUrl(
		/^https?:\/\//i.test(raw) ? raw : `https://${raw}`,
	)

	// ──────────────────────────────────────────
	// Case 1: Explicit Facebook Photo / Album URL
	// ──────────────────────────────────────────
	if (isFacebookPhotoUrl(clean)) {
		const photoResult = await extractFacebookPhotos(clean)
		if (photoResult) {
			return photoResult
		}
	}

	// ──────────────────────────────────────────
	// Case 2: Facebook Video / Reel Extraction
	// ──────────────────────────────────────────
	const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_fb_"))

	try {
		const infoOpts = await withYtdlpCookies("facebook", {
			dumpSingleJson: true,
			noWarnings: true,
			noCheckCertificates: true,
			socketTimeout: 10,
			retries: 2,
		})
		const rawInfo = await runYtdlpJson<Record<string, unknown>>(
			clean,
			infoOpts,
			15_000,
			"Facebook metadata extraction timed out",
		)

		const title =
			(rawInfo.title as string) ||
			(rawInfo.description as string) ||
			"Facebook Video"
		const uploader =
			(rawInfo.uploader as string) ||
			(rawInfo.channel as string) ||
			"Facebook User"
		const duration = (rawInfo.duration_string as string) || undefined

		const dlOpts = await withYtdlpCookies("facebook", {
			format:
				"bestvideo[vcodec^=avc1][height<=720]+bestaudio[acodec^=mp4a]/best[height<=720][ext=mp4]/best[ext=mp4]/best",
			noWarnings: true,
			noCheckCertificates: true,
			socketTimeout: 10,
			retries: 2,
		})
		const downloaded = await runYtdlpDownload(
			clean,
			dlOpts,
			workDir,
			["mp4", "mkv", "webm"],
			25_000,
			"Facebook video download timed out",
		)

		const finalBuffer = await transcodeForWhatsapp(downloaded.buffer, false)

		return {
			type: "video",
			buffer: finalBuffer,
			title,
			uploader,
			duration,
			url: clean,
			fileName: `facebook_${Date.now()}.mp4`,
			sizeBytes: finalBuffer.length,
		}
	} catch (primaryError) {
		// Attempt 2: Fallback via btch-downloader fbdown
		try {
			const fbRes = await withTimeout(
				fbdown(clean),
				15_000,
				"Facebook fallback API timed out",
				"DownloaderError",
			)
			const directUrl = fbRes.HD || fbRes.Normal_video
			if (!directUrl) {
				throw primaryError
			}

			const { buffer: rawBuffer } = await fetchBoundedBuffer(directUrl, {
				timeoutMs: 20_000,
				maxBytes: 80 * 1024 * 1024,
				headers: {
					"User-Agent": FB_CRAWLER_USER_AGENTS[2]!,
				},
			})

			const finalBuffer = await transcodeForWhatsapp(rawBuffer, false)

			return {
				type: "video",
				buffer: finalBuffer,
				title: "Facebook Video",
				uploader: "Facebook User",
				url: clean,
				fileName: `facebook_${Date.now()}.mp4`,
				sizeBytes: finalBuffer.length,
			}
		} catch (fallbackErr) {
			// Attempt 3: Photo / album extraction for /posts/ and /share/ links without video
			if (!isFacebookPhotoUrl(clean)) {
				const photoResult = await extractFacebookPhotos(clean)
				if (photoResult) {
					return photoResult
				}
			}

			logger.warn(
				"/utils/facebook.ts",
				`All Facebook video & photo fallbacks failed for ${clean} (primary=${primaryError}, fbdown=${fallbackErr})`,
			)
			throw new Error(
				"Could not extract public video or photo from this Facebook post (the post may be private, login-walled, or contain no downloadable media).",
			)
		}
	} finally {
		await fs.rm(workDir, { recursive: true, force: true }).catch(() => {})
	}
}

// Backward compatibility alias
export const downloadFacebookVideo = downloadFacebookMedia
