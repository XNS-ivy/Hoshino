import { describe, expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import type { WASocket } from "baileys"
import sharp from "sharp"
import {
	sendMediaAlbum,
	sendMediaAlbumFromUrls,
} from "../src/modules/baileys/utils/albumHelper"
import { readHttpCookieHeader } from "../src/utils/cookies"
import {
	downloadFacebookMedia,
	extractFacebookPhotoCandidatesFromHtml,
	isFacebookPlaceholderImageUrl,
	isValidFacebookUrl,
} from "../src/utils/facebook"
import {
	extractInstagramOrThreadsMedia,
	isValidInstagramOrThreadsUrl,
} from "../src/utils/instagram"
import { normalizeImageForWhatsapp } from "../src/utils/media"
import {
	downloadTwitterMedia,
	extractTwitterInfo,
	isValidTwitterUrl,
	parseFxTwitterResponse,
	parseVxTwitterResponse,
} from "../src/utils/twitter"

describe("TASK-037 Facebook Photo Guard, IG/Twitter Albums & Media Normalization", () => {
	test("validates expanded Facebook URLs and rejects SSRF / non-Facebook hosts", () => {
		expect(
			isValidFacebookUrl("https://www.facebook.com/share/p/1AbCdEf99/"),
		).toBe(true)
		expect(isValidFacebookUrl("https://m.facebook.com/share/r/1XyZ123/")).toBe(
			true,
		)
		expect(
			isValidFacebookUrl("https://www.facebook.com/photo/?fbid=123456"),
		).toBe(true)
		expect(
			isValidFacebookUrl(
				"https://www.facebook.com/SenseiOfficial/posts/pfbid02abcDEF123",
			),
		).toBe(true)
		expect(
			isValidFacebookUrl(
				"https://www.facebook.com/permalink.php?story_fbid=111&id=222",
			),
		).toBe(true)
		expect(isValidFacebookUrl("https://fb.watch/abCdEf123/")).toBe(true)
		expect(isValidFacebookUrl("http://127.0.0.1/photo/?fbid=123")).toBe(false)
		expect(isValidFacebookUrl("https://youtube.com/watch?v=dQw4w9WgXcQ")).toBe(
			false,
		)
	})

	test("isFacebookPlaceholderImageUrl blocks icons/rsrc.php and permits real Facebook CDN photos", () => {
		expect(
			isFacebookPlaceholderImageUrl(
				"https://static.xx.fbcdn.net/rsrc.php/v3/y_/r/2_fb_icon.png",
			),
		).toBe(true)
		expect(
			isFacebookPlaceholderImageUrl(
				"https://www.facebook.com/images/fb_icon_325x325.png",
			),
		).toBe(true)
		expect(
			isFacebookPlaceholderImageUrl("https://www.facebook.com/favicon.ico"),
		).toBe(true)
		expect(
			isFacebookPlaceholderImageUrl(
				"https://scontent.fsub8-2.fna.fbcdn.net/v/t39.30808-1/avatar.jpg?w=32&h=32",
			),
		).toBe(true)
		expect(
			isFacebookPlaceholderImageUrl("data:image/png;base64,iVBORw0KGgo="),
		).toBe(true)

		expect(
			isFacebookPlaceholderImageUrl(
				"https://scontent.fsub8-2.fna.fbcdn.net/v/t39.30808-6/460123456_photo.jpg?stp=dst-jpg_p720x720",
			),
		).toBe(false)
		expect(
			isFacebookPlaceholderImageUrl(
				"https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id=987654321",
			),
		).toBe(false)
	})

	test("extractFacebookPhotoCandidatesFromHtml collects OG & JSON photos while filtering icons", () => {
		const html = `
			<html>
				<head>
					<meta property="og:title" content="Kivotos Festival &amp; Archive" />
					<meta property="og:image" content="https://www.facebook.com/images/fb_icon_325x325.png" />
					<meta property="og:image" content="https://scontent.fsub8-2.fna.fbcdn.net/v/t39.30808-6/first_photo.jpg?a=1&amp;b=2" />
				</head>
				<body>
					<script>
						{"photo_image":{"uri":"https:\\/\\/scontent.fsub8-2.fna.fbcdn.net\\/v\\/t39.30808-6\\/second_photo.jpg"}}
						{"full_size_src":"https:\\/\\/static.xx.fbcdn.net\\/rsrc.php\\/v4\\/icon.png"}
					</script>
				</body>
			</html>
		`

		const extracted = extractFacebookPhotoCandidatesFromHtml(html)
		expect(extracted.title).toBe("Kivotos Festival & Archive")
		expect(extracted.images).toEqual([
			"https://scontent.fsub8-2.fna.fbcdn.net/v/t39.30808-6/first_photo.jpg?a=1&b=2",
			"https://scontent.fsub8-2.fna.fbcdn.net/v/t39.30808-6/second_photo.jpg",
		])
	})

	test("validates Twitter / X domains and parses FixTweet & VxTwitter multi-media albums", () => {
		expect(
			isValidTwitterUrl("https://x.com/bluearchive/status/1899999999999999999"),
		).toBe(true)
		expect(
			isValidTwitterUrl(
				"https://fixupx.com/artist_name/status/1899999999999999999",
			),
		).toBe(true)
		expect(
			extractTwitterInfo("https://vxtwitter.com/sensei_dev/status/1234567890"),
		).toEqual({
			username: "sensei_dev",
			id: "1234567890",
		})

		const fxMixed = parseFxTwitterResponse({
			tweet: {
				text: "Mixed carousel tweet",
				author: { screen_name: "sensei_dev" },
				media: {
					all: [
						{
							type: "photo",
							url: "https://pbs.twimg.com/media/abc123?format=jpg&name=orig",
						},
						{
							type: "video",
							duration: 12.4,
							url: "https://video.twimg.com/ext_tw_video/1/low.mp4",
							variants: [
								{
									content_type: "video/mp4",
									bitrate: 432000,
									url: "https://video.twimg.com/ext_tw_video/1/low.mp4",
								},
								{
									content_type: "video/mp4",
									bitrate: 2176000,
									url: "https://video.twimg.com/ext_tw_video/1/hd.mp4",
								},
							],
						},
					],
				},
			},
		})

		expect(fxMixed).toEqual({
			title: "Mixed carousel tweet",
			uploader: "@sensei_dev",
			duration: "12s",
			items: [
				{
					kind: "image",
					url: "https://pbs.twimg.com/media/abc123?format=jpg&name=large",
				},
				{
					kind: "video",
					url: "https://video.twimg.com/ext_tw_video/1/hd.mp4",
				},
			],
		})

		const vxPhotos = parseVxTwitterResponse({
			text: "Multi-photo tweet",
			user_screen_name: "hoshino_bot",
			media_extended: [
				{
					type: "image",
					url: "https://pbs.twimg.com/media/img1.jpg",
				},
				{
					type: "gif",
					url: "https://video.twimg.com/tweet_video/clip.mp4",
				},
			],
		})

		expect(vxPhotos).toEqual({
			title: "Multi-photo tweet",
			uploader: "@hoshino_bot",
			duration: undefined,
			items: [
				{
					kind: "image",
					url: "https://pbs.twimg.com/media/img1.jpg?format=jpg&name=large",
				},
				{
					kind: "gif",
					url: "https://video.twimg.com/tweet_video/clip.mp4",
				},
			],
		})
	})

	test("downloadTwitterMedia returns type 'album' for mixed photo + video tweet via FixTweet API", async () => {
		const originalFetch = globalThis.fetch
		globalThis.fetch = (async () =>
			new Response(
				JSON.stringify({
					tweet: {
						text: "Event gallery + preview clip",
						author: { screen_name: "kivotos_news" },
						media: {
							all: [
								{
									type: "photo",
									url: "https://pbs.twimg.com/media/slide1.jpg",
								},
								{
									type: "video",
									duration: 8,
									variants: [
										{
											content_type: "video/mp4",
											bitrate: 950000,
											url: "https://video.twimg.com/ext_tw_video/clip.mp4",
										},
									],
								},
							],
						},
					},
				}),
				{
					status: 200,
					headers: { "content-type": "application/json" },
				},
			)) as unknown as typeof fetch

		try {
			const res = await downloadTwitterMedia(
				"https://x.com/kivotos_news/status/1900000000000000001",
			)
			expect(res.type).toBe("album")
			expect(res.uploader).toBe("@kivotos_news")
			expect(res.title).toBe("Event gallery + preview clip")
			expect(res.items).toEqual([
				{
					kind: "image",
					url: "https://pbs.twimg.com/media/slide1.jpg?format=jpg&name=large",
				},
				{
					kind: "video",
					url: "https://video.twimg.com/ext_tw_video/clip.mp4",
				},
			])
		} finally {
			globalThis.fetch = originalFetch
		}
	})

	test("recognizes Instagram /share/ and /<username>/ permalink formats", () => {
		expect(
			isValidInstagramOrThreadsUrl(
				"https://www.instagram.com/share/p/BAcdef123/",
			),
		).toBe(true)
		expect(
			isValidInstagramOrThreadsUrl(
				"https://www.instagram.com/share/reel/BAcdef123/",
			),
		).toBe(true)
		expect(
			isValidInstagramOrThreadsUrl(
				"https://www.instagram.com/bluearchive_official/p/C9xyz123/",
			),
		).toBe(true)
	})

	test("sendMediaAlbum uses MEDIA_ALBUM associations and deduplicates already-sent slides on fallback", async () => {
		const normalCalls: Array<Record<string, unknown>> = []
		const normalSock = {
			sendMessage: async (_jid: string, content: Record<string, unknown>) => {
				normalCalls.push(content)
				return {
					key: { id: `msg-${normalCalls.length}`, remoteJid: "123@g.us" },
				}
			},
		} as unknown as WASocket

		const sentNormal = await sendMediaAlbum(
			normalSock,
			"123@g.us",
			[
				{ kind: "image", buffer: Buffer.from("img1") },
				{ kind: "video", buffer: Buffer.from("vid2") },
			],
			{ headerCaption: "Album Header" },
		)

		expect(sentNormal).toBe(2)
		expect(normalCalls).toHaveLength(3)
		expect(normalCalls[0]?.album).toEqual({
			expectedImageCount: 1,
			expectedVideoCount: 1,
		})
		expect(normalCalls[1]?.association).toEqual({
			type: "MEDIA_ALBUM",
			parent: { id: "msg-1", remoteJid: "123@g.us" },
		})
		expect(normalCalls[2]?.association).toEqual({
			type: "MEDIA_ALBUM",
			parent: { id: "msg-1", remoteJid: "123@g.us" },
		})

		// Simulate relay failure mid-album (slide 0 sent, slide 1 throws -> triggers fallback)
		const fallbackCalls: Array<Record<string, unknown>> = []
		let attempt = 0
		const flakySock = {
			sendMessage: async (_jid: string, content: Record<string, unknown>) => {
				attempt++
				// Call 1 = album header, Call 2 = slide 0 (ok), Call 3 = slide 1 (fails native), Call 4 = slide 1 fallback (also fails), Call 5 = slide 2 fallback (ok)
				if (attempt === 3 || attempt === 4) {
					throw new Error("Simulated relay failure on slide 1")
				}
				fallbackCalls.push(content)
				return { key: { id: `flaky-${attempt}`, remoteJid: "123@g.us" } }
			},
		} as unknown as WASocket

		const sentPartial = await sendMediaAlbum(flakySock, "123@g.us", [
			{ kind: "image", buffer: Buffer.from("slide0") },
			{ kind: "image", buffer: Buffer.from("slide1") },
			{ kind: "image", buffer: Buffer.from("slide2") },
		])

		expect(sentPartial).toBe(2)
		// Header + slide0 (with association) + slide2 fallback (without association); slide0 was NOT duplicated
		expect(fallbackCalls).toHaveLength(3)
		expect(fallbackCalls[1]?.image).toEqual(Buffer.from("slide0"))
		expect(fallbackCalls[2]?.image).toEqual(Buffer.from("slide2"))
		expect(fallbackCalls[2]?.association).toBeUndefined()
	})

	test("normalizeImageForWhatsapp and sendMediaAlbumFromUrls normalize WebP slides to JPEG", async () => {
		const webpBuf = await sharp({
			create: {
				width: 180,
				height: 160,
				channels: 3,
				background: { r: 244, g: 114, b: 182 },
			},
		})
			.webp()
			.toBuffer()

		const normalized = await normalizeImageForWhatsapp(webpBuf, "image/webp")
		expect(normalized.mimetype).toBe("image/jpeg")
		expect(normalized.width).toBe(180)
		expect(normalized.height).toBe(160)
		expect(normalized.buffer.subarray(0, 3)).toEqual(
			Buffer.from([0xff, 0xd8, 0xff]),
		)

		const originalFetch = globalThis.fetch
		const sentCalls: Array<Record<string, unknown>> = []
		globalThis.fetch = (async () =>
			new Response(new Uint8Array(webpBuf), {
				status: 200,
				headers: { "content-type": "image/webp" },
			})) as unknown as typeof fetch

		try {
			const mockSock = {
				sendMessage: async (_jid: string, content: Record<string, unknown>) => {
					sentCalls.push(content)
					return {
						key: {
							id: `album-${sentCalls.length}`,
							remoteJid: "1@s.whatsapp.net",
						},
					}
				},
			} as unknown as WASocket

			const sentCount = await sendMediaAlbumFromUrls(
				mockSock,
				"1@s.whatsapp.net",
				[
					{ kind: "image", url: "https://cdn.example.com/1.webp" },
					{ kind: "image", url: "https://cdn.example.com/2.webp" },
				],
				{ headerCaption: "Normalized Gallery" },
			)

			expect(sentCount).toBe(2)
			expect(sentCalls).toHaveLength(3)
			expect(sentCalls[1]?.mimetype).toBe("image/jpeg")
			expect(sentCalls[2]?.mimetype).toBe("image/jpeg")
		} finally {
			globalThis.fetch = originalFetch
		}
	})

	test("readHttpCookieHeader scopes Netscape cookies strictly by domain, protocol, and expiry", async () => {
		const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), "hoshino-cookie-"))
		const futureEpoch = Math.floor(Date.now() / 1000) + 86_400
		const pastEpoch = Math.floor(Date.now() / 1000) - 86_400
		const cookieContent = [
			"# Netscape HTTP Cookie File",
			`.facebook.com\tTRUE\t/\tTRUE\t${futureEpoch}\tc_user\t1000123`,
			`.facebook.com\tTRUE\t/\tTRUE\t${pastEpoch}\texpired_tok\tdead`,
			`#HttpOnly_.facebook.com\tTRUE\t/\tFALSE\t0\txs\tsecret_session`,
			`.instagram.com\tTRUE\t/\tTRUE\t${futureEpoch}\tsessionid\tig_secret`,
		].join("\n")

		try {
			await fs.writeFile(
				path.join(tmpDir, "facebook-cookie.txt"),
				cookieContent,
				"utf8",
			)

			const fbHeader = await readHttpCookieHeader(
				"facebook",
				"https://www.facebook.com/share/p/123/",
				tmpDir,
			)
			expect(fbHeader).toBe("c_user=1000123; xs=secret_session")

			const insecureFbHeader = await readHttpCookieHeader(
				"facebook",
				"http://www.facebook.com/share/p/123/",
				tmpDir,
			)
			expect(insecureFbHeader).toBe("xs=secret_session")

			const wrongDomainHeader = await readHttpCookieHeader(
				"facebook",
				"https://example.com/",
				tmpDir,
			)
			expect(wrongDomainHeader).toBeUndefined()
		} finally {
			await fs.rm(tmpDir, { recursive: true, force: true })
		}
	})

	test("sendMediaAlbum and sendMediaAlbumFromUrls preserve gifPlayback for multi-GIF albums", async () => {
		const gifCalls: Array<Record<string, unknown>> = []
		const mockSock = {
			sendMessage: async (_jid: string, content: Record<string, unknown>) => {
				gifCalls.push(content)
				return { key: { id: `gif-${gifCalls.length}`, remoteJid: "123@g.us" } }
			},
		} as unknown as WASocket

		const sentCount = await sendMediaAlbum(
			mockSock,
			"123@g.us",
			[
				{ kind: "video", buffer: Buffer.from("gif1"), gifPlayback: true },
				{ kind: "video", buffer: Buffer.from("gif2"), gifPlayback: true },
			],
			{ headerCaption: "Multi GIF" },
		)

		expect(sentCount).toBe(2)
		expect(gifCalls[0]?.album).toEqual({
			expectedImageCount: 0,
			expectedVideoCount: 2,
		})
		expect(gifCalls[1]?.gifPlayback).toBe(true)
		expect(gifCalls[2]?.gifPlayback).toBe(true)

		// Also verify animated GIF buffer in sendMediaAlbumFromUrls converts to mp4 + gifPlayback instead of static JPEG
		const gifProc = Bun.spawn({
			cmd: [
				"ffmpeg",
				"-loglevel",
				"error",
				"-f",
				"lavfi",
				"-i",
				"testsrc=size=64x64:rate=8:duration=0.6",
				"-f",
				"gif",
				"-y",
				"pipe:1",
			],
			stdout: "pipe",
			stderr: "ignore",
		})
		const animatedGifBuf = Buffer.from(
			await new Response(gifProc.stdout).arrayBuffer(),
		)

		const urlGifCalls: Array<Record<string, unknown>> = []
		const urlSock = {
			sendMessage: async (_jid: string, content: Record<string, unknown>) => {
				urlGifCalls.push(content)
				return {
					key: { id: `urlgif-${urlGifCalls.length}`, remoteJid: "1@g.us" },
				}
			},
		} as unknown as WASocket

		const originalFetch = globalThis.fetch
		globalThis.fetch = (async () =>
			new Response(new Uint8Array(animatedGifBuf), {
				status: 200,
				headers: { "content-type": "image/gif" },
			})) as unknown as typeof fetch

		try {
			const sentUrlGifs = await sendMediaAlbumFromUrls(
				urlSock,
				"1@g.us",
				[
					{ kind: "gif", url: "https://cdn.example.com/1.gif" },
					{ kind: "gif", url: "https://cdn.example.com/2.gif" },
				],
				{ headerCaption: "GIF Album" },
			)
			expect(sentUrlGifs).toBe(2)
			expect(urlGifCalls[1]?.mimetype).toBe("video/mp4")
			expect(urlGifCalls[1]?.gifPlayback).toBe(true)
			expect(urlGifCalls[2]?.gifPlayback).toBe(true)
		} finally {
			globalThis.fetch = originalFetch
		}
	})

	test("downloadFacebookMedia skips lookaside HTML traps when WhatsApp crawler returns scontent photo", async () => {
		const tinyJpeg = await sharp({
			create: {
				width: 240,
				height: 240,
				channels: 3,
				background: { r: 56, g: 189, b: 248 },
			},
		})
			.jpeg()
			.toBuffer()

		const originalFetch = globalThis.fetch
		globalThis.fetch = (async (
			input: string | URL | Request,
			init?: RequestInit,
		) => {
			const url = typeof input === "string" ? input : input.toString()
			const ua = String(
				(init?.headers as Record<string, string> | undefined)?.["User-Agent"] ||
					"",
			)
			if (url.includes("facebook.com/share/p/")) {
				if (ua.includes("facebookexternalhit")) {
					return new Response(
						`<meta property="og:image" content="https://lookaside.fbsbx.com/lookaside/crawler/media/?media_id=999" />`,
						{ status: 200, headers: { "content-type": "text/html" } },
					)
				}
				return new Response(
					`<meta property="og:title" content="Real FB Photo" /><meta property="og:image" content="https://scontent.fcgk3-3.fna.fbcdn.net/v/t39.30808-6/real_photo.jpg" />`,
					{ status: 200, headers: { "content-type": "text/html" } },
				)
			}
			if (url.includes("lookaside.fbsbx.com")) {
				return new Response("<html>Login</html>", {
					status: 200,
					headers: { "content-type": "text/html" },
				})
			}
			return new Response(new Uint8Array(tinyJpeg), {
				status: 200,
				headers: { "content-type": "image/jpeg" },
			})
		}) as unknown as typeof fetch

		try {
			const res = await downloadFacebookMedia(
				"https://www.facebook.com/share/p/1TestShare99/",
			)
			expect(res.type).toBe("image")
			expect(res.title).toBe("Real FB Photo")
			expect(res.buffer?.length).toBeGreaterThan(0)
		} finally {
			globalThis.fetch = originalFetch
		}
	})

	test("extractInstagramOrThreadsMedia falls back to crawler OpenGraph HTML when extractors fail", async () => {
		const originalFetch = globalThis.fetch
		globalThis.fetch = (async (input: string | URL | Request) => {
			const url = typeof input === "string" ? input : input.toString()
			if (url.includes("instagram.com/p/")) {
				return new Response(
					`<html><head><meta property="og:title" content="IG Photo Post" /><meta property="og:image" content="https://scontent.cdninstagram.com/v/t51.82787-15/real_ig_photo.jpg?a=1&amp;b=2" /></head></html>`,
					{ status: 200, headers: { "content-type": "text/html" } },
				)
			}
			return new Response("{}", {
				status: 500,
				headers: { "content-type": "application/json" },
			})
		}) as unknown as typeof fetch

		try {
			const extractorDown = async () => {
				throw new Error("Simulated offline extractor failure")
			}
			const res = await extractInstagramOrThreadsMedia(
				"https://www.instagram.com/p/TestBlockedPost123/",
				{
					ytdlp: extractorDown,
					igdlFn: extractorDown,
					aioFn: extractorDown,
				},
			)
			expect(res.source).toBe("instagram")
			expect(res.caption).toBe("IG Photo Post")
			expect(res.items).toEqual([
				{
					kind: "image",
					url: "https://scontent.cdninstagram.com/v/t51.82787-15/real_ig_photo.jpg?a=1&b=2",
				},
			])
		} finally {
			globalThis.fetch = originalFetch
		}
	}, 30_000)
})
