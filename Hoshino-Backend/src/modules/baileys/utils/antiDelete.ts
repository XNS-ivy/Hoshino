import {
	commandRepository,
	type GroupSettings,
} from "@repositories/command.repository"
import {
	type MessageRecord,
	type MessageType,
	messageRepository,
} from "@repositories/message.repository"
import { logger } from "@utils/logger"
import {
	downloadMediaMessage,
	normalizeMessageContent,
	type WAMessage,
	type WASocket,
} from "baileys"
import { getCachedMessage } from "./interactiveMessages"
import { parseIncomingMessage } from "./messageParser"

const BOT_DELETE_TTL_MS = 2 * 60 * 1000
const HANDLED_REVOKE_TTL_MS = 10 * 60 * 1000
const MAX_TRACKED_KEYS = 2000

const botInitiatedDeletes = new Map<string, number>()
const handledRevokeKeys = new Map<string, number>()

const MEDIA_TYPE_LABELS: Readonly<Record<string, string>> = {
	image: "Image",
	video: "Video",
	audio: "Audio / Voice Note",
	sticker: "Sticker",
	document: "Document",
}

function pruneExpiredKeys(store: Map<string, number>, now: number): void {
	if (store.size < MAX_TRACKED_KEYS) return
	for (const [key, expiresAt] of store.entries()) {
		if (expiresAt <= now) {
			store.delete(key)
		}
	}
	while (store.size >= MAX_TRACKED_KEYS) {
		const oldest = store.keys().next().value
		if (!oldest) break
		store.delete(oldest)
	}
}

function makeBotDeleteKey(agentId: string, messageId: string): string {
	return `${agentId}:${messageId}`
}

function makeHandledRevokeKey(
	agentId: string,
	chatJid: string,
	messageId: string,
): string {
	return `${agentId}:${chatJid}:${messageId}`
}

/**
 * Records a message ID deleted intentionally by the bot (moderation, auto-delete, panel revoke,
 * `del` command, or Web Console delete) so Anti-Delete ignores its own revoke echo.
 */
export function markBotInitiatedDelete(
	agentId: string,
	messageId: string | null | undefined,
): void {
	if (!agentId || !messageId) return
	const now = Date.now()
	pruneExpiredKeys(botInitiatedDeletes, now)
	botInitiatedDeletes.set(
		makeBotDeleteKey(agentId, messageId),
		now + BOT_DELETE_TTL_MS,
	)
}

/**
 * Consumes a bot-initiated delete marker if present and unexpired.
 */
export function consumeBotInitiatedDelete(
	agentId: string,
	messageId: string | null | undefined,
): boolean {
	if (!agentId || !messageId) return false
	const key = makeBotDeleteKey(agentId, messageId)
	const expiresAt = botInitiatedDeletes.get(key)
	if (expiresAt === undefined) return false
	botInitiatedDeletes.delete(key)
	return expiresAt > Date.now()
}

function claimRevokeProcessing(
	agentId: string,
	chatJid: string,
	messageId: string,
): boolean {
	const now = Date.now()
	pruneExpiredKeys(handledRevokeKeys, now)
	const key = makeHandledRevokeKey(agentId, chatJid, messageId)
	const expiresAt = handledRevokeKeys.get(key)
	if (expiresAt !== undefined && expiresAt > now) {
		return false
	}
	handledRevokeKeys.set(key, now + HANDLED_REVOKE_TTL_MS)
	return true
}

/**
 * Clears in-memory Anti-Delete tracking caches (intended for unit tests).
 */
export function clearAntiDeleteCachesForTest(): void {
	botInitiatedDeletes.clear()
	handledRevokeKeys.clear()
}

export interface AntiDeleteEventParams {
	agentId: string
	sock: WASocket
	chatJid: string
	msgId: string
	messageStore: Map<string, WAMessage>
}

export interface AntiDeleteDependencies {
	getMessageById?: (
		agentId: string,
		messageId: string,
	) => Promise<MessageRecord | null>
	getGroupSettings?: (agentId: string, jid: string) => Promise<GroupSettings>
	downloadMedia?: (msg: WAMessage, sock: WASocket) => Promise<Buffer>
}

function formatLocationText(content: Record<string, unknown>): string {
	const parts: string[] = []
	if (typeof content.name === "string" && content.name.trim()) {
		parts.push(content.name.trim())
	}
	if (typeof content.address === "string" && content.address.trim()) {
		parts.push(content.address.trim())
	}
	const lat = content.degreesLatitude
	const lng = content.degreesLongitude
	if (lat !== undefined && lng !== undefined) {
		parts.push(`https://maps.google.com/?q=${String(lat)},${String(lng)}`)
	}
	return parts.length > 0 ? `📍 Location: ${parts.join("\n")}` : "📍 Location"
}

function formatContactText(content: Record<string, unknown>): string {
	const displayName =
		typeof content.displayName === "string" ? content.displayName.trim() : ""
	return displayName ? `👤 Contact: ${displayName}` : "👤 Contact"
}

function formatRecoverableText(
	messageType: MessageType,
	content: Record<string, unknown>,
): string | null {
	if (messageType === "text") {
		const text = typeof content.text === "string" ? content.text.trim() : ""
		return text || null
	}
	if (messageType === "location") {
		return formatLocationText(content)
	}
	if (messageType === "contact") {
		return formatContactText(content)
	}
	if (messageType === "poll") {
		const title =
			typeof content.name === "string"
				? content.name
				: typeof content.text === "string"
					? content.text
					: "Poll"
		return `📊 Poll: ${title}`
	}
	if (messageType === "event") {
		const title =
			typeof content.name === "string"
				? content.name
				: typeof content.text === "string"
					? content.text
					: "Event"
		return `📅 Event: ${title}`
	}
	const fallbackText =
		typeof content.text === "string" ? content.text.trim() : ""
	return fallbackText || null
}

function isMediaType(messageType: MessageType): boolean {
	return messageType in MEDIA_TYPE_LABELS
}

function buildSenderDisplay(
	isGroup: boolean,
	rawSender: string,
	pushName?: string | null,
): { label: string; mentions: string[] } {
	const normalized = commandRepository.normalizeJid(rawSender)
	const idToken = normalized.split("@")[0] || "user"
	const cleanName = typeof pushName === "string" ? pushName.trim() : ""
	const hasDistinctName =
		cleanName.length > 0 && cleanName !== `+${idToken}` && cleanName !== idToken

	if (isGroup && normalized) {
		const label = hasDistinctName ? `@${idToken} (${cleanName})` : `@${idToken}`
		return { label, mentions: [normalized] }
	}

	return {
		label: hasDistinctName ? `${cleanName} (${idToken})` : idToken,
		mentions: [],
	}
}

function buildMediaWarningText(
	senderLabel: string,
	messageType: MessageType,
	content: Record<string, unknown>,
	reason?: string,
): string {
	const typeLabel = MEDIA_TYPE_LABELS[messageType] || messageType
	const caption =
		typeof content.caption === "string" ? content.caption.trim() : ""
	const fileName =
		typeof content.fileName === "string" ? content.fileName.trim() : ""
	const lines = [
		`⚠️ *Deleted Message* from ${senderLabel}`,
		`• *Type:* ${typeLabel}`,
	]
	if (fileName) {
		lines.push(`• *File:* ${fileName}`)
	}
	if (caption) {
		lines.push(`• *Caption:* ${caption}`)
	}
	lines.push(
		reason ? `_${reason}_` : "_Media is not available in cache to re-send._",
	)
	return lines.join("\n")
}

async function defaultDownloadMedia(
	msg: WAMessage,
	sock: WASocket,
): Promise<Buffer> {
	const buffer = await downloadMediaMessage(
		msg,
		"buffer",
		{},
		{
			logger: {
				info: () => {},
				error: () => {},
				warn: () => {},
				debug: () => {},
				trace: () => {},
				child: () => ({
					info: () => {},
					error: () => {},
					warn: () => {},
					debug: () => {},
					trace: () => {},
				}),
			} as unknown as Parameters<typeof downloadMediaMessage>[3] extends {
				logger?: infer L
			}
				? L
				: never,
			reuploadRequest: sock.updateMediaMessage,
		},
	)
	return buffer as Buffer
}

async function tryResendCachedMedia(params: {
	sock: WASocket
	chatJid: string
	cached: WAMessage
	messageType: MessageType
	content: Record<string, unknown>
	senderLabel: string
	mentions: string[]
	downloadMedia: (msg: WAMessage, sock: WASocket) => Promise<Buffer>
}): Promise<boolean> {
	const {
		sock,
		chatJid,
		cached,
		messageType,
		content,
		senderLabel,
		mentions,
		downloadMedia,
	} = params
	const inner = cached.message
		? normalizeMessageContent(cached.message) || cached.message
		: null
	if (!inner) return false

	const buffer = await downloadMedia(cached, sock)
	if (!buffer || buffer.length === 0) return false

	const captionText =
		typeof content.caption === "string" ? content.caption.trim() : ""
	const header = `🗑️ *Deleted Message* from ${senderLabel}`
	const fullCaption = captionText ? `${header}\n\n${captionText}` : header

	if (messageType === "image") {
		await sock.sendMessage(chatJid, {
			image: buffer,
			caption: fullCaption,
			...(typeof content.mimetype === "string"
				? { mimetype: content.mimetype }
				: {}),
			mentions,
		})
		return true
	}

	if (messageType === "video") {
		const isPtv = Boolean(content.ptv || inner.ptvMessage)
		await sock.sendMessage(chatJid, {
			video: buffer,
			caption: isPtv ? undefined : fullCaption,
			...(typeof content.mimetype === "string"
				? { mimetype: content.mimetype }
				: {}),
			...(isPtv ? { ptv: true } : {}),
			mentions,
		})
		if (isPtv) {
			await sock.sendMessage(chatJid, { text: header, mentions })
		}
		return true
	}

	if (messageType === "document") {
		const fileName =
			typeof content.fileName === "string" && content.fileName.trim()
				? content.fileName.trim()
				: "document"
		const mimetype =
			typeof content.mimetype === "string" && content.mimetype.trim()
				? content.mimetype.trim()
				: "application/octet-stream"
		await sock.sendMessage(chatJid, {
			document: buffer,
			fileName,
			mimetype,
			caption: fullCaption,
			mentions,
		})
		return true
	}

	if (messageType === "audio") {
		const mimetype =
			typeof content.mimetype === "string" && content.mimetype.trim()
				? content.mimetype.trim()
				: "audio/ogg; codecs=opus"
		const isPtt = Boolean(content.ptt || inner.audioMessage?.ptt)
		await sock.sendMessage(chatJid, { text: header, mentions })
		await sock.sendMessage(chatJid, {
			audio: buffer,
			mimetype,
			ptt: isPtt,
		})
		return true
	}

	if (messageType === "sticker") {
		await sock.sendMessage(chatJid, { text: header, mentions })
		await sock.sendMessage(chatJid, { sticker: buffer })
		return true
	}

	return false
}

/**
 * Hybrid Anti-Delete handler:
 * - Recovers text/location/contact/poll/event payloads directly from PostgreSQL (restart-safe).
 * - For media messages, re-sends from RAM `messageStore` when available, otherwise falls back
 *   to a concise warning notice containing sender, media type, and caption metadata.
 * - Skips bot-owned (`fromMe`), bot-initiated moderation deletes, and duplicate revoke events.
 */
export async function handleAntiDeleteEvent(
	params: AntiDeleteEventParams,
	deps: AntiDeleteDependencies = {},
): Promise<boolean> {
	const { agentId, sock, chatJid, msgId, messageStore } = params
	if (!agentId || !chatJid || !msgId) return false
	if (chatJid === "status@broadcast" || chatJid.endsWith("@newsletter")) {
		return false
	}

	if (consumeBotInitiatedDelete(agentId, msgId)) {
		return false
	}

	const getMessageById =
		deps.getMessageById ??
		messageRepository.getMessageById.bind(messageRepository)
	const getGroupSettings =
		deps.getGroupSettings ??
		commandRepository.getGroupSettings.bind(commandRepository)
	const downloadMedia = deps.downloadMedia ?? defaultDownloadMedia

	const existing = await getMessageById(agentId, msgId)
	const cached = getCachedMessage(messageStore, chatJid, msgId)

	// Already processed/patched as deleted previously
	if (existing?.content?.deleted === true) {
		return false
	}

	// Never echo bot's own deleted messages (e.g. menu panel replacement or manual outgoing revoke)
	if (existing?.fromMe === true || cached?.key?.fromMe === true) {
		return false
	}

	if (!existing && !cached?.message) {
		return false
	}

	const isGroup = chatJid.endsWith("@g.us")
	const groupSettings = await getGroupSettings(agentId, chatJid)
	const isEnabled = isGroup
		? Boolean(groupSettings.botEnabled && groupSettings.antiDeleteEnabled)
		: Boolean(groupSettings.antiDeleteEnabled)
	if (!isEnabled) {
		return false
	}

	if (!claimRevokeProcessing(agentId, chatJid, msgId)) {
		return false
	}

	const parsedFallback = cached?.message
		? parseIncomingMessage(cached.message)
		: null
	const messageType: MessageType =
		existing?.messageType ?? parsedFallback?.messageType ?? "other"
	const content: Record<string, unknown> = existing?.content
		? { ...existing.content }
		: (parsedFallback?.contentData ?? {})

	const rawSender =
		existing?.sender || cached?.key?.participant || (isGroup ? "" : chatJid)
	const { label: senderLabel, mentions } = buildSenderDisplay(
		isGroup,
		rawSender,
		existing?.pushName || cached?.pushName,
	)

	try {
		if (isMediaType(messageType)) {
			let resent = false
			if (cached?.message) {
				try {
					resent = await tryResendCachedMedia({
						sock,
						chatJid,
						cached,
						messageType,
						content,
						senderLabel,
						mentions,
						downloadMedia,
					})
				} catch (err) {
					logger.warn(
						"/modules/baileys/utils/antiDelete.ts",
						`[${agentId}] Failed re-sending cached media ${msgId} in ${chatJid}: ${err}`,
					)
				}
			}
			if (!resent) {
				const reason = cached?.message
					? "Media cache could not be downloaded for re-send."
					: "Media is not available in cache to re-send."
				await sock.sendMessage(chatJid, {
					text: buildMediaWarningText(
						senderLabel,
						messageType,
						content,
						reason,
					),
					mentions,
				})
			}
			return true
		}

		const recoveredText = formatRecoverableText(messageType, content)
		if (!recoveredText) {
			await sock.sendMessage(chatJid, {
				text: `⚠️ *Deleted Message* from ${senderLabel}\n_Original message content was not available._`,
				mentions,
			})
			return true
		}

		await sock.sendMessage(chatJid, {
			text: `🗑️ *Deleted Message* from ${senderLabel}\n\n${recoveredText}`,
			mentions,
		})
		return true
	} catch (err) {
		logger.warn(
			"/modules/baileys/utils/antiDelete.ts",
			`[${agentId}] Failed sending Anti-Delete notice for ${msgId} in ${chatJid}: ${err}`,
		)
		return false
	}
}
