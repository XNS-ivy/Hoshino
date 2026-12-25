import { describe, expect, test } from "bun:test"
import {
	isQuizAnswerCorrect,
	maskStudentName,
} from "../src/commands/bluearchive/quiz"
import {
	getWibQuizDayKey,
	QUIZ_DAILY_LIMIT,
	QUIZ_REWARD_PYROXENES,
} from "../src/repositories/quiz.repository"

describe("Blue Archive Quiz (TASK-054)", () => {
	test("enforces exact 3x/day limit and 60 Pyroxenes reward constants", () => {
		expect(QUIZ_DAILY_LIMIT).toBe(3)
		expect(QUIZ_REWARD_PYROXENES).toBe(60)
	})

	test("getWibQuizDayKey resets at 06:00 WIB (23:00 UTC)", () => {
		// 2026-12-25 05:59 WIB = 2026-12-24 22:59 UTC -> still 2026-12-24
		expect(getWibQuizDayKey(new Date("2026-12-24T22:59:00.000Z"))).toBe(
			"2026-12-24",
		)
		// 2026-12-25 06:00 WIB = 2026-12-24 23:00 UTC -> flips to 2026-12-25
		expect(getWibQuizDayKey(new Date("2026-12-24T23:00:00.000Z"))).toBe(
			"2026-12-25",
		)
	})

	test("maskStudentName masks each word while revealing the first letter", () => {
		expect(maskStudentName("Hoshino")).toBe("H______")
		expect(maskStudentName("Shiroko Terror")).toBe("S______ T_____")
	})

	test("isQuizAnswerCorrect matches full name, personal name, or family name case-insensitively", () => {
		const student = {
			Name: "Hoshino (Swimsuit)",
			FamilyName: "Takanashi",
			PersonalName: "Hoshino",
		}
		expect(isQuizAnswerCorrect("hoshino", student)).toBe(true)
		expect(isQuizAnswerCorrect("Takanashi", student)).toBe(true)
		expect(isQuizAnswerCorrect("Hoshino Swimsuit", student)).toBe(false)
		expect(isQuizAnswerCorrect("mika", student)).toBe(false)
		expect(isQuizAnswerCorrect("a", student)).toBe(false)
	})
})
