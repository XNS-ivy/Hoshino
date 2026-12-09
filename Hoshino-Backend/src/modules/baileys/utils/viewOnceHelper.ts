import { withTimeout } from "@utils/networkGuard"
import {
	downloadMediaMessage,
	getUrlFromDirectPath,
	type proto,
	type WAMessage,
	type WASocket,
} from "baileys"

export interface UnwrappedViewOnceMedia {
	hasExplicitViewOnceWrapperOrFlag: boolean
	innerMessage: Record<string, unknown>
	imageMsg: Record<string, unknown> | undefined
	videoMsg: Record<string, unknown> | undefined
	audioMsg: Record<string, unknown> | undefined
	documentMsg: Record<string, unknown> | undefined
	isPtvVideo: boolean
}

export interface RevealViewOnceOptions {
	sock: WASocket
	chatJid: string
	sourceKey: WAMessage["key"]
	rawMessageObj: proto.IMessage | Record<string, unknown> | null | undefined
	quotedMsg?: WAMessage
	quotedCaption?: string | null
	strictViewOnceOnly: boolean
	headerPrefix?: string
	fallbackCaption?: string
	mentions?: string[]
}

const VIEW_ONCE_WRAPPER_KEYS = new Set([
	"viewOnceMessage",
	"viewOnceMessageV2",
	"viewOnceMessageV2Extension",
])

const GENERAL_WRAPPER_KEYS = [
	"ephemeralMessage",
	"viewOnceMessage",
	"viewOnceMessageV2",
	"viewOnceMessageV2Extension",
	"associatedChildMessage",
	"deviceSentMessage",
	"editedMessage",
	"groupStatusMessage",
	"groupStatusMessageV2",
	"documentWithCaptionMessage",
] as const

/**
 * Identifies expected WhatsApp server-side ViewOnce media absence, privacy-block
 * (`view_once_unavailable_fanout`), or CDN expiry errors so commands can warn gracefully
 * without polluting Crashlytics error KPIs.
 */
export function isExpectedUnavailableViewOnceError(error: unknown): boolean {
	const msg = (
		error instanceof Error ? error.message : String(error ?? "")
	).toLowerCase()
	if (!msg) return false
	return (
		msg.includes("media locator missing") ||
		msg.includes("no valid media url or directpath") ||
		msg.includes("cannot derive from empty media key") ||
		msg.includes("viewonce media key is empty") ||
		msg.includes("view_once_unavailable_fanout") ||
		msg.includes("media stream could not be downloaded") ||
		msg.includes("media re-upload failed") ||
		msg.includes("message is not a media message") ||
		msg.includes("no message present") ||
		msg.includes("status code 404") ||
		msg.includes("status code 410") ||
		msg.includes("404 not found") ||
		msg.includes("410 gone")
	)
}

/**
 * Checks whether a WhatsApp mediaKey field contains usable non-empty cryptographic bytes.
 */
export function hasValidMediaKey(mediaKey: unknown): boolean {
	if (!mediaKey) return false
	if (mediaKey instanceof Uint8Array) {
		return mediaKey.byteLength > 0
	}
	if (Array.isArray(mediaKey)) {
		return mediaKey.length > 0
	}
	if (typeof mediaKey === "string") {
		const cleaned = mediaKey.replace(/^data:;base64,/, "").trim()
		return cleaned.length > 0
	}
	if (typeof mediaKey === "object") {
		const obj = mediaKey as { type?: unknown; data?: unknown }
		if (obj.type === "Buffer" && Array.isArray(obj.data)) {
			return obj.data.length > 0
		}
		return Object.keys(mediaKey).length > 0
	}
	return false
}

/**
 * Unwraps nested ephemeral, deviceSent, associatedChild, groupStatus, and ViewOnce containers
 * (up to 6 wrapper layers) from a WhatsApp message payload.
 */
export function unwrapViewOnceContainer(
	rawMessageObj: proto.IMessage | Record<string, unknown> | null | undefined,
): UnwrappedViewOnceMedia | null {
	if (!rawMessageObj || typeof rawMessageObj !== "object") {
		return null
	}

	let current = rawMessageObj as Record<string, unknown>
	let sawViewOnceWrapper = false

	for (let depth = 0; depth < 6; depth++) {
		if ((current as { viewOnce?: boolean }).viewOnce) {
			sawViewOnceWrapper = true
		}

		let next: Record<string, unknown> | undefined
		for (const wrapperKey of GENERAL_WRAPPER_KEYS) {
			const wrapper = current[wrapperKey] as
				| { message?: Record<string, unknown> }
				| undefined
			if (wrapper?.message && typeof wrapper.message === "object") {
				if (VIEW_ONCE_WRAPPER_KEYS.has(wrapperKey)) {
					sawViewOnceWrapper = true
				}
				next = wrapper.message
				break
			}
		}

		if (!next) {
			break
		}
		current = next
	}

	const imageMsg = current.imageMessage as Record<string, unknown> | undefined
	const regularVideoMsg = current.videoMessage as
		| Record<string, unknown>
		| undefined
	const ptvVideoMsg = current.ptvMessage as Record<string, unknown> | undefined
	const videoMsg = regularVideoMsg || ptvVideoMsg
	const audioMsg = current.audioMessage as Record<string, unknown> | undefined
	const documentMsg = current.documentMessage as
		| Record<string, unknown>
		| undefined

	const hasExplicitViewOnceWrapperOrFlag = Boolean(
		sawViewOnceWrapper ||
			imageMsg?.viewOnce ||
			videoMsg?.viewOnce ||
			audioMsg?.viewOnce ||
			documentMsg?.viewOnce,
	)

	return {
		hasExplicitViewOnceWrapperOrFlag,
		innerMessage: current,
		imageMsg,
		videoMsg,
		audioMsg,
		documentMsg,
		isPtvVideo: Boolean(!regularVideoMsg && ptvVideoMsg),
	}
}

/**
 * Selects the richest downloadable ViewOnce payload between the quoted context and cached messageStore.
 * Newer WhatsApp clients often strip `url`, `directPath`, or `mediaKey` from `contextInfo.quotedMessage`
 * while the full `WAMessage` may already exist in RAM `messageStore`.
 */
export function selectBestViewOnceCandidate(
	quoted: {
		key: WAMessage["key"]
		message: proto.IMessage | null | undefined
	},
	stored?: WAMessage | null,
): { key: WAMessage["key"]; message: proto.IMessage | null | undefined } {
	if (!stored?.message) {
		return quoted
	}

	const scorePayload = (msg: proto.IMessage | null | undefined): number => {
		const unwrapped = unwrapViewOnceContainer(msg)
		if (!unwrapped) return 0
		const target =
			unwrapped.imageMsg ||
			unwrapped.videoMsg ||
			unwrapped.audioMsg ||
			unwrapped.documentMsg
		if (!target) return 0

		let score = 1
		if (unwrapped.hasExplicitViewOnceWrapperOrFlag) score += 2
		if (target.url) score += 4
		if (target.directPath) score += 3
		if (hasValidMediaKey(target.mediaKey)) score += 5
		return score
	}

	const quotedScore = scorePayload(quoted.message)
	const storedScore = scorePayload(stored.message)

	if (storedScore > quotedScore) {
		return {
			key: stored.key ?? quoted.key,
			message: stored.message,
		}
	}
	return quoted
}

function resolveMediaTargetKind(unwrapped: UnwrappedViewOnceMedia): {
	kind: "image" | "video" | "audio" | "document"
	mediaObj: Record<string, unknown>
} | null {
	if (unwrapped.imageMsg) {
		return { kind: "image", mediaObj: unwrapped.imageMsg }
	}
	if (unwrapped.videoMsg) {
		return { kind: "video", mediaObj: unwrapped.videoMsg }
	}
	if (unwrapped.audioMsg) {
		return { kind: "audio", mediaObj: unwrapped.audioMsg }
	}
	if (unwrapped.documentMsg) {
		return { kind: "document", mediaObj: unwrapped.documentMsg }
	}
	return null
}

/**
 * Downloads and re-sends unwrapped ViewOnce media (image, video, PTV video note, audio, or document).
 * Returns true if media was revealed and forwarded, false if message is not eligible.
 */
export async function revealViewOnceMedia(
	options: RevealViewOnceOptions,
): Promise<boolean> {
	const {
		sock,
		chatJid,
		sourceKey,
		rawMessageObj,
		quotedMsg,
		quotedCaption,
		strictViewOnceOnly,
		headerPrefix,
		fallbackCaption = "🔓 *ViewOnce media successfully revealed.*",
		mentions,
	} = options

	const unwrapped = unwrapViewOnceContainer(rawMessageObj)
	if (!unwrapped) {
		return false
	}

	const resolved = resolveMediaTargetKind(unwrapped)
	if (!resolved) {
		return false
	}

	const sourceIsViewOnceFlag = Boolean(sourceKey.isViewOnce)
	if (
		strictViewOnceOnly &&
		!unwrapped.hasExplicitViewOnceWrapperOrFlag &&
		!sourceIsViewOnceFlag
	) {
		return false
	}

	const { kind, mediaObj } = resolved
	const hasDirectPath =
		typeof mediaObj.directPath === "string" && mediaObj.directPath.length > 0
	const hasUrl = typeof mediaObj.url === "string" && mediaObj.url.length > 0

	if (!hasUrl && !hasDirectPath) {
		throw new Error(
			"Media locator missing (ViewOnce stream expired or stripped via view_once_unavailable_fanout).",
		)
	}

	if (!hasValidMediaKey(mediaObj.mediaKey)) {
		throw new Error(
			"ViewOnce media key is empty or withheld by WhatsApp server (view_once_unavailable_fanout).",
		)
	}

	// Baileys v7 downloadMediaMessage rejects payloads that provide directPath without url,
	// and assertMediaContent (used during 404/410 reupload) omits ptvMessage. Normalize both cleanly.
	const preparedMediaObj: Record<string, unknown> = hasUrl
		? mediaObj
		: {
				...mediaObj,
				url: getUrlFromDirectPath(mediaObj.directPath as string),
			}

	const messageKeyForDownload =
		kind === "image"
			? "imageMessage"
			: kind === "video"
				? "videoMessage"
				: kind === "audio"
					? "audioMessage"
					: "documentMessage"

	const fakeWAMsg = {
		key: sourceKey,
		message: {
			[messageKeyForDownload]: preparedMediaObj,
		},
	} as unknown as WAMessage

	const buffer = (await withTimeout(
		downloadMediaMessage(
			fakeWAMsg,
			"buffer",
			{},
			{
				logger: { level: "silent" } as unknown as NonNullable<
					Parameters<typeof downloadMediaMessage>[3]
				>["logger"],
				reuploadRequest: sock.updateMediaMessage,
			},
		),
		25_000,
		"WhatsApp ViewOnce media download timed out after 25s",
		"MediaDecryptionError",
	)) as Buffer

	if (!buffer || buffer.length === 0) {
		throw new Error(
			"Media stream could not be downloaded (might already be expired).",
		)
	}

	const originalCaption = (
		quotedCaption ||
		(mediaObj.caption as string) ||
		""
	).trim()

	const finalCaption = headerPrefix
		? originalCaption
			? `${headerPrefix}\n\n${originalCaption}`
			: headerPrefix
		: originalCaption || fallbackCaption

	const sendOptions = quotedMsg ? { quoted: quotedMsg } : undefined
	const mentionPayload = mentions?.length ? { mentions } : {}

	if (kind === "image") {
		await sock.sendMessage(
			chatJid,
			{
				image: buffer,
				caption: finalCaption,
				mimetype: (mediaObj.mimetype as string) || "image/jpeg",
				...mentionPayload,
			},
			sendOptions,
		)
		return true
	}

	if (kind === "video") {
		await sock.sendMessage(
			chatJid,
			{
				video: buffer,
				caption: unwrapped.isPtvVideo ? undefined : finalCaption,
				mimetype: (mediaObj.mimetype as string) || "video/mp4",
				ptv: unwrapped.isPtvVideo,
				...mentionPayload,
			},
			sendOptions,
		)
		if (unwrapped.isPtvVideo && headerPrefix) {
			await sock.sendMessage(
				chatJid,
				{
					text: finalCaption,
					...mentionPayload,
				},
				sendOptions,
			)
		}
		return true
	}

	if (kind === "audio") {
		await sock.sendMessage(
			chatJid,
			{
				audio: buffer,
				mimetype: (mediaObj.mimetype as string) || "audio/ogg",
				ptt: Boolean(mediaObj.ptt),
			},
			sendOptions,
		)
		await sock.sendMessage(
			chatJid,
			{
				text:
					headerPrefix || "🔓 *ViewOnce voice message successfully revealed.*",
				...mentionPayload,
			},
			sendOptions,
		)
		return true
	}

	await sock.sendMessage(
		chatJid,
		{
			document: buffer,
			fileName: (mediaObj.fileName as string) || "viewonce-file",
			mimetype: (mediaObj.mimetype as string) || "application/octet-stream",
			caption: finalCaption,
			...mentionPayload,
		},
		sendOptions,
	)
	return true
}
