import type { SchaleStudent } from "@utils/schaledb"

export interface ParsedBirthday {
	month: number
	day: number
}

export interface BirthdayCharacterGroup {
	/** Canonical key collapsing all alt outfits of the same character (e.g. `takanashi_hoshino`). */
	characterKey: string
	/** Base display name without variant suffix (e.g. `Hoshino`). */
	displayName: string
	personalName: string
	familyName: string
	fullName: string
	school: string
	club: string
	month: number
	day: number
	/** Representative base student ID (preferring non-alt lowest ID). */
	representativeStudentId: number
	/** All SchaleDB student IDs belonging to this canonical character (base + Swimsuit/Armed/etc.). */
	variantIds: number[]
	/** Normalized lowercase aliases used for manual wish & command matching. */
	matchAliases: string[]
}

export interface UpcomingBirthdayEntry {
	month: number
	day: number
	daysUntil: number
	dateLabel: string
	characters: BirthdayCharacterGroup[]
}

export interface ZonedDateParts {
	year: number
	month: number
	day: number
	hour: number
	minute: number
	/** ISO calendar date key in the agent timezone (`YYYY-MM-DD`). */
	dayKey: string
}

export const BIRTHDAY_ANNOUNCEMENT_HOURS = [6, 12, 18] as const

const MONTH_SHORT_NAMES = [
	"Jan",
	"Feb",
	"Mar",
	"Apr",
	"May",
	"Jun",
	"Jul",
	"Aug",
	"Sep",
	"Oct",
	"Nov",
	"Dec",
] as const

/**
 * Regex matching Indonesian, English, or Japanese birthday greeting phrases.
 * Kept strict to avoid false triggers during normal group chatter.
 */
const WISH_KEYWORD_REGEX =
	/\b(?:happy\s*(?:b(?:irth)?day|bday)|hbd|hb|selamat\s+(?:ulang\s+tahun|ultah)|met\s+(?:ulang\s+tahun|ultah)|slmt\s+ultah|dirgahayu|otanjoubi(?:\s+omedetou)?|birthday\s+wish|wish\s+happy\s+birthday)\b/i

const WISH_ALL_REGEX =
	/\b(?:semua|semuanya|all|keduanya|both|everyone|them\s+all|bertiga|sekaligus)\b/i

function normalizeTextToken(raw: string): string {
	return raw
		.toLowerCase()
		.replace(/\([^)]*\)/g, " ")
		.replace(/[^a-z0-9]+/g, " ")
		.trim()
}

function toSlugKey(raw: string): string {
	return raw
		.toLowerCase()
		.replace(/\([^)]*\)/g, "")
		.replace(/[^a-z0-9]+/g, "_")
		.replace(/^_+|_+$/g, "")
}

function isBaseVariantName(name: string): boolean {
	return !name.includes("(")
}

/**
 * Parses SchaleDB's `BirthDay` string (`"M/D"` without leading zeros, or `"-"` when unknown).
 */
export function parseSchaleBirthday(raw?: string | null): ParsedBirthday | null {
	if (!raw) return null
	const trimmed = raw.trim()
	if (!trimmed || trimmed === "-") return null
	const match = /^(\d{1,2})\/(\d{1,2})$/.exec(trimmed)
	if (!match) return null
	const month = Number(match[1])
	const day = Number(match[2])
	if (!Number.isInteger(month) || month < 1 || month > 12) return null
	if (!Number.isInteger(day) || day < 1 || day > 31) return null
	return { month, day }
}

/**
 * Returns a readable short date label (e.g. `"Jan 2"`, `"Feb 19"`).
 */
export function formatBirthdayDateLabel(month: number, day: number): string {
	const monthLabel = MONTH_SHORT_NAMES[month - 1] ?? `M${month}`
	return `${monthLabel} ${day}`
}

/**
 * Returns a human-readable slot label for announcement messages (`06:00`, `12:00`, `18:00`).
 */
export function formatAnnouncementSlotLabel(hour: number): string {
	if (hour === 6) return "Morning · 06:00"
	if (hour === 12) return "Noon · 12:00"
	if (hour === 18) return "Evening · 18:00"
	return `${String(hour).padStart(2, "0")}:00`
}

/**
 * Resolves calendar date/time parts inside a target IANA timezone (falling back to `Asia/Jakarta`).
 */
export function getZonedDateParts(
	date: Date,
	timeZone = "Asia/Jakarta",
): ZonedDateParts {
	let formatter: Intl.DateTimeFormat
	try {
		formatter = new Intl.DateTimeFormat("en-CA", {
			timeZone,
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23",
		})
	} catch {
		formatter = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Jakarta",
			year: "numeric",
			month: "2-digit",
			day: "2-digit",
			hour: "2-digit",
			minute: "2-digit",
			hourCycle: "h23",
		})
	}

	const parts = formatter.formatToParts(date)
	const readPart = (type: Intl.DateTimeFormatPartTypes): number => {
		const raw = parts.find((p) => p.type === type)?.value ?? "0"
		const parsed = Number.parseInt(raw, 10)
		return Number.isFinite(parsed) ? parsed : 0
	}

	const year = readPart("year")
	const month = readPart("month")
	const day = readPart("day")
	const hour = readPart("hour") % 24
	const minute = readPart("minute")
	const dayKey = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`

	return { year, month, day, hour, minute, dayKey }
}

/**
 * Checks whether the current local hour/minute falls within an announcement slot window.
 * A 15-minute grace period ensures brief restarts or reconnects still dispatch the slot cleanly.
 */
export function isWithinAnnouncementWindow(
	hour: number,
	minute: number,
	targetHours: readonly number[] = BIRTHDAY_ANNOUNCEMENT_HOURS,
	graceMinutes = 15,
): number | null {
	if (!targetHours.includes(hour)) return null
	if (minute < 0 || minute > graceMinutes) return null
	return hour
}

/**
 * Groups all SchaleDB students matching a birthday date into canonical character entries
 * so alternate outfits (e.g. Hoshino / Swimsuit / Armed) collapse into a single birthday.
 */
export function getBirthdayCharactersForDate(
	students: readonly SchaleStudent[],
	month: number,
	day: number,
): BirthdayCharacterGroup[] {
	const groups = new Map<
		string,
		{
			students: SchaleStudent[]
			familyName: string
			personalName: string
			displayName: string
		}
	>()

	for (const student of students) {
		const parsed = parseSchaleBirthday(student.BirthDay)
		if (!parsed || parsed.month !== month || parsed.day !== day) continue

		const strippedName = student.Name.replace(/\s*\([^)]*\)\s*/g, " ").trim()
		const personalName = (student.PersonalName || strippedName).trim()
		const familyName = (student.FamilyName || "").trim()
		const rawKey = familyName
			? `${familyName}_${personalName}`
			: personalName || strippedName
		const characterKey = toSlugKey(rawKey) || `student_${student.Id}`

		const existing = groups.get(characterKey)
		if (existing) {
			existing.students.push(student)
		} else {
			groups.set(characterKey, {
				students: [student],
				familyName,
				personalName,
				displayName: personalName || strippedName,
			})
		}
	}

	const result: BirthdayCharacterGroup[] = []
	for (const [characterKey, entry] of groups.entries()) {
		const sorted = [...entry.students].sort((a, b) => {
			const aBase = isBaseVariantName(a.Name) ? 0 : 1
			const bBase = isBaseVariantName(b.Name) ? 0 : 1
			if (aBase !== bBase) return aBase - bBase
			return a.Id - b.Id
		})
		const rep = sorted[0]
		if (!rep) continue

		const variantIds = Array.from(new Set(sorted.map((s) => s.Id)))
		const aliasSet = new Set<string>()
		const addAlias = (value?: string | null) => {
			if (!value) return
			const norm = normalizeTextToken(value)
			if (norm.length >= 2) aliasSet.add(norm)
		}

		addAlias(entry.displayName)
		addAlias(entry.personalName)
		addAlias(entry.familyName)
		addAlias(`${entry.personalName} ${entry.familyName}`)
		addAlias(`${entry.familyName} ${entry.personalName}`)
		for (const s of sorted) {
			addAlias(s.Name)
			const base = s.Name.replace(/\s*\([^)]*\)\s*/g, " ").trim()
			addAlias(base)
		}

		const fullName = entry.familyName
			? `${entry.familyName} ${entry.personalName}`.trim()
			: entry.displayName

		result.push({
			characterKey,
			displayName: entry.displayName,
			personalName: entry.personalName,
			familyName: entry.familyName,
			fullName,
			school: rep.School || "Kivotos",
			club: rep.Club || "",
			month,
			day,
			representativeStudentId: rep.Id,
			variantIds,
			matchAliases: Array.from(aliasSet),
		})
	}

	return result.sort((a, b) => a.displayName.localeCompare(b.displayName))
}

/**
 * Finds upcoming student birthdays over the next `daysAhead` days starting from tomorrow.
 * Wraps cleanly across year boundaries (December -> January).
 */
export function getUpcomingBirthdays(
	students: readonly SchaleStudent[],
	fromYear: number,
	fromMonth: number,
	fromDay: number,
	daysAhead = 7,
	maxDates = 10,
): UpcomingBirthdayEntry[] {
	const safeDays = Math.max(1, Math.min(365, Math.floor(daysAhead)))
	const results: UpcomingBirthdayEntry[] = []
	const baseUtc = Date.UTC(fromYear, fromMonth - 1, fromDay)

	for (let offset = 1; offset <= safeDays; offset++) {
		const target = new Date(baseUtc + offset * 86_400_000)
		const month = target.getUTCMonth() + 1
		const day = target.getUTCDate()
		const characters = getBirthdayCharactersForDate(students, month, day)
		if (characters.length === 0) continue

		results.push({
			month,
			day,
			daysUntil: offset,
			dateLabel: formatBirthdayDateLabel(month, day),
			characters,
		})
		if (results.length >= maxDates) break
	}

	return results
}

/**
 * Fast zero-allocation pre-check to skip passive wish scanning on ordinary group messages.
 */
export function hasBirthdayWishKeyword(text: string): boolean {
	return WISH_KEYWORD_REGEX.test(text)
}

/**
 * Detects which of today's birthday characters a user is wishing Happy Birthday to.
 * Supports explicit names (e.g. "HBD Hoshino", "Selamat ultah Hina & Kisaki") and group wishes
 * ("HBD semua", "Happy birthday all") when there are multiple students celebrating today.
 */
export function detectBirthdayWish(
	text: string,
	todayCharacters: readonly BirthdayCharacterGroup[],
): BirthdayCharacterGroup[] {
	if (!text || todayCharacters.length === 0) return []
	if (!hasBirthdayWishKeyword(text)) return []

	const normalized = normalizeTextToken(text)
	if (!normalized) return []

	const padded = ` ${normalized} `
	const matched: BirthdayCharacterGroup[] = []
	const seen = new Set<string>()

	for (const char of todayCharacters) {
		const hit = char.matchAliases.some((alias) => {
			if (!alias) return false
			return padded.includes(` ${alias} `)
		})
		if (hit && !seen.has(char.characterKey)) {
			seen.add(char.characterKey)
			matched.push(char)
		}
	}

	if (matched.length > 0) return matched

	if (WISH_ALL_REGEX.test(text)) {
		return [...todayCharacters]
	}

	return []
}

/**
 * Matches a command query (`characterKey`, student name, or `"all"`) against today's birthday list.
 */
export function resolveBirthdayClaimTargets(
	rawQuery: string,
	todayCharacters: readonly BirthdayCharacterGroup[],
): BirthdayCharacterGroup[] {
	const cleaned = rawQuery.trim().toLowerCase()
	if (todayCharacters.length === 0) return []

	if (!cleaned || cleaned === "all" || cleaned === "semua" || cleaned === "*") {
		return [...todayCharacters]
	}

	const byKey = todayCharacters.find((c) => c.characterKey === cleaned)
	if (byKey) return [byKey]

	const normQuery = normalizeTextToken(cleaned)
	if (!normQuery) return []

	return todayCharacters.filter(
		(c) =>
			c.matchAliases.some((alias) => alias === normQuery) ||
			normalizeTextToken(c.characterKey) === normQuery ||
			c.matchAliases.some(
				(alias) => alias.length >= 3 && alias.includes(normQuery),
			),
	)
}

/**
 * Formats a concise list of names (`"Hoshino"`, `"Hanako & Saya"`, `"A, B & C"`).
 */
export function formatStudentNameList(
	characters: readonly Pick<BirthdayCharacterGroup, "displayName">[],
): string {
	const names = characters.map((c) => c.displayName)
	if (names.length === 0) return ""
	if (names.length === 1) return names[0] ?? ""
	if (names.length === 2) return `${names[0]} & ${names[1]}`
	return `${names.slice(0, -1).join(", ")} & ${names[names.length - 1]}`
}

/**
 * Builds the announcement caption/body text shared across interactive and legacy text modes.
 */
export function buildBirthdayAnnouncementText(params: {
	characters: readonly BirthdayCharacterGroup[]
	slotHour: number
	rewardPyroxenes: number
	prefix: string
	timeZoneLabel?: string
	upcoming?: readonly UpcomingBirthdayEntry[]
}): string {
	const {
		characters,
		slotHour,
		rewardPyroxenes,
		prefix,
		timeZoneLabel = "WIB",
		upcoming = [],
	} = params

	const first = characters[0]
	const dateLabel = first
		? formatBirthdayDateLabel(first.month, first.day)
		: "Today"
	const slotLabel = formatAnnouncementSlotLabel(slotHour)
	const namesText = formatStudentNameList(characters)
	const totalPotential = rewardPyroxenes * characters.length

	const lines: string[] = [
		`🎂 *STUDENT BIRTHDAY ANNOUNCEMENT*`,
		`📅 ${dateLabel} · ${slotLabel} ${timeZoneLabel}`,
		"",
	]

	if (characters.length === 1 && first) {
		lines.push(
			`🎉 Today is *${first.fullName}*'s birthday! (${first.school})`,
		)
	} else {
		lines.push(
			`🎉 Today ${characters.length} students are celebrating: *${namesText}*!`,
		)
		for (const c of characters) {
			lines.push(`  • *${c.fullName}* — ${c.school}`)
		}
	}

	lines.push(
		"",
		`🎁 *Birthday Gift:* *+${rewardPyroxenes.toLocaleString("en-US")} Pyroxenes* per owned student` +
			(characters.length > 1
				? ` (up to *+${totalPotential.toLocaleString("en-US")} Pyroxenes* if you own all!)`
				: ""),
		`🔒 *Rule:* Claim *1× per student per day* across all 3 slots (06:00, 12:00, 18:00).`,
		"",
		`💬 *How to Claim:*`,
		`  • Tap the button below, *OR*`,
		`  • Type *"Happy Birthday ${first?.displayName ?? "Student"}"* / *"Selamat ulang tahun ${first?.displayName ?? "Student"}"*, *OR*`,
		`  • Run *${prefix}birthdayclaim ${characters.length > 1 ? "all" : (first?.displayName.toLowerCase() ?? "")}*`,
	)

	const nextEntry = upcoming[0]
	if (nextEntry) {
		const nextNames = formatStudentNameList(nextEntry.characters)
		const when =
			nextEntry.daysUntil === 1 ? "Tomorrow" : `In ${nextEntry.daysUntil} days`
		lines.push(
			"",
			`🔜 *Upcoming:* *${nextNames}* (${nextEntry.dateLabel} · ${when})`,
		)
	}

	return lines.join("\n")
}
