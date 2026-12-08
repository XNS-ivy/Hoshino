import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { fbdown } from "btch-downloader"
import { getLinkPreview } from "link-preview-js"
import { withYtdlpCookies } from "./cookies"
import { logger } from "./logger"
import { transcodeForWhatsapp } from "./media"
import { fetchBoundedBuffer, withTimeout } from "./networkGuard"
import { runYtdlpDownload, runYtdlpJson } from "./ytdlp"

export interface FacebookMediaResult {
	type: "video" | "image" | "images"
	buffer?: Buffer
	images?: string[]
	title: string
	uploader: string
	duration?: string
	url: string
	fileName: string
	sizeBytes?: number
}

const FB_REGEX =
	/^(https?:\/\/)?(www\.|web\.|m\.|mobile\.)?(facebook\.com|fb\.watch|fb\.com)\/(watch\/?\?v=[0-9]+|reel\/[0-9a-zA-Z_-]+|share\/(v|r|p)\/[0-9a-zA-Z_-]+|[a-zA-Z0-9._-]+\/(videos|posts|photos)\/[0-9]+|photo(\.php)?\?fbid=[0-9]+|[a-zA-Z0-9._-]+)/i

/**
 * Validates whether the given string is a valid Facebook video, reel, or photo link.
 */
export function isValidFacebookUrl(input: string): boolean {
	return FB_REGEX.test(input.trim())
}

/**
 * Checks if the Facebook URL is specifically a photo link.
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
 * Downloads a public Facebook video, reel, or photo into a buffer with automated routing.
 */
export async function downloadFacebookMedia(
	url: string,
): Promise<FacebookMediaResult> {
	const clean = url.trim()
	if (!isValidFacebookUrl(clean)) {
		throw new Error("Invalid Facebook link format.")
	}

	// ──────────────────────────────────────────
	// Case 1: Facebook Photo / Post Extraction
	// ──────────────────────────────────────────
	if (isFacebookPhotoUrl(clean)) {
		try {
			const preview = (await withTimeout(
				getLinkPreview(clean, {
					followRedirects: "follow",
					headers: {
						"User-Agent":
							"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
					},
				}),
				12_000,
				"Facebook photo metadata lookup timed out",
				"DownloaderError",
			)) as Record<string, unknown>

			const rawImages = (preview.images as string[]) || []
			const title =
				(preview.description as string) ||
				(preview.title as string) ||
				"Facebook Photo"

			const validImages = rawImages.filter(
				(img) => typeof img === "string" && img.startsWith("http"),
			)

			if (validImages.length === 1 && validImages[0]) {
				const { buffer } = await fetchBoundedBuffer(validImages[0], {
					timeoutMs: 15_000,
					maxBytes: 25 * 1024 * 1024,
				})
				return {
					type: "image",
					buffer,
					title,
					uploader: "Facebook User",
					url: clean,
					fileName: `facebook_${Date.now()}.jpg`,
					sizeBytes: buffer.length,
				}
			} else if (validImages.length > 1) {
				return {
					type: "images",
					images: validImages,
					title,
					uploader: "Facebook User",
					url: clean,
					fileName: `facebook_${Date.now()}.jpg`,
				}
			}
		} catch (photoErr) {
			logger.warn(
				"/utils/facebook.ts",
				`Failed fetching photo via preview for ${clean}: ${photoErr}`,
			)
		}
	}

	// ──────────────────────────────────────────
	// Case 2: Facebook Video / Reel Extraction
	// ──────────────────────────────────────────
	const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_fb_"))

	// Attempt 1: yt-dlp native extraction (H.264 + AAC) with deadline so fallback still runs inside budget
	try {
		const infoOpts = await withYtdlpCookies("facebook", {
			dumpSingleJson: true,
			noWarnings: true,
			noCheckCertificates: true,
			noPlaylist: true,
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
			noPlaylist: true,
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
					"User-Agent":
						"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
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
			// Attempt 3: Try photo fallback if yt-dlp threw "No video found"
			try {
				const preview = (await withTimeout(
					getLinkPreview(clean, {
						followRedirects: "follow",
					}),
					10_000,
					"Facebook fallback preview timed out",
					"DownloaderError",
				)) as Record<string, unknown>
				const rawImages = (preview.images as string[]) || []
				if (rawImages.length > 0 && rawImages[0]) {
					const { buffer } = await fetchBoundedBuffer(rawImages[0], {
						timeoutMs: 12_000,
						maxBytes: 25 * 1024 * 1024,
					})
					return {
						type: "image",
						buffer,
						title: (preview.title as string) || "Facebook Photo",
						uploader: "Facebook User",
						url: clean,
						fileName: `facebook_${Date.now()}.jpg`,
						sizeBytes: buffer.length,
					}
				}
			} catch (photoFallbackErr) {
				logger.warn(
					"/utils/facebook.ts",
					`All Facebook fallbacks failed (secondary=${fallbackErr}, photo=${photoFallbackErr})`,
				)
			}

			throw primaryError
		}
	} finally {
		await fs.rm(workDir, { recursive: true, force: true }).catch(() => {})
	}
}

// Backward compatibility alias
export const downloadFacebookVideo = downloadFacebookMedia
