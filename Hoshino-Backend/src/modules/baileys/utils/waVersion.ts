import { sql } from "@utils/db"
import { logger } from "@utils/logger"
import { fetchLatestBaileysVersion, fetchLatestWaWebVersion } from "baileys"

export type WAVersionTuple = [number, number, number]

const VERSION_CACHE_TTL_MS = 6 * 60 * 60 * 1000
const METADATA_KEY = "wa_web_version"
const WA_WEB_HEADERS = {
	"sec-fetch-site": "none",
	"user-agent":
		"Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
}

let cachedVersion: WAVersionTuple | null = null
let cachedVersionAt = 0
let lastPersistedVersionKey: string | null = null

function isValidVersionTuple(v: unknown): v is WAVersionTuple {
	return (
		Array.isArray(v) &&
		v.length === 3 &&
		v.every((n) => typeof n === "number" && Number.isFinite(n) && n >= 0)
	)
}

function compareVersions(a: WAVersionTuple, b: WAVersionTuple): number {
	for (let i = 0; i < 3; i++) {
		const diff = (a[i] ?? 0) - (b[i] ?? 0)
		if (diff !== 0) return diff
	}
	return 0
}

/**
 * Clears the in-memory WA Web version cache so the next connection fetches live sources.
 */
export function invalidateWaVersionCache(): void {
	cachedVersion = null
	cachedVersionAt = 0
}

/**
 * Loads the last-known-good WhatsApp Web version persisted in PostgreSQL.
 */
async function loadLastKnownGoodVersion(): Promise<WAVersionTuple | null> {
	try {
		const rows = await sql`
			SELECT value FROM auth.runtime_metadata WHERE key = ${METADATA_KEY}
		`
		const raw = rows[0]?.value
		if (!raw) return null
		const parsed = typeof raw === "string" ? JSON.parse(raw) : raw
		if (isValidVersionTuple(parsed?.version)) {
			return parsed.version
		}
		return null
	} catch {
		return null
	}
}

/**
 * Persists a verified working WhatsApp Web version in PostgreSQL as last-known-good fallback.
 */
export async function persistVerifiedWaVersion(
	version: WAVersionTuple,
): Promise<void> {
	const key = version.join(".")
	if (lastPersistedVersionKey === key) return

	try {
		const payload = {
			version,
			verifiedAt: new Date().toISOString(),
		}
		await sql`
			INSERT INTO auth.runtime_metadata (key, value, updated_at)
			VALUES (${METADATA_KEY}, ${payload}, CURRENT_TIMESTAMP)
			ON CONFLICT (key)
			DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP;
		`
		lastPersistedVersionKey = key
	} catch (err) {
		logger.warn(
			"/modules/baileys/utils/waVersion.ts",
			`Failed to persist verified WA Web version ${key}: ${err}`,
		)
	}
}

/**
 * Secondary live fallback: extracts `client_revision` directly from https://web.whatsapp.com/ HTML.
 */
async function fetchWaWebVersionFromHtml(): Promise<WAVersionTuple | null> {
	try {
		const res = await fetch("https://web.whatsapp.com/", {
			method: "GET",
			headers: WA_WEB_HEADERS,
			signal: AbortSignal.timeout(10_000),
		})
		if (!res.ok) return null
		const html = await res.text()
		const match = html.match(/\\?"client_revision\\?":\s*(\d+)/)
		const rev = match?.[1] ? Number.parseInt(match[1], 10) : Number.NaN
		if (!Number.isFinite(rev) || rev <= 0) return null
		return [2, 3000, rev]
	} catch {
		return null
	}
}

/**
 * Automatically resolves the latest WhatsApp Web protocol version using a multi-source cascade:
 * 1. Live `https://web.whatsapp.com/sw.js` via `fetchLatestWaWebVersion`
 * 2. Live `https://web.whatsapp.com/` HTML `client_revision`
 * 3. Highest of GitHub `fetchLatestBaileysVersion` vs PostgreSQL last-known-good version
 */
export async function resolveWaWebVersion(): Promise<WAVersionTuple> {
	const isFresh =
		cachedVersion !== null &&
		Date.now() - cachedVersionAt < VERSION_CACHE_TTL_MS
	if (isFresh && cachedVersion) {
		return cachedVersion
	}

	// 1. Primary: live WhatsApp Web Service Worker (sw.js)
	try {
		const waWeb = await fetchLatestWaWebVersion({})
		if (waWeb.isLatest && isValidVersionTuple(waWeb.version)) {
			cachedVersion = waWeb.version
			cachedVersionAt = Date.now()
			logger.system(
				"/modules/baileys/utils/waVersion.ts",
				`Resolved live WA Web version (sw.js): ${waWeb.version.join(".")}`,
			)
			return waWeb.version
		}
	} catch (err) {
		logger.warn(
			"/modules/baileys/utils/waVersion.ts",
			`Primary WA Web sw.js version fetch failed: ${err}`,
		)
	}

	// 2. Secondary: live WhatsApp Web homepage HTML
	const htmlVersion = await fetchWaWebVersionFromHtml()
	if (htmlVersion) {
		cachedVersion = htmlVersion
		cachedVersionAt = Date.now()
		logger.system(
			"/modules/baileys/utils/waVersion.ts",
			`Resolved live WA Web version (html): ${htmlVersion.join(".")}`,
		)
		return htmlVersion
	}

	// 3. Tertiary: pick highest between PostgreSQL last-known-good and Baileys GitHub fallback
	const [dbVersion, baileysFallback] = await Promise.all([
		loadLastKnownGoodVersion(),
		fetchLatestBaileysVersion().catch(() => null),
	])

	const ghVersion =
		baileysFallback && isValidVersionTuple(baileysFallback.version)
			? baileysFallback.version
			: null

	let chosen: WAVersionTuple
	let source: string

	if (dbVersion && ghVersion) {
		if (compareVersions(dbVersion, ghVersion) >= 0) {
			chosen = dbVersion
			source = "db last-known-good"
		} else {
			chosen = ghVersion
			source = "baileys github"
		}
	} else if (dbVersion) {
		chosen = dbVersion
		source = "db last-known-good"
	} else if (ghVersion) {
		chosen = ghVersion
		source = "baileys github"
	} else {
		// Last-resort bundled default from Baileys
		const fallback = await fetchLatestBaileysVersion()
		chosen = fallback.version
		source = "baileys bundled default"
	}

	cachedVersion = chosen
	cachedVersionAt = Date.now()
	logger.warn(
		"/modules/baileys/utils/waVersion.ts",
		`Live WA Web fetch unavailable; using ${source} version: ${chosen.join(".")}`,
	)
	return chosen
}
