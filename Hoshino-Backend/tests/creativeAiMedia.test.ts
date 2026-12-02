import { describe, expect, test } from "bun:test"
import { buildGeminiUserParts } from "../src/utils/ai"
import {
	isThreadsUrl,
	isValidInstagramOrThreadsUrl,
	pickYtdlpEntryUrl,
} from "../src/utils/instagram"
import {
	escapeXml,
	renderBratSticker,
	renderQuoteBubbleSticker,
	wrapTextLines,
} from "../src/utils/quoteSticker"

describe("TASK-014 Downloader, Gemini Multimodal & Creative Stickers", () => {
	test("validates Instagram and Threads URLs cleanly without SSRF", () => {
		expect(
			isValidInstagramOrThreadsUrl("https://www.instagram.com/reel/C9abcXYZ/"),
		).toBe(true)
		expect(
			isValidInstagramOrThreadsUrl("https://instagram.com/p/DB123456/"),
		).toBe(true)
		expect(
			isValidInstagramOrThreadsUrl(
				"https://www.threads.net/@user/post/DUAdQcAkhRP",
			),
		).toBe(true)
		expect(
			isValidInstagramOrThreadsUrl(
				"https://www.threads.com/@prm2.0/post/DUAdQcAkhRP",
			),
		).toBe(true)
		expect(
			isValidInstagramOrThreadsUrl("https://youtube.com/watch?v=12345"),
		).toBe(false)
		expect(isValidInstagramOrThreadsUrl("http://127.0.0.1/reel/abc")).toBe(
			false,
		)

		expect(isThreadsUrl("https://www.threads.net/@foo/post/bar")).toBe(true)
		expect(isThreadsUrl("https://www.threads.com/@foo/post/bar")).toBe(true)
		expect(isThreadsUrl("https://www.instagram.com/reel/xyz")).toBe(false)

		const dashPicked = pickYtdlpEntryUrl({
			formats: [
				{
					url: "https://cdn.example.com/audio.m4a",
					ext: "m4a",
					vcodec: "none",
					acodec: "mp4a.40.5",
				},
				{ url: "https://cdn.example.com/prog3.mp4", ext: "mp4" },
				{
					url: "https://cdn.example.com/dashv.mp4",
					ext: "mp4",
					vcodec: "avc1",
					acodec: "none",
				},
			],
		})
		expect(dashPicked).toEqual({
			url: "https://cdn.example.com/prog3.mp4",
			kind: "video",
		})
	})

	test("buildGeminiUserParts includes valid inlineData attachments before prompt text", () => {
		const parts = buildGeminiUserParts("Describe this sticker and voice note", [
			{ mimeType: "image/png", dataBase64: "iVBORw0KGgo=", label: "Sticker" },
			{ mimeType: "audio/ogg", dataBase64: "T2dnUw==", label: "Voice Note" },
			{ mimeType: "", dataBase64: "ignored" },
		])

		expect(parts).toHaveLength(3)
		expect(parts[0]).toEqual({
			inlineData: { mimeType: "image/png", data: "iVBORw0KGgo=" },
		})
		expect(parts[1]).toEqual({
			inlineData: { mimeType: "audio/ogg", data: "T2dnUw==" },
		})
		expect(parts[2]).toEqual({ text: "Describe this sticker and voice note" })
	})

	test("escapeXml and wrapTextLines sanitize and wrap SVG typography cleanly", () => {
		expect(escapeXml(`Hello <Sensei> & "Friends" \u0007test`)).toBe(
			"Hello &lt;Sensei&gt; &amp; &quot;Friends&quot; test",
		)

		const wrapped = wrapTextLines(
			"One two three four five six seven eight",
			12,
			3,
		)
		expect(wrapped.length).toBeLessThanOrEqual(3)
		expect(wrapped.every((l) => l.length <= 15)).toBe(true)
	})

	test("renderQuoteBubbleSticker produces valid WebP EXIF sticker in dark & light themes", async () => {
		const darkSticker = await renderQuoteBubbleSticker({
			name: "Takanashi Hoshino",
			text: "Uhe~ Atama itai yo Sensei...",
			theme: "dark",
			timestampLabel: "14:20",
		})
		expect(darkSticker.subarray(0, 4).toString("ascii")).toBe("RIFF")
		expect(darkSticker.subarray(8, 12).toString("ascii")).toBe("WEBP")
		expect(darkSticker.length).toBeGreaterThan(500)

		const lightSticker = await renderQuoteBubbleSticker({
			name: "Sensei",
			text: "Time for raid practice!",
			theme: "light",
		})
		expect(lightSticker.subarray(0, 4).toString("ascii")).toBe("RIFF")
		expect(lightSticker.subarray(8, 12).toString("ascii")).toBe("WEBP")
	})

	test("renderBratSticker generates valid minimalist white and dark WebP stickers", async () => {
		const whiteBrat = await renderBratSticker({
			text: "abydos foreclosure task force",
		})
		expect(whiteBrat.subarray(0, 4).toString("ascii")).toBe("RIFF")
		expect(whiteBrat.subarray(8, 12).toString("ascii")).toBe("WEBP")

		const darkBrat = await renderBratSticker({
			text: "atsui yo~",
			inverted: true,
		})
		expect(darkBrat.subarray(0, 4).toString("ascii")).toBe("RIFF")
		expect(darkBrat.subarray(8, 12).toString("ascii")).toBe("WEBP")
	})
})
