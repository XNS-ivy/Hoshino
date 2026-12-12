import { describe, expect, test } from "bun:test"
import type { WASocket } from "baileys"
import { buildGeminiUserParts } from "../src/utils/ai"
import {
	deliverInstagramOrThreadsMedia,
	inferMediaKindFromUrl,
	isThreadsUrl,
	isValidInstagramOrThreadsUrl,
	pickYtdlpEntryUrl,
} from "../src/utils/instagram"
import { sniffMediaBuffer } from "../src/utils/media"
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

	test("inferMediaKindFromUrl and sniffMediaBuffer detect RapidCDN MP4 streams and reject HTML", async () => {
		const header = Buffer.from(
			JSON.stringify({ typ: "JWT", alg: "HS256" }),
		).toString("base64url")
		const videoPayload = Buffer.from(
			JSON.stringify({
				url: "https://scontent.cdninstagram.com/o1/v/t2/f2/reel.mp4?dl=1",
				filename: "snapsave-app_12345.mp4",
			}),
		).toString("base64url")
		const imagePayload = Buffer.from(
			JSON.stringify({
				url: "https://scontent.cdninstagram.com/v/t51/photo.jpg",
				filename: "snapsave-app_12345.jpg",
			}),
		).toString("base64url")

		expect(
			inferMediaKindFromUrl(
				`https://d.rapidcdn.app/v2?token=${header}.${videoPayload}.sig&dl=1`,
			),
		).toBe("video")
		expect(
			inferMediaKindFromUrl(
				`https://d.rapidcdn.app/v2?token=${header}.${imagePayload}.sig&dl=1`,
			),
		).toBe("image")

		// MP4 served under application/octet-stream must sniff as video/mp4
		const mp4Magic = Buffer.from([
			0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d,
			0x00, 0x00, 0x02, 0x00,
		])
		expect(
			sniffMediaBuffer(
				mp4Magic,
				"application/octet-stream",
				"attachment; filename=snapsave-app_123.mp4",
			),
		).toEqual({ kind: "video", mimetype: "video/mp4" })

		// JPEG and AVIF still images must sniff as image
		const jpegMagic = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10])
		expect(sniffMediaBuffer(jpegMagic, "application/octet-stream")).toEqual({
			kind: "image",
			mimetype: "image/jpeg",
		})
		const avifMagic = Buffer.from([
			0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x61, 0x76, 0x69, 0x66,
		])
		expect(sniffMediaBuffer(avifMagic, "application/octet-stream")).toEqual({
			kind: "image",
			mimetype: "image/avif",
		})

		// HTML error page disguised under HTTP 200 must be rejected
		expect(
			sniffMediaBuffer(
				Buffer.from("<!DOCTYPE html><html><body>Blocked</body></html>"),
				"text/html; charset=utf-8",
			).kind,
		).toBe("invalid")

		// End-to-end delivery must dispatch MP4 bytes with { video } even if item.kind was mislabeled "image"
		const sentPayloads: Array<Record<string, unknown>> = []
		const originalFetch = globalThis.fetch
		globalThis.fetch = (async () =>
			new Response(mp4Magic, {
				status: 200,
				headers: {
					"content-type": "application/octet-stream",
					"content-disposition": "attachment; filename=reel.mp4",
				},
			})) as unknown as typeof fetch

		try {
			const mockSock = {
				sendMessage: async (_jid: string, content: Record<string, unknown>) => {
					sentPayloads.push(content)
					return { key: { id: "sent-1" } }
				},
			} as unknown as WASocket

			const delivered = await deliverInstagramOrThreadsMedia({
				sock: mockSock,
				jid: "628123456@s.whatsapp.net",
				result: {
					source: "threads",
					url: "https://www.threads.net/@user/post/ABC",
					items: [{ kind: "image", url: "https://cdn.example.com/opaque" }],
				},
			})
			expect(delivered).toEqual({ deliveredCount: 1, mediaSummary: "video" })
			expect(sentPayloads).toHaveLength(1)
			expect(Buffer.isBuffer(sentPayloads[0]?.video)).toBe(true)
			expect(sentPayloads[0]?.image).toBeUndefined()
			expect(sentPayloads[0]?.mimetype).toBe("video/mp4")
		} finally {
			globalThis.fetch = originalFetch
		}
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
