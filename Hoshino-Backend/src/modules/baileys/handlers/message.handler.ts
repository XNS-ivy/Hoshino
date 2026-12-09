import type NodeCache from "@cacheable/node-cache"
import {
	type MessageRecord,
	messageRepository,
} from "@repositories/message.repository"
import { analytics } from "@services/analytics"
import { commandLoader } from "@services/commandLoader"
import { wsManager } from "@services/wsManager"
import { logger } from "@utils/logger"
import {
	type MessageUpsertType,
	type WAMessage,
	WAMessageStubType,
	type WASocket,
} from "baileys"
import type { Logger } from "pino"
import { resolveGroupSubject } from "../utils/groupHelper"
import {
	cacheAndPersistInteractiveMessage,
	handleIncomingPollVote,
	storeCachedMessage,
} from "../utils/interactiveMessages"
import {
	extractQuotedContext,
	parseIncomingMessage,
} from "../utils/messageParser"
import {
	handleIncomingStatusBroadcast,
	maybeAutoReadMessage,
} from "../utils/socketAutomations"

export interface MessageHandlerContext {
	sock: WASocket
	safeAgentId: string
	groupCache: NodeCache<unknown>
	messageStore: Map<string, WAMessage>
	baileysLogger: Logger
}

/**
 * Handles 'messages.upsert' event, processing each incoming message with clean guard clauses.
 */
export async function handleMessagesUpsert(
	upsert: { messages: WAMessage[]; type: MessageUpsertType },
	ctx: MessageHandlerContext,
): Promise<void> {
	const { messages } = upsert
	if (!messages?.length) return

	const { sock, safeAgentId, groupCache, messageStore } = ctx

	for (const msg of messages) {
		try {
			// Log CIPHERTEXT / ViewOnce withheld / empty payload stubs cleanly
			if (!msg.key.id || !msg.message) {
				if (msg.key.isViewOnce) {
					logger.debug(
						"/modules/baileys/handlers/message.handler.ts",
						`[${safeAgentId}] Received server-withheld ViewOnce stub (view_once_unavailable_fanout) for ${msg.key.remoteJid ?? "unknown"} id=${msg.key.id ?? "unknown"}`,
					)
				} else if (msg.messageStubType === WAMessageStubType.CIPHERTEXT) {
					logger.warn(
						"/modules/baileys/handlers/message.handler.ts",
						`[${safeAgentId}] Received undecryptable CIPHERTEXT stub for ${msg.key.remoteJid ?? "unknown"} id=${msg.key.id ?? "unknown"} participant=${msg.key.participant ?? "none"} params=${JSON.stringify(msg.messageStubParameters ?? [])}`,
					)
				} else if (msg.key.id && !msg.message && !msg.messageStubType) {
					logger.warn(
						"/modules/baileys/handlers/message.handler.ts",
						`[${safeAgentId}] Skipping empty message payload for ${msg.key.remoteJid ?? "unknown"} id=${msg.key.id}`,
					)
				}
				continue
			}

			const jid = msg.key.remoteJid
			if (!jid) continue

			// Handle incoming WhatsApp Status (status@broadcast) automations without saving to chat history
			if (
				await handleIncomingStatusBroadcast(msg, {
					agentId: safeAgentId,
					sock,
				})
			) {
				continue
			}

			// Decrypt incoming encrypted poll votes (handled eagerly during upsert with PN/LID fallbacks; deduplicated against messages.update)
			if (msg.message.pollUpdateMessage) {
				await handleIncomingPollVote(safeAgentId, sock, msg, messageStore)
				continue
			}

			// Event RSVPs are processed via processMessage -> messages.update; skip noisy timeline rows
			if (msg.message.encEventResponseMessage) {
				continue
			}

			// Protocol updates (REVOKE, MESSAGE_EDIT, etc.) dispatch to messages.update; skip noisy fallback rows
			if (msg.message.protocolMessage) {
				continue
			}

			// Attach reactions onto the target message instead of polluting chat timeline with orphan rows
			if (msg.message.reactionMessage?.key?.id) {
				const reactionTargetId = msg.message.reactionMessage.key.id
				const emoji = msg.message.reactionMessage.text || ""
				const reactor = msg.key.participant || sock.user?.id || jid
				const updated = await messageRepository.recordReactionOnMessage(
					safeAgentId,
					reactionTargetId,
					reactor,
					emoji,
				)
				if (updated) {
					wsManager.broadcast({
						type: "message_update",
						agentId: safeAgentId,
						payload: updated,
					})
				}
				continue
			}

			// Cache full WAMessage for quote lookups, media downloads, and Poll/Event decryption
			storeCachedMessage(messageStore, jid, msg)
			await cacheAndPersistInteractiveMessage(safeAgentId, sock, msg)

			// 1. Parse content and quoted message context
			const { messageType, contentData } = parseIncomingMessage(msg.message)
			const quoted = extractQuotedContext(msg.message)
			if (quoted) {
				contentData.quoted = quoted
			}

			// 2. Resolve group subject if in group chat
			const groupSubject = await resolveGroupSubject(jid, sock, groupCache)

			// 3. Determine sender JID and display name
			const senderJid = msg.key.participant || jid
			const senderPhone = senderJid.split("@")[0]
				? `+${senderJid.split("@")[0]}`
				: senderJid

			const record: MessageRecord = {
				id: msg.key.id,
				agentId: safeAgentId,
				jid,
				fromMe: !!msg.key.fromMe,
				sender: senderJid,
				pushName: msg.pushName || senderPhone,
				messageType,
				content: contentData,
				status: msg.key.fromMe ? "sent" : "received",
				timestamp: new Date(
					(msg.messageTimestamp as number) * 1000 || Date.now(),
				),
			}

			// 4. Persist to database & broadcast via WebSocket
			await messageRepository.saveMessage(record, groupSubject)
			wsManager.broadcast({
				type: "message_new",
				agentId: safeAgentId,
				payload: record,
			})

			// 5. Track WhatsApp message telemetry (non-blocking batched)
			analytics.track({
				eventName: record.fromMe ? "message_sent" : "message_received",
				category: "whatsapp",
				platform: "whatsapp",
				agentId: safeAgentId,
				userId: record.fromMe ? null : senderJid,
				displayName: record.fromMe ? null : record.pushName,
				chatJid: jid,
				params: {
					messageType,
					isGroup: jid.endsWith("@g.us"),
					hasQuoted: Boolean(quoted),
					groupName: groupSubject || undefined,
				},
			})

			// 6. Apply auto-read setting if enabled and execute command processing pipeline
			void maybeAutoReadMessage(safeAgentId, sock, msg)
			void commandLoader.executeMessage(safeAgentId, sock, msg)
		} catch (error) {
			logger.error(
				"/modules/baileys/handlers/message.handler.ts",
				`[${safeAgentId}] Failed processing upsert message ${msg.key?.id ?? "unknown"} in ${msg.key?.remoteJid ?? "unknown"}: ${error}`,
				error,
			)
		}
	}
}
