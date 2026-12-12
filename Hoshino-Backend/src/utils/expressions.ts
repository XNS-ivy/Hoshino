import {
	existsSync,
	mkdirSync,
	readFileSync,
	statSync,
	writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { resolveDataSubdir } from "@utils/androidShim"
import { processImage } from "@utils/imageProcessor"
import { logger } from "@utils/logger"
import { fetchBoundedBuffer } from "@utils/networkGuard"
import type { SchaleStudent } from "@utils/schaledb"
import { makeSticker } from "@utils/sticker"

export type StudentMood =
	| "default"
	| "sleepy"
	| "happy"
	| "smug"
	| "blush"
	| "shocked"
	| "serious"
	| "sad"
	| "angry"
	| "chill"

export const VALID_STUDENT_MOODS: StudentMood[] = [
	"default",
	"sleepy",
	"happy",
	"smug",
	"blush",
	"shocked",
	"serious",
	"sad",
	"angry",
	"chill",
]

export interface CatalogCreator {
	id: string
	name: string
	hasNamedLabels?: boolean
	charCount?: number
	spriteCount?: number
}

export interface CatalogSet {
	cfid: string
	folder: string
	group?: string
	count: number
	labels?: Record<string, string>
	skip?: number[]
}

export interface CatalogCharacter {
	cid: number
	key: string
	names: {
		en?: string
		jp?: string
		kr?: string
		zh_cn?: string
		zh_tw?: string
	}
	schoolId?: string
	totalSprites?: number
	creatorIds?: string[]
	sets: CatalogSet[]
}

export interface ExpressionsCatalog {
	meta?: { totalSprites?: number }
	creators: CatalogCreator[]
	characters: CatalogCharacter[]
}

interface CuratedSpriteSpec {
	cfid: string
	folder: string
	idx: number
	artist: string
}

const EXPRESSIONS_DIR = resolveDataSubdir("data", "schaledb", "expressions")
const CATALOG_CACHE_FILE = join(EXPRESSIONS_DIR, "catalog.json")
const SPRITE_CACHE_DIR = join(EXPRESSIONS_DIR, "sprites")
const STICKER_CACHE_DIR = join(EXPRESSIONS_DIR, "stickers")
const AVATAR_CACHE_DIR = join(EXPRESSIONS_DIR, "avatars")
const CATALOG_TTL_MS = 7 * 24 * 60 * 60 * 1000

const CATALOG_URL =
	"https://kivotos-unofficial-expressions.pages.dev/data/catalog.json"

const CDN_BASE_TIERS = [
	"https://ba-cdn.somethingnicehere.com",
	"https://cdn.jsdelivr.net/gh/cabal312512/kivotos-expressions-mirror@main",
	"https://raw.githubusercontent.com/cabal312512/kivotos-expressions-mirror/main",
]

let memoryCatalog: ExpressionsCatalog | null = null
let memoryCatalogLoadedAt = 0

/**
 * Visually verified Takanashi Hoshino mood sprites from CFID_4 (`巴啦啦小凉蛋`) and CFID_6 (`人名or朽神RM`).
 */
export const HOSHINO_CURATED_MOOD_MAP: Record<
	StudentMood,
	CuratedSpriteSpec[]
> = {
	default: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 0,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 0,
			artist: "人名or朽神RM",
		},
	],
	sleepy: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 6,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 10,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 29,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 105,
			artist: "人名or朽神RM",
		},
	],
	happy: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 2,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 24,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 85,
			artist: "人名or朽神RM",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 115,
			artist: "人名or朽神RM",
		},
	],
	smug: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 27,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 20,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 65,
			artist: "人名or朽神RM",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 90,
			artist: "人名or朽神RM",
		},
	],
	blush: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 23,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 26,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 5,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 28,
			artist: "巴啦啦小凉蛋",
		},
	],
	shocked: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 19,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 16,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 17,
			artist: "巴啦啦小凉蛋",
		},
	],
	serious: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 3,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 13,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 45,
			artist: "人名or朽神RM",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 60,
			artist: "人名or朽神RM",
		},
	],
	sad: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 15,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 18,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 25,
			artist: "巴啦啦小凉蛋",
		},
	],
	angry: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 9,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 21,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 1,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 14,
			artist: "巴啦啦小凉蛋",
		},
	],
	chill: [
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 4,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_4",
			folder: "CharID_226",
			idx: 12,
			artist: "巴啦啦小凉蛋",
		},
		{
			cfid: "CFID_6",
			folder: "CharID_226-228",
			idx: 95,
			artist: "人名or朽神RM",
		},
	],
}

const MOOD_ALIAS_MAP: Record<string, StudentMood> = {
	default: "default",
	normal: "default",
	neutral: "default",
	sleepy: "sleepy",
	ngantuk: "sleepy",
	tidur: "sleepy",
	yawn: "sleepy",
	tired: "sleepy",
	happy: "happy",
	senang: "happy",
	joy: "happy",
	smile: "happy",
	senyum: "happy",
	gembira: "happy",
	smug: "smug",
	wink: "smug",
	tease: "smug",
	sly: "smug",
	blush: "blush",
	shy: "blush",
	malu: "blush",
	love: "blush",
	shocked: "shocked",
	shock: "shocked",
	kaget: "shocked",
	panik: "shocked",
	panic: "shocked",
	eeh: "shocked",
	serious: "serious",
	serius: "serious",
	focused: "serious",
	combat: "serious",
	sad: "sad",
	sedih: "sad",
	cry: "sad",
	nangis: "sad",
	angry: "angry",
	marah: "angry",
	kesal: "angry",
	annoyed: "angry",
	pout: "angry",
	chill: "chill",
	relax: "chill",
	santai: "chill",
	uhe: "chill",
}

function ensureDir(dir: string) {
	if (!existsSync(dir)) {
		mkdirSync(dir, { recursive: true })
	}
}

/**
 * Normalizes any mood string or Indonesian/English synonym into a canonical StudentMood.
 */
export function normalizeStudentMood(raw?: string | null): StudentMood {
	if (!raw) return "default"
	const clean = raw
		.trim()
		.toLowerCase()
		.replace(/[^a-z]/g, "")
	return MOOD_ALIAS_MAP[clean] || "default"
}

/**
 * Deterministically infers Hoshino's facial mood from conversational reply text when `[[MOOD]]` tag is absent.
 */
export function inferMoodFromReplyText(text: string): StudentMood {
	const lower = text.toLowerCase()
	if (!lower.trim()) return "chill"

	if (
		/\b(ee+h+\?!|hah\?!|apa\?!|panik|kaget|shock|astaga|waduh)\b/i.test(
			lower,
		) ||
		/\?!/.test(lower)
	) {
		return "shocked"
	}
	if (
		/\b(memerah|blush|malu|terharu|tersipu|usap kepala|sayang)\b/i.test(lower)
	) {
		return "blush"
	}
	if (/\b(zzz|ngantuk|tidur siang|menguap|atsui|capek|lelah)\b/i.test(lower)) {
		return "sleepy"
	}
	if (/\b(kejam|menyebalkan|awas|kesal|hmpf|hmph|marah|grr)\b/i.test(lower)) {
		return "angry"
	}
	if (/\b(maaf|pusing|sedih|menangis|gagal|maafin)\b/i.test(lower)) {
		return "sad"
	}
	if (
		/\b(taktik|serius|fokus|perhatian|peringatan|bahaya|kombat|raid)\b/i.test(
			lower,
		)
	) {
		return "serious"
	}
	if (/\b(hehe|fufu|oje|oji-san hebat|keren|beres)\b/i.test(lower)) {
		return "smug"
	}
	if (
		/\b(senang|terima kasih|makasih|mantap|bagus|semangat|selamat|yay|wah!)\b/i.test(
			lower,
		)
	) {
		return "happy"
	}
	if (/\b(uhe|maa maa|santai|rebahan)\b/i.test(lower)) {
		return "chill"
	}
	return "chill"
}

/**
 * Derives an appropriate student avatar mood from a MomoTalk dialogue outcome.
 */
export function inferMomoChoiceMood(params: {
	choiceText?: string
	replyText?: string
	exp?: number
	triggersRelationshipEvent?: boolean
}): StudentMood {
	const reply = params.replyText || ""
	const choice = params.choiceText || ""
	const combined = `${choice} ${reply}`

	if (params.triggersRelationshipEvent) {
		return /\b(makasih|senang|bersamamu|hangat|blush|sayang)\b/i.test(combined)
			? "blush"
			: "happy"
	}

	const detected = inferMoodFromReplyText(reply)
	if (detected !== "chill") return detected

	if (typeof params.exp === "number") {
		if (params.exp >= 95) return "happy"
		if (params.exp <= 45) return "angry"
	}

	return "chill"
}

/**
 * Loads and caches the Kivotos Expression Archive catalog JSON (7-day disk + memory TTL).
 */
export async function getExpressionsCatalog(): Promise<ExpressionsCatalog | null> {
	if (memoryCatalog && Date.now() - memoryCatalogLoadedAt < CATALOG_TTL_MS) {
		return memoryCatalog
	}

	ensureDir(EXPRESSIONS_DIR)
	if (existsSync(CATALOG_CACHE_FILE)) {
		try {
			const ageMs = Date.now() - statSync(CATALOG_CACHE_FILE).mtimeMs
			const parsed = JSON.parse(
				readFileSync(CATALOG_CACHE_FILE, "utf-8"),
			) as ExpressionsCatalog
			if (parsed?.characters?.length && ageMs < CATALOG_TTL_MS) {
				memoryCatalog = parsed
				memoryCatalogLoadedAt = Date.now()
				return parsed
			}
			memoryCatalog = parsed
		} catch (err) {
			logger.warn(
				"/utils/expressions.ts",
				`Failed reading cached catalog.json: ${err}`,
			)
		}
	}

	try {
		const { buffer } = await fetchBoundedBuffer(CATALOG_URL, {
			timeoutMs: 12_000,
			maxBytes: 8 * 1024 * 1024,
		})
		const parsed = JSON.parse(buffer.toString("utf-8")) as ExpressionsCatalog
		if (parsed?.characters?.length) {
			memoryCatalog = parsed
			memoryCatalogLoadedAt = Date.now()
			try {
				writeFileSync(CATALOG_CACHE_FILE, JSON.stringify(parsed), "utf-8")
			} catch {}
			return parsed
		}
	} catch (err) {
		logger.warn(
			"/utils/expressions.ts",
			`Failed refreshing catalog.json from upstream: ${err}`,
		)
	}

	return memoryCatalog
}

function normalizeCharacterLookupToken(name: string): string {
	return name
		.replace(/\s*\([^)]*\)\s*/g, " ")
		.replace(/\s*\[[^\]]*\]\s*/g, " ")
		.toLowerCase()
		.replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, "")
		.trim()
}

/**
 * Matches any SchaleStudent against the 145 students indexed inside `catalog.json`.
 */
export function matchStudentCatalogEntry(
	catalog: ExpressionsCatalog,
	student: SchaleStudent,
): CatalogCharacter | null {
	// Fast direct ID match for base Takanashi Hoshino
	if (student.Id === 10005 || /\bhoshino\b/i.test(student.Name)) {
		const hoshino = catalog.characters.find((c) => c.cid === 226)
		if (hoshino) return hoshino
	}

	const studentTokens = new Set(
		[
			student.Name,
			student.PersonalName,
			student.FamilyName && student.PersonalName
				? `${student.FamilyName} ${student.PersonalName}`
				: "",
			student.DevName,
		]
			.map((v) => (v ? normalizeCharacterLookupToken(v) : ""))
			.filter((t) => t.length >= 2),
	)

	if (studentTokens.size === 0) return null

	for (const ch of catalog.characters) {
		const candidateTokens = [ch.names.en, ch.names.jp, ch.names.zh_cn, ch.key]
			.map((v) => (v ? normalizeCharacterLookupToken(v) : ""))
			.filter(Boolean)

		if (candidateTokens.some((tok) => studentTokens.has(tok))) {
			return ch
		}
	}

	// Fallback: match PersonalName as a word inside English archive name
	const personalClean = student.PersonalName
		? normalizeCharacterLookupToken(student.PersonalName)
		: ""
	if (personalClean.length >= 3) {
		for (const ch of catalog.characters) {
			const enClean = ch.names.en
				? normalizeCharacterLookupToken(ch.names.en)
				: ""
			if (enClean.endsWith(personalClean)) {
				return ch
			}
		}
	}

	return null
}

const CHINESE_LABEL_PATTERNS: Array<{ mood: StudentMood; regex: RegExp }> = [
	{ mood: "blush", regex: /害羞|脸红|羞|心动|脸热|喜欢|尴尬/ },
	{ mood: "sad", regex: /哭|伤心|难过|悲|绝望|委屈|沮丧|怜|忧/ },
	{ mood: "angry", regex: /怒|生气|不满|厌|气|傲|烦|狠/ },
	{ mood: "shocked", regex: /惊|吓|慌|呆|懵|恐|汗/ },
	{ mood: "sleepy", regex: /困|睡|累|疲|迷糊|打盹/ },
	{ mood: "serious", regex: /严肃|认真|凝重|冷|战斗|决/ },
	{ mood: "smug", regex: /得意|坏笑|自信|眨眼|挑衅|眯/ },
	{ mood: "happy", regex: /笑|开心|高兴|喜|乐|元气|明朗/ },
]

function pickIndexFromLabeledSet(
	set: CatalogSet,
	mood: StudentMood,
): number | null {
	const labels = set.labels
	if (!labels) return null
	const skipSet = new Set(set.skip || [])

	const entries = Object.entries(labels).filter(
		([idxStr, val]) =>
			typeof val === "string" &&
			val.length > 0 &&
			!skipSet.has(Number.parseInt(idxStr, 10)),
	)
	if (entries.length === 0) return null

	const matcher = CHINESE_LABEL_PATTERNS.find((p) => p.mood === mood)
	if (matcher) {
		const matched = entries.filter(([, text]) => matcher.regex.test(text))
		if (matched.length > 0) {
			const chosen = matched[0]
			const num = Number.parseInt(chosen?.[0] || "0", 10)
			if (Number.isFinite(num)) return num
		}
	}

	return null
}

function pickCanonicalIndexFromSet(set: CatalogSet, mood: StudentMood): number {
	const skipSet = new Set(set.skip || [])
	const moodOffset = Math.max(0, VALID_STUDENT_MOODS.indexOf(mood))
	const span = Math.max(1, set.count)
	const step = Math.max(
		1,
		Math.floor(span / Math.max(2, VALID_STUDENT_MOODS.length)),
	)
	const baseCandidate = mood === "default" ? 0 : (moodOffset * step) % span

	for (let probe = 0; probe < span; probe++) {
		const candidate = (baseCandidate + probe) % span
		if (!skipSet.has(candidate)) {
			return candidate
		}
	}
	return 0
}

/**
 * Downloads and caches a single WebP sprite from Archive CDN mirrors with SSRF/timeout safety.
 */
async function fetchExpressionSpriteBuffer(
	cfid: string,
	folder: string,
	idx: number,
): Promise<Buffer | null> {
	ensureDir(SPRITE_CACHE_DIR)
	const safeFile = `${cfid}_${folder}_${idx}`.replace(/[^a-zA-Z0-9_-]/g, "_")
	const cachePath = join(SPRITE_CACHE_DIR, `${safeFile}.webp`)

	if (existsSync(cachePath)) {
		try {
			const cached = readFileSync(cachePath)
			if (cached.length >= 128) return cached
		} catch {}
	}

	const rel = `${cfid}/${folder}/${idx}.webp`
	for (const base of CDN_BASE_TIERS) {
		try {
			const { buffer, contentType } = await fetchBoundedBuffer(
				`${base}/${rel}`,
				{
					timeoutMs: 8_000,
					maxBytes: 4 * 1024 * 1024,
					validateExternalHost: false,
				},
			)
			if (
				buffer.length >= 128 &&
				(!contentType ||
					contentType.startsWith("image/") ||
					contentType === "application/octet-stream")
			) {
				try {
					writeFileSync(cachePath, buffer)
				} catch {}
				return buffer
			}
		} catch {
			// Try next mirror cleanly
		}
	}

	return null
}

/**
 * Resolves a visually curated Hoshino expression sprite matching `mood`.
 */
export async function resolveCuratedHoshinoSprite(mood: StudentMood): Promise<{
	buffer: Buffer
	artist: string
	mood: StudentMood
	key: string
} | null> {
	const candidates =
		HOSHINO_CURATED_MOOD_MAP[mood]?.length > 0
			? HOSHINO_CURATED_MOOD_MAP[mood]
			: HOSHINO_CURATED_MOOD_MAP.default

	// Rotate deterministically/randomly across visually verified variations of that mood
	const startIdx = Math.floor(Math.random() * candidates.length)
	for (let attempt = 0; attempt < candidates.length; attempt++) {
		const spec = candidates[(startIdx + attempt) % candidates.length]
		if (!spec) continue
		const buf = await fetchExpressionSpriteBuffer(
			spec.cfid,
			spec.folder,
			spec.idx,
		)
		if (buf) {
			return {
				buffer: buf,
				artist: spec.artist,
				mood,
				key: `${spec.cfid}_${spec.folder}_${spec.idx}`,
			}
		}
	}

	return null
}

/**
 * Resolves a mood-appropriate WhatsApp 512x512 WebP EXIF sticker for Takanashi Hoshino.
 */
export async function getHoshinoReactionSticker(
	rawMood: StudentMood | string = "chill",
): Promise<{ sticker: Buffer; mood: StudentMood; artist: string } | null> {
	const mood = normalizeStudentMood(rawMood)
	const resolved = await resolveCuratedHoshinoSprite(mood)
	if (!resolved) return null

	ensureDir(STICKER_CACHE_DIR)
	const stickerCachePath = join(STICKER_CACHE_DIR, `${resolved.key}.webp`)
	if (existsSync(stickerCachePath)) {
		try {
			const cached = readFileSync(stickerCachePath)
			if (cached.length >= 128) {
				return { sticker: cached, mood: resolved.mood, artist: resolved.artist }
			}
		} catch {}
	}

	try {
		const tileSize = 480
		const radius = 68
		const frameMask = Buffer.from(
			`<svg width="${tileSize}" height="${tileSize}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${tileSize}" height="${tileSize}" rx="${radius}" ry="${radius}" fill="#ffffff"/></svg>`,
		)
		const borderOverlay = Buffer.from(
			`<svg width="${tileSize}" height="${tileSize}" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="${tileSize - 6}" height="${tileSize - 6}" rx="${radius - 3}" ry="${radius - 3}" fill="none" stroke="#FF85A1" stroke-width="6"/></svg>`,
		)

		const framedPng = await processImage(resolved.buffer)
			.resize(tileSize, tileSize, { fit: "cover", position: "center" })
			.composite([
				{ input: frameMask, blend: "dest-in" },
				{ input: borderOverlay, blend: "over" },
			])
			.png()
			.toBuffer()

		const stickerWebp = await makeSticker(framedPng, {
			fit: "contain",
			lossless: true,
			packname: "Hoshino Expressions",
			publisher: resolved.artist,
		})

		try {
			writeFileSync(stickerCachePath, stickerWebp)
		} catch {}

		return {
			sticker: stickerWebp,
			mood: resolved.mood,
			artist: resolved.artist,
		}
	} catch (err) {
		logger.warn(
			"/utils/expressions.ts",
			`Failed building Hoshino reaction sticker (${resolved.key}): ${err}`,
		)
		return null
	}
}

/**
 * Resolves a face-focused circular or rounded PNG `data:` URI and artist credit for ANY student in MomoTalk or Quote Cards.
 */
export async function getStudentExpressionFaceDataUri(
	student: SchaleStudent,
	mood: StudentMood = "default",
	options?: { size?: number; shape?: "circle" | "rounded" },
): Promise<{
	dataUri: string
	buffer: Buffer
	artist: string
	mood: StudentMood
} | null> {
	const size = options?.size ?? 72
	const shape = options?.shape ?? "circle"

	// 1. Fast path for Takanashi Hoshino: use visually verified mood map
	const isHoshino =
		student.Id === 10005 ||
		/\bhoshino\b/i.test(student.Name) ||
		student.PersonalName?.toLowerCase() === "hoshino"

	let spriteBuf: Buffer | null = null
	let artistName = "Kivotos Archive"
	let spriteKey = ""

	if (isHoshino) {
		const list =
			HOSHINO_CURATED_MOOD_MAP[mood]?.length > 0
				? HOSHINO_CURATED_MOOD_MAP[mood]
				: HOSHINO_CURATED_MOOD_MAP.default
		const spec = list[0]
		if (spec) {
			spriteBuf = await fetchExpressionSpriteBuffer(
				spec.cfid,
				spec.folder,
				spec.idx,
			)
			artistName = spec.artist
			spriteKey = `${spec.cfid}_${spec.folder}_${spec.idx}`
		}
	} else {
		// 2. General path for ALL students in catalog.json
		const catalog = await getExpressionsCatalog()
		if (catalog) {
			const entry = matchStudentCatalogEntry(catalog, student)
			if (entry?.sets?.length) {
				const creatorMap = new Map(catalog.creators.map((c) => [c.id, c]))

				// Prefer sets from creators that provide real named emotion tags first when non-default mood requested
				let chosenSet: CatalogSet | undefined
				let chosenIdx: number | null = null

				if (mood !== "default") {
					for (const s of entry.sets) {
						const creator = creatorMap.get(s.cfid)
						if (creator?.hasNamedLabels) {
							const labeledIdx = pickIndexFromLabeledSet(s, mood)
							if (labeledIdx !== null) {
								chosenSet = s
								chosenIdx = labeledIdx
								break
							}
						}
					}
				}

				if (!chosenSet) {
					chosenSet =
						entry.sets.find((s) => !/_REPAIR$/i.test(s.folder)) || entry.sets[0]
					if (chosenSet) {
						chosenIdx = pickCanonicalIndexFromSet(chosenSet, mood)
					}
				}

				if (chosenSet && chosenIdx !== null) {
					spriteBuf = await fetchExpressionSpriteBuffer(
						chosenSet.cfid,
						chosenSet.folder,
						chosenIdx,
					)
					artistName = creatorMap.get(chosenSet.cfid)?.name || chosenSet.cfid
					spriteKey = `${chosenSet.cfid}_${chosenSet.folder}_${chosenIdx}`
				}
			}
		}
	}

	if (!spriteBuf || !spriteKey) return null

	ensureDir(AVATAR_CACHE_DIR)
	const cacheFile = join(AVATAR_CACHE_DIR, `${spriteKey}_${shape}_${size}.png`)

	if (existsSync(cacheFile)) {
		try {
			const cachedPng = readFileSync(cacheFile)
			if (cachedPng.length >= 64) {
				return {
					dataUri: `data:image/png;base64,${cachedPng.toString("base64")}`,
					buffer: cachedPng,
					artist: artistName,
					mood,
				}
			}
		} catch {}
	}

	try {
		const maskSvg =
			shape === "circle"
				? Buffer.from(
						`<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2}" fill="#ffffff"/></svg>`,
					)
				: Buffer.from(
						`<svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg"><rect x="0" y="0" width="${size}" height="${size}" rx="${Math.round(size * 0.16)}" ry="${Math.round(size * 0.16)}" fill="#ffffff"/></svg>`,
					)

		const pngBuf = await processImage(spriteBuf)
			.resize(size, size, { fit: "cover", position: "center" })
			.composite([{ input: maskSvg, blend: "dest-in" }])
			.png()
			.toBuffer()

		try {
			writeFileSync(cacheFile, pngBuf)
		} catch {}

		return {
			dataUri: `data:image/png;base64,${pngBuf.toString("base64")}`,
			buffer: pngBuf,
			artist: artistName,
			mood,
		}
	} catch (err) {
		logger.warn(
			"/utils/expressions.ts",
			`Failed rendering face avatar PNG for ${student.Name} (${spriteKey}): ${err}`,
		)
		return null
	}
}

/**
 * Helper to fetch the raw buffer of a curated Hoshino expression (e.g., for Quote Cards `.qc`).
 */
export async function getHoshinoExpressionAvatarBuffer(
	mood: StudentMood | string = "chill",
): Promise<{ buffer: Buffer; artist: string; mood: StudentMood } | null> {
	const resolved = await resolveCuratedHoshinoSprite(normalizeStudentMood(mood))
	if (!resolved) return null
	return {
		buffer: resolved.buffer,
		artist: resolved.artist,
		mood: resolved.mood,
	}
}
