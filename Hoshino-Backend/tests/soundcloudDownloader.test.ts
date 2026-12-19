import { describe, expect, test } from "bun:test"
import { getPresenceModeForCommand } from "../src/modules/baileys/utils/socketAutomations"
import {
	isValidSoundcloudUrl,
	normalizeSoundcloudUrl,
} from "../src/utils/soundcloud"

describe("SoundCloud Downloader URL Validation & Normalization", () => {
	const SHORT_URL = "https://on.soundcloud.com/tdvWmSqkiBDE5c2Ej0"
	const MOBILE_URL =
		"https://m.soundcloud.com/clwdytunes/fowinw?ref=clipboard&p=a&c=0&si=104a5fa049ab442a935c1d9aaff3006d&utm_source=clipboard&utm_medium=text&utm_campaign=social_sharing"
	const DESKTOP_URL = "https://soundcloud.com/clwdytunes/fowinw"

	test("accepts short, mobile, desktop, and private-token SoundCloud track URLs", () => {
		expect(isValidSoundcloudUrl(SHORT_URL)).toBe(true)
		expect(isValidSoundcloudUrl(MOBILE_URL)).toBe(true)
		expect(isValidSoundcloudUrl(DESKTOP_URL)).toBe(true)
		expect(
			isValidSoundcloudUrl("https://www.soundcloud.com/clwdytunes/fowinw"),
		).toBe(true)
		expect(
			isValidSoundcloudUrl(
				"https://soundcloud.com/clwdytunes/fowinw/s-AbCd123",
			),
		).toBe(true)
		expect(isValidSoundcloudUrl("soundcloud.com/clwdytunes/fowinw")).toBe(true)
	})

	test("rejects spoofed hosts, non-http schemes, userinfo, playlists, and navigation pages", () => {
		expect(isValidSoundcloudUrl("https://soundcloud.com.evil.com/a/b")).toBe(
			false,
		)
		expect(isValidSoundcloudUrl("https://evil.com/soundcloud.com/a/b")).toBe(
			false,
		)
		expect(isValidSoundcloudUrl("javascript:alert(1)")).toBe(false)
		expect(isValidSoundcloudUrl("https://user:pass@soundcloud.com/a/b")).toBe(
			false,
		)
		expect(isValidSoundcloudUrl("http://127.0.0.1/clwdytunes/fowinw")).toBe(
			false,
		)
		expect(isValidSoundcloudUrl("https://soundcloud.com/discover")).toBe(false)
		expect(isValidSoundcloudUrl("https://soundcloud.com/clwdytunes")).toBe(
			false,
		)
		expect(
			isValidSoundcloudUrl("https://soundcloud.com/clwdytunes/sets/album"),
		).toBe(false)
		expect(
			isValidSoundcloudUrl("https://soundcloud.com/clwdytunes/likes"),
		).toBe(false)
		expect(isValidSoundcloudUrl("https://on.soundcloud.com/")).toBe(false)
	})

	test("normalizes mobile/www hosts to soundcloud.com and strips share tracking params", () => {
		expect(normalizeSoundcloudUrl(MOBILE_URL)).toBe(DESKTOP_URL)
		expect(
			normalizeSoundcloudUrl("http://www.soundcloud.com/clwdytunes/fowinw#t=1"),
		).toBe(DESKTOP_URL)
		expect(normalizeSoundcloudUrl(SHORT_URL)).toBe(SHORT_URL)
		expect(normalizeSoundcloudUrl(DESKTOP_URL)).toBe(DESKTOP_URL)
		expect(
			normalizeSoundcloudUrl(
				"https://soundcloud.com/clwdytunes/fowinw?si=abc&custom=1",
			),
		).toBe("https://soundcloud.com/clwdytunes/fowinw?custom=1")
	})

	test("registers recording presence mode for soundcloud command aliases", () => {
		expect(getPresenceModeForCommand("soundcloud")).toBe("recording")
		expect(getPresenceModeForCommand("sc")).toBe("recording")
		expect(getPresenceModeForCommand("scdl")).toBe("recording")
	})
})
