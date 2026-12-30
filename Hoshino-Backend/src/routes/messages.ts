import { node as nodeAdapter } from "@elysiajs/node"
import { socketManager } from "@modules/baileys/socket"
import { markBotInitiatedDelete } from "@modules/baileys/utils/antiDelete"
import {
	buildLastMessageListForChat,
	buildOutgoingMessageContent,
	buildQuotedWAMessage,
	normalizeRecipientJid,
	resolveMuteSettings,
	resolveTargetMessageKey,
} from "@modules/baileys/utils/chatConsoleHelper"
import { PIN_DURATION_MAP } from "@modules/baileys/utils/interactiveMessages"
import {
	type ChatStatePatch,
	messageRepository,
} from "@repositories/message.repository"
import { wsManager } from "@services/wsManager"
import { completeLocalChat, LocalLlmUnavailableError } from "@utils/localLlm"
import {
	formatChatDigestMessages,
	parseChatDigestResponse,
} from "@utils/privacyTriage"
import { type MiscMessageGenerationOptions, proto } from "baileys"
import { Elysia, t } from "elysia"

function safeDecodeParam(value: string): string {
	try {
		return decodeURIComponent(value)
	} catch {
		return value
	}
}

function getClientSafeErrorStatus(error: unknown): 400 | 500 {
	const msg = error instanceof Error ? error.message : String(error)
	if (
		msg.includes("required") ||
		msg.includes("Invalid") ||
		msg.includes("Poll") ||
		msg.includes("exceeds") ||
		msg.includes("must be") ||
		msg.includes("not connected") ||
		msg.includes("tracked message") ||
		msg.includes("your own") ||
		msg.includes("must use")
	) {
		return 400
	}
	return 500
}

export const messageRoutes = new Elysia({
	prefix: "/api/agents/:id",
	...(typeof Bun === "undefined" ? { adapter: nodeAdapter() } : {}),
})
	// WS /api/agents/:id/ws - Real-Time Event Stream
	.ws("/ws", {
		open(ws: {
			data?: { params?: { id?: string } }
			send: (msg: string) => void
		}) {
			const id = ws.data?.params?.id
			if (id) wsManager.subscribe(id, ws)
		},
		close(ws: {
			data?: { params?: { id?: string } }
			send: (msg: string) => void
		}) {
			const id = ws.data?.params?.id
			if (id) wsManager.unsubscribe(id, ws)
		},
	})

	// POST /api/agents/:id/messages - Send Rich Messages (Text, Media, Sticker, Voice Note, Poll, Location, Contact)
	.post(
		"/messages",
		async ({ params: { id }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const cleanJid = normalizeRecipientJid(body.recipient)
				const content = await buildOutgoingMessageContent(body)

				const options: MiscMessageGenerationOptions = {}
				if (body.quotedMsgId) {
					const quoted = await buildQuotedWAMessage(
						safeAgentId,
						body.quotedMsgId,
						cleanJid,
					)
					if (quoted) {
						options.quoted = quoted
					}
				}

				const sentMsg = await socketManager.sendMessage(
					id,
					cleanJid,
					content,
					options,
				)

				return {
					success: true,
					data: {
						messageId: sentMsg.key.id,
						recipient: cleanJid,
						type: body.type,
						timestamp: sentMsg.messageTimestamp,
					},
				}
			} catch (error) {
				set.status = getClientSafeErrorStatus(error)
				return {
					success: false,
					message: `Failed to send message: ${error instanceof Error ? error.message : String(error)}`,
				}
			}
		},
		{
			params: t.Object({
				id: t.String(),
			}),
			body: t.Object({
				recipient: t.String({ minLength: 1 }),
				type: t.Union([
					t.Literal("text"),
					t.Literal("image"),
					t.Literal("video"),
					t.Literal("document"),
					t.Literal("sticker"),
					t.Literal("audio"),
					t.Literal("location"),
					t.Literal("contact"),
					t.Literal("poll"),
				]),
				text: t.Optional(t.String()),
				mediaUrl: t.Optional(t.String()),
				mediaBase64: t.Optional(t.String()),
				fileName: t.Optional(t.String()),
				mimetype: t.Optional(t.String()),
				ptt: t.Optional(t.Boolean()),
				gifPlayback: t.Optional(t.Boolean()),
				packname: t.Optional(t.String()),
				publisher: t.Optional(t.String()),
				quotedMsgId: t.Optional(t.String()),
				location: t.Optional(
					t.Object({
						degreesLatitude: t.Number(),
						degreesLongitude: t.Number(),
						name: t.Optional(t.String()),
						address: t.Optional(t.String()),
					}),
				),
				contact: t.Optional(
					t.Object({
						displayName: t.String(),
						phoneNumber: t.String(),
						vcard: t.Optional(t.String()),
					}),
				),
				poll: t.Optional(
					t.Object({
						name: t.String(),
						options: t.Array(t.String()),
						selectableCount: t.Optional(t.Number()),
					}),
				),
			}),
		},
	)

	// POST /api/agents/:id/messages/:msgId/action - Message-Level Actions (React, Edit, Delete, Pin/Unpin)
	.post(
		"/messages/:msgId/action",
		async ({ params: { id, msgId }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				if (!sock) {
					set.status = 400
					return {
						success: false,
						message: `Agent '${id}' is not connected`,
					}
				}

				const normalizedJid = normalizeRecipientJid(body.jid)
				const existing = await messageRepository.getMessageById(
					safeAgentId,
					msgId,
				)
				const targetKey = resolveTargetMessageKey(
					normalizedJid,
					msgId,
					existing,
				)

				let updatedRecord = null

				if (body.action === "react") {
					const emojiText = body.emoji ?? ""
					await sock.sendMessage(normalizedJid, {
						react: {
							text: emojiText,
							key: targetKey,
						},
					})
					const reactor = sock.user?.id || safeAgentId
					updatedRecord = await messageRepository.recordReactionOnMessage(
						safeAgentId,
						msgId,
						reactor,
						emojiText,
					)
				} else if (body.action === "edit") {
					if (!body.text?.trim()) {
						throw new Error("text field is required to edit a message")
					}
					if (!targetKey.fromMe) {
						throw new Error("You can only edit your own outgoing messages")
					}
					await sock.sendMessage(normalizedJid, {
						text: body.text,
						edit: targetKey,
					})
					updatedRecord = await messageRepository.patchMessageContent(
						safeAgentId,
						msgId,
						(current) => ({
							content: {
								...current.content,
								text: body.text,
								edited: true,
							},
						}),
					)
				} else if (body.action === "delete") {
					if (!targetKey.fromMe) {
						throw new Error(
							"Revoking for everyone is only allowed on your own outgoing messages",
						)
					}
					markBotInitiatedDelete(safeAgentId, targetKey.id)
					await sock.sendMessage(normalizedJid, { delete: targetKey })
					updatedRecord = await messageRepository.patchMessageContent(
						safeAgentId,
						msgId,
						(current) => ({
							content: {
								...current.content,
								deleted: true,
								text: "This message was deleted",
							},
						}),
					)
				} else if (body.action === "pin" || body.action === "unpin") {
					const durationEntry = PIN_DURATION_MAP[body.duration || "7d"] || {
						seconds: 604800 as const,
						label: "7 Days",
					}
					if (body.action === "pin") {
						await sock.sendMessage(normalizedJid, {
							pin: targetKey,
							type: proto.PinInChat.Type.PIN_FOR_ALL,
							time: durationEntry.seconds,
						})
					} else {
						await sock.sendMessage(normalizedJid, {
							pin: targetKey,
							type: proto.PinInChat.Type.UNPIN_FOR_ALL,
						})
					}
					updatedRecord = await messageRepository.patchMessageContent(
						safeAgentId,
						msgId,
						(current) => ({
							content: {
								...current.content,
								isPinned: body.action === "pin",
							},
						}),
					)
				}

				if (updatedRecord) {
					wsManager.broadcast({
						type: "message_update",
						agentId: safeAgentId,
						payload: updatedRecord,
					})
				}

				return {
					success: true,
					data: updatedRecord ?? { id: msgId, jid: normalizedJid },
				}
			} catch (error) {
				set.status = getClientSafeErrorStatus(error)
				return {
					success: false,
					message: `Failed to execute message action: ${error instanceof Error ? error.message : String(error)}`,
				}
			}
		},
		{
			params: t.Object({
				id: t.String(),
				msgId: t.String(),
			}),
			body: t.Object({
				action: t.Union([
					t.Literal("react"),
					t.Literal("edit"),
					t.Literal("delete"),
					t.Literal("pin"),
					t.Literal("unpin"),
				]),
				jid: t.String({ minLength: 1 }),
				emoji: t.Optional(t.String()),
				text: t.Optional(t.String()),
				duration: t.Optional(
					t.Union([t.Literal("24h"), t.Literal("7d"), t.Literal("30d")]),
				),
			}),
		},
	)

	// GET /api/agents/:id/chats - List all active chats for agent
	.get(
		"/chats",
		async ({ params: { id }, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const chats = await messageRepository.getChatsByAgent(safeAgentId)
				return {
					success: true,
					data: chats,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to fetch chats: ${error}`,
				}
			}
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	)

	// PATCH /api/agents/:id/chats/:jid - Manage chat thread state via Baileys chatModify (Archive, Pin, Mute, Mark Read/Unread)
	.patch(
		"/chats/:jid",
		async ({ params: { id, jid }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const sock = socketManager.getSock(safeAgentId)
				if (!sock) {
					set.status = 400
					return {
						success: false,
						message: `Agent '${id}' is not connected`,
					}
				}

				const decodedJid = normalizeRecipientJid(safeDecodeParam(jid))
				const patch: ChatStatePatch = {}

				let cachedLastMessages:
					| Awaited<ReturnType<typeof buildLastMessageListForChat>>
					| undefined
				const requireLastMessages = async () => {
					if (cachedLastMessages !== undefined) {
						if (!cachedLastMessages) {
							throw new Error(
								"At least one tracked message is required to modify WhatsApp archive or read state",
							)
						}
						return cachedLastMessages
					}
					const recent = await messageRepository.getRecentMessagesForChat(
						safeAgentId,
						decodedJid,
						10,
					)
					cachedLastMessages = buildLastMessageListForChat(decodedJid, recent)
					if (!cachedLastMessages) {
						throw new Error(
							"At least one tracked message is required to modify WhatsApp archive or read state",
						)
					}
					return cachedLastMessages
				}

				if (body.archive !== undefined) {
					const lastMessages = await requireLastMessages()
					await sock.chatModify(
						{ archive: body.archive, lastMessages },
						decodedJid,
					)
					patch.isArchived = body.archive
				}

				if (body.pin !== undefined) {
					await sock.chatModify({ pin: body.pin }, decodedJid)
					patch.isPinned = body.pin
				}

				if (body.muteDurationMs !== undefined) {
					const muteCfg = resolveMuteSettings(body.muteDurationMs)
					await sock.chatModify({ mute: muteCfg.modMute }, decodedJid)
					patch.muteUntil = muteCfg.muteUntil
				}

				if (body.markRead !== undefined) {
					const lastMessages = await requireLastMessages()
					await sock.chatModify(
						{ markRead: body.markRead, lastMessages },
						decodedJid,
					)
					patch.unreadCount = body.markRead ? 0 : 1
				}

				const updatedChat = await messageRepository.updateChatState(
					safeAgentId,
					decodedJid,
					patch,
				)
				if (updatedChat) {
					wsManager.broadcast({
						type: "chat_update",
						agentId: safeAgentId,
						payload: updatedChat,
					})
				}

				return {
					success: true,
					data: updatedChat,
				}
			} catch (error) {
				set.status = getClientSafeErrorStatus(error)
				return {
					success: false,
					message: `Failed to update chat state: ${error instanceof Error ? error.message : String(error)}`,
				}
			}
		},
		{
			params: t.Object({
				id: t.String(),
				jid: t.String(),
			}),
			body: t.Object({
				archive: t.Optional(t.Boolean()),
				pin: t.Optional(t.Boolean()),
				muteDurationMs: t.Optional(t.Union([t.Number(), t.Null()])),
				markRead: t.Optional(t.Boolean()),
			}),
		},
	)

	// GET /api/agents/:id/chats/:jid/messages - Get chat messages history
	.get(
		"/chats/:jid/messages",
		async ({ params: { id, jid }, query, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const decodedJid = safeDecodeParam(jid)
				const limit = query?.limit ? Number.parseInt(query.limit, 10) : 50
				const offset = query?.offset ? Number.parseInt(query.offset, 10) : 0

				const messages = await messageRepository.getMessagesByChat(
					safeAgentId,
					decodedJid,
					limit,
					offset,
				)

				// Mark as read locally when viewing messages
				await messageRepository.markChatAsRead(safeAgentId, decodedJid)

				return {
					success: true,
					data: messages,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to fetch messages: ${error}`,
				}
			}
		},
		{
			params: t.Object({
				id: t.String(),
				jid: t.String(),
			}),
		},
	)

	// POST /api/agents/:id/chats/:jid/summarize - On-device privacy-first unread/recent chat digest via local LLM
	.post(
		"/chats/:jid/summarize",
		async ({ params: { id, jid }, body, set }) => {
			try {
				const safeAgentId = socketManager.sanitizeAgentId(id)
				const decodedJid = safeDecodeParam(jid)
				const chat = await messageRepository.getChatByJid(
					safeAgentId,
					decodedJid,
				)
				const requestedLimit = body?.limit
				const defaultLimit = Math.min(Math.max(chat?.unreadCount || 20, 10), 40)
				const limit =
					typeof requestedLimit === "number" && Number.isFinite(requestedLimit)
						? Math.min(Math.max(Math.trunc(requestedLimit), 1), 60)
						: defaultLimit

				const messages = await messageRepository.getMessagesByChat(
					safeAgentId,
					decodedJid,
					limit,
					0,
				)
				if (messages.length === 0) {
					set.status = 400
					return {
						success: false,
						message: "No stored messages found in this chat to summarize.",
					}
				}

				const chatName = chat?.name || decodedJid
				const unreadCount = chat?.unreadCount ?? 0
				const digestPrompt = formatChatDigestMessages(
					chatName,
					unreadCount,
					messages,
				)
				const completion = await completeLocalChat(digestPrompt.messages, {
					maxTokens: 420,
					temperature: 0.2,
				})
				const summary = parseChatDigestResponse(
					completion.text,
					digestPrompt.analyzedCount,
					unreadCount,
					completion.model,
					completion.durationMs,
				)

				return {
					success: true,
					data: summary,
				}
			} catch (error) {
				if (error instanceof LocalLlmUnavailableError) {
					set.status = 503
					return {
						success: false,
						code: "LOCAL_LLM_UNAVAILABLE",
						message: error.message,
					}
				}
				set.status = 500
				return {
					success: false,
					message: `Failed to summarize chat: ${error instanceof Error ? error.message : String(error)}`,
				}
			}
		},
		{
			params: t.Object({
				id: t.String(),
				jid: t.String(),
			}),
			body: t.Optional(
				t.Object({
					limit: t.Optional(t.Number()),
				}),
			),
		},
	)

	// POST /api/agents/:id/chats/:jid/read - Mark chat as read locally
	.post(
		"/chats/:jid/read",
		async ({ params: { id, jid } }) => {
			const safeAgentId = socketManager.sanitizeAgentId(id)
			const decodedJid = safeDecodeParam(jid)
			await messageRepository.markChatAsRead(safeAgentId, decodedJid)
			return { success: true }
		},
		{
			params: t.Object({
				id: t.String(),
				jid: t.String(),
			}),
		},
	)

	// GET /api/agents/:id/messages/:msgId/media - Serve decrypted sticker/image/video/audio/document media
	.get(
		"/messages/:msgId/media",
		async ({ params: { id, msgId }, query, set }) => {
			try {
				const jid = query?.jid ? String(query.jid) : undefined
				const media = await socketManager.downloadMessageMedia(id, msgId, jid)
				if (!media) {
					set.status = 404
					return { success: false, message: "Media not available or expired" }
				}
				return new Response(media.buffer, {
					headers: {
						"Content-Type": media.mimetype,
						"Cache-Control": "public, max-age=86400",
					},
				})
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to download media: ${error}`,
				}
			}
		},
		{
			params: t.Object({
				id: t.String(),
				msgId: t.String(),
			}),
		},
	)

	// GET /api/agents/:id/avatar - Fetch profile picture URL for a user/group JID
	.get(
		"/avatar",
		async ({ params: { id }, query, set }) => {
			try {
				const jid = query?.jid ? String(query.jid) : undefined
				if (!jid) {
					set.status = 400
					return { success: false, message: "jid query parameter is required" }
				}
				const url = await socketManager.getProfilePictureUrl(id, jid)
				if (!url) {
					set.status = 404
					return { success: false, message: "Avatar not found" }
				}
				return { success: true, data: { url } }
			} catch (error) {
				set.status = 500
				return { success: false, message: `Failed to fetch avatar: ${error}` }
			}
		},
		{
			params: t.Object({
				id: t.String(),
			}),
		},
	)
