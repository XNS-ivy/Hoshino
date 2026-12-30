import { sql } from "@utils/db"
import { logger } from "@utils/logger"

export type MessageType =
	| "text"
	| "image"
	| "video"
	| "audio"
	| "sticker"
	| "document"
	| "location"
	| "contact"
	| "reaction"
	| "poll"
	| "event"
	| "other"

export type MessageDeliveryStatus =
	"sending" | "sent" | "delivered" | "read" | "received" | "failed"

export interface MessageRecord {
	id: string
	agentId: string
	jid: string
	fromMe: boolean
	sender?: string | null
	pushName?: string | null
	messageType: MessageType
	content: Record<string, unknown>
	status: MessageDeliveryStatus
	timestamp: Date
}

export interface ChatRecord {
	agentId: string
	jid: string
	name?: string | null
	unreadCount: number
	isArchived: boolean
	isPinned: boolean
	pinnedAt?: Date | null
	muteUntil?: number | null
	lastMessageAt: Date
	createdAt: Date
	updatedAt: Date
}

export interface ChatStatePatch {
	name?: string
	unreadCount?: number
	isArchived?: boolean
	isPinned?: boolean
	muteUntil?: number | null
}

function normalizeStoredContent(raw: unknown): Record<string, unknown> {
	if (typeof raw === "string") {
		try {
			const parsed = JSON.parse(raw)
			if (parsed && typeof parsed === "object") {
				return parsed as Record<string, unknown>
			}
		} catch {
			return { text: raw }
		}
		return { text: raw }
	}
	if (raw && typeof raw === "object") {
		return raw as Record<string, unknown>
	}
	return {}
}

function normalizeMessageRow(
	row: Omit<MessageRecord, "content"> & { content: unknown },
): MessageRecord {
	return {
		...row,
		content: normalizeStoredContent(row.content),
	}
}

export class MessageRepository {
	private static instance: MessageRepository

	private constructor() {}

	public static getInstance(): MessageRepository {
		if (!MessageRepository.instance) {
			MessageRepository.instance = new MessageRepository()
		}
		return MessageRepository.instance
	}

	/**
	 * Saves message record and upserts corresponding chat in PostgreSQL.
	 */
	public async saveMessage(
		msg: MessageRecord,
		groupSubject?: string,
	): Promise<void> {
		try {
			// 1. Insert message
			await sql`
				INSERT INTO public.messages (
					id, agent_id, jid, from_me, sender, push_name, message_type, content, status, timestamp
				) VALUES (
					${msg.id}, ${msg.agentId}, ${msg.jid}, ${msg.fromMe}, ${msg.sender ?? null}, ${msg.pushName ?? null},
					${msg.messageType}, ${JSON.stringify(msg.content)}, ${msg.status}, ${msg.timestamp}
				)
				ON CONFLICT (agent_id, id)
				DO UPDATE SET
					status = EXCLUDED.status,
					content = EXCLUDED.content;
			`

			// 2. Upsert chat record
			const chatName = groupSubject || msg.pushName || msg.jid
			await sql`
				INSERT INTO public.chats (agent_id, jid, name, unread_count, last_message_at, updated_at)
				VALUES (${msg.agentId}, ${msg.jid}, ${chatName}, ${msg.fromMe ? 0 : 1}, ${msg.timestamp}, CURRENT_TIMESTAMP)
				ON CONFLICT (agent_id, jid)
				DO UPDATE SET
					name = COALESCE(EXCLUDED.name, public.chats.name),
					unread_count = CASE WHEN ${msg.fromMe} THEN public.chats.unread_count ELSE public.chats.unread_count + 1 END,
					last_message_at = EXCLUDED.last_message_at,
					updated_at = CURRENT_TIMESTAMP;
			`
		} catch (error) {
			logger.error(
				"/repositories/message.repository.ts",
				`Failed to save message ${msg.id} for agent ${msg.agentId}: ${error}`,
			)
		}
	}

	/**
	 * Looks up the latest pushName/nickname for a specific user JID.
	 */
	public async getPushName(
		agentId: string,
		senderJid: string,
	): Promise<string | null> {
		try {
			const phone = senderJid.split("@")[0]
			const normalized = senderJid.includes("@")
				? senderJid
				: `${senderJid}@s.whatsapp.net`
			const rows = await sql`
				SELECT push_name as "pushName"
				FROM public.messages
				WHERE agent_id = ${agentId} 
				  AND (sender = ${normalized} OR sender LIKE ${`%${phone}%`})
				  AND push_name IS NOT NULL
				  AND push_name != ''
				ORDER BY timestamp DESC
				LIMIT 1
			`
			return (rows[0]?.pushName as string) || null
		} catch {
			return null
		}
	}

	/**
	 * Fetches all active chats for a given agent, keeping pinned threads first.
	 */
	public async getChatsByAgent(agentId: string): Promise<ChatRecord[]> {
		const rows = await sql`
			SELECT
				agent_id as "agentId",
				jid,
				name,
				unread_count as "unreadCount",
				COALESCE(is_archived, false) as "isArchived",
				COALESCE(is_pinned, false) as "isPinned",
				pinned_at as "pinnedAt",
				mute_until as "muteUntil",
				last_message_at as "lastMessageAt",
				created_at as "createdAt",
				updated_at as "updatedAt"
			FROM public.chats
			WHERE agent_id = ${agentId}
			ORDER BY COALESCE(is_pinned, false) DESC, pinned_at DESC NULLS LAST, last_message_at DESC
		`
		return (rows as unknown as ChatRecord[]).map((row) => ({
			...row,
			muteUntil:
				row.muteUntil !== null && row.muteUntil !== undefined
					? Number(row.muteUntil)
					: null,
		}))
	}

	/**
	 * Fetches a single chat metadata record by JID.
	 */
	public async getChatByJid(
		agentId: string,
		jid: string,
	): Promise<ChatRecord | null> {
		const rows = await sql`
			SELECT
				agent_id as "agentId",
				jid,
				name,
				unread_count as "unreadCount",
				COALESCE(is_archived, false) as "isArchived",
				COALESCE(is_pinned, false) as "isPinned",
				pinned_at as "pinnedAt",
				mute_until as "muteUntil",
				last_message_at as "lastMessageAt",
				created_at as "createdAt",
				updated_at as "updatedAt"
			FROM public.chats
			WHERE agent_id = ${agentId} AND jid = ${jid}
			LIMIT 1
		`
		if (rows.length === 0) return null
		const row = rows[0] as unknown as ChatRecord
		return {
			...row,
			muteUntil:
				row.muteUntil !== null && row.muteUntil !== undefined
					? Number(row.muteUntil)
					: null,
		}
	}

	/**
	 * Upserts chat state properties (archive, pin, mute, unreadCount, name) cleanly.
	 */
	public async updateChatState(
		agentId: string,
		jid: string,
		patch: ChatStatePatch,
	): Promise<ChatRecord | null> {
		const existing = await this.getChatByJid(agentId, jid)
		const nextName = patch.name ?? existing?.name ?? jid
		const nextUnread = patch.unreadCount ?? existing?.unreadCount ?? 0
		const nextArchived = patch.isArchived ?? existing?.isArchived ?? false
		const nextPinned = patch.isPinned ?? existing?.isPinned ?? false
		let nextPinnedAt: Date | null = existing?.pinnedAt ?? null
		if (patch.isPinned === true && !existing?.isPinned) {
			nextPinnedAt = new Date()
		} else if (patch.isPinned === false) {
			nextPinnedAt = null
		}
		const nextMuteUntil =
			patch.muteUntil !== undefined
				? patch.muteUntil
				: (existing?.muteUntil ?? null)

		await sql`
			INSERT INTO public.chats (
				agent_id, jid, name, unread_count, is_archived, is_pinned, pinned_at, mute_until, last_message_at, updated_at
			)
			VALUES (
				${agentId}, ${jid}, ${nextName}, ${nextUnread}, ${nextArchived}, ${nextPinned}, ${nextPinnedAt}, ${nextMuteUntil}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
			)
			ON CONFLICT (agent_id, jid)
			DO UPDATE SET
				name = EXCLUDED.name,
				unread_count = EXCLUDED.unread_count,
				is_archived = EXCLUDED.is_archived,
				is_pinned = EXCLUDED.is_pinned,
				pinned_at = EXCLUDED.pinned_at,
				mute_until = EXCLUDED.mute_until,
				updated_at = CURRENT_TIMESTAMP;
		`

		return await this.getChatByJid(agentId, jid)
	}

	/**
	 * Fetches paginated messages for a specific chat.
	 */
	public async getMessagesByChat(
		agentId: string,
		jid: string,
		limit = 50,
		offset = 0,
	): Promise<MessageRecord[]> {
		const rows = await sql`
			SELECT id, agent_id as "agentId", jid, from_me as "fromMe", sender, push_name as "pushName", message_type as "messageType", content, status, timestamp
			FROM public.messages
			WHERE agent_id = ${agentId} AND jid = ${jid}
			ORDER BY timestamp DESC
			LIMIT ${limit} OFFSET ${offset}
		`
		const records = (
			rows as unknown as (Omit<MessageRecord, "content"> & {
				content: unknown
			})[]
		).map(normalizeMessageRow)
		return records.reverse()
	}

	/**
	 * Fetches recent messages ordered oldest-to-newest for Baileys chatModify LastMessageList reconciliation.
	 */
	public async getRecentMessagesForChat(
		agentId: string,
		jid: string,
		limit = 5,
	): Promise<MessageRecord[]> {
		const rows = await sql`
			SELECT id, agent_id as "agentId", jid, from_me as "fromMe", sender, push_name as "pushName", message_type as "messageType", content, status, timestamp
			FROM public.messages
			WHERE agent_id = ${agentId} AND jid = ${jid}
			ORDER BY timestamp DESC
			LIMIT ${limit}
		`
		const records = (
			rows as unknown as (Omit<MessageRecord, "content"> & {
				content: unknown
			})[]
		).map(normalizeMessageRow)
		return records.reverse()
	}

	/**
	 * Aggregates top active non-bot senders in a group chat over the last `days` days.
	 */
	public async getGroupTopChatters(
		agentId: string,
		groupJid: string,
		days = 7,
		limit = 10,
	): Promise<{ sender: string; pushName: string | null; count: number }[]> {
		const safeDays = Math.max(1, Math.min(90, Math.floor(days)))
		const safeLimit = Math.max(1, Math.min(25, Math.floor(limit)))
		const since = new Date(Date.now() - safeDays * 86_400_000)

		const rows = await sql`
			SELECT
				sender,
				MAX(push_name) as "pushName",
				COUNT(*)::int as count
			FROM public.messages
			WHERE agent_id = ${agentId}
				AND jid = ${groupJid}
				AND from_me = false
				AND sender IS NOT NULL
				AND sender <> ''
				AND timestamp >= ${since}
			GROUP BY sender
			ORDER BY count DESC
			LIMIT ${safeLimit}
		`
		return (rows as unknown as Record<string, unknown>[]).map((row) => ({
			sender: String(row.sender || ""),
			pushName: row.pushName ? String(row.pushName) : null,
			count: Number(row.count || 0),
		}))
	}

	/**
	 * Reset unread count for a chat.
	 */
	public async markChatAsRead(agentId: string, jid: string): Promise<void> {
		await sql`
			UPDATE public.chats
			SET unread_count = 0, updated_at = CURRENT_TIMESTAMP
			WHERE agent_id = ${agentId} AND jid = ${jid}
		`
	}

	/**
	 * Fetches all unique user contacts (@s.whatsapp.net) for an agent.
	 */
	public async findContactsByAgent(
		agentId: string,
	): Promise<{ jid: string; pushName: string | null; phoneNumber: string }[]> {
		const rows = await sql`
			SELECT DISTINCT ON (c.jid)
				c.jid,
				c.name as "pushName"
			FROM public.chats c
			WHERE c.agent_id = ${agentId} AND c.jid NOT LIKE '%@g.us' AND c.jid != 'status@broadcast'
			ORDER BY c.jid ASC, c.updated_at DESC
		`

		return (rows as unknown as { jid: string; pushName: string | null }[]).map(
			(row) => {
				const digits = (row.jid.split("@")[0] || "").replace(/[^0-9]/g, "")
				return {
					jid: row.jid,
					pushName: row.pushName || null,
					phoneNumber: digits ? `+${digits}` : row.jid,
				}
			},
		)
	}

	/**
	 * Fetches single message by ID.
	 */
	public async getMessageById(
		agentId: string,
		messageId: string,
	): Promise<MessageRecord | null> {
		const rows = await sql`
			SELECT id, agent_id as "agentId", jid, from_me as "fromMe", sender, push_name as "pushName", message_type as "messageType", content, status, timestamp
			FROM public.messages
			WHERE agent_id = ${agentId} AND id = ${messageId}
			LIMIT 1
		`
		if (rows.length === 0) return null
		return normalizeMessageRow(
			rows[0] as unknown as Omit<MessageRecord, "content"> & {
				content: unknown
			},
		)
	}

	/**
	 * Walks backward along `content.quoted.stanzaId` links in PostgreSQL to reconstruct
	 * a reply thread ordered oldest-to-newest, guarding against cycles and oversized chains.
	 */
	public async getReplyChain(
		agentId: string,
		startMessageId: string,
		maxHops = 5,
	): Promise<MessageRecord[]> {
		const safeHops = Math.max(1, Math.min(10, Math.floor(maxHops)))
		const chain: MessageRecord[] = []
		const visited = new Set<string>()
		let currentId: string | undefined = startMessageId.trim()

		while (currentId && chain.length < safeHops && !visited.has(currentId)) {
			visited.add(currentId)
			const msg = await this.getMessageById(agentId, currentId)
			if (!msg) break
			chain.push(msg)

			const quoted = msg.content?.quoted as
				| { stanzaId?: unknown; id?: unknown }
				| undefined
			const nextId =
				typeof quoted?.stanzaId === "string"
					? quoted.stanzaId
					: typeof quoted?.id === "string"
						? quoted.id
						: undefined
			currentId = nextId?.trim() || undefined
		}

		return chain.reverse()
	}

	/**
	 * Merges updated content/status into an existing message record and returns the updated row.
	 */
	public async patchMessageContent(
		agentId: string,
		messageId: string,
		updater: (current: MessageRecord) => {
			messageType?: MessageType
			content: Record<string, unknown>
			status?: MessageDeliveryStatus
		},
	): Promise<MessageRecord | null> {
		const existing = await this.getMessageById(agentId, messageId)
		if (!existing) return null

		const updated = updater(existing)
		const nextType = updated.messageType ?? existing.messageType
		const nextStatus = updated.status ?? existing.status

		await sql`
			UPDATE public.messages
			SET
				message_type = ${nextType},
				content = ${JSON.stringify(updated.content)},
				status = ${nextStatus}
			WHERE agent_id = ${agentId} AND id = ${messageId}
		`

		return {
			...existing,
			messageType: nextType,
			content: updated.content,
			status: nextStatus,
		}
	}

	/**
	 * Adds, updates, or clears a participant emoji reaction inside the target message's JSON content.
	 */
	public async recordReactionOnMessage(
		agentId: string,
		targetMsgId: string,
		reactorJid: string,
		emoji: string,
	): Promise<MessageRecord | null> {
		const cleanReactor = reactorJid.split(":")[0] || reactorJid
		return await this.patchMessageContent(agentId, targetMsgId, (current) => {
			const prevReactions =
				current.content.reactions &&
				typeof current.content.reactions === "object" &&
				!Array.isArray(current.content.reactions)
					? { ...(current.content.reactions as Record<string, string>) }
					: {}

			if (!emoji) {
				delete prevReactions[cleanReactor]
			} else {
				prevReactions[cleanReactor] = emoji
			}

			return {
				content: {
					...current.content,
					reactions: prevReactions,
				},
			}
		})
	}
}

export const messageRepository = MessageRepository.getInstance()
