import fs from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { resolveDataSubdir } from "@utils/androidShim"

const MODULE_DIR =
	import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url))

export const COOKIES_DIR = process.env.HOSHINO_DATA_DIR?.trim()
	? resolveDataSubdir("cookies")
	: path.resolve(MODULE_DIR, "../../cookies")
export const COOKIE_FILE_SUFFIX = "-cookie.txt"
const MAX_COOKIE_BYTES = 2 * 1024 * 1024 // 2 MB
const PLATFORM_SLUG_REGEX = /^[a-z0-9][a-z0-9_-]{0,47}$/

const PLATFORM_ALIAS_MAP: Record<string, string[]> = {
	instagram: ["instagram", "ig"],
	youtube: ["youtube", "yt"],
	facebook: ["facebook", "fb"],
	twitter: ["twitter", "x"],
	tiktok: ["tiktok", "tt"],
	threads: ["threads", "instagram"],
	soundcloud: ["soundcloud", "sc"],
}

export class CookieValidationError extends Error {
	override name = "CookieValidationError"
}

export class CookieNotFoundError extends Error {
	override name = "CookieNotFoundError"
}

export class CookieConflictError extends Error {
	override name = "CookieConflictError"
}

export interface CookieSummary {
	platform: string
	fileName: string
	sizeBytes: number
	cookieCount: number
	domains: string[]
	updatedAt: string
}

export interface CookieDetail extends CookieSummary {
	content: string
}

/**
 * Normalizes a platform name or `*-cookie.txt` filename into a safe lowercase slug.
 */
export function normalizeCookiePlatform(input: string): string {
	const raw = input.trim()
	if (!raw) {
		throw new CookieValidationError("Platform name is required.")
	}
	if (
		raw.includes("..") ||
		raw.includes("/") ||
		raw.includes("\\") ||
		raw.includes("\0")
	) {
		throw new CookieValidationError("Invalid characters in platform name.")
	}

	const lower = raw
		.toLowerCase()
		.replace(/-cookie\.txt$/i, "")
		.replace(/\.txt$/i, "")

	if (!PLATFORM_SLUG_REGEX.test(lower)) {
		throw new CookieValidationError(
			"Platform name must start with a letter or digit and contain only a-z, 0-9, '-' or '_' (e.g. instagram, youtube).",
		)
	}

	return lower
}

/**
 * Converts a platform slug or cookie filename into the canonical `<platform>-cookie.txt` filename.
 */
export function toCookieFilename(platformOrFile: string): string {
	return `${normalizeCookiePlatform(platformOrFile)}${COOKIE_FILE_SUFFIX}`
}

function resolveSafeCookiePath(
	platformOrFile: string,
	cookiesDir = COOKIES_DIR,
): { platform: string; fileName: string; filePath: string } {
	const platform = normalizeCookiePlatform(platformOrFile)
	const fileName = `${platform}${COOKIE_FILE_SUFFIX}`
	const resolvedDir = path.resolve(cookiesDir)
	const filePath = path.resolve(resolvedDir, fileName)

	if (!filePath.startsWith(`${resolvedDir}${path.sep}`)) {
		throw new CookieValidationError("Resolved cookie path escapes cookies dir.")
	}

	return { platform, fileName, filePath }
}

interface JsonCookieEntry {
	domain?: unknown
	path?: unknown
	secure?: unknown
	httpOnly?: unknown
	expirationDate?: unknown
	expiry?: unknown
	name?: unknown
	value?: unknown
}

function convertJsonCookiesToNetscape(raw: string): string | null {
	let parsed: unknown
	try {
		parsed = JSON.parse(raw)
	} catch {
		return null
	}

	const list = Array.isArray(parsed)
		? parsed
		: parsed &&
				typeof parsed === "object" &&
				Array.isArray((parsed as { cookies?: unknown }).cookies)
			? (parsed as { cookies: unknown[] }).cookies
			: null
	if (!list || list.length === 0) {
		return null
	}

	const rows: string[] = []
	for (const item of list) {
		if (!item || typeof item !== "object") continue
		const c = item as JsonCookieEntry
		if (
			typeof c.domain !== "string" ||
			typeof c.name !== "string" ||
			typeof c.value !== "string"
		) {
			continue
		}
		const cleanDomain = c.domain.trim()
		if (!cleanDomain) continue

		const domainPrefix =
			c.httpOnly === true && !cleanDomain.startsWith("#HttpOnly_")
				? `#HttpOnly_${cleanDomain}`
				: cleanDomain
		const includeSubdomains = cleanDomain.startsWith(".") ? "TRUE" : "FALSE"
		const cookiePath =
			typeof c.path === "string" && c.path.trim() ? c.path.trim() : "/"
		const secure = c.secure === true ? "TRUE" : "FALSE"
		const rawExpiry =
			typeof c.expirationDate === "number"
				? c.expirationDate
				: typeof c.expiry === "number"
					? c.expiry
					: 0
		const expiry =
			Number.isFinite(rawExpiry) && rawExpiry > 0 ? Math.floor(rawExpiry) : 0

		rows.push(
			[
				domainPrefix,
				includeSubdomains,
				cookiePath,
				secure,
				String(expiry),
				c.name,
				c.value,
			].join("\t"),
		)
	}

	if (rows.length === 0) return null
	return `# Netscape HTTP Cookie File\n# Converted for Hoshino yt-dlp\n\n${rows.join("\n")}\n`
}

/**
 * Parses, validates, and normalizes Netscape `cookies.txt` or Cookie-Editor JSON cookie content.
 */
export function parseAndNormalizeCookieContent(rawContent: string): {
	normalizedContent: string
	cookieCount: number
	domains: string[]
} {
	if (typeof rawContent !== "string") {
		throw new CookieValidationError("Cookie content must be a string.")
	}
	const byteSize = Buffer.byteLength(rawContent, "utf8")
	if (byteSize === 0 || !rawContent.trim()) {
		throw new CookieValidationError("Cookie content cannot be empty.")
	}
	if (byteSize > MAX_COOKIE_BYTES) {
		throw new CookieValidationError(
			`Cookie content exceeds maximum allowed size (${MAX_COOKIE_BYTES} bytes).`,
		)
	}

	const trimmed = rawContent.trim()
	let working = rawContent.replace(/\r\n/g, "\n").replace(/\r/g, "\n")

	if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
		const converted = convertJsonCookiesToNetscape(trimmed)
		if (!converted) {
			throw new CookieValidationError(
				"Invalid JSON cookie payload. Provide an array of { domain, name, value } cookies or Netscape cookies.txt text.",
			)
		}
		working = converted
	}

	const lines = working.split("\n")
	const normalizedLines: string[] = []
	const domainSet = new Set<string>()
	let cookieCount = 0
	let hasNetscapeHeader = false

	for (const rawLine of lines) {
		const line = rawLine.trimEnd()
		const stripped = line.trim()
		if (!stripped) {
			normalizedLines.push("")
			continue
		}

		// `#HttpOnly_` marks an HttpOnly Netscape cookie row rather than a comment
		const isHttpOnlyRow = stripped.startsWith("#HttpOnly_")
		if (stripped.startsWith("#") && !isHttpOnlyRow) {
			if (
				stripped.toLowerCase().includes("netscape http cookie file") ||
				stripped.toLowerCase().includes("http cookie file")
			) {
				hasNetscapeHeader = true
			}
			normalizedLines.push(stripped)
			continue
		}

		const tabCols = stripped.split("\t")
		const cols = tabCols.length >= 7 ? tabCols : stripped.split(/\s+/)
		if (cols.length < 7) {
			continue
		}

		const domainToken = (cols[0] || "").replace(/^#HttpOnly_/i, "").trim()
		const cookieName = (cols[5] || "").trim()
		if (!domainToken || !cookieName) {
			continue
		}

		cookieCount++
		domainSet.add(domainToken.toLowerCase())

		if (tabCols.length >= 7) {
			normalizedLines.push(stripped)
		} else {
			const normalizedCols = [
				cols[0]!,
				cols[1]!,
				cols[2]!,
				cols[3]!,
				cols[4]!,
				cols[5]!,
				cols.slice(6).join(" "),
			]
			normalizedLines.push(normalizedCols.join("\t"))
		}
	}

	if (cookieCount === 0) {
		throw new CookieValidationError(
			"No valid Netscape cookie entries found. Export cookies in Netscape cookies.txt format (7 tab-separated columns) or Cookie-Editor JSON.",
		)
	}

	const body = `${normalizedLines.join("\n").trimEnd()}\n`
	const normalizedContent = hasNetscapeHeader
		? body
		: `# Netscape HTTP Cookie File\n${body}`

	return {
		normalizedContent,
		cookieCount,
		domains: Array.from(domainSet).slice(0, 20),
	}
}

function summarizeCookieText(content: string): {
	cookieCount: number
	domains: string[]
} {
	try {
		const parsed = parseAndNormalizeCookieContent(content)
		return {
			cookieCount: parsed.cookieCount,
			domains: parsed.domains,
		}
	} catch {
		return { cookieCount: 0, domains: [] }
	}
}

/**
 * Lists all `*-cookie.txt` files stored inside the cookies directory without exposing secret token values.
 */
export async function listCookies(
	cookiesDir = COOKIES_DIR,
): Promise<CookieSummary[]> {
	await fs.mkdir(cookiesDir, { recursive: true })
	const entries = await fs.readdir(cookiesDir, { withFileTypes: true })
	const summaries: CookieSummary[] = []

	for (const entry of entries) {
		if (!entry.isFile()) continue
		if (!entry.name.toLowerCase().endsWith(COOKIE_FILE_SUFFIX)) continue

		let platform: string
		try {
			platform = normalizeCookiePlatform(entry.name)
		} catch {
			continue
		}

		const fullPath = path.join(cookiesDir, entry.name)
		const [stat, content] = await Promise.all([
			fs.stat(fullPath),
			fs.readFile(fullPath, "utf8"),
		])
		const meta = summarizeCookieText(content)
		summaries.push({
			platform,
			fileName: entry.name,
			sizeBytes: stat.size,
			cookieCount: meta.cookieCount,
			domains: meta.domains,
			updatedAt: stat.mtime.toISOString(),
		})
	}

	return summaries.sort((a, b) => a.platform.localeCompare(b.platform))
}

/**
 * Reads a specific `<platform>-cookie.txt` file including raw normalized content for editing.
 */
export async function readCookie(
	platformOrFile: string,
	cookiesDir = COOKIES_DIR,
): Promise<CookieDetail> {
	const { platform, fileName, filePath } = resolveSafeCookiePath(
		platformOrFile,
		cookiesDir,
	)

	let stat: Awaited<ReturnType<typeof fs.stat>>
	let content: string
	try {
		;[stat, content] = await Promise.all([
			fs.stat(filePath),
			fs.readFile(filePath, "utf8"),
		])
	} catch (err) {
		if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
			throw new CookieNotFoundError(`Cookie file "${fileName}" was not found.`)
		}
		throw err
	}

	const meta = summarizeCookieText(content)
	return {
		platform,
		fileName,
		sizeBytes: stat.size,
		cookieCount: meta.cookieCount,
		domains: meta.domains,
		updatedAt: stat.mtime.toISOString(),
		content,
	}
}

/**
 * Creates a new `<platform>-cookie.txt` file after validating and normalizing its cookie entries.
 */
export async function createCookie(
	platformOrFile: string,
	rawContent: string,
	options: { overwrite?: boolean; cookiesDir?: string } = {},
): Promise<CookieDetail> {
	const cookiesDir = options.cookiesDir ?? COOKIES_DIR
	const { platform, fileName, filePath } = resolveSafeCookiePath(
		platformOrFile,
		cookiesDir,
	)
	const { normalizedContent, cookieCount, domains } =
		parseAndNormalizeCookieContent(rawContent)

	await fs.mkdir(cookiesDir, { recursive: true })

	if (!options.overwrite) {
		try {
			await fs.access(filePath)
			throw new CookieConflictError(
				`Cookie file "${fileName}" already exists. Use update instead.`,
			)
		} catch (err) {
			if (err instanceof CookieConflictError) throw err
		}
	}

	await fs.writeFile(filePath, normalizedContent, "utf8")
	const stat = await fs.stat(filePath)

	return {
		platform,
		fileName,
		sizeBytes: stat.size,
		cookieCount,
		domains,
		updatedAt: stat.mtime.toISOString(),
		content: normalizedContent,
	}
}

/**
 * Updates an existing `<platform>-cookie.txt` file (and optionally renames it to a new platform slug).
 */
export async function updateCookie(
	platformOrFile: string,
	rawContent: string,
	options: { newPlatform?: string; cookiesDir?: string } = {},
): Promise<CookieDetail> {
	const cookiesDir = options.cookiesDir ?? COOKIES_DIR
	const source = resolveSafeCookiePath(platformOrFile, cookiesDir)
	try {
		await fs.access(source.filePath)
	} catch {
		throw new CookieNotFoundError(
			`Cookie file "${source.fileName}" was not found.`,
		)
	}

	const target = options.newPlatform?.trim()
		? resolveSafeCookiePath(options.newPlatform, cookiesDir)
		: source
	const { normalizedContent, cookieCount, domains } =
		parseAndNormalizeCookieContent(rawContent)

	if (target.filePath !== source.filePath) {
		try {
			await fs.access(target.filePath)
			throw new CookieConflictError(
				`Target cookie file "${target.fileName}" already exists.`,
			)
		} catch (err) {
			if (err instanceof CookieConflictError) throw err
		}
	}

	await fs.writeFile(target.filePath, normalizedContent, "utf8")
	if (target.filePath !== source.filePath) {
		await fs.unlink(source.filePath).catch(() => {})
	}

	const stat = await fs.stat(target.filePath)
	return {
		platform: target.platform,
		fileName: target.fileName,
		sizeBytes: stat.size,
		cookieCount,
		domains,
		updatedAt: stat.mtime.toISOString(),
		content: normalizedContent,
	}
}

/**
 * Deletes `<platform>-cookie.txt` from disk cleanly.
 */
export async function deleteCookie(
	platformOrFile: string,
	cookiesDir = COOKIES_DIR,
): Promise<{ platform: string; fileName: string }> {
	const { platform, fileName, filePath } = resolveSafeCookiePath(
		platformOrFile,
		cookiesDir,
	)

	try {
		await fs.unlink(filePath)
	} catch (err) {
		if ((err as NodeJS.ErrnoException)?.code === "ENOENT") {
			throw new CookieNotFoundError(`Cookie file "${fileName}" was not found.`)
		}
		throw err
	}

	return { platform, fileName }
}

/**
 * Dynamically resolves the active `<platform>-cookie.txt` file path on disk for yt-dlp without requiring restarts.
 */
export async function resolveCookieFile(
	platform: string,
	cookiesDir = COOKIES_DIR,
): Promise<string | undefined> {
	let slug: string
	try {
		slug = normalizeCookiePlatform(platform)
	} catch {
		return undefined
	}

	const candidates = PLATFORM_ALIAS_MAP[slug] || [slug]
	for (const candidate of candidates) {
		const candidatePath = path.join(
			cookiesDir,
			`${candidate}${COOKIE_FILE_SUFFIX}`,
		)
		try {
			const stat = await fs.stat(candidatePath)
			if (stat.isFile() && stat.size > 0) {
				return candidatePath
			}
		} catch {
			// Candidate cookie file absent; try next alias
		}
	}

	return undefined
}

/**
 * Attaches `{ cookies: <path> }` to youtube-dl-exec options whenever a matching `<platform>-cookie.txt` exists.
 */
export async function withYtdlpCookies<T extends Record<string, unknown>>(
	platform: string,
	options: T,
	cookiesDir = COOKIES_DIR,
): Promise<T & { cookies?: string }> {
	const cookiePath = await resolveCookieFile(platform, cookiesDir)
	return cookiePath ? { ...options, cookies: cookiePath } : { ...options }
}

/**
 * Builds an HTTP `Cookie` request header from `<platform>-cookie.txt` scoped strictly
 * to matching target domains and non-expired entries.
 */
export async function readHttpCookieHeader(
	platform: string,
	targetUrl: string,
	cookiesDir = COOKIES_DIR,
): Promise<string | undefined> {
	const cookiePath = await resolveCookieFile(platform, cookiesDir)
	if (!cookiePath) return undefined

	let parsedUrl: URL
	try {
		parsedUrl = new URL(targetUrl)
	} catch {
		return undefined
	}

	const hostname = parsedUrl.hostname.toLowerCase()
	const isHttps = parsedUrl.protocol === "https:"
	const nowSec = Math.floor(Date.now() / 1000)

	let rawContent: string
	try {
		rawContent = await fs.readFile(cookiePath, "utf8")
	} catch {
		return undefined
	}

	const pairs: string[] = []
	for (const rawLine of rawContent.split(/\r?\n/)) {
		const trimmed = rawLine.trim()
		if (!trimmed) continue
		const isHttpOnly = trimmed.startsWith("#HttpOnly_")
		if (trimmed.startsWith("#") && !isHttpOnly) continue

		const cols = trimmed.includes("\t")
			? trimmed.split("\t")
			: trimmed.split(/\s+/)
		if (cols.length < 7) continue

		const domainRaw = (cols[0] || "")
			.replace(/^#HttpOnly_/i, "")
			.trim()
			.toLowerCase()
		const cleanDomain = domainRaw.replace(/^\./, "")
		if (!cleanDomain) continue

		const matchesHost = domainRaw.startsWith(".")
			? hostname === cleanDomain || hostname.endsWith(`.${cleanDomain}`)
			: hostname === cleanDomain
		if (!matchesHost) continue

		const secureOnly = (cols[3] || "").toUpperCase() === "TRUE"
		if (secureOnly && !isHttps) continue

		const expiry = Number.parseInt(cols[4] || "0", 10)
		if (Number.isFinite(expiry) && expiry > 0 && expiry < nowSec) continue

		const name = (cols[5] || "").trim()
		const value = cols.slice(6).join("\t")
		if (!name) continue
		pairs.push(`${name}=${value}`)
	}

	return pairs.length > 0 ? pairs.join("; ") : undefined
}
