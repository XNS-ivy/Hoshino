import type { CommandContext } from "@customTypes/command"
import { agentRepository } from "@repositories/agent.repository"
import { messageRepository } from "@repositories/message.repository"
import { analytics } from "@services/analytics"
import { wsManager } from "@services/wsManager"
import { logger } from "@utils/logger"
import type {
	AnyMessageContent,
	WAMessage,
	WAMessageKey,
	WASocket,
} from "baileys"
import { WAMessageStatus } from "baileys"
import NodeCache from "node-cache"
import { markBotInitiatedDelete } from "./antiDelete"

export type PanelUpdateMode = "hybrid" | "new"

export interface AgentInteractionConfig {
	interactiveButtonsEnabled: boolean
	panelUpdateMode: PanelUpdateMode
}

export interface CommandMenuSpec {
	/** Logical menu identifier (e.g. "help", "btntest", "buttonmode", "momotalk", "gacha_nav", "raid") */
	flowKey: string
	/** Interactive message payload (nativeFlow / list / replyButtons) when interactive buttons are enabled */
	interactivePayload: AnyMessageContent
	/** Plain text or media+caption fallback used in Legacy mode or when interactive send fails */
	legacyContent: string | AnyMessageContent
	/** Track this message for subsequent hybrid edit/replace updates (default: true) */
	trackPanel?: boolean
	/** Auto-delete previous bot menu message on replace in hybrid mode (default: true) */
	cleanupPreviousOnReplace?: boolean
	/** Scope isolation: "user" (default) prevents cross-user deletion in groups; "chat" shares one panel */
	scope?: "user" | "chat"
}

export interface CommandMenuResult {
	sent: WAMessage | undefined
	deliveryMode: "interactive" | "legacy_setting" | "legacy_fallback"
	action: "sent" | "edited" | "replaced"
}

export interface TrackedPanelEntry {
	key: WAMessageKey
	isInteractive: boolean
	isPlainText: boolean
	createdAt: number
	cacheKey: string
	cleanupPreviousOnReplace: boolean
}

export interface PanelTrackerStore {
	get: (key: string) => TrackedPanelEntry | undefined
	set: (key: string, entry: TrackedPanelEntry) => void
	delete?: (key: string) => void
}

export interface PendingInteractiveAckEntry {
	agentId: string
	chatJid: string
	senderJid: string
	flowKey: string
	commandName: string
	cacheKey: string
	trackPanel: boolean
	cleanupPreviousOnReplace: boolean
	legacyContent: string | AnyMessageContent
	quotedMsg: WAMessage
	createdAt: number
}

export interface PendingAckStore {
	get: (key: string) => PendingInteractiveAckEntry | undefined
	set: (key: string, entry: PendingInteractiveAckEntry) => void
	take: (key: string) => PendingInteractiveAckEntry | undefined
}

export interface CommandMenuDeps {
	getConfig?: (agentId: string) => Promise<AgentInteractionConfig>
	panelStore?: PanelTrackerStore
	pendingAckStore?: PendingAckStore
	patchMessage?: (
		agentId: string,
		messageId: string,
		patcher: (current: { content: Record<string, unknown> }) => {
			content: Record<string, unknown>
		},
	) => Promise<unknown | null>
	broadcastUpdate?: (event: {
		type: "message_update"
		agentId: string
		payload: unknown
	}) => void
	trackAnalytics?: (payload: {
		eventName: string
		category: string
		platform: string
		agentId: string
		userId?: string | null
		chatJid?: string | null
		params?: Record<string, unknown>
	}) => void
	now?: () => number
}

/** WhatsApp enforces ~15m on MESSAGE_EDIT; keep a safe 14-minute cap before sending a fresh panel. */
export const WHATSAPP_EDIT_WINDOW_MS = 14 * 60 * 1000

const panelMemoryCache = new NodeCache({
	stdTTL: 900,
	checkperiod: 120,
	maxKeys: 2000,
	useClones: false,
})

const pendingInteractiveAckCache = new NodeCache({
	stdTTL: 15,
	checkperiod: 5,
	maxKeys: 1000,
	useClones: false,
})

const defaultPanelStore: PanelTrackerStore = {
	get: (key) => panelMemoryCache.get<TrackedPanelEntry>(key),
	set: (key, entry) => {
		panelMemoryCache.set(key, entry)
	},
	delete: (key) => {
		panelMemoryCache.del(key)
	},
}

const defaultPendingAckStore: PendingAckStore = {
	get: (key) => pendingInteractiveAckCache.get<PendingInteractiveAckEntry>(key),
	set: (key, entry) => {
		pendingInteractiveAckCache.set(key, entry)
	},
	take: (key) => {
		const entry =
			pendingInteractiveAckCache.get<PendingInteractiveAckEntry>(key)
		if (entry) {
			pendingInteractiveAckCache.del(key)
		}
		return entry
	},
}

/**
 * Builds the cache key tracking a recently sent interactive panel awaiting WhatsApp server ACK.
 */
export function buildPendingAckKey(agentId: string, messageId: string): string {
	return `${agentId}:${messageId}`
}

/**
 * Coerces persisted DB values cleanly into supported panel update modes.
 */
export function normalizePanelUpdateMode(raw: unknown): PanelUpdateMode {
	return raw === "new" ? "new" : "hybrid"
}

/**
 * Reads per-agent interactive button and anti-clutter panel preferences from cache/PostgreSQL.
 */
export async function resolveAgentInteractionConfig(
	agentId: string,
): Promise<AgentInteractionConfig> {
	const agent = await agentRepository
		.findAgentByIdCached(agentId)
		.catch(() => null)
	return {
		interactiveButtonsEnabled: agent?.interactiveButtonsEnabled ?? true,
		panelUpdateMode: normalizePanelUpdateMode(agent?.panelUpdateMode),
	}
}

/**
 * Extracts editable plain text when content is a pure text payload (not media or interactive <biz>).
 */
export function extractPlainTextFromContent(
	content: string | AnyMessageContent,
): string | null {
	if (typeof content === "string") {
		return content
	}
	if (!content || typeof content !== "object") {
		return null
	}
	if (
		"image" in content ||
		"video" in content ||
		"audio" in content ||
		"document" in content ||
		"sticker" in content ||
		"interactive" in content ||
		"replyButtons" in content ||
		"list" in content ||
		"template" in content ||
		"poll" in content
	) {
		return null
	}
	if ("text" in content && typeof content.text === "string") {
		return content.text
	}
	return null
}

/**
 * Normalizes and truncates interactive button labels cleanly to keep WhatsApp mobile rendering compact.
 */
export function truncateButtonLabel(text: string, maxLen = 22): string {
	const compact = text.replace(/\s+/g, " ").trim()
	if (compact.length <= maxLen) return compact
	return `${compact.slice(0, Math.max(1, maxLen - 1)).trimEnd()}…`
}

/**
 * Normalizes a participant JID so user-scoped panel tracking stays consistent across device tags.
 */
export function normalizePanelActorKey(senderJid: string): string {
	const clean = senderJid.trim().toLowerCase()
	const atIdx = clean.indexOf("@")
	if (atIdx <= 0) return clean
	const userPart = clean.slice(0, atIdx).split(":")[0] || clean.slice(0, atIdx)
	const domain = clean.slice(atIdx)
	return `${userPart}${domain}`
}

/**
 * Builds the deterministic cache key isolating panel sessions by agent, chat, flow, and user/chat scope.
 */
export function buildPanelCacheKey(params: {
	agentId: string
	chatJid: string
	flowKey: string
	scope: "user" | "chat"
	senderJid: string
}): string {
	const actor =
		params.scope === "chat" ? "chat" : normalizePanelActorKey(params.senderJid)
	return `${params.agentId}:${params.chatJid}:${params.flowKey}:${actor}`
}

/**
 * Determines whether an existing tracked panel can be edited in-place via WhatsApp MESSAGE_EDIT.
 */
export function canEditPanelInPlace(params: {
	prev?: TrackedPanelEntry
	nextPlainText: string | null
	panelUpdateMode: PanelUpdateMode
	now?: number
}): boolean {
	const { prev, nextPlainText, panelUpdateMode, now = Date.now() } = params
	if (panelUpdateMode !== "hybrid") return false
	if (!prev?.isPlainText || prev.isInteractive) return false
	if (nextPlainText === null || !nextPlainText.trim()) return false
	if (!prev.key?.id || prev.key.fromMe === false) return false
	return now - prev.createdAt < WHATSAPP_EDIT_WINDOW_MS
}

async function syncMessageEditToStore(
	agentId: string,
	targetKey: WAMessageKey,
	nextText: string,
	deps: CommandMenuDeps,
): Promise<void> {
	const msgId = targetKey.id
	if (!msgId) return

	const patchFn =
		deps.patchMessage ??
		messageRepository.patchMessageContent.bind(messageRepository)
	const broadcastFn =
		deps.broadcastUpdate ?? wsManager.broadcast.bind(wsManager)

	try {
		const updated = await patchFn(agentId, msgId, (current) => ({
			content: {
				...current.content,
				text: nextText,
				caption: nextText,
				edited: true,
			},
		}))
		if (updated) {
			broadcastFn({
				type: "message_update",
				agentId,
				payload: updated,
			})
		}
	} catch {}
}

async function revokePreviousPanelSafely(
	ctx: CommandContext,
	prevKey: WAMessageKey,
	deps: CommandMenuDeps,
): Promise<boolean> {
	if (!prevKey.id || prevKey.fromMe === false) return false

	try {
		markBotInitiatedDelete(ctx.agentId, prevKey.id)
		await ctx.sock.sendMessage(ctx.jid, { delete: prevKey })
	} catch (error) {
		logger.debug(
			"/modules/baileys/utils/commandMenuPanel.ts",
			`[${ctx.agentId}] Skipping previous panel revoke for ${prevKey.id}: ${error}`,
		)
		return false
	}

	const patchFn =
		deps.patchMessage ??
		messageRepository.patchMessageContent.bind(messageRepository)
	const broadcastFn =
		deps.broadcastUpdate ?? wsManager.broadcast.bind(wsManager)

	try {
		const updated = await patchFn(ctx.agentId, prevKey.id, (current) => ({
			content: {
				...current.content,
				deleted: true,
				text: "This message was deleted",
			},
		}))
		if (updated) {
			broadcastFn({
				type: "message_update",
				agentId: ctx.agentId,
				payload: updated,
			})
		}
	} catch {}

	return true
}

/**
 * Dispatches an interactive command menu with per-agent Legacy Text toggle, runtime fallback on send failure,
 * and Hybrid Clean-Panel anti-clutter behavior (auto-deleting superseded bot interactive panels and editing
 * text panels in-place within WhatsApp's 15-minute window).
 */
export async function sendCommandMenu(
	ctx: CommandContext,
	spec: CommandMenuSpec,
	deps: CommandMenuDeps = {},
): Promise<CommandMenuResult> {
	const getConfig = deps.getConfig ?? resolveAgentInteractionConfig
	const store = deps.panelStore ?? defaultPanelStore
	const ackStore = deps.pendingAckStore ?? defaultPendingAckStore
	const nowFn = deps.now ?? Date.now
	const trackFn = deps.trackAnalytics ?? analytics.track.bind(analytics)

	const scope = spec.scope ?? "user"
	const trackPanel = spec.trackPanel !== false
	const cleanupPrevious = spec.cleanupPreviousOnReplace !== false
	const config = await getConfig(ctx.agentId)

	const cacheKey = buildPanelCacheKey({
		agentId: ctx.agentId,
		chatJid: ctx.jid,
		flowKey: spec.flowKey,
		scope,
		senderJid: ctx.senderJid,
	})
	const prev = trackPanel ? store.get(cacheKey) : undefined
	const legacyPlainText = extractPlainTextFromContent(spec.legacyContent)

	const tryEditExistingLegacyText = async (): Promise<WAMessage | null> => {
		if (
			!trackPanel ||
			!prev ||
			!canEditPanelInPlace({
				prev,
				nextPlainText: legacyPlainText,
				panelUpdateMode: config.panelUpdateMode,
				now: nowFn(),
			})
		) {
			return null
		}

		try {
			const editedMsg = await ctx.sock.sendMessage(ctx.jid, {
				text: legacyPlainText!,
				edit: prev.key,
			})
			await syncMessageEditToStore(
				ctx.agentId,
				prev.key,
				legacyPlainText!,
				deps,
			)
			// Preserve original createdAt so subsequent edits respect WhatsApp's 15m edit ceiling.
			store.set(cacheKey, prev)
			return editedMsg ?? ({ key: prev.key } as WAMessage)
		} catch (error) {
			logger.debug(
				"/modules/baileys/utils/commandMenuPanel.ts",
				`[${ctx.agentId}] In-place text edit rejected for ${prev.key.id}, falling back to fresh reply: ${error}`,
			)
			return null
		}
	}

	let sent: WAMessage | undefined
	let deliveryMode: CommandMenuResult["deliveryMode"] = "legacy_setting"
	let isInteractiveSent = false
	let isPlainTextSent = false

	if (!config.interactiveButtonsEnabled) {
		const edited = await tryEditExistingLegacyText()
		if (edited) {
			return {
				sent: edited,
				deliveryMode: "legacy_setting",
				action: "edited",
			}
		}

		sent = await ctx.reply(spec.legacyContent)
		isPlainTextSent = legacyPlainText !== null
	} else {
		try {
			sent = await ctx.reply(spec.interactivePayload)
			deliveryMode = "interactive"
			isInteractiveSent = true
		} catch (error) {
			logger.warn(
				"/modules/baileys/utils/commandMenuPanel.ts",
				`[${ctx.agentId}] Interactive send failed for flow "${spec.flowKey}", falling back to legacy content: ${error}`,
			)
			trackFn({
				eventName: "interactive_menu_fallback",
				category: "whatsapp",
				platform: "whatsapp",
				agentId: ctx.agentId,
				userId: ctx.senderJid,
				chatJid: ctx.jid,
				params: {
					flowKey: spec.flowKey,
					commandName: ctx.commandName,
					reason: error instanceof Error ? error.message : String(error),
				},
			})

			const edited = await tryEditExistingLegacyText()
			if (edited) {
				return {
					sent: edited,
					deliveryMode: "legacy_fallback",
					action: "edited",
				}
			}

			sent = await ctx.reply(spec.legacyContent)
			deliveryMode = "legacy_fallback"
			isPlainTextSent = legacyPlainText !== null
		}
	}

	let replaced = false
	if (trackPanel && sent?.key?.id) {
		const newKey = sent.key
		store.set(cacheKey, {
			key: newKey,
			isInteractive: isInteractiveSent,
			isPlainText: isPlainTextSent,
			createdAt: nowFn(),
			cacheKey,
			cleanupPreviousOnReplace: cleanupPrevious,
		})

		if (
			config.panelUpdateMode === "hybrid" &&
			cleanupPrevious &&
			prev?.key?.id &&
			prev.key.id !== newKey.id &&
			prev.key.fromMe !== false &&
			(prev.isInteractive || isInteractiveSent)
		) {
			replaced = await revokePreviousPanelSafely(ctx, prev.key, deps)
		}
	}

	if (isInteractiveSent && sent?.key?.id) {
		ackStore.set(buildPendingAckKey(ctx.agentId, sent.key.id), {
			agentId: ctx.agentId,
			chatJid: ctx.jid,
			senderJid: ctx.senderJid,
			flowKey: spec.flowKey,
			commandName: ctx.commandName,
			cacheKey,
			trackPanel,
			cleanupPreviousOnReplace: cleanupPrevious,
			legacyContent: spec.legacyContent,
			quotedMsg: ctx.rawMsg,
			createdAt: nowFn(),
		})
	}

	return {
		sent,
		deliveryMode,
		action: replaced ? "replaced" : "sent",
	}
}

/**
 * Handles asynchronous WhatsApp server NACKs (`WAMessageStatus.ERROR`, e.g. 479 `smax-invalid`) arriving via
 * `messages.update` for recently dispatched interactive panels by automatically delivering `legacyContent`.
 */
export async function handleInteractiveSendNackFallback(
	params: {
		agentId: string
		sock: WASocket
		key: WAMessageKey
		status?: number | null
		stubParameters?: unknown[]
	},
	deps: CommandMenuDeps = {},
): Promise<boolean> {
	const { agentId, sock, key, status, stubParameters } = params
	const msgId = key.id
	if (status !== WAMessageStatus.ERROR || !msgId) return false

	const ackStore = deps.pendingAckStore ?? defaultPendingAckStore
	const store = deps.panelStore ?? defaultPanelStore
	const nowFn = deps.now ?? Date.now
	const trackFn = deps.trackAnalytics ?? analytics.track.bind(analytics)

	const entry = ackStore.take(buildPendingAckKey(agentId, msgId))
	if (!entry) return false

	const errorCode =
		Array.isArray(stubParameters) && stubParameters[0] !== undefined
			? String(stubParameters[0])
			: "unknown"

	const currentTracked = store.get(entry.cacheKey)
	if (currentTracked?.key?.id === msgId) {
		store.delete?.(entry.cacheKey)
	}

	logger.warn(
		"/modules/baileys/utils/commandMenuPanel.ts",
		`[${agentId}] Async server NACK (${errorCode}) rejected interactive panel ${msgId} in flow "${entry.flowKey}"; sending legacy fallback`,
	)

	trackFn({
		eventName: "interactive_menu_fallback",
		category: "whatsapp",
		platform: "whatsapp",
		agentId,
		userId: entry.senderJid,
		chatJid: entry.chatJid,
		params: {
			flowKey: entry.flowKey,
			commandName: entry.commandName,
			reason: `async_nack_${errorCode}`,
			rejectedMsgId: msgId,
		},
	})

	const fallbackPayload: AnyMessageContent =
		typeof entry.legacyContent === "string"
			? { text: entry.legacyContent }
			: entry.legacyContent

	const fallbackSent = await sock.sendMessage(entry.chatJid, fallbackPayload, {
		quoted: entry.quotedMsg,
	})

	if (entry.trackPanel && fallbackSent?.key?.id) {
		store.set(entry.cacheKey, {
			key: fallbackSent.key,
			isInteractive: false,
			isPlainText: extractPlainTextFromContent(entry.legacyContent) !== null,
			createdAt: nowFn(),
			cacheKey: entry.cacheKey,
			cleanupPreviousOnReplace: entry.cleanupPreviousOnReplace,
		})
	}

	return true
}
