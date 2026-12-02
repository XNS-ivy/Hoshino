import { sql } from "@utils/db"
import { commandRepository } from "./command.repository"

export interface ReminderRecord {
	id: number
	agentId: string
	chatJid: string
	creatorJid: string
	message: string
	remindAt: Date
	status: "pending" | "sent" | "cancelled"
	createdAt: Date
	sentAt: Date | null
}

export interface AfkRecord {
	agentId: string
	userJid: string
	reason: string | null
	since: Date
}

export interface GroupNoteRecord {
	agentId: string
	jid: string
	noteKey: string
	content: string
	updatedBy: string | null
	createdAt: Date
	updatedAt: Date
}

/**
 * Normalizes a group note key into safe lowercase alphanumeric/hyphen slug (max 64 chars).
 */
export function normalizeNoteKey(rawKey: string): string {
	return rawKey
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9_-]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 64)
}

export class ProductivityRepository {
	private static instance: ProductivityRepository

	private constructor() {}

	public static getInstance(): ProductivityRepository {
		if (!ProductivityRepository.instance) {
			ProductivityRepository.instance = new ProductivityRepository()
		}
		return ProductivityRepository.instance
	}

	// ──────────────────────────────────────────
	// Persistent Reminders
	// ──────────────────────────────────────────

	public async createReminder(params: {
		agentId: string
		chatJid: string
		creatorJid: string
		message: string
		remindAt: Date
	}): Promise<ReminderRecord> {
		const cleanCreator = commandRepository.normalizeJid(params.creatorJid)
		const rows = await sql`
			INSERT INTO public.agent_reminders (
				agent_id, chat_jid, creator_jid, message, remind_at, status
			)
			VALUES (
				${params.agentId}, ${params.chatJid}, ${cleanCreator || params.creatorJid},
				${params.message.trim().slice(0, 1000)}, ${params.remindAt}, 'pending'
			)
			RETURNING
				id,
				agent_id as "agentId",
				chat_jid as "chatJid",
				creator_jid as "creatorJid",
				message,
				remind_at as "remindAt",
				status,
				created_at as "createdAt",
				sent_at as "sentAt"
		`
		const created = rows[0] as unknown as ReminderRecord | undefined
		if (!created) {
			throw new Error("Failed inserting reminder record")
		}
		return created
	}

	public async listPendingReminders(
		agentId: string,
		chatJid: string,
	): Promise<ReminderRecord[]> {
		const rows = await sql`
			SELECT
				id,
				agent_id as "agentId",
				chat_jid as "chatJid",
				creator_jid as "creatorJid",
				message,
				remind_at as "remindAt",
				status,
				created_at as "createdAt",
				sent_at as "sentAt"
			FROM public.agent_reminders
			WHERE agent_id = ${agentId} AND chat_jid = ${chatJid} AND status = 'pending'
			ORDER BY remind_at ASC
			LIMIT 30
		`
		return rows as unknown as ReminderRecord[]
	}

	public async cancelReminder(
		agentId: string,
		reminderId: number,
		creatorIdentities: string[],
		allowAdminOverride = false,
	): Promise<boolean> {
		const cleanIdentities =
			commandRepository.expandUserJidVariants(creatorIdentities)

		if (allowAdminOverride || cleanIdentities.length === 0) {
			const rows = await sql`
				UPDATE public.agent_reminders
				SET status = 'cancelled'
				WHERE id = ${reminderId} AND agent_id = ${agentId} AND status = 'pending'
				RETURNING id
			`
			return rows.length > 0
		}

		const rows = await sql`
			UPDATE public.agent_reminders
			SET status = 'cancelled'
			WHERE id = ${reminderId}
			  AND agent_id = ${agentId}
			  AND status = 'pending'
			  AND creator_jid IN ${sql(cleanIdentities)}
			RETURNING id
		`
		return rows.length > 0
	}

	/**
	 * Atomically claims due pending reminders for currently connected agents so concurrent ticks cannot duplicate alerts.
	 */
	public async claimDueReminders(
		activeAgentIds: string[],
		limit = 25,
	): Promise<ReminderRecord[]> {
		if (activeAgentIds.length === 0) return []

		const rows = await sql`
			WITH due AS (
				SELECT id
				FROM public.agent_reminders
				WHERE status = 'pending'
				  AND remind_at <= CURRENT_TIMESTAMP
				  AND agent_id IN ${sql(activeAgentIds)}
				ORDER BY remind_at ASC
				LIMIT ${limit}
				FOR UPDATE SKIP LOCKED
			)
			UPDATE public.agent_reminders r
			SET status = 'sent', sent_at = CURRENT_TIMESTAMP
			FROM due
			WHERE r.id = due.id
			RETURNING
				r.id,
				r.agent_id as "agentId",
				r.chat_jid as "chatJid",
				r.creator_jid as "creatorJid",
				r.message,
				r.remind_at as "remindAt",
				r.status,
				r.created_at as "createdAt",
				r.sent_at as "sentAt"
		`
		return rows as unknown as ReminderRecord[]
	}

	// ──────────────────────────────────────────
	// Persistent AFK Mode
	// ──────────────────────────────────────────

	public async setAfk(
		agentId: string,
		identities: string | string[],
		reason?: string | null,
	): Promise<void> {
		const jids = commandRepository.normalizeJidList(identities)
		if (jids.length === 0) return
		const cleanReason = reason?.trim().slice(0, 300) || null

		await sql.begin(async (tx) => {
			for (const jid of jids) {
				await tx`
					INSERT INTO public.agent_afk (agent_id, user_jid, reason, since)
					VALUES (${agentId}, ${jid}, ${cleanReason}, CURRENT_TIMESTAMP)
					ON CONFLICT (agent_id, user_jid)
					DO UPDATE SET reason = EXCLUDED.reason, since = CURRENT_TIMESTAMP
				`
			}
		})
	}

	public async getAfkForIdentities(
		agentId: string,
		identities: string | string[],
	): Promise<AfkRecord | null> {
		const expanded = commandRepository.expandUserJidVariants(identities)
		if (expanded.length === 0) return null

		const rows = await sql`
			SELECT
				agent_id as "agentId",
				user_jid as "userJid",
				reason,
				since
			FROM public.agent_afk
			WHERE agent_id = ${agentId} AND user_jid IN ${sql(expanded)}
			ORDER BY since DESC
			LIMIT 1
		`
		return (rows[0] as unknown as AfkRecord) || null
	}

	public async clearAfkForIdentities(
		agentId: string,
		identities: string | string[],
	): Promise<AfkRecord | null> {
		const expanded = commandRepository.expandUserJidVariants(identities)
		if (expanded.length === 0) return null

		const rows = await sql`
			DELETE FROM public.agent_afk
			WHERE agent_id = ${agentId} AND user_jid IN ${sql(expanded)}
			RETURNING
				agent_id as "agentId",
				user_jid as "userJid",
				reason,
				since
		`
		return (rows[0] as unknown as AfkRecord) || null
	}

	// ──────────────────────────────────────────
	// Group Notes / FAQ Repository
	// ──────────────────────────────────────────

	public async upsertGroupNote(params: {
		agentId: string
		jid: string
		noteKey: string
		content: string
		updatedBy?: string | null
	}): Promise<GroupNoteRecord> {
		const cleanKey = normalizeNoteKey(params.noteKey)
		if (!cleanKey) {
			throw new Error("Invalid note name. Use letters, numbers, or hyphens.")
		}
		const cleanContent = params.content.trim().slice(0, 3500)
		if (!cleanContent) {
			throw new Error("Note content cannot be empty.")
		}

		const rows = await sql`
			INSERT INTO public.agent_group_notes (
				agent_id, jid, note_key, content, updated_by, created_at, updated_at
			)
			VALUES (
				${params.agentId}, ${params.jid}, ${cleanKey},
				${cleanContent}, ${params.updatedBy || null}, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP
			)
			ON CONFLICT (agent_id, jid, note_key)
			DO UPDATE SET
				content = EXCLUDED.content,
				updated_by = EXCLUDED.updated_by,
				updated_at = CURRENT_TIMESTAMP
			RETURNING
				agent_id as "agentId",
				jid,
				note_key as "noteKey",
				content,
				updated_by as "updatedBy",
				created_at as "createdAt",
				updated_at as "updatedAt"
		`
		const saved = rows[0] as unknown as GroupNoteRecord | undefined
		if (!saved) {
			throw new Error("Failed saving group note")
		}
		return saved
	}

	public async getGroupNote(
		agentId: string,
		jid: string,
		noteKey: string,
	): Promise<GroupNoteRecord | null> {
		const cleanKey = normalizeNoteKey(noteKey)
		if (!cleanKey) return null

		const rows = await sql`
			SELECT
				agent_id as "agentId",
				jid,
				note_key as "noteKey",
				content,
				updated_by as "updatedBy",
				created_at as "createdAt",
				updated_at as "updatedAt"
			FROM public.agent_group_notes
			WHERE agent_id = ${agentId} AND jid = ${jid} AND note_key = ${cleanKey}
			LIMIT 1
		`
		return (rows[0] as unknown as GroupNoteRecord) || null
	}

	public async listGroupNotes(
		agentId: string,
		jid: string,
	): Promise<GroupNoteRecord[]> {
		const rows = await sql`
			SELECT
				agent_id as "agentId",
				jid,
				note_key as "noteKey",
				content,
				updated_by as "updatedBy",
				created_at as "createdAt",
				updated_at as "updatedAt"
			FROM public.agent_group_notes
			WHERE agent_id = ${agentId} AND jid = ${jid}
			ORDER BY note_key ASC
			LIMIT 50
		`
		return rows as unknown as GroupNoteRecord[]
	}

	public async deleteGroupNote(
		agentId: string,
		jid: string,
		noteKey: string,
	): Promise<boolean> {
		const cleanKey = normalizeNoteKey(noteKey)
		if (!cleanKey) return false

		const rows = await sql`
			DELETE FROM public.agent_group_notes
			WHERE agent_id = ${agentId} AND jid = ${jid} AND note_key = ${cleanKey}
			RETURNING note_key
		`
		return rows.length > 0
	}
}

export const productivityRepository = ProductivityRepository.getInstance()
