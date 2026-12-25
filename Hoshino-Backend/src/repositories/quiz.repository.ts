import { sql } from "@utils/db"

export const QUIZ_DAILY_LIMIT = 3
export const QUIZ_REWARD_PYROXENES = 60
const WIB_OFFSET_MS = 7 * 60 * 60 * 1000
const RESET_HOUR_WIB = 6

/**
 * Computes the logical `YYYY-MM-DD` quiz day key using a 06:00 WIB daily reset boundary.
 */
export function getWibQuizDayKey(now = new Date()): string {
	const shifted = new Date(
		now.getTime() + WIB_OFFSET_MS - RESET_HOUR_WIB * 60 * 60 * 1000,
	)
	return shifted.toISOString().slice(0, 10)
}

export class QuizRepository {
	/**
	 * Returns how many quiz attempts the Sensei has already used in the current 06:00 WIB day.
	 */
	public async getDailyPlaysUsed(
		agentId: string,
		userJid: string,
		dayKey = getWibQuizDayKey(),
	): Promise<number> {
		const rows = await sql`
			SELECT plays_used as "playsUsed"
			FROM public.sensei_quiz_daily
			WHERE agent_id = ${agentId} AND user_jid = ${userJid} AND day_key = ${dayKey}
			LIMIT 1
		`
		const row = (rows as unknown as { playsUsed?: number }[])[0]
		return Number(row?.playsUsed ?? 0)
	}

	/**
	 * Atomically consumes one daily quiz play if the Sensei is below `QUIZ_DAILY_LIMIT`.
	 */
	public async consumeDailyPlay(
		agentId: string,
		userJid: string,
		dayKey = getWibQuizDayKey(),
	): Promise<{ allowed: boolean; playsUsed: number; remaining: number }> {
		const rows = await sql`
			INSERT INTO public.sensei_quiz_daily (agent_id, user_jid, day_key, plays_used, updated_at)
			VALUES (${agentId}, ${userJid}, ${dayKey}, 1, CURRENT_TIMESTAMP)
			ON CONFLICT (agent_id, user_jid, day_key)
			DO UPDATE SET
				plays_used = public.sensei_quiz_daily.plays_used + 1,
				updated_at = CURRENT_TIMESTAMP
			WHERE public.sensei_quiz_daily.plays_used < ${QUIZ_DAILY_LIMIT}
			RETURNING plays_used as "playsUsed"
		`
		const row = (rows as unknown as { playsUsed?: number }[])[0]
		if (!row) {
			return {
				allowed: false,
				playsUsed: QUIZ_DAILY_LIMIT,
				remaining: 0,
			}
		}
		const used = Number(row.playsUsed ?? 1)
		return {
			allowed: true,
			playsUsed: used,
			remaining: Math.max(0, QUIZ_DAILY_LIMIT - used),
		}
	}
}

export const quizRepository = new QuizRepository()
