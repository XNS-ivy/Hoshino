import { logger } from "@utils/logger"
import {
	formatArmorType,
	formatBulletType,
	formatSquadType,
	getSchaleEquipment,
	getSchaleItems,
	getSchaleRaids,
	getSchaleStudents,
	getStudentMatchScore,
	type SchaleEquipment,
	type SchaleItem,
	type SchaleRaidBossInfo,
	type SchaleStudent,
} from "@utils/schaledb"

const STOPWORDS = new Set([
	"siapa",
	"itu",
	"apa",
	"yang",
	"di",
	"ke",
	"dari",
	"dan",
	"atau",
	"dengan",
	"untuk",
	"pada",
	"adalah",
	"ini",
	"dong",
	"ya",
	"kak",
	"sensei",
	"hoshino",
	"ojisan",
	"oji",
	"san",
	"takanashi",
	"tolong",
	"coba",
	"jelaskan",
	"ceritakan",
	"ceritain",
	"tentang",
	"info",
	"data",
	"murid",
	"student",
	"karakter",
	"blue",
	"archive",
	"kivotos",
	"bagaimana",
	"gimana",
	"kenapa",
	"mengapa",
	"kapan",
	"berapa",
	"punya",
	"aku",
	"saya",
	"kamu",
	"dia",
	"mereka",
	"kita",
	"kami",
	"bisa",
	"mau",
	"ingin",
	"minta",
	"buat",
	"bikin",
	"bikinin",
	"cari",
	"carikan",
	"cariin",
	"kick",
	"keluarin",
	"hapus",
	"delete",
	"gacha",
	"pull",
	"daily",
	"raid",
	"boss",
	"duel",
	"upgrade",
	"level",
	"skill",
	"sticker",
	"stiker",
	"lagu",
	"play",
	"item",
	"barang",
	"gear",
	"equip",
	"equipment",
	"material",
	"bahan",
	"the",
	"is",
	"who",
	"what",
	"about",
	"tell",
	"me",
	"this",
	"that",
	"with",
	"for",
	"from",
])

const ITEM_HINT_KEYWORDS = new Set([
	"item",
	"material",
	"bahan",
	"blueprint",
	"gift",
	"hadiah",
	"report",
	"activity",
	"artifact",
	"tech",
	"note",
	"bluray",
	"disc",
	"eleph",
	"eligma",
	"credit",
	"pyroxene",
	"orb",
	"stone",
	"token",
	"coin",
	"ticket",
	"tiket",
	"box",
	"choice",
	"nebra",
	"nimrud",
	"phaistos",
	"aether",
	"voynich",
	"mandragora",
	"rohrbach",
	"wolfsegg",
	"antikythera",
	"totem",
	"ether",
	"disc",
	"book",
	"dvd",
])

const EQUIP_HINT_KEYWORDS = new Set([
	"equip",
	"equipment",
	"gear",
	"senjata",
	"hat",
	"topi",
	"gloves",
	"sarung",
	"shoes",
	"sepatu",
	"bag",
	"tas",
	"badge",
	"lencana",
	"hairpin",
	"jepit",
	"charm",
	"jimat",
	"watch",
	"jam",
	"necklace",
	"kalung",
	"tier",
])

const SCHOOLS = [
	"Abydos",
	"Gehenna",
	"Trinity",
	"Millennium",
	"Hyakkiyako",
	"Shanhaijing",
	"RedWinter",
	"Valkyrie",
	"SRT",
	"Arius",
	"Highlander",
] as const

export interface KnowledgeQueryOptions {
	quotedText?: string
	concise?: boolean
}

function tokenizeQuery(text: string): { clean: string; words: string[] } {
	const clean = text
		.toLowerCase()
		.replace(/[^a-z0-9\s()_-]/g, " ")
		.replace(/\s+/g, " ")
		.trim()
	if (!clean) return { clean: "", words: [] }
	const words = clean
		.split(" ")
		.filter((w) => w.length >= 3 && !STOPWORDS.has(w))
	return { clean, words }
}

function scoreNamedRecord(
	name: string,
	words: string[],
	phrases: Set<string>,
): number {
	const lower = name.toLowerCase().trim()
	if (!lower) return 0
	for (const p of phrases) {
		if (p.length >= 4 && lower === p) return 100
		if (p.length >= 5 && lower.includes(p)) return 75
	}
	let matched = 0
	for (const w of words) {
		if (w.length >= 4 && lower.includes(w)) {
			matched++
		}
	}
	if (matched >= 2) return 50 + matched * 10
	if (matched === 1 && lower.split(/\s+/).length === 1) return 40
	return 0
}

/**
 * Queries local SchaleDB JSON caches (`students.json`, `raids.json`, `items.json`,
 * and `equipment.json`) using selective top-K matching across both the active prompt
 * and optional quoted message text.
 */
export async function buildLocalSchaleContext(
	prompt: string,
	options?: KnowledgeQueryOptions,
): Promise<string> {
	try {
		const combinedInput = [prompt, options?.quotedText || ""]
			.filter(Boolean)
			.join(" ")
		const { clean: cleanPrompt, words } = tokenizeQuery(combinedInput)
		if (!cleanPrompt || words.length === 0) return ""

		const concise = options?.concise ?? false
		const maxStudents = concise ? 3 : 5
		const maxRaids = concise ? 2 : 3
		const maxItems = concise ? 4 : 6
		const maxEquips = concise ? 3 : 5

		const candidateQueries = new Set<string>(words)
		for (let i = 0; i < words.length - 1; i++) {
			candidateQueries.add(`${words[i]} ${words[i + 1]}`)
		}

		const hasItemHint = words.some((w) => ITEM_HINT_KEYWORDS.has(w))
		const hasEquipHint = words.some((w) => EQUIP_HINT_KEYWORDS.has(w))

		const [students, raidsData, itemsMap, equipments] = await Promise.all([
			getSchaleStudents().catch(() => [] as SchaleStudent[]),
			getSchaleRaids().catch(() => null),
			hasItemHint || words.length >= 2
				? getSchaleItems().catch(() => ({}) as Record<number, SchaleItem>)
				: Promise.resolve({} as Record<number, SchaleItem>),
			hasEquipHint
				? getSchaleEquipment().catch(() => [] as SchaleEquipment[])
				: Promise.resolve([] as SchaleEquipment[]),
		])

		const lines: string[] = []

		// 1. Students (local data/schaledb/students.json)
		if (students.length > 0) {
			const studentScores = new Map<number, number>()
			for (const s of students) {
				let bestScore = 0
				for (const q of candidateQueries) {
					const score = getStudentMatchScore(
						s.Name,
						q,
						s.DevName,
						s.FamilyName,
						s.PersonalName,
					)
					if (score > bestScore) bestScore = score
				}
				if (bestScore >= 5000) {
					studentScores.set(s.Id, bestScore)
				}
			}

			const matchedStudents = students
				.filter((s) => studentScores.has(s.Id))
				.sort(
					(a, b) =>
						(studentScores.get(b.Id) || 0) - (studentScores.get(a.Id) || 0),
				)
				.slice(0, maxStudents)

			if (matchedStudents.length > 0) {
				lines.push("DATA MURID SCHALEDB:")
				for (const s of matchedStudents) {
					const fullName = [s.FamilyName, s.PersonalName]
						.filter(Boolean)
						.join(" ")
					const exSkill = s.Skills?.Ex
					const exDesc = exSkill?.Desc
						? exSkill.Desc.replace(/<[^>]+>/g, "").slice(0, concise ? 150 : 220)
						: "-"
					if (concise) {
						lines.push(
							`- ${s.Name}${fullName && fullName !== s.Name ? ` (${fullName})` : ""} | ${s.StarGrade}★ | ${s.School || "Kivotos"} (${s.Club || "-"}) | ${formatSquadType(s.SquadType)} ${s.WeaponType || "-"} | Atk:${formatBulletType(s.BulletType)} Def:${formatArmorType(s.ArmorType)}${exSkill?.Name ? ` | EX "${exSkill.Name}": ${exDesc}` : ""}`,
						)
					} else {
						lines.push(
							`  • Nama: ${s.Name}${fullName && fullName !== s.Name ? ` (Nama Lengkap: ${fullName})` : ""} [ID: ${s.Id}, Bintang: ${s.StarGrade}★]`,
						)
						lines.push(
							`    - Sekolah: ${s.School || "Kivotos"} | Klub: ${s.Club || "General"} | Umur: ${s.CharacterAge || "-"} | Ultah: ${s.BirthDay || "-"} | Tinggi: ${s.CharHeightMetric || "-"}`,
						)
						lines.push(
							`    - Role: ${formatSquadType(s.SquadType)} (${s.TacticRole || "-"}, ${s.Position || "-"}) | Senjata: ${s.WeaponType || "-"} | Attack: ${formatBulletType(s.BulletType)} | Armor: ${formatArmorType(s.ArmorType)}`,
						)
						lines.push(
							`    - Hobi: ${s.Hobby || "-"} | CV: ${s.CharacterVoice || "-"}`,
						)
						if (s.ProfileIntroduction) {
							lines.push(
								`    - Bio: "${s.ProfileIntroduction.replace(/\s+/g, " ").trim()}"`,
							)
						}
						if (exSkill?.Name) {
							lines.push(`    - EX Skill: "${exSkill.Name}" — ${exDesc}`)
						}
					}
				}
			}

			// 2. School Roster Lookup
			for (const school of SCHOOLS) {
				if (cleanPrompt.includes(school.toLowerCase())) {
					const schoolMembers = students
						.filter((s) => s.School?.toLowerCase() === school.toLowerCase())
						.map((s) => s.Name)
					if (schoolMembers.length > 0) {
						lines.push(
							`DAFTAR MURID ${school.toUpperCase()} (${schoolMembers.length}): ${schoolMembers.slice(0, concise ? 20 : 35).join(", ")}`,
						)
					}
				}
			}
		}

		// 3. Raid Bosses (local data/schaledb/raids.json)
		if (raidsData?.Raid?.length) {
			const matchedBosses = raidsData.Raid.filter((b: SchaleRaidBossInfo) => {
				const bName = b.Name.toLowerCase()
				const bPath = (b.PathName || "").toLowerCase()
				return words.some(
					(w) => w.length >= 3 && (bName.includes(w) || bPath.includes(w)),
				)
			}).slice(0, maxRaids)

			if (matchedBosses.length > 0) {
				lines.push("DATA RAID BOSS SCHALEDB:")
				for (const b of matchedBosses) {
					const profilePart =
						!concise && b.Profile
							? ` — "${b.Profile.replace(/\s+/g, " ").trim().slice(0, 180)}"`
							: ""
					lines.push(
						`- ${b.Name} (${b.Faction || "Unknown"}) | Armor:${formatArmorType(b.ArmorType)} | Atk:${formatBulletType(b.BulletType)} | Insane+:${formatBulletType(b.BulletTypeInsane)} | Terrain:${(b.Terrain || []).join("/")}${profilePart}`,
					)
				}
			}
		}

		// 4. Items (local data/schaledb/items.json)
		const itemValues = Object.values(itemsMap)
		if (itemValues.length > 0) {
			const scoredItems: { item: SchaleItem; score: number }[] = []
			for (const item of itemValues) {
				const score = scoreNamedRecord(item.Name, words, candidateQueries)
				if (score >= (hasItemHint ? 40 : 75)) {
					scoredItems.push({ item, score })
				}
			}
			const matchedItems = scoredItems
				.sort((a, b) => b.score - a.score)
				.slice(0, maxItems)
				.map((x) => x.item)

			if (matchedItems.length > 0) {
				lines.push("DATA ITEM SCHALEDB:")
				for (const item of matchedItems) {
					const desc = item.Desc
						? item.Desc.replace(/\s+/g, " ")
								.trim()
								.slice(0, concise ? 100 : 180)
						: "-"
					lines.push(
						`- ${item.Name} [${item.Category}/${item.Rarity}] — ${desc}`,
					)
				}
			}
		}

		// 5. Equipment / Gear (local data/schaledb/equipment.json)
		if (equipments.length > 0) {
			const scoredEquips: { equip: SchaleEquipment; score: number }[] = []
			for (const eq of equipments) {
				const score = scoreNamedRecord(eq.Name, words, candidateQueries)
				if (score >= 40) {
					scoredEquips.push({ equip: eq, score })
				}
			}
			const matchedEquips = scoredEquips
				.sort((a, b) => b.score - a.score || b.equip.Tier - a.equip.Tier)
				.slice(0, maxEquips)
				.map((x) => x.equip)

			if (matchedEquips.length > 0) {
				lines.push("DATA EQUIPMENT SCHALEDB:")
				for (const eq of matchedEquips) {
					lines.push(
						`- ${eq.Name} (T${eq.Tier} ${eq.Category}, ${eq.Rarity})${
							eq.Desc
								? ` — ${eq.Desc.replace(/\s+/g, " ")
										.trim()
										.slice(0, concise ? 90 : 160)}`
								: ""
						}`,
					)
				}
			}
		}

		return lines.join("\n")
	} catch (err) {
		logger.warn(
			"/utils/aiKnowledge.ts",
			`Failed building local SchaleDB knowledge context: ${err}`,
		)
		return ""
	}
}

export interface CommandSummaryEntry {
	name: string | string[]
	category?: string
	description?: string
	access?: string
	inGroupAccess?: string
	botAdminRequired?: boolean
}

const EXCLUDED_DELEGATION_COMMANDS = new Set([
	"hoshino",
	"ojisan",
	"oji-san",
	"takanashi",
	"ai",
	"ask",
	"gemini",
	"gpt",
])

/**
 * Generates a compact dynamic command catalog string from registered bot commands
 * so Hoshino automatically recognizes newly added commands without hardcoded lists.
 */
export function buildCompactCommandCatalog(
	commands: readonly CommandSummaryEntry[],
): string {
	const groups = new Map<string, string[]>()
	for (const cmd of commands) {
		const primary = (Array.isArray(cmd.name) ? cmd.name[0] : cmd.name) || ""
		const cleanName = primary.trim().toLowerCase()
		if (!cleanName || EXCLUDED_DELEGATION_COMMANDS.has(cleanName)) continue

		const cat = (cmd.category || "general").toLowerCase()
		const roleTag =
			cmd.access === "owner" || cmd.access === "master"
				? "[owner]"
				: cmd.inGroupAccess === "admin"
					? cmd.botAdminRequired
						? "[admin+botAdmin]"
						: "[admin]"
					: ""
		const shortDesc = (cmd.description || "")
			.replace(/\s+/g, " ")
			.trim()
			.slice(0, 60)
		const entry = `${cleanName}${roleTag}${shortDesc ? `: ${shortDesc}` : ""}`
		const list = groups.get(cat) ?? []
		list.push(entry)
		groups.set(cat, list)
	}

	const lines: string[] = []
	for (const [cat, entries] of groups.entries()) {
		lines.push(`• ${cat}: ${entries.join(" | ")}`)
	}
	return lines.join("\n")
}
