import { describe, expect, test } from "bun:test"
import { parseBroadcastOptions } from "../src/commands/owner/broadcast"
import { parseReminderSchedule } from "../src/commands/utility/remind"
import { renderGroupAnnouncementTemplate } from "../src/modules/baileys/handlers/group.handler"
import { formatAfkDuration } from "../src/modules/baileys/utils/afkHelper"
import { containsToxicWord } from "../src/modules/baileys/utils/groupModeration"
import { normalizeNoteKey } from "../src/repositories/productivity.repository"

describe("TASK-015 Productivity, Anti-Toxic, Templates & Safe Broadcast", () => {
	test("normalizeNoteKey creates safe alphanumeric slug keys", () => {
		expect(normalizeNoteKey("  Group Rules!  ")).toBe("group-rules")
		expect(normalizeNoteKey("gdrive_link_2026")).toBe("gdrive_link_2026")
		expect(normalizeNoteKey("///")).toBe("")
	})

	test("parseReminderSchedule parses shorthand and relative schedules cleanly", () => {
		const base = new Date("2026-12-02T10:00:00.000Z")

		const plus15 = parseReminderSchedule("15m", base)
		expect(plus15?.getTime()).toBe(base.getTime() + 15 * 60_000)

		const explicitPlus = parseReminderSchedule("+2h", base)
		expect(explicitPlus?.getTime()).toBe(base.getTime() + 2 * 3_600_000)

		expect(parseReminderSchedule("", base)).toBeNull()
	})

	test("formatAfkDuration formats elapsed seconds, minutes, hours, and days concisely", () => {
		const now = new Date("2026-12-02T12:00:00.000Z")
		expect(formatAfkDuration(new Date(now.getTime() - 25_000), now)).toBe("25s")
		expect(formatAfkDuration(new Date(now.getTime() - 15 * 60_000), now)).toBe(
			"15m",
		)
		expect(
			formatAfkDuration(
				new Date(now.getTime() - (2 * 3_600_000 + 20 * 60_000)),
				now,
			),
		).toBe("2h 20m")
		expect(
			formatAfkDuration(new Date(now.getTime() - 26 * 3_600_000), now),
		).toBe("1d 2h")
	})

	test("containsToxicWord detects blocked terms on word boundaries without false positives", () => {
		expect(containsToxicWord("Apa sih tolol banget")).toBe("tolol")
		expect(containsToxicWord("Hello class, check this asset please")).toBeNull()
		expect(
			containsToxicWord("Jangan promosi judi di sini", ["judi", "slot"]),
		).toBe("judi")
		expect(containsToxicWord("Kucing lucu banget", ["judi", "slot"])).toBeNull()
	})

	test("renderGroupAnnouncementTemplate substitutes placeholders or returns default", () => {
		const rendered = renderGroupAnnouncementTemplate(
			"Halo {user}, selamat datang di {group} (member ke-{count})!",
			{
				mentionTags: "@628123",
				groupName: "Kivotos",
				memberCount: 42,
				defaultText: "Default Welcome",
			},
		)
		expect(rendered).toBe(
			"Halo @628123, selamat datang di Kivotos (member ke-42)!",
		)

		expect(
			renderGroupAnnouncementTemplate(null, {
				mentionTags: "@628123",
				groupName: "Kivotos",
				memberCount: 42,
				defaultText: "Default Welcome",
			}),
		).toBe("Default Welcome")
	})

	test("parseBroadcastOptions resolves scopes, clamped delays, and preview flag", () => {
		const gcDefault = parseBroadcastOptions("bc", [
			"--delay=1",
			"Maintenance tonight",
		])
		expect(gcDefault.scope).toBe("gc")
		expect(gcDefault.delayMs).toBe(2000) // Clamped minimum 2s
		expect(gcDefault.previewOnly).toBe(false)
		expect(gcDefault.text).toBe("Maintenance tonight")

		const allScope = parseBroadcastOptions("bcall", [
			"--preview",
			"--delay=99",
			"Update v2",
		])
		expect(allScope.scope).toBe("all")
		expect(allScope.delayMs).toBe(30000) // Clamped max 30s
		expect(allScope.previewOnly).toBe(true)
		expect(allScope.text).toBe("Update v2")

		const pcScope = parseBroadcastOptions("bc", ["--pc", "DM Notice"])
		expect(pcScope.scope).toBe("pc")
		expect(pcScope.text).toBe("DM Notice")
	})
})
