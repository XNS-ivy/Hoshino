import { sql } from "@utils/db"

export interface GroupWarningRecord {
	agentId: string
	groupJid: string
	userJid: string
	warnCount: number
	reasons: string[]
	updatedAt: Date
}

function normalizeReasons(raw: unknown): string[] {
	if (Array.isArray(raw)) {
		return raw.filter((item): item is string => typeof item === "string")
	}
	if (typeof raw === "string") {
		try {
			const parsed = JSON.parse(raw)
			if (Array.isArray(parsed)) {
				return parsed.filter((item): item is string => typeof item === "string")
			}
		} catch {
			return []
		}
	}
	return []
}

function normalizeWarningRow(row: Record<string, unknown>): GroupWarningRecord {
	return {
		agentId: String(row.agentId || ""),
		groupJid: String(row.groupJid || ""),
		userJid: String(row.userJid || ""),
		warnCount: Number(row.warnCount || 0),
		reasons: normalizeReasons(row.reasons),
		updatedAt:
			row.updatedAt instanceof Date
				? row.updatedAt
				: new Date(String(row.updatedAt || Date.now())),
	}
}

export const MAX_STORED_WARN_REASONS = 10

export class WarningRepository {
	/**
	 * Atomically increments a member's warning count in a group and keeps the latest 10 reasons.
	 */
	public async addWarning(
		agentId: string,
		groupJid: string,
		userJid: string,
		reason?: string,
	): Promise<GroupWarningRecord> {
		const trimmedReason = reason?.trim().slice(0, 200) || ""
		const initialReasons = trimmedReason ? [trimmedReason] : []
		const existing = await this.getWarning(agentId, groupJid, userJid)
		const nextReasons = existing
			? [...existing.reasons, ...(trimmedReason ? [trimmedReason] : [])].slice(
					-MAX_STORED_WARN_REASONS,
				)
			: initialReasons
		const reasonsJson = JSON.stringify(nextReasons)

		const rows = await sql`
			INSERT INTO public.group_warnings (agent_id, group_jid, user_jid, warn_count, reasons, updated_at)
			VALUES (${agentId}, ${groupJid}, ${userJid}, 1, ${reasonsJson}::jsonb, CURRENT_TIMESTAMP)
			ON CONFLICT (agent_id, group_jid, user_jid)
			DO UPDATE SET
				warn_count = public.group_warnings.warn_count + 1,
				reasons = ${reasonsJson}::jsonb,
				updated_at = CURRENT_TIMESTAMP
			RETURNING
				agent_id as "agentId",
				group_jid as "groupJid",
				user_jid as "userJid",
				warn_count as "warnCount",
				reasons,
				updated_at as "updatedAt"
		`
		const row = (rows as unknown as Record<string, unknown>[])[0]
		if (!row) {
			return {
				agentId,
				groupJid,
				userJid,
				warnCount: 1,
				reasons: nextReasons,
				updatedAt: new Date(),
			}
		}
		return normalizeWarningRow(row)
	}

	/**
	 * Returns a member's warning record in a group, or `null` when none exists.
	 */
	public async getWarning(
		agentId: string,
		groupJid: string,
		userJid: string,
	): Promise<GroupWarningRecord | null> {
		const rows = await sql`
			SELECT
				agent_id as "agentId",
				group_jid as "groupJid",
				user_jid as "userJid",
				warn_count as "warnCount",
				reasons,
				updated_at as "updatedAt"
			FROM public.group_warnings
			WHERE agent_id = ${agentId} AND group_jid = ${groupJid} AND user_jid = ${userJid}
			LIMIT 1
		`
		const row = (rows as unknown as Record<string, unknown>[])[0]
		return row ? normalizeWarningRow(row) : null
	}

	/**
	 * Clears all warning strikes for a member in a group. Returns `true` if a row was deleted.
	 */
	public async resetWarning(
		agentId: string,
		groupJid: string,
		userJid: string,
	): Promise<boolean> {
		const rows = await sql`
			DELETE FROM public.group_warnings
			WHERE agent_id = ${agentId} AND group_jid = ${groupJid} AND user_jid = ${userJid}
			RETURNING user_jid as "userJid"
		`
		return (rows as unknown[]).length > 0
	}

	/**
	 * Lists the most-warned members in a group ordered descending by strike count.
	 */
	public async listGroupWarnings(
		agentId: string,
		groupJid: string,
		limit = 20,
	): Promise<GroupWarningRecord[]> {
		const rows = await sql`
			SELECT
				agent_id as "agentId",
				group_jid as "groupJid",
				user_jid as "userJid",
				warn_count as "warnCount",
				reasons,
				updated_at as "updatedAt"
			FROM public.group_warnings
			WHERE agent_id = ${agentId} AND group_jid = ${groupJid}
			ORDER BY warn_count DESC, updated_at DESC
			LIMIT ${limit}
		`
		return (rows as unknown as Record<string, unknown>[]).map(
			normalizeWarningRow,
		)
	}
}

export const warningRepository = new WarningRepository()
