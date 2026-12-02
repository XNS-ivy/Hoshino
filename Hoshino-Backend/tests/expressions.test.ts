import { describe, expect, test } from "bun:test"
import { parseHoshinoAgentResponse } from "../src/utils/ai"
import {
	type ExpressionsCatalog,
	HOSHINO_CURATED_MOOD_MAP,
	inferMomoChoiceMood,
	inferMoodFromReplyText,
	matchStudentCatalogEntry,
	normalizeStudentMood,
	VALID_STUDENT_MOODS,
} from "../src/utils/expressions"
import type { SchaleStudent } from "../src/utils/schaledb"

describe("TASK-016 Character Expression Engine & AI/MomoTalk Integration", () => {
	test("normalizeStudentMood resolves Indonesian, English, and synonym tags cleanly", () => {
		expect(normalizeStudentMood("ngantuk")).toBe("sleepy")
		expect(normalizeStudentMood("Sleepy")).toBe("sleepy")
		expect(normalizeStudentMood("malu")).toBe("blush")
		expect(normalizeStudentMood("kaget")).toBe("shocked")
		expect(normalizeStudentMood("marah")).toBe("angry")
		expect(normalizeStudentMood("senyum")).toBe("happy")
		expect(normalizeStudentMood("serius")).toBe("serious")
		expect(normalizeStudentMood("sedih")).toBe("sad")
		expect(normalizeStudentMood("uhe")).toBe("chill")
		expect(normalizeStudentMood("unknown_value")).toBe("default")
	})

	test("inferMoodFromReplyText and inferMomoChoiceMood detect emotion signals accurately", () => {
		expect(
			inferMoodFromReplyText("Eeeh?! Sensei jangan bilang begitu dong!"),
		).toBe("shocked")
		expect(
			inferMoodFromReplyText("Atsui yo~ Oji-san mau tidur siang... zzz..."),
		).toBe("sleepy")
		expect(
			inferMoodFromReplyText("Wajah Oji-san memerah karena dipuji Sensei~"),
		).toBe("blush")
		expect(
			inferMomoChoiceMood({
				choiceText: "Aku belikan es krim soda",
				replyText: "Terima kasih banyak ya Sensei!",
				exp: 100,
				triggersRelationshipEvent: true,
			}),
		).toBe("happy")
		expect(
			inferMomoChoiceMood({
				choiceText: "Jangan malas!",
				replyText: "Hmph, dasar...",
				exp: 40,
				triggersRelationshipEvent: false,
			}),
		).toBe("angry")
	})

	test("parseHoshinoAgentResponse extracts and strips [[MOOD: ...]] and [[EXECUTE_CMD: ...]] tags", () => {
		const raw =
			"Uhe~ Siap Sensei, biar Oji-san jalankan gachanya sekarang ya~\n[[MOOD: smug]]\n[[EXECUTE_CMD: gacha | 10]]"
		const parsed = parseHoshinoAgentResponse(raw)
		expect(parsed.reply).toBe(
			"Uhe~ Siap Sensei, biar Oji-san jalankan gachanya sekarang ya~",
		)
		expect(parsed.mood).toBe("smug")
		expect(parsed.action).toEqual({ command: "gacha", args: ["10"] })

		const plainParsed = parseHoshinoAgentResponse(
			"Eeeh?! Seriusan Sensei mau ngajak begadang?!",
		)
		expect(plainParsed.mood).toBe("shocked")
		expect(plainParsed.action).toBeNull()
	})

	test("HOSHINO_CURATED_MOOD_MAP populates every valid mood without watermarks", () => {
		for (const mood of VALID_STUDENT_MOODS) {
			const entries = HOSHINO_CURATED_MOOD_MAP[mood]
			expect(entries.length).toBeGreaterThan(0)
			for (const e of entries) {
				expect(e.artist.length).toBeGreaterThan(0)
				// Ensure CFID_4 #7 (Chinese captioned meme tile) is excluded
				expect(e.cfid === "CFID_4" && e.idx === 7).toBe(false)
			}
		}
	})

	test("matchStudentCatalogEntry matches Hoshino, Yuuka, and JP/EN variants against catalog.json schema", () => {
		const mockCatalog: ExpressionsCatalog = {
			creators: [{ id: "CFID_6", name: "ArtistA" }],
			characters: [
				{
					cid: 226,
					key: "小鸟游星野",
					names: { en: "Takanashi Hoshino", jp: "小鳥遊 ホシノ" },
					sets: [{ cfid: "CFID_4", folder: "CharID_226", count: 30 }],
				},
				{
					cid: 104,
					key: "早濑优香",
					names: { en: "Hayase Yuuka", jp: "早瀬 ユウカ" },
					sets: [{ cfid: "CFID_6", folder: "CharID_104", count: 120 }],
				},
			],
		}

		const hoshinoVariant = {
			Id: 10045,
			Name: "Hoshino (Swimsuit)",
			PersonalName: "Hoshino",
			FamilyName: "Takanashi",
		} as unknown as SchaleStudent
		expect(matchStudentCatalogEntry(mockCatalog, hoshinoVariant)?.cid).toBe(226)

		const yuukaStudent = {
			Id: 20001,
			Name: "Yuuka (Track)",
			PersonalName: "Yuuka",
			FamilyName: "Hayase",
		} as unknown as SchaleStudent
		expect(matchStudentCatalogEntry(mockCatalog, yuukaStudent)?.cid).toBe(104)
	})
})
