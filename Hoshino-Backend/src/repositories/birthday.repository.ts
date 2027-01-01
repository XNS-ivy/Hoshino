import { sql } from "@utils/db"
import { gachaRepository } from "./gacha.repository"

export type BirthdayClaimSource = "button" | "command" | "manual_wish"

export interface EnabledBirthdayGroup {
	agentId: string
	jid: string
	customPrefix: string | null
}

export interface OwnedBirthdayVariant {
	studentId: number
	studentName: string
	starGrade: number
}

export interface BirthdayClaimAttemptResult {
	status: "awarded" | "already_claimed"
	rewardPyroxenes: number
	newBalance: number
}

/**
 * Owns all PostgreSQL persistence for student birthday announcement dispatch slots
 * and atomic per-user daily birthday Pyroxene claims.
 */
export class BirthdayRepository {
	private static instance: BirthdayRepository

	private constructor() {}

	public static getInstance(): BirthdayRepository {
		if (!BirthdayRepository.instance) {
			BirthdayRepository.instance = new BirthdayRepository()
		}
		return BirthdayRepository.instance
	}

	/**
	 * Lists all WhatsApp groups across the provided connected agents where both
	 * `bot_enabled` and `birthday_announce_enabled` are active.
	 */
	public async getEnabledBirthdayGroups(
		agentIds: readonly string[],
	): Promise<EnabledBirthdayGroup[]> {
		if (agentIds.length === 0) return []
		const rows = await sql`
			SELECT
				agent_id as "agentId",
				jid,
				custom_prefix as "customPrefix"
			FROM public.agent_group_settings
			WHERE agent_id IN ${sql([...agentIds])}
				AND jid LIKE '%@g.us'
				AND COALESCE(bot_enabled, false) = true
				AND COALESCE(birthday_announce_enabled, false) = true
			ORDER BY agent_id ASC, jid ASC
		`
		return rows as unknown as EnabledBirthdayGroup[]
	}

	/**
	 * Atomically reserves a `(agent, group, day, slotHour)` announcement slot so restarts
	 * or concurrent scheduler ticks never double-broadcast the same birthday announcement.
	 */
	public async tryClaimAnnouncementSlot(params: {
		agentId: string
		groupJid: string
		dayKey: string
		slotHour: number
		characterKeys: readonly string[]
	}): Promise<boolean> {
		const { agentId, groupJid, dayKey, slotHour, characterKeys } = params
		const keysLiteral = `{${characterKeys
			.map((k) => `"${String(k).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`)
			.join(",")}}`
		const rows = await sql`
			INSERT INTO public.student_birthday_announcements (
				agent_id, group_jid, day_key, slot_hour, character_keys, sent_at
			)
			VALUES (
				${agentId}, ${groupJid}, ${dayKey}, ${slotHour}, ${keysLiteral}::text[], CURRENT_TIMESTAMP
			)
			ON CONFLICT (agent_id, group_jid, day_key, slot_hour) DO NOTHING
			RETURNING 1 as "claimed"
		`
		return rows.length > 0
	}

	/**
	 * Releases a previously reserved announcement slot when sending fails so the next
	 * scheduler tick inside the grace window can retry cleanly.
	 */
	public async releaseAnnouncementSlot(
		agentId: string,
		groupJid: string,
		dayKey: string,
		slotHour: number,
	): Promise<void> {
		await sql`
			DELETE FROM public.student_birthday_announcements
			WHERE agent_id = ${agentId}
				AND group_jid = ${groupJid}
				AND day_key = ${dayKey}
				AND slot_hour = ${slotHour}
		`
	}

	/**
	 * Attaches the delivered WhatsApp message ID onto a dispatched announcement slot row.
	 */
	public async recordAnnouncementMessageId(
		agentId: string,
		groupJid: string,
		dayKey: string,
		slotHour: number,
		messageId: string,
	): Promise<void> {
		await sql`
			UPDATE public.student_birthday_announcements
			SET message_id = ${messageId}
			WHERE agent_id = ${agentId}
				AND group_jid = ${groupJid}
				AND day_key = ${dayKey}
				AND slot_hour = ${slotHour}
		`
	}

	/**
	 * Checks whether the Sensei owns any variant (base or alt outfit) of a birthday character.
	 */
	public async findOwnedVariant(
		agentId: string,
		userJid: string,
		variantIds: readonly number[],
	): Promise<OwnedBirthdayVariant | null> {
		if (variantIds.length === 0) return null
		const safeJid = await gachaRepository.resolveUserJid(agentId, userJid)
		const rows = await sql`
			SELECT
				student_id as "studentId",
				student_name as "studentName",
				star_grade as "starGrade"
			FROM public.sensei_students
			WHERE agent_id = ${agentId}
				AND user_jid = ${safeJid}
				AND student_id IN ${sql([...variantIds])}
			ORDER BY star_grade DESC, student_id ASC
			LIMIT 1
		`
		return (rows[0] as unknown as OwnedBirthdayVariant) ?? null
	}

	/**
	 * Checks whether the Sensei has already claimed the birthday reward for a character today.
	 */
	public async hasClaimedToday(
		agentId: string,
		userJid: string,
		characterKey: string,
		dayKey: string,
	): Promise<boolean> {
		const safeJid = await gachaRepository.resolveUserJid(agentId, userJid)
		const rows = await sql`
			SELECT 1 as "exists"
			FROM public.student_birthday_claims
			WHERE agent_id = ${agentId}
				AND user_jid = ${safeJid}
				AND character_key = ${characterKey}
				AND day_key = ${dayKey}
			LIMIT 1
		`
		return rows.length > 0
	}

	/**
	 * Atomically records a daily birthday claim and grants Pyroxenes exactly once per
	 * `(agentId, canonicalUserJid, characterKey, dayKey)` across all slots and groups.
	 */
	public async tryClaimBirthdayReward(params: {
		agentId: string
		userJid: string
		characterKey: string
		dayKey: string
		groupJid: string
		matchedStudentId: number
		rewardPyroxenes: number
		claimSource: BirthdayClaimSource
	}): Promise<BirthdayClaimAttemptResult> {
		const {
			agentId,
			userJid,
			characterKey,
			dayKey,
			groupJid,
			matchedStudentId,
			rewardPyroxenes,
			claimSource,
		} = params
		const safeJid = await gachaRepository.resolveUserJid(agentId, userJid)
		const safeReward = Math.max(0, Math.floor(rewardPyroxenes))

		const inserted = await sql`
			INSERT INTO public.student_birthday_claims (
				agent_id, user_jid, character_key, day_key, group_jid,
				matched_student_id, reward_pyroxenes, claim_source, claimed_at
			)
			VALUES (
				${agentId}, ${safeJid}, ${characterKey}, ${dayKey}, ${groupJid},
				${matchedStudentId}, ${safeReward}, ${claimSource}, CURRENT_TIMESTAMP
			)
			ON CONFLICT (agent_id, user_jid, character_key, day_key) DO NOTHING
			RETURNING 1 as "claimed"
		`

		if (inserted.length === 0) {
			const profile = await gachaRepository.getOrCreateProfile(agentId, safeJid)
			return {
				status: "already_claimed",
				rewardPyroxenes: 0,
				newBalance: profile.pyroxenes,
			}
		}

		const updated = await gachaRepository.addPyroxenes(
			agentId,
			safeJid,
			safeReward,
		)
		return {
			status: "awarded",
			rewardPyroxenes: safeReward,
			newBalance: updated.pyroxenes,
		}
	}
}

export const birthdayRepository = BirthdayRepository.getInstance()
