import {
	createCipheriv,
	createHash,
	createHmac,
	timingSafeEqual,
} from "node:crypto"
import { getWebpDimensions } from "@utils/sticker"
import {
	extractMessageContent,
	generateWAMessageFromContent,
	getAudioWaveform,
	getMediaKeys,
	normalizeMessageContent,
	prepareWAMessageMedia,
	proto,
	type WAMessage,
	type WASocket,
} from "baileys"

const FIELD_STICKER = 26 // Message.stickerMessage
const FIELD_STICKER_AUDIO_FLAG = 24 // StickerMessage sound sticker flag (varint 0)
const FIELD_STICKER_AUDIO = 26 // StickerMessage embedded AudioMessage
const FIELD_SOUND_WRAPPER = 134 // Message top-level FutureProofMessage wrapper
const FIELD_FUTURE_PROOF_MESSAGE = 1
const SIDECAR_CHUNK_SIZE = 64 * 1024

// Protobuf tag (134 << 3 | 2) = 1074 -> varint bytes [0xb2, 0x08]
const SOUND_WRAPPER_TAG = Buffer.from([0xb2, 0x08])

/**
 * Enumerable Symbol attaching pre-encoded field-134 sound-sticker bytes to a Message
 * without leaking into protobufjs string-key serialization for other message types.
 */
export const SOUND_STICKER_BYTES = Symbol.for("hoshino.soundStickerWrapper")

/**
 * Property name attached to decoded incoming StickerMessage payloads when field 134 contains audio.
 */
export const STICKER_AUDIO_PROP = "soundStickerAudio"

type MarkedSoundMessage = proto.IMessage & {
	[SOUND_STICKER_BYTES]?: Uint8Array
}

export type StickerWithAudio = proto.Message.IStickerMessage & {
	[STICKER_AUDIO_PROP]?: proto.Message.IAudioMessage
}

export interface SendSoundStickerInput {
	sticker: Buffer
	audio: Buffer
	durationMs: number
	isAnimated?: boolean
	quoted?: WAMessage
}

function encodeVarint(value: number): Buffer {
	const bytes: number[] = []
	let remaining = value
	do {
		let byte = remaining % 128
		remaining = Math.floor(remaining / 128)
		if (remaining > 0) {
			byte |= 0x80
		}
		bytes.push(byte)
	} while (remaining > 0)
	return Buffer.from(bytes)
}

function encodeVarintField(fieldNumber: number, value: number): Buffer {
	return Buffer.concat([encodeVarint(fieldNumber * 8), encodeVarint(value)])
}

function encodeLengthField(fieldNumber: number, payload: Uint8Array): Buffer {
	return Buffer.concat([
		encodeVarint(fieldNumber * 8 + 2),
		encodeVarint(payload.length),
		payload,
	])
}

function extractTopLevelLengthFields(
	data: Uint8Array,
): Array<[number, Uint8Array]> {
	const fields: Array<[number, Uint8Array]> = []
	let pos = 0

	const readVarint = (): number => {
		let result = 0
		let shift = 0
		while (true) {
			const byte = data[pos++]
			if (byte === undefined) {
				throw new Error("Truncated protobuf varint")
			}
			result += (byte & 0x7f) * 2 ** shift
			if ((byte & 0x80) === 0) {
				return result
			}
			shift += 7
		}
	}

	while (pos < data.length) {
		const tag = readVarint()
		const field = Math.floor(tag / 8)
		const wireType = tag % 8

		if (wireType === 0) {
			readVarint()
		} else if (wireType === 1) {
			pos += 8
		} else if (wireType === 5) {
			pos += 4
		} else if (wireType === 2) {
			const size = readVarint()
			if (pos + size > data.length) {
				throw new Error("Truncated protobuf length-delimited field")
			}
			fields.push([field, data.subarray(pos, pos + size)])
			pos += size
		} else {
			throw new Error(`Unsupported protobuf wire type: ${wireType}`)
		}

		if (pos > data.length) {
			throw new Error("Protobuf cursor exceeded payload length")
		}
	}

	return fields
}

function findFieldBytes(
	data: Uint8Array,
	fieldNumber: number,
): Uint8Array | undefined {
	return extractTopLevelLengthFields(data).find(
		([field]) => field === fieldNumber,
	)?.[1]
}

/**
 * Encodes the inner FutureProofMessage payload for WhatsApp's field-134 Sound Sticker envelope:
 * FutureProofMessage (1) -> Message.stickerMessage (26) -> StickerMessage + field 24 (0) + field 26 (AudioMessage).
 */
export function buildSoundStickerWrapper(
	sticker: proto.Message.IStickerMessage,
	audio: proto.Message.IAudioMessage,
): Buffer {
	const stickerBytes = Buffer.concat([
		proto.Message.StickerMessage.encode(sticker).finish(),
		encodeVarintField(FIELD_STICKER_AUDIO_FLAG, 0),
		encodeLengthField(
			FIELD_STICKER_AUDIO,
			proto.Message.AudioMessage.encode(audio).finish(),
		),
	])
	const innerMessage = encodeLengthField(FIELD_STICKER, stickerBytes)
	return encodeLengthField(FIELD_FUTURE_PROOF_MESSAGE, innerMessage)
}

/**
 * Parses an incoming raw Message payload containing field 134 -> 1 -> 26 (StickerMessage + nested field 26 AudioMessage).
 */
export function readSoundSticker(messageBytes: Uint8Array):
	| {
			sticker: proto.Message.IStickerMessage
			audio?: proto.Message.IAudioMessage
	  }
	| undefined {
	try {
		const wrapper = findFieldBytes(messageBytes, FIELD_SOUND_WRAPPER)
		const inner = wrapper && findFieldBytes(wrapper, FIELD_FUTURE_PROOF_MESSAGE)
		const stickerBytes = inner && findFieldBytes(inner, FIELD_STICKER)
		if (!stickerBytes) return undefined

		const audioBytes = findFieldBytes(stickerBytes, FIELD_STICKER_AUDIO)
		return {
			sticker: proto.Message.StickerMessage.decode(stickerBytes),
			audio: audioBytes
				? proto.Message.AudioMessage.decode(audioBytes)
				: undefined,
		}
	} catch {
		return undefined
	}
}

/**
 * Extracts the attached AudioMessage from a decoded incoming Sound Sticker, checking both
 * the custom field-134 wire attachment property and protococktail's native `StickerMessage.audioMessage`.
 */
export function getStickerAudio(
	sticker: proto.Message.IStickerMessage | null | undefined,
): proto.Message.IAudioMessage | undefined {
	return (
		(sticker as StickerWithAudio | null | undefined)?.[STICKER_AUDIO_PROP] ??
		sticker?.audioMessage ??
		undefined
	)
}

let encoderInstalled = false
let decoderInstalled = false

/**
 * Installs a proto.Message.encode hook that emits field 134 instead of top-level field 26
 * for messages marked with SOUND_STICKER_BYTES while keeping Baileys mediatype="sticker" detection intact.
 */
export function installSoundStickerEncoder(): void {
	if (encoderInstalled) return
	const original = proto.Message.encode
	const patched = function encode(
		message: MarkedSoundMessage,
		writer?: Parameters<typeof original>[1],
	) {
		const wrapper = message?.[SOUND_STICKER_BYTES]
		if (!wrapper) {
			return original.call(proto.Message, message, writer)
		}
		const {
			stickerMessage: _visibleForBaileysStanza,
			audioStickerMessage: _protococktailSoundSticker,
			...rest
		} = message
		const out = original.call(proto.Message, rest, writer)
		out.uint32(FIELD_SOUND_WRAPPER * 8 + 2).bytes(wrapper)
		return out
	}
	proto.Message.encode = patched as typeof original
	encoderInstalled = true
}

/**
 * Installs a proto.Message.decode hook so incoming field-134 sound stickers decode into
 * stickerMessage with attached audio metadata instead of being dropped as empty messages.
 */
export function installSoundStickerDecoder(): void {
	if (decoderInstalled) return
	const original = proto.Message.decode as (...args: unknown[]) => proto.Message
	const patched = function decode(...args: unknown[]): proto.Message {
		const [source, length] = args as [
			Uint8Array | { buf: Uint8Array; pos: number; len: number } | undefined,
			number | undefined,
		]
		let bytes: Uint8Array | undefined
		if (source instanceof Uint8Array) {
			bytes = source
		} else if (source && source.buf instanceof Uint8Array) {
			const end = length !== undefined ? source.pos + length : source.len
			bytes = source.buf.subarray(source.pos, end)
		}

		const decoded = original.apply(proto.Message, args)
		const nativeSticker = decoded.audioStickerMessage?.message?.stickerMessage
		if (!decoded.stickerMessage && nativeSticker) {
			if (nativeSticker.audioMessage) {
				;(nativeSticker as StickerWithAudio)[STICKER_AUDIO_PROP] =
					nativeSticker.audioMessage
			}
			decoded.stickerMessage = nativeSticker as proto.Message.StickerMessage
		}
		if (
			bytes &&
			!decoded.stickerMessage &&
			Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength).indexOf(
				SOUND_WRAPPER_TAG,
			) >= 0
		) {
			const parsed = readSoundSticker(bytes)
			if (parsed) {
				if (parsed.audio) {
					;(parsed.sticker as StickerWithAudio)[STICKER_AUDIO_PROP] =
						parsed.audio
				}
				decoded.stickerMessage = parsed.sticker as proto.Message.StickerMessage
			}
		}
		return decoded
	}
	proto.Message.decode = patched as unknown as typeof proto.Message.decode
	decoderInstalled = true
}

/**
 * Idempotently installs both Sound Sticker encode and decode protobuf hooks.
 */
export function installSoundStickerCodec(): void {
	installSoundStickerEncoder()
	installSoundStickerDecoder()
}

/**
 * Generates the WhatsApp streamingSidecar (10-byte truncated HMAC-SHA256 per 64 KiB encrypted chunk)
 * required by mobile clients to play audio embedded inside a Sound Sticker.
 */
export async function createStreamingSidecar(
	audio: Buffer,
	mediaKey: Uint8Array,
	fileEncSha256: Uint8Array,
): Promise<Buffer> {
	const { iv, cipherKey, macKey } = await getMediaKeys(
		Buffer.from(mediaKey),
		"audio",
	)
	if (!iv || !cipherKey || !macKey) {
		throw new Error("Failed to derive media encryption keys for sticker audio.")
	}

	const cipher = createCipheriv("aes-256-cbc", cipherKey, iv)
	const encrypted = Buffer.concat([cipher.update(audio), cipher.final()])
	const mac = createHmac("sha256", macKey)
		.update(iv)
		.update(encrypted)
		.digest()
		.subarray(0, 10)
	const computedHash = createHash("sha256")
		.update(encrypted)
		.update(mac)
		.digest()

	if (
		computedHash.length !== fileEncSha256.length ||
		!timingSafeEqual(computedHash, Buffer.from(fileEncSha256))
	) {
		throw new Error(
			"Encrypted sticker audio hash mismatch during sidecar generation.",
		)
	}

	const chunks: Buffer[] = []
	for (let start = 0; start < encrypted.length; start += SIDECAR_CHUNK_SIZE) {
		const previous = start === 0 ? iv : encrypted.subarray(start - 16, start)
		const slice = encrypted.subarray(start, start + SIDECAR_CHUNK_SIZE)
		chunks.push(
			createHmac("sha256", macKey)
				.update(previous)
				.update(slice)
				.digest()
				.subarray(0, 10),
		)
	}

	return Buffer.concat(chunks)
}

/**
 * Encrypts and uploads the Ogg/Opus sound sticker audio track and attaches its streamingSidecar.
 */
export async function uploadStickerAudio(
	sock: WASocket,
	audio: Buffer,
	durationSec: number,
): Promise<proto.Message.IAudioMessage> {
	const prepared = await prepareWAMessageMedia(
		{
			audio,
			mimetype: "audio/ogg; codecs=opus",
			seconds: Math.max(1, Math.ceil(durationSec)),
		},
		{
			upload: sock.waUploadToServer,
			mediaUploadTimeoutMs: 60_000,
		},
	)

	const audioMessage = prepared.audioMessage
	if (!audioMessage?.mediaKey || !audioMessage.fileEncSha256) {
		throw new Error("Failed to prepare uploaded sticker audio metadata.")
	}

	audioMessage.streamingSidecar = await createStreamingSidecar(
		audio,
		audioMessage.mediaKey,
		audioMessage.fileEncSha256,
	)

	const waveform = await getAudioWaveform(audio).catch(() => undefined)
	if (waveform) {
		audioMessage.waveform = waveform
	}

	return audioMessage
}

/**
 * Uploads visual WebP and Ogg/Opus audio in parallel, wraps them in WhatsApp's field-134 envelope,
 * and relays the resulting Sound Sticker message to the chat.
 */
export async function sendSoundSticker(
	sock: WASocket,
	jid: string,
	input: SendSoundStickerInput,
): Promise<WAMessage> {
	const userJid = sock.user?.id || sock.authState.creds.me?.id
	if (!userJid) {
		throw new Error("Socket is not authenticated.")
	}

	installSoundStickerCodec()

	const seconds = Math.max(1, Math.ceil(input.durationMs / 1000))
	const isAnimated = input.isAnimated ?? true
	const { width, height } = getWebpDimensions(input.sticker)

	const [visual, audioMessage] = await Promise.all([
		prepareWAMessageMedia(
			{
				sticker: input.sticker,
				isAnimated,
				width,
				height,
			},
			{
				upload: sock.waUploadToServer,
				mediaUploadTimeoutMs: 60_000,
			},
		),
		uploadStickerAudio(sock, input.audio, seconds),
	])

	if (!visual.stickerMessage) {
		throw new Error("Failed to prepare visual sticker payload.")
	}

	const fullMsg = generateWAMessageFromContent(jid, visual, {
		userJid,
		quoted: input.quoted,
	})
	const content = fullMsg.message as MarkedSoundMessage | null | undefined
	if (!content?.stickerMessage || !fullMsg.key.id) {
		throw new Error("Failed to construct Sound Sticker message envelope.")
	}

	content.stickerMessage.isAnimated = isAnimated
	if (!content.stickerMessage.stickerSentTs) {
		content.stickerMessage.stickerSentTs = Date.now()
	}
	;(content.stickerMessage as StickerWithAudio)[STICKER_AUDIO_PROP] =
		audioMessage

	content[SOUND_STICKER_BYTES] = buildSoundStickerWrapper(
		content.stickerMessage,
		audioMessage,
	)

	await sock.relayMessage(jid, content, { messageId: fullMsg.key.id })
	sock.ev.emit("messages.upsert", { messages: [fullMsg], type: "append" })
	return fullMsg
}

export interface ResolvedDownloadableMedia {
	targetMsg: WAMessage
	mimetype: string
}

type MediaPayloadCandidate = {
	url?: string | null
	directPath?: string | null
	thumbnailDirectPath?: string | null
	mimetype?: string | null
}

function hasDownloadableMediaLocator(media: MediaPayloadCandidate): boolean {
	return Boolean(media.url || media.directPath || media.thumbnailDirectPath)
}

function withDownloadMediaKeys<T extends MediaPayloadCandidate>(media: T): T {
	if ("url" in media || "thumbnailDirectPath" in media) {
		return media
	}
	return { ...media, url: undefined }
}

function unwrapDownloadableContainer(
	rawMessage: proto.IMessage | null | undefined,
): proto.IMessage | undefined {
	let current = rawMessage ?? undefined
	for (let depth = 0; depth < 6 && current; depth++) {
		const normalized = normalizeMessageContent(current) || current
		if (normalized.audioStickerMessage?.message) {
			current = normalized.audioStickerMessage.message
			continue
		}
		if (normalized.deviceSentMessage?.message) {
			current = normalized.deviceSentMessage.message
			continue
		}
		if (normalized.protocolMessage?.editedMessage) {
			current = normalized.protocolMessage.editedMessage
			continue
		}
		return normalized
	}
	return current
}

/**
 * Unwraps nested WhatsApp containers (`audioStickerMessage`, `ephemeralMessage`, `deviceSentMessage`,
 * and template messages) into a single-key `WAMessage` compatible with Baileys `downloadMediaMessage`.
 */
export function resolveDownloadableMediaMessage(
	rawMsg: WAMessage,
): ResolvedDownloadableMedia | null {
	const unwrapped = unwrapDownloadableContainer(rawMsg.message)
	if (!unwrapped) return null

	const extracted = extractMessageContent(unwrapped) || unwrapped

	if (
		extracted.stickerMessage &&
		hasDownloadableMediaLocator(extracted.stickerMessage)
	) {
		return {
			targetMsg: {
				...rawMsg,
				message: {
					stickerMessage: withDownloadMediaKeys(extracted.stickerMessage),
				},
			},
			mimetype: extracted.stickerMessage.mimetype || "image/webp",
		}
	}

	if (
		extracted.imageMessage &&
		hasDownloadableMediaLocator(extracted.imageMessage)
	) {
		return {
			targetMsg: {
				...rawMsg,
				message: {
					imageMessage: withDownloadMediaKeys(extracted.imageMessage),
				},
			},
			mimetype: extracted.imageMessage.mimetype || "image/jpeg",
		}
	}

	const videoOrPtv = extracted.videoMessage || extracted.ptvMessage
	if (videoOrPtv && hasDownloadableMediaLocator(videoOrPtv)) {
		return {
			targetMsg: {
				...rawMsg,
				message: {
					videoMessage: withDownloadMediaKeys(videoOrPtv),
				},
			},
			mimetype: videoOrPtv.mimetype || "video/mp4",
		}
	}

	if (
		extracted.audioMessage &&
		hasDownloadableMediaLocator(extracted.audioMessage)
	) {
		return {
			targetMsg: {
				...rawMsg,
				message: {
					audioMessage: withDownloadMediaKeys(extracted.audioMessage),
				},
			},
			mimetype: extracted.audioMessage.mimetype || "audio/ogg",
		}
	}

	if (
		extracted.documentMessage &&
		hasDownloadableMediaLocator(extracted.documentMessage)
	) {
		return {
			targetMsg: {
				...rawMsg,
				message: {
					documentMessage: withDownloadMediaKeys(extracted.documentMessage),
				},
			},
			mimetype:
				extracted.documentMessage.mimetype || "application/octet-stream",
		}
	}

	return null
}
