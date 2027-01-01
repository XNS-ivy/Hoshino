import { describe, expect, test } from "bun:test"
import {
	buildBirthdayAnnouncementText,
	detectBirthdayWish,
	formatAnnouncementSlotLabel,
	formatBirthdayDateLabel,
	formatStudentNameList,
	getBirthdayCharactersForDate,
	getUpcomingBirthdays,
	getZonedDateParts,
	hasBirthdayWishKeyword,
	isWithinAnnouncementWindow,
	parseSchaleBirthday,
	resolveBirthdayClaimTargets,
} from "@utils/birthdayHelper"
import type { SchaleStudent } from "@utils/schaledb"

const SAMPLE_STUDENTS: SchaleStudent[] = [
	{
		Id: 10005,
		Name: "Hoshino",
		DevName: "Hoshino",
		FamilyName: "Takanashi",
		PersonalName: "Hoshino",
		School: "Abydos",
		Club: "Countermeasure Committee",
		StarGrade: 3,
		SquadType: "Main",
		BulletType: "Explosion",
		ArmorType: "HeavyArmor",
		WeaponType: "SG",
		BirthDay: "1/2",
	},
	{
		Id: 10045,
		Name: "Hoshino (Swimsuit)",
		DevName: "Hoshino_Swimsuit",
		FamilyName: "Takanashi",
		PersonalName: "Hoshino",
		School: "Abydos",
		Club: "Countermeasure Committee",
		StarGrade: 3,
		SquadType: "Main",
		BulletType: "Explosion",
		ArmorType: "Special",
		WeaponType: "SG",
		BirthDay: "1/2",
	},
	{
		Id: 10098,
		Name: "Hoshino (Armed)",
		DevName: "Hoshino_Armed",
		FamilyName: "Takanashi",
		PersonalName: "Hoshino",
		School: "Abydos",
		Club: "Countermeasure Committee",
		StarGrade: 3,
		SquadType: "Main",
		BulletType: "Mystic",
		ArmorType: "HeavyArmor",
		WeaponType: "AR",
		BirthDay: "1/2",
	},
	{
		Id: 10004,
		Name: "Hina",
		DevName: "Hina",
		FamilyName: "Sorasaki",
		PersonalName: "Hina",
		School: "Gehenna",
		Club: "Prefect Team",
		StarGrade: 3,
		SquadType: "Main",
		BulletType: "Explosion",
		ArmorType: "HeavyArmor",
		WeaponType: "MG",
		BirthDay: "2/19",
	},
	{
		Id: 10105,
		Name: "Kisaki",
		DevName: "Kisaki",
		FamilyName: "Ryuuge",
		PersonalName: "Kisaki",
		School: "Shanhaijing",
		Club: "Genryumon",
		StarGrade: 3,
		SquadType: "Support",
		BulletType: "Sonic",
		ArmorType: "ElasticArmor",
		WeaponType: "HG",
		BirthDay: "2/19",
	},
	{
		Id: 10106,
		Name: "Kisaki (Swimsuit)",
		DevName: "Kisaki_Swimsuit",
		FamilyName: "Ryuuge",
		PersonalName: "Kisaki",
		School: "Shanhaijing",
		Club: "Genryumon",
		StarGrade: 3,
		SquadType: "Main",
		BulletType: "Mystic",
		ArmorType: "LightArmor",
		WeaponType: "HG",
		BirthDay: "2/19",
	},
	{
		Id: 10050,
		Name: "Niya",
		DevName: "Niya",
		FamilyName: "Amachi",
		PersonalName: "Niya",
		School: "Hyakkiyako",
		Club: "Yin-Yang Club",
		StarGrade: 3,
		SquadType: "Support",
		BulletType: "Mystic",
		ArmorType: "LightArmor",
		WeaponType: "SR",
		BirthDay: "1/1",
	},
	{
		Id: 10060,
		Name: "Hanako",
		DevName: "Hanako",
		FamilyName: "Urawa",
		PersonalName: "Hanako",
		School: "Trinity",
		Club: "Make-Up Work Club",
		StarGrade: 2,
		SquadType: "Support",
		BulletType: "Explosion",
		ArmorType: "Special",
		WeaponType: "AR",
		BirthDay: "1/3",
	},
	{
		Id: 10061,
		Name: "Saya",
		DevName: "Saya",
		FamilyName: "Yakushi",
		PersonalName: "Saya",
		School: "Shanhaijing",
		Club: "Alchemy Club",
		StarGrade: 3,
		SquadType: "Support",
		BulletType: "Explosion",
		ArmorType: "LightArmor",
		WeaponType: "HG",
		BirthDay: "1/3",
	},
	{
		Id: 10099,
		Name: "Collab Student",
		DevName: "Collab",
		School: "Other",
		Club: "Guest",
		StarGrade: 3,
		SquadType: "Main",
		BulletType: "Sonic",
		ArmorType: "LightArmor",
		WeaponType: "AR",
		BirthDay: "-",
	},
]

describe("parseSchaleBirthday", () => {
	test("parses M/D strings and rejects unknown or invalid entries", () => {
		expect(parseSchaleBirthday("1/2")).toEqual({ month: 1, day: 2 })
		expect(parseSchaleBirthday("12/31")).toEqual({ month: 12, day: 31 })
		expect(parseSchaleBirthday("-")).toBeNull()
		expect(parseSchaleBirthday("")).toBeNull()
		expect(parseSchaleBirthday("13/5")).toBeNull()
		expect(parseSchaleBirthday("2/32")).toBeNull()
		expect(parseSchaleBirthday(undefined)).toBeNull()
	})
})

describe("getBirthdayCharactersForDate", () => {
	test("collapses alt outfits of the same student into one canonical group", () => {
		const chars = getBirthdayCharactersForDate(SAMPLE_STUDENTS, 1, 2)
		expect(chars).toHaveLength(1)
		expect(chars[0]?.displayName).toBe("Hoshino")
		expect(chars[0]?.representativeStudentId).toBe(10005)
		expect(chars[0]?.variantIds).toEqual([10005, 10045, 10098])
	})

	test("keeps distinct characters sharing the same birthday separate", () => {
		const chars = getBirthdayCharactersForDate(SAMPLE_STUDENTS, 2, 19)
		expect(chars).toHaveLength(2)
		expect(chars.map((c) => c.displayName)).toEqual(["Hina", "Kisaki"])
		expect(chars[1]?.variantIds).toEqual([10105, 10106])
	})
})

describe("getUpcomingBirthdays", () => {
	test("wraps cleanly from December 31 into January", () => {
		const upcoming = getUpcomingBirthdays(SAMPLE_STUDENTS, 2026, 12, 31, 5, 5)
		expect(upcoming.map((e) => e.dateLabel)).toEqual(["Jan 1", "Jan 2", "Jan 3"])
		expect(upcoming[0]?.daysUntil).toBe(1)
		expect(upcoming[1]?.characters[0]?.displayName).toBe("Hoshino")
		expect(upcoming[2]?.characters.map((c) => c.displayName)).toEqual([
			"Hanako",
			"Saya",
		])
	})
})

describe("schedule & timezone helpers", () => {
	test("maps UTC timestamp to Asia/Jakarta (WIB) parts", () => {
		// 2027-01-01 23:05 UTC = 2027-01-02 06:05 WIB
		const zoned = getZonedDateParts(
			new Date("2027-01-01T23:05:00Z"),
			"Asia/Jakarta",
		)
		expect(zoned.dayKey).toBe("2027-01-02")
		expect(zoned.hour).toBe(6)
		expect(zoned.minute).toBe(5)
	})

	test("enforces 06:00, 12:00, and 18:00 slots with 15-minute grace window", () => {
		expect(isWithinAnnouncementWindow(6, 0)).toBe(6)
		expect(isWithinAnnouncementWindow(6, 15)).toBe(6)
		expect(isWithinAnnouncementWindow(6, 16)).toBeNull()
		expect(isWithinAnnouncementWindow(12, 3)).toBe(12)
		expect(isWithinAnnouncementWindow(18, 10)).toBe(18)
		expect(isWithinAnnouncementWindow(9, 0)).toBeNull()
	})

	test("formats labels cleanly", () => {
		expect(formatBirthdayDateLabel(1, 2)).toBe("Jan 2")
		expect(formatAnnouncementSlotLabel(12)).toBe("Noon · 12:00")
		expect(
			formatStudentNameList([
				{ displayName: "Hina" },
				{ displayName: "Kisaki" },
			]),
		).toBe("Hina & Kisaki")
	})
})

describe("detectBirthdayWish & resolveBirthdayClaimTargets", () => {
	const feb19 = getBirthdayCharactersForDate(SAMPLE_STUDENTS, 2, 19)

	test("matches Indonesian and English wishes without false positives", () => {
		expect(hasBirthdayWishKeyword("selamat pagi sensei")).toBe(false)
		expect(detectBirthdayWish("pagi hina!", feb19)).toEqual([])
		expect(
			detectBirthdayWish("Selamat ulang tahun Hina!!", feb19).map(
				(c) => c.displayName,
			),
		).toEqual(["Hina"])
		expect(
			detectBirthdayWish("HBD Kisaki dan Hina!", feb19).map(
				(c) => c.displayName,
			),
		).toEqual(["Hina", "Kisaki"])
		expect(
			detectBirthdayWish("happy birthday semua!", feb19).map(
				(c) => c.displayName,
			),
		).toEqual(["Hina", "Kisaki"])
	})

	test("resolves claim targets for key, name, and 'all'", () => {
		expect(resolveBirthdayClaimTargets("all", feb19)).toHaveLength(2)
		expect(
			resolveBirthdayClaimTargets("ryuuge_kisaki", feb19)[0]?.displayName,
		).toBe("Kisaki")
		expect(resolveBirthdayClaimTargets("hina", feb19)[0]?.displayName).toBe(
			"Hina",
		)
	})

	test("announcement text includes upcoming preview and multi-student reward potential", () => {
		const jan2 = getBirthdayCharactersForDate(SAMPLE_STUDENTS, 1, 2)
		const upcoming = getUpcomingBirthdays(SAMPLE_STUDENTS, 2027, 1, 2, 7, 1)
		const text = buildBirthdayAnnouncementText({
			characters: jan2,
			slotHour: 6,
			rewardPyroxenes: 600,
			prefix: ".",
			upcoming,
		})
		expect(text).toContain("Takanashi Hoshino")
		expect(text).toContain("+600 Pyroxenes")
		expect(text).toContain("Hanako & Saya")
	})
})
