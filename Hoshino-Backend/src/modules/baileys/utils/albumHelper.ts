import { processImage } from "@utils/imageProcessor"
import { logger } from "@utils/logger"
import {
	normalizeImageForWhatsapp,
	sniffMediaBuffer,
	transcodeForWhatsapp,
} from "@utils/media"
import { assertSafeExternalUrl, fetchBoundedBuffer } from "@utils/networkGuard"
import type { AnyMediaMessageContent, WAMessage, WASocket } from "baileys"

export interface MediaAlbumItem {
	kind: "image" | "video"
	buffer: Buffer
	caption?: string
	mimetype?: string
	gifPlayback?: boolean
}

export interface AlbumSourceUrl {
	kind: "image" | "video" | "gif"
	url: string
	mimetype?: string
	headers?: Record<string, string>
}

export interface SendMediaAlbumOptions {
	quoted?: WAMessage
	headerCaption?: string
	maxItems?: number
}

const DEFAULT_ALBUM_HEADERS: Record<string, string> = {
	"User-Agent":
		"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
	Accept: "*/*",
}

function toSingleMediaContent(
	item: MediaAlbumItem,
	captionOverride?: string,
	albumParentKey?: WAMessage["key"],
): AnyMediaMessageContent {
	const caption = captionOverride ?? item.caption
	const base =
		item.kind === "video"
			? {
					video: item.buffer,
					caption,
					mimetype: item.mimetype || "video/mp4",
					...(item.gifPlayback ? { gifPlayback: true } : {}),
				}
			: {
					image: item.buffer,
					caption,
					mimetype: item.mimetype || "image/jpeg",
				}

	return albumParentKey
		? {
				...base,
				association: {
					type: "MEDIA_ALBUM",
					parent: albumParentKey,
				},
			}
		: base
}

async function fetchSlideBufferWithRetry(
	safeUrl: string,
	customHeaders?: Record<string, string>,
): Promise<Awaited<ReturnType<typeof fetchBoundedBuffer>>> {
	const headers = {
		...DEFAULT_ALBUM_HEADERS,
		...(customHeaders || {}),
	}
	try {
		return await fetchBoundedBuffer(safeUrl, {
			timeoutMs: 22_000,
			maxBytes: 35 * 1024 * 1024,
			headers,
			validateExternalHost: false,
		})
	} catch (firstErr) {
		const msg = firstErr instanceof Error ? firstErr.message : String(firstErr)
		const transient =
			msg.includes("429") ||
			msg.includes("500") ||
			msg.includes("502") ||
			msg.includes("503") ||
			msg.includes("504") ||
			msg.toLowerCase().includes("timeout") ||
			msg.toLowerCase().includes("abort")
		if (!transient) throw firstErr
		await new Promise((resolve) => setTimeout(resolve, 600))
		return await fetchBoundedBuffer(safeUrl, {
			timeoutMs: 25_000,
			maxBytes: 35 * 1024 * 1024,
			headers,
			validateExternalHost: false,
		})
	}
}

/**
 * Sends a batch of photos/videos as a native WhatsApp media album carousel,
 * falling back cleanly to sequential unsent messages when single-item or if album association fails.
 */
export async function sendMediaAlbum(
	sock: WASocket,
	jid: string,
	items: MediaAlbumItem[],
	options: SendMediaAlbumOptions = {},
): Promise<number> {
	if (items.length === 0) return 0

	const { quoted, headerCaption } = options
	const firstItem = items[0]
	if (items.length === 1 && firstItem) {
		await sock.sendMessage(
			jid,
			toSingleMediaContent(
				firstItem,
				headerCaption ?? firstItem.caption,
				undefined,
			),
			quoted ? { quoted } : undefined,
		)
		return 1
	}

	const expectedImageCount = items.filter((i) => i.kind === "image").length
	const expectedVideoCount = items.filter((i) => i.kind === "video").length
	const sentIndices = new Set<number>()

	try {
		const parentMsg = await sock.sendMessage(
			jid,
			{
				album: {
					expectedImageCount,
					expectedVideoCount,
				},
			},
			quoted ? { quoted } : undefined,
		)

		const albumParentKey = parentMsg?.key
		if (!albumParentKey?.id) {
			throw new Error("Album parent message did not return a valid key.")
		}

		for (let i = 0; i < items.length; i++) {
			const item = items[i]
			if (!item) continue
			const caption = i === 0 ? (headerCaption ?? item.caption) : item.caption
			await sock.sendMessage(
				jid,
				toSingleMediaContent(item, caption, albumParentKey),
			)
			sentIndices.add(i)
		}
		return sentIndices.size
	} catch (err) {
		logger.warn(
			"/modules/baileys/utils/albumHelper.ts",
			`Native album relay failed in ${jid} (${sentIndices.size}/${items.length} sent), falling back to sequential media: ${err}`,
		)

		for (let i = 0; i < items.length; i++) {
			if (sentIndices.has(i)) continue
			const item = items[i]
			if (!item) continue
			const caption =
				item.caption ||
				(i === 0 && headerCaption
					? headerCaption
					: `Media ${i + 1}/${items.length}`)
			try {
				await sock.sendMessage(
					jid,
					toSingleMediaContent(item, caption, undefined),
					i === 0 && quoted ? { quoted } : undefined,
				)
				sentIndices.add(i)
			} catch (slideErr) {
				logger.warn(
					"/modules/baileys/utils/albumHelper.ts",
					`Failed sequential fallback for slide ${i + 1}/${items.length} in ${jid}: ${slideErr}`,
				)
			}
		}
		return sentIndices.size
	}
}

interface PreparedSlideRaw {
	index: number
	kind: "image" | "video"
	buffer: Buffer
	mimetype: string
	gifPlayback?: boolean
}

/**
 * Downloads media URLs concurrently, normalizes images/videos safely (bounding concurrent ffmpeg jobs),
 * and dispatches them as a native WhatsApp album.
 */
export async function sendMediaAlbumFromUrls(
	sock: WASocket,
	jid: string,
	sources: AlbumSourceUrl[],
	options: SendMediaAlbumOptions = {},
): Promise<number> {
	const limit = Math.max(1, Math.min(options.maxItems ?? 10, 10))
	const sliced = sources.slice(0, limit)
	if (sliced.length === 0) return 0

	const results = await Promise.allSettled(
		sliced.map(async (src, index): Promise<PreparedSlideRaw | null> => {
			try {
				const safeUrl = assertSafeExternalUrl(src.url)
				const fetched = await fetchSlideBufferWithRetry(safeUrl, src.headers)
				const sniffed = sniffMediaBuffer(
					fetched.buffer,
					fetched.contentType,
					fetched.contentDisposition,
				)
				if (
					sniffed.kind === "invalid" ||
					(sniffed.kind === "unknown" && src.kind !== "video")
				) {
					logger.warn(
						"/modules/baileys/utils/albumHelper.ts",
						`Skipping non-media album slide (${src.url}, detected=${sniffed.kind}, ct=${fetched.contentType || "unknown"})`,
					)
					return null
				}

				const isAnimatedGifBuffer =
					sniffed.mimetype === "image/gif" &&
					((await processImage(fetched.buffer, { animated: true })
						.metadata()
						.then((m) => (m.pages ?? 1) > 1)
						.catch(() => false)) ||
						src.kind === "gif")

				const resolvedKind: "image" | "video" =
					src.kind === "gif" || isAnimatedGifBuffer
						? "video"
						: sniffed.kind === "video" || sniffed.kind === "image"
							? sniffed.kind
							: src.kind

				if (resolvedKind === "image") {
					const normalizedImg = await normalizeImageForWhatsapp(
						fetched.buffer,
						sniffed.mimetype.startsWith("image/")
							? sniffed.mimetype
							: src.mimetype || "image/jpeg",
					)
					return {
						index,
						kind: "image",
						buffer: normalizedImg.buffer,
						mimetype: normalizedImg.mimetype,
					}
				}

				return {
					index,
					kind: "video",
					buffer: fetched.buffer,
					mimetype: "video/mp4",
					gifPlayback: src.kind === "gif" || isAnimatedGifBuffer,
				}
			} catch (err) {
				logger.warn(
					"/modules/baileys/utils/albumHelper.ts",
					`Skipping album media URL (${src.url}): ${err}`,
				)
				return null
			}
		}),
	)

	const rawSlides: PreparedSlideRaw[] = []
	for (const r of results) {
		if (r.status === "fulfilled" && r.value) {
			rawSlides.push(r.value)
		}
	}
	rawSlides.sort((a, b) => a.index - b.index)

	if (rawSlides.length === 0) return 0

	// Transcode video slides with sequential/bounded concurrency to avoid spawning 10 parallel ffmpeg workers
	const items: MediaAlbumItem[] = []
	for (const slide of rawSlides) {
		if (slide.kind === "image") {
			items.push({
				kind: "image",
				buffer: slide.buffer,
				mimetype: slide.mimetype,
			})
			continue
		}

		let videoBuffer = slide.buffer
		try {
			videoBuffer = await transcodeForWhatsapp(
				slide.buffer,
				Boolean(slide.gifPlayback),
			)
		} catch (transcodeErr) {
			logger.warn(
				"/modules/baileys/utils/albumHelper.ts",
				`Album video transcode skipped, using raw buffer: ${transcodeErr}`,
			)
		}
		items.push({
			kind: "video",
			buffer: videoBuffer,
			mimetype: "video/mp4",
			...(slide.gifPlayback ? { gifPlayback: true } : {}),
		})
	}

	return await sendMediaAlbum(sock, jid, items, options)
}
