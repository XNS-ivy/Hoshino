import { describe, expect, test } from "bun:test"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { getContentType, proto, type WAMessage } from "baileys"
import { isExpectedUnavailableMediaError } from "../src/modules/baileys/socket"
import { parseIncomingMessage } from "../src/modules/baileys/utils/messageParser"
import {
	buildSoundStickerWrapper,
	getStickerAudio,
	installSoundStickerCodec,
	readSoundSticker,
	resolveDownloadableMediaMessage,
	SOUND_STICKER_BYTES,
} from "../src/modules/baileys/utils/soundSticker"
import {
	makeSoundSticker,
	parseStickerOptions,
	SoundStickerConversionError,
} from "../src/utils/sticker"

describe("Sound Sticker Wire Codec & Media Pipeline", () => {
	test("round-trips field-134 sound sticker encoding and decoding including deviceSentMessage", () => {
		installSoundStickerCodec()

		const sticker: proto.Message.IStickerMessage = {
			url: "https://mmg.whatsapp.net/d/f/sticker.enc",
			mimetype: "image/webp",
			width: 512,
			height: 512,
			isAnimated: true,
			fileSha256: new Uint8Array(32).fill(1),
			fileEncSha256: new Uint8Array(32).fill(2),
			mediaKey: new Uint8Array(32).fill(3),
			directPath: "/v/t62.15575-24/sticker.enc",
		}
		const audio: proto.Message.IAudioMessage = {
			url: "https://mmg.whatsapp.net/d/f/audio.enc",
			mimetype: "audio/ogg; codecs=opus",
			seconds: 4,
			fileSha256: new Uint8Array(32).fill(4),
			fileEncSha256: new Uint8Array(32).fill(5),
			mediaKey: new Uint8Array(32).fill(6),
			directPath: "/v/t62.7114-24/audio.enc",
			streamingSidecar: new Uint8Array(10).fill(7),
		}

		const wrapper = buildSoundStickerWrapper(sticker, audio)
		const message = proto.Message.create({
			stickerMessage: sticker,
		}) as proto.IMessage & {
			[SOUND_STICKER_BYTES]?: Uint8Array
		}
		message[SOUND_STICKER_BYTES] = wrapper

		const encoded = proto.Message.encode(message).finish()

		// Direct read of field 134 -> 1 -> 26 -> 26
		const rawParsed = readSoundSticker(encoded)
		expect(rawParsed).toBeDefined()
		expect(rawParsed?.sticker.mimetype).toBe("image/webp")
		expect(rawParsed?.sticker.isAnimated).toBe(true)
		expect(rawParsed?.audio?.mimetype).toBe("audio/ogg; codecs=opus")
		expect(rawParsed?.audio?.seconds).toBe(4)

		// Patched proto.Message.decode unwraps field 134 into stickerMessage + soundStickerAudio
		const decoded = proto.Message.decode(encoded)
		expect(decoded.stickerMessage?.url).toBe(sticker.url)
		expect(getStickerAudio(decoded.stickerMessage)?.url).toBe(audio.url)

		// Nested deviceSentMessage path
		const dsmEncoded = proto.Message.encode({
			deviceSentMessage: {
				destinationJid: "1234567890@s.whatsapp.net",
				message,
			},
		}).finish()
		const dsmDecoded = proto.Message.decode(dsmEncoded)
		expect(
			getStickerAudio(dsmDecoded.deviceSentMessage?.message?.stickerMessage)
				?.seconds,
		).toBe(4)

		// Native protococktail audioStickerMessage envelope also hydrates cleanly
		const nativeAudioStickerEncoded = proto.Message.encode({
			audioStickerMessage: {
				message: {
					stickerMessage: {
						...sticker,
						audioMessage: audio,
					},
				},
			},
		}).finish()
		const nativeDecoded = proto.Message.decode(nativeAudioStickerEncoded)
		expect(nativeDecoded.stickerMessage?.url).toBe(sticker.url)
		expect(getStickerAudio(nativeDecoded.stickerMessage)?.url).toBe(audio.url)

		// Ordinary text messages remain unaffected
		const plain = proto.Message.decode(
			proto.Message.encode({ conversation: "hello hoshino" }).finish(),
		)
		expect(plain.conversation).toBe("hello hoshino")
		expect(plain.stickerMessage).toBeNull()
	})

	test("URGENT-004: resolveDownloadableMediaMessage unwraps audioStickerMessage and nested containers cleanly", () => {
		installSoundStickerCodec()

		const sticker: proto.Message.IStickerMessage = {
			url: "https://mmg.whatsapp.net/d/f/sound-sticker.enc",
			mimetype: "image/webp",
			isAnimated: true,
			fileSha256: new Uint8Array(32).fill(11),
			fileEncSha256: new Uint8Array(32).fill(12),
			mediaKey: new Uint8Array(32).fill(13),
			directPath: "/v/t62.15575-24/sound-sticker.enc",
		}
		const audio: proto.Message.IAudioMessage = {
			url: "https://mmg.whatsapp.net/d/f/sound-audio.enc",
			mimetype: "audio/ogg; codecs=opus",
			seconds: 3,
			fileSha256: new Uint8Array(32).fill(14),
			fileEncSha256: new Uint8Array(32).fill(15),
			mediaKey: new Uint8Array(32).fill(16),
			directPath: "/v/t62.7114-24/sound-audio.enc",
		}

		const encoded = proto.Message.encode({
			audioStickerMessage: {
				message: {
					stickerMessage: {
						...sticker,
						audioMessage: audio,
					},
				},
			},
		}).finish()
		const decoded = proto.Message.decode(encoded)

		// Even when audioStickerMessage precedes stickerMessage in Object.keys, unwrap produces a clean stickerMessage
		const rawMsg: WAMessage = {
			key: {
				remoteJid: "1234567890@s.whatsapp.net",
				id: "AC663859918BC1CA9BCBA2F19203D461",
				fromMe: false,
			},
			message: decoded,
		}
		const resolved = resolveDownloadableMediaMessage(rawMsg)
		expect(resolved).not.toBeNull()
		expect(resolved?.mimetype).toBe("image/webp")
		expect(getContentType(resolved?.targetMsg.message ?? undefined)).toBe(
			"stickerMessage",
		)
		expect(resolved?.targetMsg.message?.audioStickerMessage).toBeUndefined()
		expect(resolved?.targetMsg.message?.stickerMessage?.url).toBe(sticker.url)
		expect(resolved?.targetMsg.message?.stickerMessage).toBe(
			decoded.audioStickerMessage?.message?.stickerMessage ?? undefined,
		)

		// Ephemeral + unhydrated audioStickerMessage also unwraps cleanly
		const unhydratedEphemeral: WAMessage = {
			key: { remoteJid: "1203630001@g.us", id: "MSG-EPH-1", fromMe: false },
			message: {
				ephemeralMessage: {
					message: {
						audioStickerMessage: {
							message: {
								stickerMessage: {
									directPath: "/v/t62.15575-24/eph-sticker.enc",
									mediaKey: new Uint8Array(32).fill(9),
								},
							},
						},
					},
				},
			},
		}
		const ephResolved = resolveDownloadableMediaMessage(unhydratedEphemeral)
		expect(ephResolved).not.toBeNull()
		expect(getContentType(ephResolved?.targetMsg.message ?? undefined)).toBe(
			"stickerMessage",
		)
		expect(ephResolved?.mimetype).toBe("image/webp")
		expect(
			"url" in (ephResolved?.targetMsg.message?.stickerMessage ?? {}),
		).toBe(true)

		// Non-media / empty payload returns null without throwing
		expect(
			resolveDownloadableMediaMessage({
				key: { remoteJid: "123@s.whatsapp.net", id: "TEXT-1", fromMe: false },
				message: { conversation: "hello" },
			}),
		).toBeNull()
		expect(
			resolveDownloadableMediaMessage({
				key: { remoteJid: "123@s.whatsapp.net", id: "EMPTY-1", fromMe: false },
				message: { audioStickerMessage: { message: {} } },
			}),
		).toBeNull()
		// Issue #288: albumMessage header containers carry no downloadable media
		expect(
			resolveDownloadableMediaMessage({
				key: { remoteJid: "123@g.us", id: "ALBUM-1", fromMe: false },
				message: {
					albumMessage: { expectedImageCount: 3, expectedVideoCount: 0 },
				},
			}),
		).toBeNull()

		// messageParser recognizes unhydrated audioStickerMessage as sticker
		const parsed = parseIncomingMessage({
			audioStickerMessage: {
				message: {
					stickerMessage: { mimetype: "image/webp" },
				},
			},
		})
		expect(parsed.messageType).toBe("sticker")

		// Expected vs unexpected media download error classification
		expect(
			isExpectedUnavailableMediaError(
				new Error("Media re-upload failed (404)"),
			),
		).toBe(true)
		expect(isExpectedUnavailableMediaError("No sock")).toBe(true)
		expect(
			isExpectedUnavailableMediaError(new Error("Bad MAC during decrypt")),
		).toBe(false)
	})

	test("makeSoundSticker converts video with audio and rejects silent video", async () => {
		const tmpDir = os.tmpdir()
		const videoWithAudio = path.join(
			tmpDir,
			`hoshino-test-sound-${Date.now()}.mp4`,
		)
		const silentVideo = path.join(
			tmpDir,
			`hoshino-test-silent-${Date.now()}.mp4`,
		)

		try {
			const genAudioProc = Bun.spawn({
				cmd: [
					"ffmpeg",
					"-loglevel",
					"error",
					"-f",
					"lavfi",
					"-i",
					"testsrc=duration=2:size=320x240:rate=15",
					"-f",
					"lavfi",
					"-i",
					"sine=frequency=440:duration=2",
					"-c:v",
					"libx264",
					"-pix_fmt",
					"yuv420p",
					"-c:a",
					"aac",
					"-shortest",
					"-y",
					videoWithAudio,
				],
				stdout: "ignore",
				stderr: "pipe",
			})
			expect(await genAudioProc.exited).toBe(0)

			const genSilentProc = Bun.spawn({
				cmd: [
					"ffmpeg",
					"-loglevel",
					"error",
					"-f",
					"lavfi",
					"-i",
					"testsrc=duration=1.5:size=320x240:rate=15",
					"-an",
					"-c:v",
					"libx264",
					"-pix_fmt",
					"yuv420p",
					"-y",
					silentVideo,
				],
				stdout: "ignore",
				stderr: "pipe",
			})
			expect(await genSilentProc.exited).toBe(0)

			const mediaBuf = await fs.readFile(videoWithAudio)
			const result = await makeSoundSticker(
				mediaBuf,
				parseStickerOptions(["crop", "10s", "TestPack | Hoshino"]),
			)
			expect(result.isAnimated).toBe(true)
			expect(result.sticker.subarray(0, 4).toString("ascii")).toBe("RIFF")
			expect(result.audio.subarray(0, 4).toString("ascii")).toBe("OggS")
			expect(result.durationMs).toBeGreaterThan(500)

			const silentBuf = await fs.readFile(silentVideo)
			await expect(makeSoundSticker(silentBuf)).rejects.toThrow(
				SoundStickerConversionError,
			)
		} finally {
			await fs.unlink(videoWithAudio).catch(() => {})
			await fs.unlink(silentVideo).catch(() => {})
		}
	}, 15_000)
})
