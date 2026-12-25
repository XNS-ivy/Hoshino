import { describe, expect, test } from "bun:test"
import {
	formatTopChattersText,
	parseTopChatDays,
} from "../src/commands/group/topchat"
import { extractWarnReason } from "../src/commands/group/warn"
import { formatGroupWarningsList } from "../src/commands/group/warns"

describe("Group Warnings & TopChat (TASK-053)", () => {
	test("extractWarnReason strips mentions and phone numbers while preserving reason text", () => {
		expect(extractWarnReason(["@628111111111", "Spam", "link"])).toBe(
			"Spam link",
		)
		expect(extractWarnReason(["628111111111,", "Toxic"])).toBe("Toxic")
		expect(extractWarnReason(["@628111111111"])).toBe("")
	})

	test("formatGroupWarningsList formats empty and populated lists with mentions", () => {
		expect(formatGroupWarningsList([]).mentions).toEqual([])
		const res = formatGroupWarningsList([
			{
				agentId: "agent_1",
				groupJid: "grp@g.us",
				userJid: "628111111111@s.whatsapp.net",
				warnCount: 2,
				reasons: ["Spam"],
				updatedAt: new Date(),
			},
		])
		expect(res.text).toContain("@628111111111")
		expect(res.text).toContain("2/3")
		expect(res.text).toContain("Spam")
		expect(res.mentions).toEqual(["628111111111@s.whatsapp.net"])
	})

	test("parseTopChatDays defaults to 7 and clamps to 1..90", () => {
		expect(parseTopChatDays([])).toBe(7)
		expect(parseTopChatDays(["abc"])).toBe(7)
		expect(parseTopChatDays(["0"])).toBe(1)
		expect(parseTopChatDays(["30"])).toBe(30)
		expect(parseTopChatDays(["365"])).toBe(90)
	})

	test("formatTopChattersText renders medal ranking and mentions", () => {
		expect(formatTopChattersText([], 7).text).toContain(
			"No recorded member messages",
		)
		const res = formatTopChattersText(
			[
				{
					sender: "628111111111@s.whatsapp.net",
					pushName: "Hoshino",
					count: 120,
				},
				{
					sender: "628222222222@s.whatsapp.net",
					pushName: null,
					count: 45,
				},
			],
			7,
		)
		expect(res.text).toContain("🥇 Hoshino (@628111111111)")
		expect(res.text).toContain("🥈 @628222222222")
		expect(res.mentions).toEqual([
			"628111111111@s.whatsapp.net",
			"628222222222@s.whatsapp.net",
		])
	})
})
