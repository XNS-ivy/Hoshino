import { describe, expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import sharp from "sharp"
import {
	parseIncomingMessage,
	parseOutgoingContent,
} from "../src/modules/baileys/utils/messageParser"
import {
	formatNewsletterSummary,
	formatUserBioSummary,
	normalizeLookupPhone,
	parseNewsletterTarget,
} from "../src/modules/baileys/utils/stickerMediaHelper"
import { detectMessageType } from "../src/services/contextBuilder"
import {
	convertStickerWebpToMp4,
	convertToMp3,
	convertToVideoNote,
	convertToVoiceNote,
} from "../src/utils/media"
import {
	getWebpDimensions,
	isAnimatedWebpBuffer,
	MAX_SOUND_AUDIO_BYTES,
	MAX_SOUND_STICKER_WEBP_KB,
	MAX_STICKER_DURATION_SEC,
	MAX_STICKER_WEBP_KB,
	makeAnimatedSticker,
	makeSoundSticker,
	parseStickerOptions,
	probeMediaStreams,
	STICKER_ARG_MAP,
	writeExif,
} from "../src/utils/sticker"

async function generateSyntheticMp4WithTone(
	durationSec = 1.2,
): Promise<Buffer> {
	const proc = Bun.spawn({
		cmd: [
			"ffmpeg",
			"-loglevel",
			"error",
			"-f",
			"lavfi",
			"-i",
			`testsrc=size=128x128:rate=12:duration=${durationSec}`,
			"-f",
			"lavfi",
			"-i",
			`sine=frequency=440:duration=${durationSec}`,
			"-c:v",
			"libx264",
			"-pix_fmt",
			"yuv420p",
			"-c:a",
			"aac",
			"-f",
			"mp4",
			"-movflags",
			"frag_keyframe+empty_moov",
			"-y",
			"pipe:1",
		],
		stdout: "pipe",
		stderr: "ignore",
	})
	return Buffer.from(await new Response(proc.stdout).arrayBuffer())
}

describe("Sticker, Audio/Video Conversion & Lookup Ecosystem", () => {
	test("converts audio/video buffers to MP3, Ogg/Opus voice note, and 1:1 square PTV video note", async () => {
		const sampleMp4 = await generateSyntheticMp4WithTone()

		const [mp3Buf, vnResult, ptvBuf] = await Promise.all([
			convertToMp3(sampleMp4),
			convertToVoiceNote(sampleMp4),
			convertToVideoNote(sampleMp4, 5),
		])

		expect(mp3Buf.length).toBeGreaterThan(1000)
		expect(vnResult.buffer.subarray(0, 4).toString("ascii")).toBe("OggS")
		expect(vnResult.durationSec).toBeGreaterThanOrEqual(1)
		expect(ptvBuf.includes(Buffer.from("ftyp"))).toBe(true)

		const tmpPtv = path.join(os.tmpdir(), `hoshino_test_ptv_${Date.now()}.mp4`)
		await fs.writeFile(tmpPtv, ptvBuf)
		try {
			const probe = await probeMediaStreams(tmpPtv)
			expect(probe.hasVideo).toBe(true)
			expect(probe.hasAudio).toBe(true)
		} finally {
			await fs.unlink(tmpPtv).catch(() => {})
		}
	})

	test("converts animated WebP and static/animated Sound Stickers to MP4 preserving audio", async () => {
		const sampleMp4 = await generateSyntheticMp4WithTone()
		const animatedWebp = await makeAnimatedSticker(sampleMp4, {
			fps: 12,
			duration: 1.2,
		})
		const { buffer: oggAudio } = await convertToVoiceNote(sampleMp4)

		// 1. Animated silent sticker -> MP4
		const silentMp4 = await convertStickerWebpToMp4(animatedWebp, null)
		expect(silentMp4.isAnimated).toBe(true)
		expect(silentMp4.hasAudio).toBe(false)
		expect(silentMp4.buffer.includes(Buffer.from("ftyp"))).toBe(true)

		// 2. Animated Sound Sticker -> audible MP4
		const soundMp4 = await convertStickerWebpToMp4(animatedWebp, oggAudio)
		expect(soundMp4.isAnimated).toBe(true)
		expect(soundMp4.hasAudio).toBe(true)

		const tmpSoundMp4 = path.join(
			os.tmpdir(),
			`hoshino_test_snd_mp4_${Date.now()}.mp4`,
		)
		await fs.writeFile(tmpSoundMp4, soundMp4.buffer)
		try {
			const probe = await probeMediaStreams(tmpSoundMp4)
			expect(probe.hasVideo).toBe(true)
			expect(probe.hasAudio).toBe(true)
		} finally {
			await fs.unlink(tmpSoundMp4).catch(() => {})
		}

		// 3. Static single-frame sticker with vs without audio
		const staticWebp = await writeExif(
			await sharp({
				create: {
					width: 128,
					height: 128,
					channels: 4,
					background: { r: 0, g: 242, b: 254, alpha: 1 },
				},
			})
				.webp()
				.toBuffer(),
			"Test Pack",
			"Hoshino",
		)
		const staticNoAudio = await convertStickerWebpToMp4(staticWebp, null)
		expect(staticNoAudio.isAnimated).toBe(false)
		expect(staticNoAudio.hasAudio).toBe(false)
		expect(staticNoAudio.buffer.subarray(1, 4).toString("ascii")).toBe("PNG")

		const staticWithAudio = await convertStickerWebpToMp4(staticWebp, oggAudio)
		expect(staticWithAudio.isAnimated).toBe(false)
		expect(staticWithAudio.hasAudio).toBe(true)
		expect(staticWithAudio.buffer.includes(Buffer.from("ftyp"))).toBe(true)
	}, 45_000)

	test("normalizes lookup phones, newsletter URLs, user bio summaries, and PTV parsers", () => {
		expect(normalizeLookupPhone("0812-3456-7890")).toBe("6281234567890")
		expect(normalizeLookupPhone("+62 813 1111 2222")).toBe("6281311112222")
		expect(normalizeLookupPhone("62855123456@s.whatsapp.net")).toBe(
			"62855123456",
		)
		expect(normalizeLookupPhone("123")).toBe("")

		expect(
			parseNewsletterTarget("https://whatsapp.com/channel/0029VaTestAbc123"),
		).toEqual({
			type: "invite",
			key: "0029VaTestAbc123",
		})
		expect(parseNewsletterTarget("120363999888777@newsletter")).toEqual({
			type: "jid",
			key: "120363999888777@newsletter",
		})
		expect(parseNewsletterTarget("")).toBeNull()

		const channelCard = formatNewsletterSummary({
			id: "120363999888777@newsletter",
			thread_metadata: {
				name: { text: "Abydos Notices" },
				description: { text: "Daily school announcements" },
				subscribers_count: "4200",
				verification: "VERIFIED",
				invite: "0029VaTestAbc123",
			},
		})
		expect(channelCard.text).toContain("Abydos Notices")
		expect(channelCard.text).toContain("✅ Verified")
		expect(channelCard.text).toContain("4,200")
		expect(channelCard.text).toContain("Daily school announcements")

		const bioCard = formatUserBioSummary({
			displayNumber: "628123456789",
			jid: "628123456789@s.whatsapp.net",
			pushName: "Hoshino",
			privacyRestricted: true,
			businessProfile: {
				category: "School Task Force",
				email: "abydos@kivotos.jp",
			},
		})
		expect(bioCard).toContain("Hidden by user privacy settings")
		expect(bioCard).toContain("School Task Force")
		expect(bioCard).toContain("abydos@kivotos.jp")

		expect(detectMessageType({ ptvMessage: { caption: "hi" } })).toBe("video")
		const incomingPtv = parseIncomingMessage({
			ptvMessage: { caption: "Round note", mimetype: "video/mp4" },
		})
		expect(incomingPtv.messageType).toBe("video")
		expect(incomingPtv.contentData.ptv).toBe(true)

		const outgoingPtv = parseOutgoingContent({
			video: Buffer.from("x"),
			ptv: true,
		})
		expect(outgoingPtv.messageType).toBe("video")
		expect(outgoingPtv.contentData.ptv).toBe(true)
	})

	test("enforces safe <= 950 KB WebP ceiling, 1s-30s sticker options, WebP dimensions, and preserves long duration", async () => {
		expect(MAX_STICKER_DURATION_SEC).toBe(30)
		expect(MAX_STICKER_WEBP_KB).toBe(950)
		expect(MAX_SOUND_STICKER_WEBP_KB).toBe(950)
		expect(MAX_SOUND_AUDIO_BYTES).toBe(1024 * 1024)
		expect(STICKER_ARG_MAP["30s"]).toEqual({ duration: 30 })

		expect(parseStickerOptions(["25s", "crop", "My Pack | Sensei"])).toEqual({
			duration: 25,
			crop: true,
			packname: "My Pack",
			publisher: "Sensei",
		})
		expect(parseStickerOptions(["45s"])).toEqual({ duration: 30 })

		const staticWebp = await writeExif(
			await sharp({
				create: {
					width: 64,
					height: 64,
					channels: 4,
					background: { r: 255, g: 120, b: 180, alpha: 1 },
				},
			})
				.webp()
				.toBuffer(),
		)
		expect(isAnimatedWebpBuffer(staticWebp)).toBe(false)
		expect(isAnimatedWebpBuffer(Buffer.from("not-webp"))).toBe(false)
		expect(getWebpDimensions(staticWebp)).toEqual({ width: 64, height: 64 })
		expect(getWebpDimensions(Buffer.from("not-webp"))).toEqual({
			width: 512,
			height: 512,
		})

		const tenSecMp4 = await generateSyntheticMp4WithTone(10)
		const animated10s = await makeAnimatedSticker(tenSecMp4)
		expect(isAnimatedWebpBuffer(animated10s)).toBe(true)
		expect(animated10s.length).toBeLessThanOrEqual(950 * 1024)
		expect(getWebpDimensions(animated10s)).toEqual({ width: 512, height: 512 })

		const animMeta = await sharp(animated10s, { animated: true }).metadata()
		const totalAnimMs = (animMeta.delay || []).reduce((acc, d) => acc + d, 0)
		expect(totalAnimMs).toBeGreaterThan(8500)

		const sound10s = await makeSoundSticker(tenSecMp4)
		expect(sound10s.isAnimated).toBe(true)
		expect(sound10s.durationSec).toBeGreaterThan(8.5)
		expect(sound10s.sticker.length).toBeLessThanOrEqual(950 * 1024)
		expect(sound10s.audio.length).toBeLessThanOrEqual(MAX_SOUND_AUDIO_BYTES)

		const longMp4 = await generateSyntheticMp4WithTone(22)
		const animated22s = await makeAnimatedSticker(longMp4)
		expect(isAnimatedWebpBuffer(animated22s)).toBe(true)
		expect(animated22s.length).toBeLessThanOrEqual(950 * 1024)
		const longMeta = await sharp(animated22s, { animated: true }).metadata()
		const totalLongMs = (longMeta.delay || []).reduce((acc, d) => acc + d, 0)
		expect(totalLongMs).toBeGreaterThan(15_000)
	}, 35_000)
})
