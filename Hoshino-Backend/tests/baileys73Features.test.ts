import { describe, expect, test } from "bun:test"
import {
	formatGroupAdminReportsText,
	parseAdminReportsAction,
} from "../src/commands/group/adminreports"
import { parsePollAddOptionInput } from "../src/commands/utility/polladd"

describe("Baileys 7.3.0 Features (TASK-051)", () => {
	test("parseAdminReportsAction parses list, toggle, and invalid inputs", () => {
		expect(parseAdminReportsAction([])).toEqual({ type: "list" })
		expect(parseAdminReportsAction(["cek"])).toEqual({ type: "list" })
		expect(parseAdminReportsAction(["on"])).toEqual({
			type: "toggle",
			allow: true,
		})
		expect(parseAdminReportsAction(["enable"])).toEqual({
			type: "toggle",
			allow: true,
		})
		expect(parseAdminReportsAction(["off"])).toEqual({
			type: "toggle",
			allow: false,
		})
		expect(parseAdminReportsAction(["disable"])).toEqual({
			type: "toggle",
			allow: false,
		})
		expect(parseAdminReportsAction(["weird"])).toEqual({
			type: "invalid",
			raw: "weird",
		})
	})

	test("formatGroupAdminReportsText handles empty and populated reports cleanly", () => {
		const empty = formatGroupAdminReportsText([], ".")
		expect(empty.mentions).toEqual([])
		expect(empty.text).toContain("No messages have been reported")

		const populated = formatGroupAdminReportsText(
			[
				{
					messageId: "MSG123",
					reporters: [
						{ jid: "628111111111@s.whatsapp.net", timestamp: 1700000000 },
						{ jid: "628222222222@s.whatsapp.net", timestamp: 1700000010 },
					],
				},
			],
			".",
		)
		expect(populated.text).toContain("MSG123")
		expect(populated.text).toContain("@628111111111")
		expect(populated.text).toContain("Reporters (2)")
		expect(populated.mentions).toEqual([
			"628111111111@s.whatsapp.net",
			"628222222222@s.whatsapp.net",
		])
	})

	test("parsePollAddOptionInput trims, collapses whitespace, rejects blank, and caps length", () => {
		expect(parsePollAddOptionInput("   ")).toBeNull()
		expect(parsePollAddOptionInput("  Minggu   malam  ")).toBe("Minggu malam")
		const longOption = "a".repeat(140)
		expect(parsePollAddOptionInput(longOption)?.length).toBe(100)
	})
})
