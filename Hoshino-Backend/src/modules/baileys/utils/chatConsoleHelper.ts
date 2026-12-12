import {
	type MessageRecord,
	messageRepository,
} from "@repositories/message.repository"
import { processImage } from "@utils/imageProcessor"
import { convertToVoiceNote } from "@utils/media"
import { assertSafeExternalUrl, fetchBoundedBuffer } from "@utils/networkGuard"
import {
	getWebpDimensions,
	isAnimatedWebpBuffer,
	makeAnimatedSticker,
	makeSticker,
} from "@utils/sticker"
import {
	type AnyMessageContent,
	getAudioWaveform,
	isJidGroup,
	jidNormalizedUser,
	type MinimalMessage,
	type WAMessage,
	type WAMessageKey,
} from "baileys"
import { findStoredMessage } from "../socket"

export const MAX_WEB_MEDIA_BYTES = 25 * 1024 * 1024 // 25 MB safety limit

export type ComposerSendType =
	| "text"
	| "image"
	| "video"
	| "document"
	| "sticker"
	| "audio"
	| "location"
	| "contact"
	| "poll"

export interface WebConsoleSendRequest {
	recipient: string
	type: ComposerSendType
	text?: string
	mediaUrl?: string
	mediaBase64?: string
	fileName?: string
	mimetype?: string
	ptt?: boolean
	gifPlayback?: boolean
	packname?: string
	publisher?: string
	location?: {
		degreesLatitude: number
		degreesLongitude: number
		name?: string
		address?: string
	}
	contact?: {
		displayName: string
		phoneNumber: string
		vcard?: string
	}
	poll?: {
		name: string
		options: string[]
		selectableCount?: number
	}
	quotedMsgId?: string
}

/**
 * Normalizes a WhatsApp recipient phone string or full JID cleanly.
 */
export function normalizeRecipientJid(recipient: string): string {
	const trimmed = recipient.trim()
	if (!trimmed) {
		throw new Error("Recipient is required")
	}
	if (trimmed.includes("@")) {
		return trimmed
	}
	const digits = trimmed.replace(/[^0-9]/g, "")
	if (!digits) {
		throw new Error("Recipient phone number must contain digits")
	}
	return `${digits}@s.whatsapp.net`
}

/**
 * Parses either a `data:<mime>;base64,<payload>` URL or a raw base64 string into a bounded Buffer.
 */
export function parseDataUrlOrBase64(input: string): {
	buffer: Buffer
	mimetype?: string
} {
	const trimmed = input.trim()
	if (!trimmed) {
		throw new Error("mediaBase64 payload is empty")
	}

	let mimetype: string | undefined
	let base64Body = trimmed

	const dataUrlMatch = /^data:([^;]+);base64,(.+)$/is.exec(trimmed)
	if (dataUrlMatch?.[2]) {
		mimetype = dataUrlMatch[1]?.trim() || undefined
		base64Body = dataUrlMatch[2].replace(/\s+/g, "")
	} else {
		base64Body = trimmed.replace(/\s+/g, "")
	}

	const estimatedBytes = Math.ceil((base64Body.length * 3) / 4)
	if (estimatedBytes > MAX_WEB_MEDIA_BYTES) {
		throw new Error("Media payload exceeds maximum 25 MB limit")
	}

	const buffer = Buffer.from(base64Body, "base64")
	if (buffer.length === 0 || buffer.length > MAX_WEB_MEDIA_BYTES) {
		throw new Error("Decoded media buffer is invalid or exceeds 25 MB limit")
	}

	return { buffer, mimetype }
}

/**
 * Validates that an external media URL uses strictly HTTP/HTTPS and targets a public host.
 */
export function validateHttpMediaUrl(rawUrl: string): string {
	try {
		return assertSafeExternalUrl(rawUrl)
	} catch (error) {
		const msg = error instanceof Error ? error.message : String(error)
		if (msg.includes("URL must use")) {
			throw new Error("mediaUrl must use http:// or https://")
		}
		if (msg.includes("Invalid URL")) {
			throw new Error("Invalid mediaUrl format")
		}
		if (msg.includes("must not be empty")) {
			throw new Error("mediaUrl must not be empty")
		}
		throw error
	}
}

async function resolveMediaSource(
	mediaUrl?: string,
	mediaBase64?: string,
): Promise<{ source: Buffer | { url: string }; mimetype?: string }> {
	if (mediaBase64) {
		const decoded = parseDataUrlOrBase64(mediaBase64)
		return { source: decoded.buffer, mimetype: decoded.mimetype }
	}
	if (mediaUrl) {
		return { source: { url: validateHttpMediaUrl(mediaUrl) } }
	}
	throw new Error(
		"Either mediaBase64 or mediaUrl is required for this media type",
	)
}

async function resolveMediaBuffer(
	mediaUrl?: string,
	mediaBase64?: string,
): Promise<{ buffer: Buffer; mimetype?: string }> {
	if (mediaBase64) {
		return parseDataUrlOrBase64(mediaBase64)
	}
	if (!mediaUrl) {
		throw new Error("Either mediaBase64 or mediaUrl is required")
	}

	const validUrl = validateHttpMediaUrl(mediaUrl)
	return await fetchBoundedBuffer(validUrl, {
		timeoutMs: 15_000,
		maxBytes: MAX_WEB_MEDIA_BYTES,
		validateExternalHost: false,
	})
}

/**
 * Detects whether an input media buffer should be routed through animated WebP sticker encoding.
 */
export function isAnimatedMediaInput(
	buffer: Buffer,
	mimetype?: string,
	fileName?: string,
): boolean {
	const lowerMime = (mimetype || "").toLowerCase()
	const lowerFile = (fileName || "").toLowerCase()
	if (
		lowerMime.includes("gif") ||
		lowerMime.startsWith("video/") ||
		lowerFile.endsWith(".gif") ||
		lowerFile.endsWith(".mp4") ||
		lowerFile.endsWith(".mov") ||
		lowerFile.endsWith(".webm")
	) {
		return true
	}

	if (buffer.length >= 12) {
		if (buffer.toString("ascii", 0, 3) === "GIF") return true
		if (buffer.toString("ascii", 4, 8) === "ftyp") return true
		if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf) {
			return true
		}
	}
	return false
}

/**
 * Builds a complete Baileys AnyMessageContent payload from a Web Console request.
 */
export async function buildOutgoingMessageContent(
	input: WebConsoleSendRequest,
): Promise<AnyMessageContent> {
	switch (input.type) {
		case "text": {
			if (!input.text?.trim()) {
				throw new Error("text field is required for text message type")
			}
			return { text: input.text }
		}

		case "image": {
			const resolved = await resolveMediaSource(
				input.mediaUrl,
				input.mediaBase64,
			)
			const mimetype = input.mimetype || resolved.mimetype
			return {
				image: resolved.source,
				...(input.text ? { caption: input.text } : {}),
				...(mimetype ? { mimetype } : {}),
			}
		}

		case "video": {
			const resolved = await resolveMediaSource(
				input.mediaUrl,
				input.mediaBase64,
			)
			const mimetype = input.mimetype || resolved.mimetype
			return {
				video: resolved.source,
				...(input.text ? { caption: input.text } : {}),
				...(input.gifPlayback ? { gifPlayback: true } : {}),
				...(mimetype ? { mimetype } : {}),
			}
		}

		case "document": {
			const resolved = await resolveMediaSource(
				input.mediaUrl,
				input.mediaBase64,
			)
			return {
				document: resolved.source,
				fileName: input.fileName?.trim() || "document",
				mimetype:
					input.mimetype || resolved.mimetype || "application/octet-stream",
				...(input.text ? { caption: input.text } : {}),
			}
		}

		case "sticker": {
			const { buffer, mimetype } = await resolveMediaBuffer(
				input.mediaUrl,
				input.mediaBase64,
			)
			let animated = isAnimatedMediaInput(
				buffer,
				input.mimetype || mimetype,
				input.fileName,
			)
			if (!animated) {
				const meta = await processImage(buffer, { animated: true })
					.metadata()
					.catch(() => null)
				if ((meta?.pages ?? 1) > 1) {
					animated = true
				}
			}
			const stickerOpts = {
				packname: input.packname?.trim() || "Hoshino Bot",
				publisher: input.publisher?.trim() || "Web Console",
			}
			const webp = animated
				? await makeAnimatedSticker(buffer, stickerOpts)
				: await makeSticker(buffer, stickerOpts)
			const isAnimatedOutput = animated && isAnimatedWebpBuffer(webp)
			const { width, height } = getWebpDimensions(webp)
			return {
				sticker: webp,
				...(isAnimatedOutput ? { isAnimated: true } : {}),
				width,
				height,
			}
		}

		case "audio": {
			const { buffer, mimetype } = await resolveMediaBuffer(
				input.mediaUrl,
				input.mediaBase64,
			)
			const isVoiceNote = input.ptt !== false
			if (isVoiceNote) {
				const converted = await convertToVoiceNote(buffer)
				const waveform = await getAudioWaveform(converted.buffer).catch(
					() => undefined,
				)
				return {
					audio: converted.buffer,
					mimetype: "audio/ogg; codecs=opus",
					ptt: true,
					seconds: converted.durationSec,
					...(waveform ? { waveform } : {}),
				}
			}
			return {
				audio: buffer,
				mimetype: input.mimetype || mimetype || "audio/mpeg",
				ptt: false,
			}
		}

		case "location": {
			if (!input.location) {
				throw new Error("location object is required for location message type")
			}
			return {
				location: {
					degreesLatitude: input.location.degreesLatitude,
					degreesLongitude: input.location.degreesLongitude,
					name: input.location.name,
					address: input.location.address,
				},
			}
		}

		case "contact": {
			if (!input.contact) {
				throw new Error("contact object is required for contact message type")
			}
			const digits = input.contact.phoneNumber.replace(/[^0-9]/g, "")
			const vcard =
				input.contact.vcard ||
				`BEGIN:VCARD\nVERSION:3.0\nFN:${input.contact.displayName}\nTEL;type=CELL;type=VOICE;waid=${digits}:${input.contact.phoneNumber}\nEND:VCARD`
			return {
				contacts: {
					displayName: input.contact.displayName,
					contacts: [{ vcard }],
				},
			}
		}

		case "poll": {
			const name = input.poll?.name?.trim() || ""
			const values = (input.poll?.options || [])
				.map((opt) => opt.trim())
				.filter(Boolean)
			if (!name) {
				throw new Error("Poll question name is required")
			}
			if (values.length < 2) {
				throw new Error("Poll must have at least 2 options")
			}
			if (values.length > 12) {
				throw new Error("WhatsApp polls allow at most 12 options")
			}
			const requestedCount = input.poll?.selectableCount ?? 1
			const selectableCount =
				requestedCount === 0
					? 0
					: Math.max(1, Math.min(requestedCount, values.length))
			return {
				poll: {
					name,
					values,
					selectableCount,
				},
			}
		}
	}
}

/**
 * Resolves a full quoted WAMessage from memory cache first, falling back to DB reconstruction.
 */
export async function buildQuotedWAMessage(
	agentId: string,
	quotedMsgId: string,
	jid: string,
): Promise<WAMessage | undefined> {
	const cached = findStoredMessage(quotedMsgId, jid)
	if (cached) {
		return cached
	}

	const quotedDbMsg = await messageRepository.getMessageById(
		agentId,
		quotedMsgId,
	)
	if (!quotedDbMsg) return undefined

	const textFallback =
		(quotedDbMsg.content.text as string | undefined) ||
		(quotedDbMsg.content.caption as string | undefined) ||
		(quotedDbMsg.content.name as string | undefined) ||
		"Quoted Message"

	return {
		key: {
			remoteJid: quotedDbMsg.jid,
			fromMe: quotedDbMsg.fromMe,
			id: quotedDbMsg.id,
			participant: quotedDbMsg.fromMe
				? undefined
				: quotedDbMsg.sender || undefined,
		},
		message: {
			conversation: textFallback,
		},
	}
}

/**
 * Resolves a Baileys WAMessageKey suitable for react, edit, delete, or pin-in-chat actions.
 */
export function resolveTargetMessageKey(
	jid: string,
	msgId: string,
	fallbackRecord: MessageRecord | null,
): WAMessageKey {
	const cached = findStoredMessage(msgId, jid)
	if (cached?.key?.id) {
		const cachedParticipant = cached.key.participant
		return {
			remoteJid: cached.key.remoteJid || jid,
			id: cached.key.id,
			fromMe: Boolean(cached.key.fromMe),
			...(cachedParticipant
				? { participant: jidNormalizedUser(cachedParticipant) }
				: {}),
		}
	}

	const fromMe = Boolean(fallbackRecord?.fromMe)
	const sender = fallbackRecord?.sender
	return {
		remoteJid: jid,
		id: msgId,
		fromMe,
		...(isJidGroup(jid) && !fromMe && sender
			? { participant: jidNormalizedUser(sender) }
			: {}),
	}
}

/**
 * Builds a strict MinimalMessage[] LastMessageList sorted oldest-to-newest for Baileys chatModify.
 */
export function buildLastMessageListForChat(
	jid: string,
	messages: MessageRecord[],
): MinimalMessage[] | null {
	const candidates: MinimalMessage[] = []
	for (const msg of messages) {
		if (!msg.id) continue
		const tsSec = Math.floor(new Date(msg.timestamp).getTime() / 1000)
		if (!Number.isFinite(tsSec) || tsSec <= 0) continue

		const key = resolveTargetMessageKey(jid, msg.id, msg)
		if (!key.id || !key.remoteJid) continue
		if (isJidGroup(key.remoteJid) && !key.fromMe && !key.participant) {
			continue
		}

		candidates.push({
			key,
			messageTimestamp: tsSec,
		})
	}

	if (candidates.length === 0) return null
	const latest = candidates[candidates.length - 1]
	return latest ? [latest] : null
}

/**
 * Normalizes a requested mute duration in milliseconds into Baileys chatModify + DB muteUntil values.
 */
export function resolveMuteSettings(muteDurationMs: number | null): {
	modMute: number | null
	muteUntil: number | null
} {
	if (muteDurationMs === null) {
		return { modMute: null, muteUntil: null }
	}
	if (!Number.isFinite(muteDurationMs) || muteDurationMs <= 0) {
		throw new Error("muteDurationMs must be a positive number or null")
	}
	const duration = Math.round(muteDurationMs)
	return {
		modMute: duration,
		muteUntil: Date.now() + duration,
	}
}

/**
 * Normalizes incoming Baileys `muteEndTime` sync action values into epoch milliseconds or null.
 */
export function normalizeIncomingMuteEndTime(
	raw: number | bigint | null | undefined,
): number | null {
	if (raw === null || raw === undefined) return null
	const numeric = Number(raw)
	if (!Number.isFinite(numeric) || numeric === 0) return null
	if (numeric < 0) return -1
	// Values between 1e9 and 1e10 represent Unix epoch seconds; convert to ms
	if (numeric >= 1_000_000_000 && numeric < 10_000_000_000) {
		return numeric * 1000
	}
	// Smaller positive numbers represent duration offsets in milliseconds
	if (numeric < 1_000_000_000) {
		return Date.now() + numeric
	}
	return numeric
}
