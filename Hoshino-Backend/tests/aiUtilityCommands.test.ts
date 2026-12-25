import { describe, expect, test } from "bun:test"
import {
	formatMessagesForSummary,
	parseSummaryCount,
} from "../src/commands/utility/summary"
import { parseTranslateInput } from "../src/commands/utility/translate"
import type { MessageRecord } from "../src/repositories/message.repository"

function makeMsg(overrides: Partial<MessageRecord>): MessageRecord {
	return {
		id: "m1",
		agentId: "agent_1",
		jid: "group@g.us",
		fromMe: false,
		sender: "628111111111@s.whatsapp.net",
		pushName: "Hoshino",
		messageType: "text",
		content: { text: "hello" },
		status: "received",
		timestamp: new Date(),
		...overrides,
	} as MessageRecord
}

describe("AI & Utility Commands (TASK-052)", () => {
	test("parseSummaryCount defaults to 50 and clamps to 10..150", () => {
		expect(parseSummaryCount([])).toBe(50)
		expect(parseSummaryCount(["abc"])).toBe(50)
		expect(parseSummaryCount(["3"])).toBe(10)
		expect(parseSummaryCount(["80"])).toBe(80)
		expect(parseSummaryCount(["999"])).toBe(150)
	})

	test("formatMessagesForSummary skips empty/short commands and labels speakers", () => {
		const res = formatMessagesForSummary(
			[
				makeMsg({ pushName: "Arona", content: { text: ".menu" } }),
				makeMsg({ pushName: "Arona", content: { text: "Raid reset besok!" } }),
				makeMsg({ fromMe: true, content: { text: "Siap Sensei." } }),
				makeMsg({ content: {} }),
			],
			".",
		)
		expect(res.usedCount).toBe(2)
		expect(res.transcript).toBe("Arona: Raid reset besok!\nBot: Siap Sensei.")
	})

	test("parseTranslateInput supports explicit lang, quoted fallback, and default Indonesian", () => {
		expect(parseTranslateInput([], undefined)).toBeNull()
		expect(parseTranslateInput([], "Good morning")).toEqual({
			targetLang: "Indonesian",
			text: "Good morning",
		})
		expect(parseTranslateInput(["en", "Selamat", "pagi"])).toEqual({
			targetLang: "English",
			text: "Selamat pagi",
		})
		expect(parseTranslateInput(["ja"], "Thank you")).toEqual({
			targetLang: "Japanese",
			text: "Thank you",
		})
		expect(parseTranslateInput(["Good", "night"])).toEqual({
			targetLang: "Indonesian",
			text: "Good night",
		})
	})
})
