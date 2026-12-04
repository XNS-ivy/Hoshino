import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import {
	CookieConflictError,
	CookieNotFoundError,
	CookieValidationError,
	createCookie,
	deleteCookie,
	listCookies,
	normalizeCookiePlatform,
	parseAndNormalizeCookieContent,
	readCookie,
	resolveCookieFile,
	toCookieFilename,
	updateCookie,
	withYtdlpCookies,
} from "../src/utils/cookies"

describe("TASK-020 Dynamic Cookies Manager & yt-dlp Resolver", () => {
	let tmpDir: string

	beforeEach(async () => {
		tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_cookies_test_"))
	})

	afterEach(async () => {
		await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
	})

	test("normalizes platform slugs and rejects traversal characters", () => {
		expect(normalizeCookiePlatform("Instagram")).toBe("instagram")
		expect(normalizeCookiePlatform("youtube-cookie.txt")).toBe("youtube")
		expect(toCookieFilename("instagram")).toBe("instagram-cookie.txt")
		expect(toCookieFilename("x_alt-cookie.txt")).toBe("x_alt-cookie.txt")

		expect(() => normalizeCookiePlatform("../secret")).toThrow(
			CookieValidationError,
		)
		expect(() => normalizeCookiePlatform("foo/bar")).toThrow(
			CookieValidationError,
		)
		expect(() => normalizeCookiePlatform("   ")).toThrow(CookieValidationError)
	})

	test("parses Netscape #HttpOnly_ rows and converts Cookie-Editor JSON to Netscape format", () => {
		const netscape = parseAndNormalizeCookieContent(
			"#HttpOnly_.instagram.com\tTRUE\t/\tTRUE\t1798761600\tsessionid\tabc123\n.instagram.com\tTRUE\t/\tFALSE\t0\tcsrftoken\txyz",
		)
		expect(netscape.cookieCount).toBe(2)
		expect(netscape.domains).toEqual([".instagram.com"])
		expect(netscape.normalizedContent).toContain("# Netscape HTTP Cookie File")
		expect(netscape.normalizedContent).toContain("#HttpOnly_.instagram.com")

		const jsonExport = JSON.stringify([
			{
				domain: ".youtube.com",
				path: "/",
				secure: true,
				httpOnly: true,
				expirationDate: 1800000000.5,
				name: "SID",
				value: "yt_sid_token",
			},
		])
		const converted = parseAndNormalizeCookieContent(jsonExport)
		expect(converted.cookieCount).toBe(1)
		expect(converted.domains).toEqual([".youtube.com"])
		expect(converted.normalizedContent).toContain(
			"#HttpOnly_.youtube.com\tTRUE\t/\tTRUE\t1800000000\tSID\tyt_sid_token",
		)

		expect(() => parseAndNormalizeCookieContent("hello world")).toThrow(
			CookieValidationError,
		)
	})

	test("executes full CRUD lifecycle and dynamic yt-dlp resolution cleanly", async () => {
		const sampleNetscape =
			".instagram.com\tTRUE\t/\tTRUE\t1798761600\tsessionid\ttest_val"
		const created = await createCookie("instagram", sampleNetscape, {
			cookiesDir: tmpDir,
		})
		expect(created.fileName).toBe("instagram-cookie.txt")
		expect(created.cookieCount).toBe(1)

		await expect(
			createCookie("instagram", sampleNetscape, { cookiesDir: tmpDir }),
		).rejects.toThrow(CookieConflictError)

		const listed = await listCookies(tmpDir)
		expect(listed).toHaveLength(1)
		expect(listed[0]?.fileName).toBe("instagram-cookie.txt")

		const read = await readCookie("instagram", tmpDir)
		expect(read.content).toContain("sessionid\ttest_val")

		const resolved = await resolveCookieFile("instagram", tmpDir)
		expect(resolved).toBe(path.join(tmpDir, "instagram-cookie.txt"))

		const ytdlOpts = await withYtdlpCookies(
			"instagram",
			{ dumpSingleJson: true },
			tmpDir,
		)
		expect(ytdlOpts.cookies).toBe(path.join(tmpDir, "instagram-cookie.txt"))

		const missingOpts = await withYtdlpCookies(
			"youtube",
			{ dumpSingleJson: true },
			tmpDir,
		)
		expect(missingOpts.cookies).toBeUndefined()

		const updated = await updateCookie(
			"instagram",
			".instagram.com\tTRUE\t/\tTRUE\t1798761600\tsessionid\tnew_val",
			{ newPlatform: "ig_alt", cookiesDir: tmpDir },
		)
		expect(updated.fileName).toBe("ig_alt-cookie.txt")
		expect(updated.content).toContain("new_val")

		await expect(readCookie("instagram", tmpDir)).rejects.toThrow(
			CookieNotFoundError,
		)

		const deleted = await deleteCookie("ig_alt", tmpDir)
		expect(deleted.fileName).toBe("ig_alt-cookie.txt")
		expect(await listCookies(tmpDir)).toHaveLength(0)
	})
})
