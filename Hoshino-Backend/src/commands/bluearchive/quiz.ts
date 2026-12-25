import type { CommandContext, ICommand } from "@customTypes/command"
import { gachaRepository } from "@repositories/gacha.repository"
import {
	QUIZ_DAILY_LIMIT,
	QUIZ_REWARD_PYROXENES,
	quizRepository,
} from "@repositories/quiz.repository"
import { logger } from "@utils/logger"
import {
	fetchSchaleImageBuffer,
	formatArmorType,
	formatBulletType,
	getSchaleStudents,
	getStudentImageUrl,
	type SchaleStudent,
} from "@utils/schaledb"
import { resolveCanonicalSensei } from "./upgrade"

const QUIZ_TIMEOUT_MS = 90_000

interface ActiveQuizSession {
	student: SchaleStudent
	expiresAt: number
	playsUsed: number
}

const activeQuizSessions = new Map<string, ActiveQuizSession>()

function sessionKey(
	agentId: string,
	chatJid: string,
	senseiJid: string,
): string {
	return `${agentId}:${chatJid}:${senseiJid}`
}

/**
 * Masks a student's name into a fair hangman-style hint (reveals first letter of each word).
 */
export function maskStudentName(name: string): string {
	return name
		.trim()
		.split(/\s+/)
		.map((part) => {
			if (part.length <= 2) return part[0] ? `${part[0]}_` : part
			return `${part[0]}${"_".repeat(Math.min(part.length - 1, 6))}`
		})
		.join(" ")
}

function normalizeAnswer(raw: string): string {
	return raw
		.toLowerCase()
		.replace(/\([^)]*\)/g, "")
		.replace(/[^a-z0-9]+/g, " ")
		.trim()
}

/**
 * Matches a user's guess against the student's full name, base name (without alt suffix), or surname/given name.
 */
export function isQuizAnswerCorrect(
	guess: string,
	student: Pick<SchaleStudent, "Name" | "FamilyName" | "PersonalName">,
): boolean {
	const cleanedGuess = normalizeAnswer(guess)
	if (cleanedGuess.length < 2) return false

	const candidates = new Set<string>()
	const full = normalizeAnswer(student.Name)
	if (full) candidates.add(full)

	for (const part of full.split(" ")) {
		if (part.length >= 3) candidates.add(part)
	}
	if (student.PersonalName) {
		const personal = normalizeAnswer(student.PersonalName)
		if (personal.length >= 2) candidates.add(personal)
	}
	if (student.FamilyName) {
		const family = normalizeAnswer(student.FamilyName)
		if (family.length >= 3) candidates.add(family)
	}

	return candidates.has(cleanedGuess)
}

const command: ICommand = {
	name: ["quiz", "tebakstudent", "baquiz"],
	category: "bluearchive",
	description: `Guess the Blue Archive student (limit ${QUIZ_DAILY_LIMIT}x/day, +${QUIZ_REWARD_PYROXENES} Pyroxenes per correct answer)`,
	usage: ["quiz", "quiz <student name>"],
	textOnly: true,
	execute: async (args: string[], ctx: CommandContext) => {
		try {
			const { canonicalJid: senseiJid } = await resolveCanonicalSensei(ctx)
			const key = sessionKey(ctx.agentId, ctx.jid, senseiJid)
			const guess = args.join(" ").trim()
			const now = Date.now()
			const existing = activeQuizSessions.get(key)

			if (existing && existing.expiresAt <= now) {
				activeQuizSessions.delete(key)
			}

			const active = activeQuizSessions.get(key)

			// Answer mode when user provides text and has an active question
			if (guess && active) {
				activeQuizSessions.delete(key)
				if (isQuizAnswerCorrect(guess, active.student)) {
					const updated = await gachaRepository.addPyroxenes(
						ctx.agentId,
						senseiJid,
						QUIZ_REWARD_PYROXENES,
					)
					await ctx.reply(
						`🎉 *CORRECT!* The student is *${active.student.Name}* (${active.student.School}).\n\n` +
							`🎁 *Reward:* +${QUIZ_REWARD_PYROXENES} Pyroxenes 💎\n` +
							`💼 *Current Balance:* ${updated.pyroxenes.toLocaleString("en-US")} Pyroxenes\n` +
							`🎯 *Daily Quiz Used:* ${active.playsUsed}/${QUIZ_DAILY_LIMIT}`,
					)
				} else {
					await ctx.reply(
						`❌ *Wrong Answer!* The student was *${active.student.Name}* (${active.student.School}).\n` +
							`🎯 *Daily Quiz Used:* ${active.playsUsed}/${QUIZ_DAILY_LIMIT}`,
					)
				}
				return
			}

			// If an active quiz is still waiting for an answer
			if (active && !guess) {
				const secsLeft = Math.max(1, Math.ceil((active.expiresAt - now) / 1000))
				await ctx.reply(
					`⏳ You already have an active quiz! (${secsLeft}s left)\n` +
						`Reply with *${ctx.prefix}quiz <student name>* to answer.`,
				)
				return
			}

			// Start a new quiz (enforce 3x/day limit atomically)
			const play = await quizRepository.consumeDailyPlay(ctx.agentId, senseiJid)
			if (!play.allowed) {
				await ctx.reply(
					`⏳ *Daily Blue Archive Quiz Limit Reached (${QUIZ_DAILY_LIMIT}/${QUIZ_DAILY_LIMIT})!*\n\n` +
						`Come back after the daily reset at *06:00 WIB* for 3 more quizzes (+${QUIZ_REWARD_PYROXENES} Pyroxenes each).`,
				)
				return
			}

			const students = await getSchaleStudents()
			if (students.length === 0) {
				await ctx.reply("⚠️ Student database is unavailable right now.")
				return
			}

			const student = students[Math.floor(Math.random() * students.length)]!
			activeQuizSessions.set(key, {
				student,
				expiresAt: now + QUIZ_TIMEOUT_MS,
				playsUsed: play.playsUsed,
			})

			const clueText =
				`🎓 *BLUE ARCHIVE QUIZ (${play.playsUsed}/${QUIZ_DAILY_LIMIT})*\n` +
				`───────────────────────────\n` +
				`🏫 *School:* ${student.School}\n` +
				`🛡️ *Rarity:* ${"★".repeat(student.StarGrade)}\n` +
				`⚔️ *Attack / Armor:* ${formatBulletType(student.BulletType)} / ${formatArmorType(student.ArmorType)}\n` +
				`💡 *Hint:* \`${maskStudentName(student.Name)}\`\n\n` +
				`🎁 *Reward:* +${QUIZ_REWARD_PYROXENES} Pyroxenes 💎\n` +
				`⏱️ Answer within 90s using *${ctx.prefix}quiz <name>*!`

			const portraitUrl = getStudentImageUrl(student.Id, "portrait")
			const imageBuf = await fetchSchaleImageBuffer(portraitUrl)
			if (imageBuf) {
				await ctx.sock.sendMessage(
					ctx.jid,
					{ image: imageBuf, caption: clueText },
					{ quoted: ctx.rawMsg },
				)
			} else {
				await ctx.reply(clueText)
			}
		} catch (error) {
			logger.error("/commands/bluearchive/quiz.ts", `Quiz error: ${error}`)
			await ctx.reply("⚠️ An error occurred while running the quiz.")
		}
	},
}

export default command
