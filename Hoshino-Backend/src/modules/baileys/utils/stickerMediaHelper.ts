import type { CommandContext } from "@customTypes/command"
import { messageStore } from "@modules/baileys/socket"
import {
	getStickerAudio,
	readSoundSticker,
	resolveDownloadableMediaMessage,
} from "@modules/baileys/utils/soundSticker"
import { commandRepository } from "@repositories/command.repository"
import type { AIMediaAttachment } from "@utils/ai"
import { processImage } from "@utils/imageProcessor"
import { logger } from "@utils/logger"
import { withTimeout } from "@utils/networkGuard"
import {
	downloadContentFromMessage,
	downloadMediaMessage,
	jidNormalizedUser,
	normalizeMessageContent,
	proto,
	type WAMessage,
} from "baileys"

export interface ResolvedStickerTarget {
	buffer: Buffer
	isAnimated: boolean
	audioMessage?: proto.Message.IAudioMessage
	downloadAudioBuffer: () => Promise<Buffer | null>
}

export interface ResolvedSourceMedia {
	kind: "image" | "video" | "audio" | "sticker" | "document"
	buffer: Buffer
	mimetype: string
	stickerTarget?: ResolvedStickerTarget
}

export interface ResolvedLookupTarget {
	targetJid: string
	pnJid: string | null
	displayNumber: string
}

async function streamToBuffer(
	stream: AsyncIterable<Uint8Array>,
): Promise<Buffer> {
	const chunks: Uint8Array[] = []
	for await (const chunk of stream) {
		chunks.push(chunk)
	}
	return Buffer.concat(chunks)
}

async function downloadEmbeddedStickerAudio(
	audioMessage: proto.Message.IAudioMessage | undefined,
): Promise<Buffer | null> {
	if (!audioMessage) return null
	if (
		!audioMessage.mediaKey ||
		(!audioMessage.url && !audioMessage.directPath)
	) {
		return null
	}
	try {
		const stream = await withTimeout(
			downloadContentFromMessage(audioMessage, "audio"),
			20_000,
			"Sound sticker embedded audio download timed out after 20s",
			"MediaConversionError",
		)
		const buf = await withTimeout(
			streamToBuffer(stream),
			20_000,
			"Sound sticker audio stream assembly timed out after 20s",
			"MediaConversionError",
		)
		return buf.length > 0 ? buf : null
	} catch (err) {
		logger.warn(
			"/modules/baileys/utils/stickerMediaHelper.ts",
			`Embedded sound sticker audio unavailable: ${err}`,
		)
		return null
	}
}

function extractStickerFromProto(
	rawProto: proto.IMessage | null | undefined,
): proto.Message.IStickerMessage | undefined {
	if (!rawProto) return undefined
	const normalized = normalizeMessageContent(rawProto) || rawProto
	if (normalized.stickerMessage) {
		return normalized.stickerMessage
	}
	if (normalized.audioStickerMessage?.message?.stickerMessage) {
		return normalized.audioStickerMessage.message.stickerMessage
	}
	const nestedQuoted =
		normalized.extendedTextMessage?.contextInfo?.quotedMessage
	if (nestedQuoted) {
		const unwrapped = normalizeMessageContent(nestedQuoted) || nestedQuoted
		if (unwrapped.stickerMessage) {
			return unwrapped.stickerMessage
		}
		if (unwrapped.audioStickerMessage?.message?.stickerMessage) {
			return unwrapped.audioStickerMessage.message.stickerMessage
		}
	}
	const bytes = proto.Message.encode(rawProto).finish()
	return readSoundSticker(bytes)?.sticker
}

/**
 * Resolves a replied WhatsApp sticker buffer along with any cached or embedded Sound Sticker audio track.
 */
export async function resolveQuotedSticker(
	ctx: CommandContext,
	store: Map<string, WAMessage> = messageStore,
): Promise<ResolvedStickerTarget | null> {
	const quoted = await ctx.getQuotedMessage()
	if (!quoted) return null

	const quotedProto = quoted.message as proto.IMessage | null | undefined
	const cachedFull = quoted.key?.id
		? store.get(`${ctx.jid}:${quoted.key.id}`)
		: undefined

	const cachedSticker = extractStickerFromProto(cachedFull?.message)
	const quotedSticker = extractStickerFromProto(quotedProto)
	const stickerObj = cachedSticker || quotedSticker
	if (!stickerObj) return null

	let buffer = quoted.getMediaBuffer ? await quoted.getMediaBuffer() : null
	if ((!buffer || buffer.length === 0) && cachedFull?.message) {
		const resolvedCached = resolveDownloadableMediaMessage(cachedFull)
		if (resolvedCached) {
			try {
				const downloaded = (await withTimeout(
					downloadMediaMessage(
						resolvedCached.targetMsg,
						"buffer",
						{},
						{
							logger: { level: "silent" } as unknown as NonNullable<
								Parameters<typeof downloadMediaMessage>[3]
							>["logger"],
							reuploadRequest: ctx.sock.updateMediaMessage,
						},
					),
					25_000,
					"Quoted sticker download timed out after 25s",
					"MediaConversionError",
				)) as Buffer
				if (downloaded && downloaded.length > 0) {
					buffer = downloaded
				}
			} catch (err) {
				logger.warn(
					"/modules/baileys/utils/stickerMediaHelper.ts",
					`Failed downloading cached sticker fallback: ${err}`,
				)
				buffer = null
			}
		}
	}

	if (!buffer || buffer.length === 0) return null

	const audioMessage =
		getStickerAudio(cachedSticker) || getStickerAudio(quotedSticker)

	let isAnimated = Boolean(stickerObj.isAnimated)
	if (!isAnimated) {
		const meta = await processImage(buffer, { animated: true })
			.metadata()
			.catch(() => null)
		if ((meta?.pages ?? 1) > 1) {
			isAnimated = true
		}
	}

	return {
		buffer,
		isAnimated,
		audioMessage,
		downloadAudioBuffer: async () =>
			await downloadEmbeddedStickerAudio(audioMessage),
	}
}

/**
 * Downloads media attached to the current message or the quoted reply matching allowed media types.
 */
export async function resolveSourceMedia(
	ctx: CommandContext,
	allowedKinds: Array<"image" | "video" | "audio" | "sticker" | "document">,
	store: Map<string, WAMessage> = messageStore,
): Promise<ResolvedSourceMedia | null> {
	const directContent =
		normalizeMessageContent(ctx.rawMsg.message) || ctx.rawMsg.message
	if (directContent) {
		const directKind: ResolvedSourceMedia["kind"] | null =
			directContent.imageMessage
				? "image"
				: directContent.videoMessage || directContent.ptvMessage
					? "video"
					: directContent.audioMessage
						? "audio"
						: directContent.stickerMessage
							? "sticker"
							: directContent.documentMessage
								? "document"
								: null

		if (directKind && allowedKinds.includes(directKind)) {
			const buf = await ctx.getMediaBuffer()
			if (buf && buf.length > 0) {
				const mimetype =
					directContent.imageMessage?.mimetype ||
					directContent.videoMessage?.mimetype ||
					directContent.ptvMessage?.mimetype ||
					directContent.audioMessage?.mimetype ||
					directContent.documentMessage?.mimetype ||
					directContent.stickerMessage?.mimetype ||
					"application/octet-stream"
				return {
					kind: directKind,
					buffer: buf,
					mimetype,
				}
			}
		}
	}

	const quoted = await ctx.getQuotedMessage()
	if (!quoted) return null

	if (allowedKinds.includes("sticker")) {
		const stickerTarget = await resolveQuotedSticker(ctx, store)
		if (stickerTarget) {
			return {
				kind: "sticker",
				buffer: stickerTarget.buffer,
				mimetype: "image/webp",
				stickerTarget,
			}
		}
	}

	const quotedInner =
		normalizeMessageContent(quoted.message as proto.IMessage) ||
		(quoted.message as proto.IMessage | undefined)
	if (!quotedInner) return null

	const quotedKind: ResolvedSourceMedia["kind"] | null =
		quotedInner.imageMessage
			? "image"
			: quotedInner.videoMessage || quotedInner.ptvMessage
				? "video"
				: quotedInner.audioMessage
					? "audio"
					: quotedInner.documentMessage
						? "document"
						: null

	if (!quotedKind || !allowedKinds.includes(quotedKind)) return null

	const quotedBuf = quoted.getMediaBuffer ? await quoted.getMediaBuffer() : null
	if (!quotedBuf || quotedBuf.length === 0) return null

	const mimetype =
		quotedInner.imageMessage?.mimetype ||
		quotedInner.videoMessage?.mimetype ||
		quotedInner.ptvMessage?.mimetype ||
		quotedInner.audioMessage?.mimetype ||
		quotedInner.documentMessage?.mimetype ||
		"application/octet-stream"

	return {
		kind: quotedKind,
		buffer: quotedBuf,
		mimetype,
	}
}

/**
 * Normalizes a free-form phone input (including Indonesian `08...` local prefixes) into E.164 digits without `+`.
 */
export function normalizeLookupPhone(rawInput: string): string {
	const cleaned = rawInput.split("@")[0]?.split(":")[0] ?? ""
	let digits = cleaned.replace(/[^0-9]/g, "")
	if (!digits) return ""
	if (digits.startsWith("00")) {
		digits = digits.slice(2)
	} else if (digits.startsWith("0")) {
		digits = `62${digits.slice(1)}`
	}
	if (digits.length < 7 || digits.length > 16) {
		return ""
	}
	return digits
}

/**
 * Resolves a lookup target JID (and optional `@s.whatsapp.net` PN JID) from mentions, quoted reply, phone arg, or self.
 */
export async function resolveLookupTargetJid(
	args: string[],
	ctx: CommandContext,
): Promise<ResolvedLookupTarget> {
	const mentions = await ctx.getMentions()
	let candidate = mentions[0] || ""

	if (!candidate) {
		const quoted = await ctx.getQuotedMessage()
		if (quoted?.senderJid) {
			candidate = quoted.senderJid
		}
	}

	if (!candidate && args.length > 0) {
		const joined = args.join(" ").trim()
		if (joined.includes("@")) {
			candidate = commandRepository.normalizeJid(joined)
		} else {
			const phoneDigits = normalizeLookupPhone(joined)
			if (phoneDigits) {
				candidate = `${phoneDigits}@s.whatsapp.net`
			}
		}
	}

	if (!candidate) {
		candidate = ctx.senderJid
	}

	const normTarget = jidNormalizedUser(
		commandRepository.normalizeJid(candidate) || candidate,
	)
	let pnJid: string | null = normTarget.endsWith("@s.whatsapp.net")
		? normTarget
		: null

	if (normTarget.endsWith("@lid") && ctx.sock.signalRepository?.lidMapping) {
		const mapped = await ctx.sock.signalRepository.lidMapping
			.getPNForLID(normTarget)
			.catch(() => null)
		if (mapped) {
			pnJid = jidNormalizedUser(commandRepository.normalizeJid(mapped))
		}
	}

	const displayNumber = (pnJid || normTarget).split("@")[0] || normTarget
	return {
		targetJid: normTarget,
		pnJid,
		displayNumber,
	}
}

/**
 * Extracts invite code or `@newsletter` JID target from a WhatsApp Channel link or raw identifier.
 */
export function parseNewsletterTarget(
	rawInput: string,
): { type: "invite" | "jid"; key: string } | null {
	const raw = rawInput.trim()
	if (!raw) return null

	const urlMatch = raw.match(/whatsapp\.com\/channel\/([A-Za-z0-9_-]+)/i)
	if (urlMatch?.[1]) {
		return { type: "invite", key: urlMatch[1] }
	}

	if (raw.endsWith("@newsletter")) {
		return { type: "jid", key: raw }
	}

	if (/^\d{10,}$/.test(raw)) {
		return { type: "jid", key: `${raw}@newsletter` }
	}

	if (/^[A-Za-z0-9_-]{10,}$/.test(raw)) {
		return { type: "invite", key: raw }
	}

	return null
}

/**
 * Normalizes both flat `NewsletterMetadata` and nested `NewsletterCreateResponse` payloads into display text.
 */
export function formatNewsletterSummary(rawMeta: unknown): {
	text: string
	imageUrl?: string
} {
	const meta = (rawMeta || {}) as Record<string, unknown>
	const thread = (meta.thread_metadata || {}) as Record<string, unknown>

	const nestedName =
		thread.name && typeof thread.name === "object"
			? (thread.name as { text?: string }).text
			: undefined
	const nestedDesc =
		thread.description && typeof thread.description === "object"
			? (thread.description as { text?: string }).text
			: undefined

	const name = String(meta.name || nestedName || "WhatsApp Channel")
	const id = String(meta.id || "Unknown")
	const description = String(meta.description || nestedDesc || "").trim()
	const invite = String(meta.invite || thread.invite || "").trim()
	const verification = String(
		meta.verification || thread.verification || "UNVERIFIED",
	)
	const subscribersRaw =
		meta.subscribers ?? thread.subscribers_count ?? undefined
	const subscribers =
		subscribersRaw !== undefined && subscribersRaw !== null
			? Number(subscribersRaw).toLocaleString("en-US")
			: "Hidden"
	const createdSecRaw = meta.creation_time ?? thread.creation_time
	const createdSec =
		createdSecRaw !== undefined && createdSecRaw !== null
			? Number(createdSecRaw)
			: 0
	const createdLabel =
		createdSec > 0
			? new Date(createdSec * 1000).toLocaleDateString("en-GB", {
					dateStyle: "medium",
				})
			: "Unknown"

	const pictureObj = (meta.picture || thread.picture || {}) as {
		url?: string
		directPath?: string
		direct_path?: string
	}
	const directPath = pictureObj.directPath || pictureObj.direct_path
	const imageUrl =
		pictureObj.url ||
		(directPath
			? directPath.startsWith("http")
				? directPath
				: `https://pps.whatsapp.net${directPath}`
			: undefined)

	const lines = [
		`📢 *WhatsApp Channel Info*`,
		``,
		`• *Name:* ${name}`,
		`• *Verified:* ${verification === "VERIFIED" ? "✅ Verified" : "⚪ Standard"}`,
		`• *Subscribers:* ${subscribers}`,
		`• *Channel JID:* \`${id}\``,
		`• *Created:* ${createdLabel}`,
	]
	if (invite) {
		lines.push(`• *Invite Link:* https://whatsapp.com/channel/${invite}`)
	}
	if (description) {
		lines.push("", `📝 *Description:*\n${description.slice(0, 600)}`)
	}

	return {
		text: lines.join("\n"),
		imageUrl,
	}
}

/**
 * Formats WhatsApp About/Bio (`fetchStatus`) and optional Business Profile details cleanly.
 */
export function formatUserBioSummary(params: {
	displayNumber: string
	jid: string
	pushName?: string | null
	statusText?: string | null
	statusSetAt?: Date | null
	privacyRestricted?: boolean
	businessProfile?: unknown
}): string {
	const lines = [
		`🪪 *WhatsApp User Profile*`,
		``,
		`• *User:* @${params.displayNumber}`,
		...(params.pushName ? [`• *Push Name:* ${params.pushName}`] : []),
		`• *JID:* \`${params.jid}\``,
	]

	if (params.privacyRestricted) {
		lines.push(`• *About / Bio:* 🔒 _Hidden by user privacy settings_`)
	} else if (params.statusText) {
		lines.push(`• *About / Bio:* ${params.statusText}`)
		if (params.statusSetAt && params.statusSetAt.getTime() > 0) {
			lines.push(
				`• *Bio Updated:* ${params.statusSetAt.toLocaleString("en-GB", {
					dateStyle: "medium",
					timeStyle: "short",
				})}`,
			)
		}
	} else {
		lines.push(`• *About / Bio:* _No bio text_`)
	}

	const biz = (params.businessProfile || null) as {
		description?: string
		email?: string
		website?: string[]
		category?: string
		address?: string
	} | null

	if (
		biz &&
		(biz.category ||
			biz.description ||
			biz.email ||
			biz.website?.length ||
			biz.address)
	) {
		lines.push("", `🏢 *WhatsApp Business Details*`)
		if (biz.category) lines.push(`• *Category:* ${biz.category}`)
		if (biz.description) lines.push(`• *Description:* ${biz.description}`)
		if (biz.address) lines.push(`• *Address:* ${biz.address}`)
		if (biz.email) lines.push(`• *Email:* ${biz.email}`)
		if (biz.website?.length)
			lines.push(`• *Website:* ${biz.website.join(", ")}`)
	}

	return lines.join("\n")
}

const MAX_AI_MEDIA_BYTES = 10 * 1024 * 1024
const TEXT_DOC_MIMES = new Set([
	"application/json",
	"application/xml",
	"application/javascript",
	"application/x-javascript",
	"application/x-typescript",
	"application/csv",
	"application/sql",
	"application/yaml",
])

/**
 * Resolves direct or quoted image, sticker, audio/voice-note, PDF/text document, or short video
 * into Gemini multimodal inline attachments or clean UTF-8 document text context.
 */
export async function resolveAiMediaAttachments(ctx: CommandContext): Promise<{
	attachments: AIMediaAttachment[]
	documentTextNote?: string
	warning?: string
	defaultPrompt?: string
}> {
	const resolved = await resolveSourceMedia(ctx, [
		"image",
		"sticker",
		"audio",
		"document",
		"video",
	])
	if (!resolved) {
		return { attachments: [] }
	}

	if (resolved.buffer.length > MAX_AI_MEDIA_BYTES) {
		return {
			attachments: [],
			warning: `Media size (${(resolved.buffer.length / (1024 * 1024)).toFixed(1)} MB) exceeds the 10 MB limit for Gemini multimodal inspection.`,
		}
	}

	const cleanMime =
		resolved.mimetype.split(";")[0]?.trim().toLowerCase() ||
		"application/octet-stream"

	if (resolved.kind === "sticker" || cleanMime === "image/webp") {
		try {
			const pngBuffer = await processImage(resolved.buffer).png().toBuffer()
			return {
				attachments: [
					{
						mimeType: "image/png",
						dataBase64: pngBuffer.toString("base64"),
						label: resolved.kind === "sticker" ? "WhatsApp Sticker" : "Image",
					},
				],
				defaultPrompt:
					"Deskripsikan stiker/gambar ini dan tanggapi konteks atau teks yang ada di dalamnya.",
			}
		} catch (err) {
			logger.warn(
				"/modules/baileys/utils/stickerMediaHelper.ts",
				`Failed normalizing WebP for Gemini Vision: ${err}`,
			)
		}
	}

	if (resolved.kind === "image" || cleanMime.startsWith("image/")) {
		return {
			attachments: [
				{
					mimeType: cleanMime.startsWith("image/") ? cleanMime : "image/jpeg",
					dataBase64: resolved.buffer.toString("base64"),
					label: "Image",
				},
			],
			defaultPrompt:
				"Analisis dan jelaskan gambar ini secara jelas (termasuk membaca teks di dalamnya jika ada).",
		}
	}

	if (resolved.kind === "audio" || cleanMime.startsWith("audio/")) {
		return {
			attachments: [
				{
					mimeType: cleanMime.startsWith("audio/") ? cleanMime : "audio/ogg",
					dataBase64: resolved.buffer.toString("base64"),
					label: "Voice Note / Audio",
				},
			],
			defaultPrompt:
				"Transkripsikan isi pesan suara / audio ini secara akurat lalu rangkum atau jawab poin utamanya.",
		}
	}

	if (resolved.kind === "video" || cleanMime.startsWith("video/")) {
		return {
			attachments: [
				{
					mimeType: cleanMime.startsWith("video/") ? cleanMime : "video/mp4",
					dataBase64: resolved.buffer.toString("base64"),
					label: "Video",
				},
			],
			defaultPrompt: "Jelaskan kejadian, teks, dan audio di dalam video ini.",
		}
	}

	if (resolved.kind === "document") {
		if (cleanMime === "application/pdf") {
			return {
				attachments: [
					{
						mimeType: "application/pdf",
						dataBase64: resolved.buffer.toString("base64"),
						label: "PDF Document",
					},
				],
				defaultPrompt:
					"Rangkum isi dokumen PDF ini beserta poin-poin pentingnya.",
			}
		}

		if (cleanMime.startsWith("text/") || TEXT_DOC_MIMES.has(cleanMime)) {
			const textContent = resolved.buffer.toString("utf8").slice(0, 24_000)
			return {
				attachments: [],
				documentTextNote: `📄 Isi File Dokumen (${cleanMime}):\n\`\`\`\n${textContent}\n\`\`\``,
				defaultPrompt:
					"Analisis dan rangkum isi file dokumen terlampir ini secara jelas.",
			}
		}

		return {
			attachments: [],
			warning: `Format dokumen \`${cleanMime}\` belum didukung langsung untuk analisis AI (hanya PDF & file teks/kode).`,
		}
	}

	return { attachments: [] }
}
