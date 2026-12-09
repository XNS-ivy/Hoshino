import { afterEach, beforeEach, describe, expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { isExpectedUnavailableViewOnceError } from "../src/modules/baileys/utils/viewOnceHelper"
import { toPgTextArrayLiteral } from "../src/repositories/command.repository"
import { buildYoutubeSearchTarget } from "../src/utils/youtube"
import { resolveDownloadedMediaFile } from "../src/utils/ytdlp"

describe("Urgent Crashlytics Fixes (TASK-022 / TASK-023 / TASK-024)", () => {
	let tmpDir: string

	beforeEach(async () => {
		tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_urgent_test_"))
	})

	afterEach(async () => {
		await fs.rm(tmpDir, { recursive: true, force: true }).catch(() => {})
	})

	test("TASK-022: toPgTextArrayLiteral serializes empty and special-character arrays safely", () => {
		expect(toPgTextArrayLiteral([])).toBe("{}")
		expect(toPgTextArrayLiteral(["spam", "toxic"])).toBe('{"spam","toxic"}')
		expect(toPgTextArrayLiteral(['bad"word', "back\\slash", "a,b"])).toBe(
			'{"bad\\"word","back\\\\slash","a,b"}',
		)
	})

	test("TASK-023: resolveDownloadedMediaFile resolves preferred audio extension and ignores partial files", async () => {
		await fs.writeFile(
			path.join(tmpDir, "media.mp3.part"),
			Buffer.from("partial"),
		)
		await fs.writeFile(path.join(tmpDir, "media.ytdl"), Buffer.from("meta"))
		await fs.writeFile(path.join(tmpDir, "empty.mp3"), Buffer.alloc(0))
		await fs.writeFile(path.join(tmpDir, "media.m4a"), Buffer.from("m4a-bytes"))
		await fs.writeFile(path.join(tmpDir, "media.mp3"), Buffer.from("mp3-bytes"))

		const resolved = await resolveDownloadedMediaFile(tmpDir, [
			"mp3",
			"m4a",
			"webm",
		])
		expect(resolved.ext).toBe("mp3")
		expect(resolved.buffer.toString()).toBe("mp3-bytes")
	})

	test("TASK-023: resolveDownloadedMediaFile falls back to alternate extension or throws DownloaderError", async () => {
		await fs.writeFile(
			path.join(tmpDir, "media.webm"),
			Buffer.from("webm-audio"),
		)

		const fallback = await resolveDownloadedMediaFile(tmpDir, [
			"mp3",
			"m4a",
			"webm",
		])
		expect(fallback.ext).toBe("webm")
		expect(fallback.buffer.toString()).toBe("webm-audio")

		const emptyDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino_empty_"))
		try {
			await expect(
				resolveDownloadedMediaFile(emptyDir, ["mp3"]),
			).rejects.toThrow("yt-dlp finished without producing")
		} finally {
			await fs.rm(emptyDir, { recursive: true, force: true }).catch(() => {})
		}
	})

	test("TASK-024: isExpectedUnavailableViewOnceError classifies expired/missing media locators cleanly", () => {
		expect(
			isExpectedUnavailableViewOnceError(
				new Error("No valid media URL or directPath present in message"),
			),
		).toBe(true)
		expect(
			isExpectedUnavailableViewOnceError(
				new Error(
					"Media locator missing (ViewOnce stream expired or stripped from quoted message).",
				),
			),
		).toBe(true)
		expect(
			isExpectedUnavailableViewOnceError(
				new Error("Download failed with status code 410"),
			),
		).toBe(true)
		expect(
			isExpectedUnavailableViewOnceError(
				new Error("Cannot derive from empty media key"),
			),
		).toBe(true)
		expect(
			isExpectedUnavailableViewOnceError(
				new Error(
					"ViewOnce media key is empty or withheld by WhatsApp server (view_once_unavailable_fanout).",
				),
			),
		).toBe(true)
		expect(
			isExpectedUnavailableViewOnceError(
				new Error('"imageMessage" message is not a media message'),
			),
		).toBe(true)
		expect(
			isExpectedUnavailableViewOnceError(
				new Error("Unexpected socket decryption panic"),
			),
		).toBe(false)
	})

	test("TASK-023: buildYoutubeSearchTarget never double-prefixes ytsearch1:", () => {
		expect(buildYoutubeSearchTarget("Through Patches Of Violet")).toBe(
			"ytsearch1:Through Patches Of Violet",
		)
		expect(
			buildYoutubeSearchTarget("ytsearch1:Through Patches Of Violet"),
		).toBe("ytsearch1:Through Patches Of Violet")
		expect(
			buildYoutubeSearchTarget("https://www.youtube.com/watch?v=G_JfKOjwzwo"),
		).toBe("https://www.youtube.com/watch?v=G_JfKOjwzwo")
	})
})
