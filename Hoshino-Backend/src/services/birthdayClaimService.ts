import { agentRepository } from "@repositories/agent.repository"
import {
	type BirthdayClaimSource,
	birthdayRepository,
} from "@repositories/birthday.repository"
import { gachaRepository } from "@repositories/gacha.repository"
import {
	type BirthdayCharacterGroup,
	detectBirthdayWish,
	formatStudentNameList,
	getBirthdayCharactersForDate,
	getZonedDateParts,
	hasBirthdayWishKeyword,
} from "@utils/birthdayHelper"
import { logger } from "@utils/logger"
import { getSchaleStudents } from "@utils/schaledb"
import type { WAMessage, WASocket } from "baileys"
import { resolveUserIdentities } from "./contextBuilder"

export interface ClaimBatchEntry {
	character: BirthdayCharacterGroup
	outcome: "awarded" | "already_claimed" | "not_owned"
	rewardPyroxenes: number
	newBalance?: number
}

export interface ClaimBatchResult {
	entries: ClaimBatchEntry[]
	totalAwarded: number
	latestBalance: number | null
	dayKey: string
	rewardPerStudent: number
}

/**
 * Resolves today's birthday character list and ISO day key in the agent's configured timezone.
 */
export async function getTodayBirthdaySnapshot(
	agentId: string,
	now = new Date(),
): Promise<{
	timeZone: string
	dayKey: string
	month: number
	day: number
	year: number
	hour: number
	minute: number
	characters: BirthdayCharacterGroup[]
}> {
	const agent = await agentRepository.findAgentById(agentId)
	const timeZone = agent?.aiTimezone || "Asia/Jakarta"
	const zoned = getZonedDateParts(now, timeZone)
	const students = await getSchaleStudents()
	const characters = getBirthdayCharactersForDate(
		students,
		zoned.month,
		zoned.day,
	)
	return {
		timeZone,
		...zoned,
		characters,
	}
}

/**
 * Executes atomic ownership-verified birthday Pyroxene claims for 1 or more birthday students.
 * Shared across interactive quick-reply button taps, `.birthdayclaim` command, and passive chat wishes.
 */
export async function claimBirthdayCharacters(params: {
	agentId: string
	senseiJid: string
	groupJid: string
	dayKey: string
	characters: readonly BirthdayCharacterGroup[]
	claimSource: BirthdayClaimSource
}): Promise<ClaimBatchResult> {
	const { agentId, senseiJid, groupJid, dayKey, characters, claimSource } =
		params
	const baSettings = await gachaRepository.getBlueArchiveSettings(agentId)
	const rewardPerStudent = Math.max(
		0,
		Math.floor(baSettings.birthdayRewardPyroxenes ?? 600),
	)

	const entries: ClaimBatchEntry[] = []
	let totalAwarded = 0
	let latestBalance: number | null = null

	for (const character of characters) {
		const owned = await birthdayRepository.findOwnedVariant(
			agentId,
			senseiJid,
			character.variantIds,
		)
		if (!owned) {
			entries.push({
				character,
				outcome: "not_owned",
				rewardPyroxenes: 0,
			})
			continue
		}

		const attempt = await birthdayRepository.tryClaimBirthdayReward({
			agentId,
			userJid: senseiJid,
			characterKey: character.characterKey,
			dayKey,
			groupJid,
			matchedStudentId: owned.studentId,
			rewardPyroxenes: rewardPerStudent,
			claimSource,
		})

		if (attempt.status === "awarded") {
			totalAwarded += attempt.rewardPyroxenes
			latestBalance = attempt.newBalance
			entries.push({
				character,
				outcome: "awarded",
				rewardPyroxenes: attempt.rewardPyroxenes,
				newBalance: attempt.newBalance,
			})
		} else {
			latestBalance = attempt.newBalance
			entries.push({
				character,
				outcome: "already_claimed",
				rewardPyroxenes: 0,
				newBalance: attempt.newBalance,
			})
		}
	}

	return {
		entries,
		totalAwarded,
		latestBalance,
		dayKey,
		rewardPerStudent,
	}
}

/**
 * Formats a concise, celebratory reply summarizing 1 or multiple birthday claim outcomes.
 */
export function formatBirthdayClaimReply(
	result: ClaimBatchResult,
	prefix: string,
): string {
	const awarded = result.entries.filter((e) => e.outcome === "awarded")
	const already = result.entries.filter((e) => e.outcome === "already_claimed")
	const notOwned = result.entries.filter((e) => e.outcome === "not_owned")

	const lines: string[] = []

	if (awarded.length > 0) {
		const names = formatStudentNameList(awarded.map((e) => e.character))
		lines.push(
			`🎂 *HAPPY BIRTHDAY, ${names.toUpperCase()}!*`,
			`🎁 Thank you for celebrating! You claimed *+${result.totalAwarded.toLocaleString("en-US")} Pyroxenes* 💎` +
				(awarded.length > 1
					? ` (${awarded.length} × ${result.rewardPerStudent.toLocaleString("en-US")})`
					: ""),
		)
		if (result.latestBalance !== null) {
			lines.push(
				`💼 *Current Balance:* ${result.latestBalance.toLocaleString("en-US")} Pyroxenes`,
			)
		}
	}

	if (already.length > 0) {
		const names = formatStudentNameList(already.map((e) => e.character))
		if (lines.length > 0) lines.push("")
		lines.push(
			`⏳ *Already Claimed Today:* You already collected the birthday gift for *${names}* today (limit *1× per student per day* across 06:00, 12:00 & 18:00).`,
		)
	}

	if (notOwned.length > 0) {
		const names = formatStudentNameList(notOwned.map((e) => e.character))
		if (lines.length > 0) lines.push("")
		lines.push(
			`🔒 *Not Recruited Yet:* You don't own *${names}* yet. Try *${prefix}gacha* to recruit them first!`,
		)
	}

	return lines.join("\n")
}

/**
 * Lightweight passive listener invoked from `commandLoader` on non-prefix group messages.
 * Fast-exits with a single regex test before touching SchaleDB or PostgreSQL.
 */
export async function maybeHandlePassiveBirthdayWish(params: {
	agentId: string
	sock: WASocket
	rawMsg: WAMessage
	jid: string
	isGroup: boolean
	isFromBot: boolean
	senderIdentities: readonly string[]
	birthdayAnnounceEnabled?: boolean
	activePrefix: string
	body: string
}): Promise<void> {
	const {
		agentId,
		sock,
		rawMsg,
		jid,
		isGroup,
		isFromBot,
		senderIdentities,
		birthdayAnnounceEnabled,
		activePrefix,
		body,
	} = params

	if (!isGroup || isFromBot || !birthdayAnnounceEnabled) return
	if (!hasBirthdayWishKeyword(body)) return

	try {
		const snapshot = await getTodayBirthdaySnapshot(agentId)
		if (snapshot.characters.length === 0) return

		const matched = detectBirthdayWish(body, snapshot.characters)
		if (matched.length === 0) return

		const resolvedIds = await resolveUserIdentities(
			sock,
			[...senderIdentities],
			null,
			false,
		)
		const primaryIdentity =
			resolvedIds.find((id) => id.endsWith("@s.whatsapp.net")) ??
			resolvedIds[0] ??
			senderIdentities[0]
		if (!primaryIdentity) return

		const result = await claimBirthdayCharacters({
			agentId,
			senseiJid: primaryIdentity,
			groupJid: jid,
			dayKey: snapshot.dayKey,
			characters: matched,
			claimSource: "manual_wish",
		})

		const replyText = formatBirthdayClaimReply(result, activePrefix)
		if (!replyText) return

		await sock.sendMessage(jid, { text: replyText }, { quoted: rawMsg })
	} catch (err) {
		logger.warn(
			"/services/birthdayClaimService.ts",
			`[${agentId}] Passive birthday wish handler failed in ${jid}: ${err}`,
		)
	}
}
