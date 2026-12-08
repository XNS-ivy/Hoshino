import { withTimeout } from "@utils/networkGuard"
import type { proto, WAMessage, WASocket } from "baileys"
import { downloadMediaMessage } from "baileys"

export interface UnwrappedViewOnceMedia {
	hasExplicitViewOnceWrapperOrFlag: boolean
	innerMessage: Record<string, unknown>
	imageMsg: Record<string, unknown> | undefined
	videoMsg: Record<string, unknown> | undefined
	audioMsg: Record<string, unknown> | undefined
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

/**
 * Identifies expected WhatsApp server-side ViewOnce media absence/expiry errors
 * (stripped `url`/`directPath`, expired CDN stream, HTTP 404/410) so commands
 * can warn gracefully without polluting Crashlytics error KPIs.
 */
export function isExpectedUnavailableViewOnceError(error: unknown): boolean {
	const msg = (
		error instanceof Error ? error.message : String(error ?? "")
	).toLowerCase()
	if (!msg) return false
	return (
		msg.includes("media locator missing") ||
		msg.includes("no valid media url or directpath") ||
		msg.includes("media stream could not be downloaded") ||
		msg.includes("status code 404") ||
		msg.includes("status code 410") ||
		msg.includes("404 not found") ||
		msg.includes("410 gone")
	)
}

/**
 * Unwraps ephemeral and ViewOnce containers from a WhatsApp message payload.
 */
export function unwrapViewOnceContainer(
	rawMessageObj: proto.IMessage | Record<string, unknown> | null | undefined,
): UnwrappedViewOnceMedia | null {
	if (!rawMessageObj || typeof rawMessageObj !== "object") {
		return null
	}

	let current = rawMessageObj as Record<string, unknown>
	if (
		(current.ephemeralMessage as { message?: Record<string, unknown> })?.message
	) {
		current = (current.ephemeralMessage as { message: Record<string, unknown> })
			.message
	}

	const viewOnceInner =
		(current.viewOnceMessage as { message?: Record<string, unknown> })
			?.message ||
		(current.viewOnceMessageV2 as { message?: Record<string, unknown> })
			?.message ||
		(
			current.viewOnceMessageV2Extension as {
				message?: Record<string, unknown>
			}
		)?.message

	const innerMessage = viewOnceInner || current
	const imageMsg = innerMessage.imageMessage as
		| Record<string, unknown>
		| undefined
	const videoMsg = innerMessage.videoMessage as
		| Record<string, unknown>
		| undefined
	const audioMsg = innerMessage.audioMessage as
		| Record<string, unknown>
		| undefined

	const hasExplicitViewOnceWrapperOrFlag = Boolean(
		viewOnceInner ||
			imageMsg?.viewOnce ||
			videoMsg?.viewOnce ||
			audioMsg?.viewOnce,
	)

	return {
		hasExplicitViewOnceWrapperOrFlag,
		innerMessage,
		imageMsg,
		videoMsg,
		audioMsg,
	}
}

/**
 * Downloads and re-sends unwrapped ViewOnce media (image, video, or audio).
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

	const {
		hasExplicitViewOnceWrapperOrFlag,
		innerMessage,
		imageMsg,
		videoMsg,
		audioMsg,
	} = unwrapped

	if (!imageMsg && !videoMsg && !audioMsg) {
		return false
	}

	if (strictViewOnceOnly && !hasExplicitViewOnceWrapperOrFlag) {
		return false
	}

	const mediaTarget = imageMsg || videoMsg || audioMsg
	if (!mediaTarget?.url && !mediaTarget?.directPath) {
		throw new Error(
			"Media locator missing (ViewOnce stream expired or stripped from quoted message).",
		)
	}

	const fakeWAMsg = {
		key: sourceKey,
		message: innerMessage,
	} as WAMessage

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
		(imageMsg?.caption as string) ||
		(videoMsg?.caption as string) ||
		""
	).trim()

	const finalCaption = headerPrefix
		? originalCaption
			? `${headerPrefix}\n\n${originalCaption}`
			: headerPrefix
		: originalCaption || fallbackCaption

	const sendOptions = quotedMsg ? { quoted: quotedMsg } : undefined
	const mentionPayload = mentions?.length ? { mentions } : {}

	if (imageMsg) {
		await sock.sendMessage(
			chatJid,
			{
				image: buffer,
				caption: finalCaption,
				mimetype: (imageMsg.mimetype as string) || "image/jpeg",
				...mentionPayload,
			},
			sendOptions,
		)
		return true
	}

	if (videoMsg) {
		await sock.sendMessage(
			chatJid,
			{
				video: buffer,
				caption: finalCaption,
				mimetype: (videoMsg.mimetype as string) || "video/mp4",
				...mentionPayload,
			},
			sendOptions,
		)
		return true
	}

	if (audioMsg) {
		await sock.sendMessage(
			chatJid,
			{
				audio: buffer,
				mimetype: (audioMsg.mimetype as string) || "audio/ogg",
				ptt: Boolean(audioMsg.ptt),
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

	return false
}
