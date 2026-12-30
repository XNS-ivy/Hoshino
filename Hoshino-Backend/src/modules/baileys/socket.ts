import dns from "node:dns/promises"
import NodeCache from "@cacheable/node-cache"
import { agentRepository } from "@repositories/agent.repository"
import {
	type MessageRecord,
	messageRepository,
} from "@repositories/message.repository"
import { commandLoader } from "@services/commandLoader"
import { wsManager } from "@services/wsManager"
import { logger } from "@utils/logger"
import makeWASocket, {
	type AnyMessageContent,
	Browsers,
	type CacheStore,
	downloadMediaMessage,
	type GroupMetadata,
	isJidBroadcast,
	isJidStatusBroadcast,
	type MiscMessageGenerationOptions,
	makeCacheableSignalKeyStore,
	type WAMessage,
	type WASocket,
} from "baileys"
import { flushAllActivePostgresAuth, usePostgresAuthState } from "./auth"
import {
	handleConnectionUpdate,
	requestPairingCode,
} from "./handlers/connection.handler"
import {
	handleGroupParticipantsUpdate,
	handleGroupsUpdate,
} from "./handlers/group.handler"
import { handleMessagesUpsert } from "./handlers/message.handler"
import type { AgentSession } from "./types"
import { handleAntiDeleteEvent } from "./utils/antiDelete"
import { createBaileysLogger } from "./utils/baileysLogger"
import { normalizeIncomingMuteEndTime } from "./utils/chatConsoleHelper"
import { resolveGroupSubject } from "./utils/groupHelper"
import {
	cacheAndPersistInteractiveMessage,
	getCachedMessage,
	handleMessagesUpdateEvents,
	resolveStoredProtoMessage,
	storeCachedMessage,
} from "./utils/interactiveMessages"
import { parseOutgoingContent } from "./utils/messageParser"
import { handleIncomingCalls } from "./utils/socketAutomations"
import {
	installSoundStickerCodec,
	resolveDownloadableMediaMessage,
} from "./utils/soundSticker"
import {
	invalidateWaVersionCache,
	persistVerifiedWaVersion,
	resolveWaWebVersion,
	type WAVersionTuple,
} from "./utils/waVersion"

const baileysLogger = createBaileysLogger("shared")
const msgRetryCounterCache = new NodeCache() as CacheStore
export const groupCache = new NodeCache({ stdTTL: 5 * 60, useClones: false })

export const messageStore = new Map<string, WAMessage>()

export function isExpectedUnavailableMediaError(err: unknown): boolean {
	const msg = err instanceof Error ? err.message : String(err)
	const statusObj = err as {
		output?: { statusCode?: number }
		status?: number
	}
	const statusCode = statusObj?.output?.statusCode ?? statusObj?.status
	return (
		statusCode === 404 ||
		statusCode === 410 ||
		msg === "No sock" ||
		msg.includes("not a media message") ||
		msg.includes("No message present") ||
		msg.includes("Media re-upload failed") ||
		msg.includes("No valid media URL or directPath")
	)
}

/**
 * Resolves a cached WAMessage by exact composite key or suffix match against `:${msgId}`.
 */
export function findStoredMessage(
	msgId: string,
	jid?: string,
): WAMessage | undefined {
	if (jid) {
		const exact = getCachedMessage(messageStore, jid, msgId)
		if (exact) return exact
	}
	const direct = messageStore.get(msgId)
	if (direct) return direct
	for (const [key, value] of messageStore.entries()) {
		if (
			key.endsWith(`:${msgId}`) ||
			key.endsWith(`:${msgId}:me`) ||
			key.endsWith(`:${msgId}:them`)
		) {
			return value
		}
	}
	return undefined
}

export class SocketManager {
	private static instance: SocketManager
	private sessions: Map<string, WASocket> = new Map()
	private sessionStates: Map<string, AgentSession> = new Map()
	private isStopping: Set<string> = new Set()
	private reconnectAttempts: Map<string, number> = new Map()
	private consecutive405Attempts: Map<string, number> = new Map()
	private startingPromises: Map<
		string,
		Promise<{ sock: WASocket; session: AgentSession }>
	> = new Map()
	private authStates: Map<
		string,
		{ flush: () => Promise<void>; close: () => Promise<void> }
	> = new Map()

	private constructor() {}

	public static getInstance(): SocketManager {
		if (!SocketManager.instance) {
			SocketManager.instance = new SocketManager()
		}
		return SocketManager.instance
	}

	/**
	 * Ensures database schema and tables are initialized once.
	 */
	public async initDatabase(): Promise<void> {
		installSoundStickerCodec()
		await agentRepository.initDatabase()
		await commandLoader.init()
	}

	/**
	 * Resolves the latest live WhatsApp Web version via multi-source cascade with DB persistence.
	 */
	private async getBaileysVersion(): Promise<WAVersionTuple> {
		return await resolveWaWebVersion()
	}

	/**
	 * Sanitizes agent ID to prevent path or key conflicts.
	 */
	public sanitizeAgentId(agentId: string): string {
		return agentId.replace(/[^a-zA-Z0-9_-]/g, "_")
	}

	/**
	 * Flushes and detaches any tracked PostgresAuth handle for the given agent.
	 */
	private async closeAuthState(safeAgentId: string): Promise<void> {
		const authState = this.authStates.get(safeAgentId)
		if (!authState) return
		this.authStates.delete(safeAgentId)
		await authState.close()
	}

	/**
	 * Executes an individual ev.process section with error isolation so a single
	 * failing handler never blocks subsequent events like incoming messages.
	 */
	private async runEventSection(
		safeAgentId: string,
		section: string,
		fn: () => Promise<void>,
	): Promise<void> {
		try {
			await fn()
		} catch (error) {
			logger.error(
				"/modules/baileys/socket.ts",
				`[${safeAgentId}] Unhandled error in ${section} handler: ${error}`,
				error,
			)
		}
	}

	/**
	 * Starts a new socket instance for the specified agent with per-agent
	 * single-flight deduplication so concurrent starts never clash.
	 */
	async startSock(
		agentName: string,
		agentPhoneNumber?: string,
	): Promise<{ sock: WASocket; session: AgentSession }> {
		const safeAgentId = this.sanitizeAgentId(agentName)
		this.isStopping.delete(safeAgentId)

		const existingPromise = this.startingPromises.get(safeAgentId)
		if (existingPromise) {
			return await existingPromise
		}

		if (this.sessions.has(safeAgentId)) {
			const existingSock = this.sessions.get(safeAgentId)
			const existingSession = this.sessionStates.get(safeAgentId)
			if (existingSock && existingSession) {
				return { sock: existingSock, session: existingSession }
			}
		}

		const startPromise = this.startSockInternal(
			agentName,
			safeAgentId,
			agentPhoneNumber,
		).finally(() => {
			if (this.startingPromises.get(safeAgentId) === startPromise) {
				this.startingPromises.delete(safeAgentId)
			}
		})

		this.startingPromises.set(safeAgentId, startPromise)
		return await startPromise
	}

	private async startSockInternal(
		agentName: string,
		safeAgentId: string,
		agentPhoneNumber?: string,
	): Promise<{ sock: WASocket; session: AgentSession }> {
		await this.initDatabase()

		if (this.sessions.has(safeAgentId)) {
			const existingSock = this.sessions.get(safeAgentId)
			const existingSession = this.sessionStates.get(safeAgentId)
			if (existingSock && existingSession) {
				return { sock: existingSock, session: existingSession }
			}
		}

		// Ensure any previous socket auth writes flush before loading persisted state
		await this.closeAuthState(safeAgentId)

		const { state, saveCreds, clearSession, flush, close } =
			await usePostgresAuthState(safeAgentId)
		this.authStates.set(safeAgentId, { flush, close })
		const agentBaileysLogger = createBaileysLogger(safeAgentId)
		const version = await this.getBaileysVersion()

		const sessionInfo: AgentSession = {
			agentId: safeAgentId,
			agentName,
			phoneNumber: agentPhoneNumber,
			status: "connecting",
			updatedAt: new Date(),
		}
		this.sessionStates.set(safeAgentId, sessionInfo)
		await agentRepository.upsertAgentStatus(
			safeAgentId,
			agentName,
			"connecting",
			agentPhoneNumber,
		)
		wsManager.broadcast({
			type: "status_change",
			agentId: safeAgentId,
			payload: { status: "connecting" },
		})

		let sockRef: WASocket | undefined
		const sock = makeWASocket({
			version,
			logger: agentBaileysLogger,
			auth: {
				creds: state.creds,
				keys: makeCacheableSignalKeyStore(state.keys, agentBaileysLogger),
			},
			browser: Browsers.ubuntu("Chrome"),
			markOnlineOnConnect: false,
			syncFullHistory: false,
			generateHighQualityLinkPreview: true,
			options: {
				resolveDNSHost: async (url: string) => {
					try {
						const { hostname } = new URL(url)
						const { address } = await dns.lookup(hostname)
						return address
					} catch {
						return url
					}
				},
			} as unknown as undefined,
			msgRetryCounterCache,
			recentMessageCache: {
				maxMessages: 512,
				ttlMs: 300_000,
			},
			maxMsgRetryCount: 5,
			connectTimeoutMs: 20_000,
			defaultQueryTimeoutMs: 60_000,
			keepAliveIntervalMs: 30_000,
			shouldIgnoreJid: (jid) =>
				isJidBroadcast(jid) && !isJidStatusBroadcast(jid),
			getMessage: async (key) =>
				resolveStoredProtoMessage(
					safeAgentId,
					key.remoteJid,
					key.id,
					messageStore,
					{
						expectedFromMe:
							typeof key.fromMe === "boolean" ? key.fromMe : undefined,
						requireFromMe: key.fromMe === true,
						ownJids: [
							state.creds.me?.id,
							state.creds.me?.lid,
							sockRef?.user?.id,
							sockRef?.user?.lid,
						],
					},
				),
			cachedGroupMetadata: async (jid) =>
				groupCache.get(jid) as GroupMetadata | undefined,
		})

		sockRef = sock
		sessionInfo.socket = sock
		this.sessions.set(safeAgentId, sock)

		// Handle pairing code flow if phone number provided for unregistered creds
		if (!sock.authState.creds.registered && agentPhoneNumber) {
			setTimeout(async () => {
				await requestPairingCode(
					sock,
					safeAgentId,
					agentName,
					agentPhoneNumber,
					sessionInfo,
					this.isStopping,
				)
			}, 2000)
		}

		// Event dispatching via ev.process (each section isolated so failures stay contained)
		sock.ev.process(async (events) => {
			if (events["creds.update"]) {
				await this.runEventSection(safeAgentId, "creds.update", saveCreds)
			}

			if (events["connection.update"]) {
				const connectionUpdate = events["connection.update"]
				await this.runEventSection(safeAgentId, "connection.update", () =>
					handleConnectionUpdate(connectionUpdate, {
						sock,
						safeAgentId,
						agentName,
						agentPhoneNumber,
						sessionInfo,
						sessions: this.sessions,
						isStopping: this.isStopping,
						reconnectAttempts: this.reconnectAttempts,
						consecutive405Attempts: this.consecutive405Attempts,
						waVersion: version,
						clearSession,
						onReconnect: async () => {
							await this.startSock(agentName, agentPhoneNumber)
						},
						onVersionMismatch: () => {
							invalidateWaVersionCache()
						},
						onVersionVerified: (verifiedVersion) => {
							void persistVerifiedWaVersion(verifiedVersion)
						},
					}),
				)
			}

			if (events["messages.upsert"]) {
				const upsertEvent = events["messages.upsert"]
				await this.runEventSection(safeAgentId, "messages.upsert", () =>
					handleMessagesUpsert(upsertEvent, {
						sock,
						safeAgentId,
						groupCache,
						messageStore,
						baileysLogger: agentBaileysLogger,
					}),
				)
			}

			if (events["messages.update"]) {
				const updates = events["messages.update"]
				await this.runEventSection(safeAgentId, "messages.update", () =>
					handleMessagesUpdateEvents(updates, {
						agentId: safeAgentId,
						sock,
						messageStore,
					}),
				)
			}

			if (events["groups.update"]) {
				const groupsUpdate = events["groups.update"]
				await this.runEventSection(safeAgentId, "groups.update", () =>
					handleGroupsUpdate(groupsUpdate, sock, groupCache),
				)
			}

			if (events["group-participants.update"]) {
				const participantUpdate = events["group-participants.update"]
				await this.runEventSection(
					safeAgentId,
					"group-participants.update",
					() =>
						handleGroupParticipantsUpdate(participantUpdate, {
							sock,
							safeAgentId,
							groupCache,
						}),
				)
			}

			if (events["messages.reaction"]) {
				const reactions = events["messages.reaction"]
				await this.runEventSection(
					safeAgentId,
					"messages.reaction",
					async () => {
						for (const item of reactions) {
							const targetMsgId = item.key.id
							if (!targetMsgId) continue
							const reactor =
								item.reaction.key?.participant ||
								(item.reaction.key?.fromMe ? sock.user?.id : undefined) ||
								item.key.participant ||
								item.key.remoteJid ||
								"unknown"
							const updated = await messageRepository.recordReactionOnMessage(
								safeAgentId,
								targetMsgId,
								reactor,
								item.reaction.text || "",
							)
							if (updated) {
								wsManager.broadcast({
									type: "message_update",
									agentId: safeAgentId,
									payload: updated,
								})
							}
						}
					},
				)
			}

			if (events["messages.delete"] && "keys" in events["messages.delete"]) {
				const deletedKeys = events["messages.delete"].keys
				await this.runEventSection(safeAgentId, "messages.delete", async () => {
					for (const delKey of deletedKeys) {
						if (!delKey.id) continue
						if (delKey.remoteJid) {
							await handleAntiDeleteEvent({
								agentId: safeAgentId,
								sock,
								chatJid: delKey.remoteJid,
								msgId: delKey.id,
								messageStore,
							})
						}
						const updated = await messageRepository.patchMessageContent(
							safeAgentId,
							delKey.id,
							(current) => ({
								content: {
									...current.content,
									...(current.content.originalText === undefined &&
									typeof current.content.text === "string" &&
									current.content.deleted !== true
										? { originalText: current.content.text }
										: {}),
									deleted: true,
									text: "This message was deleted",
								},
							}),
						)
						if (updated) {
							wsManager.broadcast({
								type: "message_update",
								agentId: safeAgentId,
								payload: updated,
							})
						}
					}
				})
			}

			if (events["chats.update"]) {
				const chatUpdates = events["chats.update"]
				await this.runEventSection(safeAgentId, "chats.update", async () => {
					for (const chatPatch of chatUpdates) {
						if (!chatPatch.id) continue
						const updatedChat = await messageRepository.updateChatState(
							safeAgentId,
							chatPatch.id,
							{
								...(chatPatch.archived !== undefined &&
								chatPatch.archived !== null
									? { isArchived: Boolean(chatPatch.archived) }
									: {}),
								...(chatPatch.pinned !== undefined
									? { isPinned: Boolean(chatPatch.pinned) }
									: {}),
								...(chatPatch.muteEndTime !== undefined
									? {
											muteUntil: normalizeIncomingMuteEndTime(
												chatPatch.muteEndTime !== null
													? Number(chatPatch.muteEndTime)
													: null,
											),
										}
									: {}),
								...(typeof chatPatch.unreadCount === "number"
									? {
											unreadCount:
												chatPatch.unreadCount < 0 ? 1 : chatPatch.unreadCount,
										}
									: {}),
							},
						)
						if (updatedChat) {
							wsManager.broadcast({
								type: "chat_update",
								agentId: safeAgentId,
								payload: updatedChat,
							})
						}
					}
				})
			}

			if (events.call) {
				const calls = events.call
				await this.runEventSection(safeAgentId, "call", () =>
					handleIncomingCalls(calls, {
						agentId: safeAgentId,
						sock,
					}),
				)
			}
		})

		return { sock, session: sessionInfo }
	}

	/**
	 * Sends a message (text, media, location, contact, reply) via active socket instance.
	 */
	async sendMessage(
		agentName: string,
		recipientJid: string,
		content: AnyMessageContent,
		options?: MiscMessageGenerationOptions,
	): Promise<WAMessage> {
		const safeAgentId = this.sanitizeAgentId(agentName)
		const sock = this.getSock(safeAgentId)

		if (!sock) {
			throw new Error(`Agent '${agentName}' is not connected`)
		}

		let cleanJid = recipientJid.trim()
		if (!cleanJid.includes("@")) {
			const digits = cleanJid.replace(/[^0-9]/g, "")
			cleanJid = `${digits}@s.whatsapp.net`
		}

		const sentMsg = await sock.sendMessage(cleanJid, content, options)
		if (!sentMsg) {
			throw new Error("Failed to send message via Baileys")
		}

		if (sentMsg.key.id) {
			storeCachedMessage(messageStore, cleanJid, sentMsg)
			await cacheAndPersistInteractiveMessage(safeAgentId, sock, sentMsg)
		}

		const { messageType, contentData } = parseOutgoingContent(content)
		const groupSubject = await resolveGroupSubject(cleanJid, sock, groupCache)

		const record: MessageRecord = {
			id: sentMsg.key.id || `sent_${Date.now()}`,
			agentId: safeAgentId,
			jid: cleanJid,
			fromMe: true,
			sender: sock.user?.id,
			pushName: groupSubject || sock.user?.name || cleanJid,
			messageType,
			content: contentData,
			status: "sent",
			timestamp: new Date(),
		}

		await messageRepository.saveMessage(record)
		wsManager.broadcast({
			type: "message_new",
			agentId: safeAgentId,
			payload: record,
		})

		return sentMsg
	}

	/**
	 * Returns active WASocket instance for given agentName if connected.
	 */
	getSock(agentName: string): WASocket | undefined {
		return this.sessions.get(this.sanitizeAgentId(agentName))
	}

	/**
	 * Returns the AgentSession state for given agentName.
	 */
	getAgentSession(agentName: string): AgentSession | undefined {
		return this.sessionStates.get(this.sanitizeAgentId(agentName))
	}

	/**
	 * Returns all active agent session states.
	 */
	getAllAgentSessions(): AgentSession[] {
		return Array.from(this.sessionStates.values())
	}

	/**
	 * Stops and disconnects a socket instance gracefully.
	 */
	async stopSock(agentName: string): Promise<void> {
		const safeAgentId = this.sanitizeAgentId(agentName)
		this.isStopping.add(safeAgentId)
		this.reconnectAttempts.delete(safeAgentId)
		this.consecutive405Attempts.delete(safeAgentId)

		const sock = this.sessions.get(safeAgentId)
		const sessionInfo = this.sessionStates.get(safeAgentId)

		if (sock) {
			this.sessions.delete(safeAgentId)
			try {
				sock.end(undefined)
			} catch {
				/* ignore */
			}
		}

		await this.closeAuthState(safeAgentId)

		if (sessionInfo) {
			sessionInfo.status = "disconnected"
			sessionInfo.socket = undefined
			sessionInfo.qrCode = undefined
			sessionInfo.pairingCode = undefined
			sessionInfo.updatedAt = new Date()
		}

		await agentRepository.upsertAgentStatus(
			safeAgentId,
			agentName,
			"disconnected",
			sessionInfo?.phoneNumber,
		)
		wsManager.broadcast({
			type: "status_change",
			agentId: safeAgentId,
			payload: { status: "disconnected" },
		})
		logger.system(
			"/modules/baileys/socket.ts",
			`Agent [${agentName}] socket stopped.`,
		)
	}

	/**
	 * Reconnects an agent socket safely.
	 */
	async reconnectAgent(
		agentName: string,
		phoneNumber?: string,
	): Promise<{ sock: WASocket; session: AgentSession }> {
		await this.stopSock(agentName)
		await new Promise((resolve) => setTimeout(resolve, 500))

		const safeAgentId = this.sanitizeAgentId(agentName)
		this.isStopping.delete(safeAgentId)

		return await this.startSock(agentName, phoneNumber)
	}

	/**
	 * Gracefully stops all active sockets and flushes every PostgresAuth session
	 * prior to process exit so Signal ratchets and creds remain durable in DB.
	 */
	async shutdownAll(): Promise<void> {
		const agentIds = new Set<string>([
			...this.sessions.keys(),
			...this.authStates.keys(),
		])

		for (const safeAgentId of agentIds) {
			this.isStopping.add(safeAgentId)
		}

		for (const [safeAgentId, sock] of this.sessions.entries()) {
			try {
				sock.end(undefined)
			} catch {
				/* ignore */
			}
			this.sessions.delete(safeAgentId)
		}

		await Promise.allSettled(
			Array.from(this.authStates.keys()).map((id) => this.closeAuthState(id)),
		)
		await flushAllActivePostgresAuth()
	}

	/**
	 * Boots and reconnects all active agent sessions found in database upon server startup.
	 */
	async bootAllAgents(): Promise<void> {
		try {
			const agents = await agentRepository.findAllAgents()
			logger.system(
				"/modules/baileys/socket.ts",
				`Found ${agents.length} agent(s) in database. Booting active sessions...`,
			)

			for (const agent of agents) {
				if (agent.status === "connected" || agent.status === "connecting") {
					logger.info(
						"/modules/baileys/socket.ts",
						`Booting agent [${agent.name}] (status: ${agent.status})...`,
					)
					try {
						await this.startSock(agent.name, agent.phoneNumber || undefined)
					} catch (err) {
						logger.error(
							"/modules/baileys/socket.ts",
							`Failed to boot agent [${agent.name}]: ${err}`,
						)
					}
				}
			}
		} catch (error) {
			logger.error(
				"/modules/baileys/socket.ts",
				`Error booting agents: ${error}`,
			)
		}
	}

	/**
	 * Completely deletes an agent session, clearing DB auth keys and agent metadata.
	 */
	async deleteAgent(agentName: string): Promise<void> {
		const safeAgentId = this.sanitizeAgentId(agentName)

		await this.stopSock(agentName)
		await new Promise((resolve) => setTimeout(resolve, 300))

		const { clearSession } = await usePostgresAuthState(safeAgentId)
		await clearSession()

		await agentRepository.deleteAgentRecord(agentName)
		this.sessionStates.delete(safeAgentId)

		logger.system(
			"/modules/baileys/socket.ts",
			`Agent [${agentName}] deleted permanently from database.`,
		)
	}

	/**
	 * Downloads and decrypts media buffer (sticker, photo, video, audio, document) for a given message ID.
	 */
	async downloadMessageMedia(
		agentName: string,
		msgId: string,
		jid?: string,
	): Promise<{ buffer: Buffer; mimetype: string } | null> {
		const safeAgentId = this.sanitizeAgentId(agentName)
		const rawMsg = findStoredMessage(msgId, jid)
		if (!rawMsg) return null

		const resolved = resolveDownloadableMediaMessage(rawMsg)
		if (!resolved) return null

		try {
			const buffer = await downloadMediaMessage(
				resolved.targetMsg,
				"buffer",
				{},
				{
					logger: baileysLogger,
					reuploadRequest: (msg) => {
						const sock = this.getSock(safeAgentId)
						return sock
							? sock.updateMediaMessage(msg)
							: Promise.reject("No sock")
					},
				},
			)
			return { buffer, mimetype: resolved.mimetype }
		} catch (err) {
			if (isExpectedUnavailableMediaError(err)) {
				logger.warn(
					"/modules/baileys/socket.ts",
					`Media unavailable for message ${msgId}: ${err}`,
				)
			} else {
				logger.error(
					"/modules/baileys/socket.ts",
					`Failed to download media for message ${msgId}: ${err}`,
				)
			}
			return null
		}
	}

	/**
	 * Fetches WhatsApp profile picture / avatar URL for a contact or group JID.
	 */
	async getProfilePictureUrl(
		agentName: string,
		jid: string,
	): Promise<string | null> {
		const safeAgentId = this.sanitizeAgentId(agentName)
		const sock = this.getSock(safeAgentId)
		if (!sock) return null
		try {
			const url = await sock.profilePictureUrl(jid, "preview", 8_000)
			return url || null
		} catch {
			return null
		}
	}
}

export const socketManager = SocketManager.getInstance()
