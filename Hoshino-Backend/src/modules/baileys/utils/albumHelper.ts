import { logger } from "@utils/logger"
import type { AnyMediaMessageContent, WAMessage, WASocket } from "baileys"

export interface MediaAlbumItem {
	kind: "image" | "video"
	buffer: Buffer
	caption?: string
	mimetype?: string
}

export interface AlbumSourceUrl {
	kind: "image" | "video"
	url: string
	mimetype?: string
}

export interface SendMediaAlbumOptions {
	quoted?: WAMessage
	headerCaption?: string
	maxItems?: number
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
				}
			: {
					image: item.buffer,
					caption,
					mimetype: item.mimetype || "image/jpeg",
				}

	return albumParentKey ? { ...base, albumParentKey } : base
}

/**
 * Sends a batch of photos/videos as a native WhatsApp media album carousel,
 * falling back cleanly to sequential messages when single-item or if album association fails.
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

		let sentCount = 0
		for (let i = 0; i < items.length; i++) {
			const item = items[i]
			if (!item) continue
			const caption = i === 0 ? (headerCaption ?? item.caption) : item.caption
			await sock.sendMessage(
				jid,
				toSingleMediaContent(item, caption, albumParentKey),
			)
			sentCount++
		}
		return sentCount
	} catch (err) {
		logger.warn(
			"/modules/baileys/utils/albumHelper.ts",
			`Native album relay failed in ${jid}, falling back to sequential media: ${err}`,
		)

		let sentCount = 0
		for (let i = 0; i < items.length; i++) {
			const item = items[i]
			if (!item) continue
			const caption =
				item.caption ||
				(i === 0 && headerCaption
					? headerCaption
					: `Media ${i + 1}/${items.length}`)
			await sock.sendMessage(
				jid,
				toSingleMediaContent(item, caption, undefined),
				i === 0 && quoted ? { quoted } : undefined,
			)
			sentCount++
		}
		return sentCount
	}
}

/**
 * Downloads media URLs concurrently and dispatches them as a native WhatsApp album.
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
		sliced.map(async (src): Promise<MediaAlbumItem | null> => {
			try {
				const { assertSafeExternalUrl, fetchBoundedBuffer } = await import(
					"@utils/networkGuard"
				)
				const safeUrl = assertSafeExternalUrl(src.url)
				const fetched = await fetchBoundedBuffer(safeUrl, {
					timeoutMs: 20_000,
					maxBytes: 30 * 1024 * 1024,
					headers: {
						"User-Agent":
							"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
					},
					validateExternalHost: false,
				})
				const resolvedKind: "image" | "video" = fetched.contentType?.startsWith(
					"video/",
				)
					? "video"
					: src.kind

				return {
					kind: resolvedKind,
					buffer: fetched.buffer,
					mimetype: src.mimetype || fetched.contentType || undefined,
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

	const items: MediaAlbumItem[] = []
	for (const r of results) {
		if (r.status === "fulfilled" && r.value) {
			items.push(r.value)
		}
	}

	if (items.length === 0) return 0
	return await sendMediaAlbum(sock, jid, items, options)
}
