import { randomUUID } from "node:crypto"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import * as webpmux from "node-webpmux"
import { processImage } from "./imageProcessor"
import { runCommandWithTimeout } from "./networkGuard"

export interface StickerOptions {
	crop?: boolean
	fit?: "contain" | "cover" | "fill" | "inside" | "outside"
	quality?: number
	lossless?: boolean
	fps?: number
	duration?: number
	packname?: string
	publisher?: string
}

export interface SoundStickerMedia {
	sticker: Buffer
	audio: Buffer
	durationSec: number
	durationMs: number
	isAnimated: boolean
}

export type SoundStickerErrorCode =
	| "NO_VIDEO_TRACK"
	| "NO_AUDIO_TRACK"
	| "AUDIO_EXTRACT_FAILED"
	| "AUDIO_TOO_LARGE"

export class SoundStickerConversionError extends Error {
	public readonly code: SoundStickerErrorCode

	constructor(code: SoundStickerErrorCode, message: string) {
		super(message)
		this.name = "SoundStickerConversionError"
		this.code = code
	}
}

export const STICKER_ARG_MAP: Record<string, Partial<StickerOptions>> = {
	// Static & Animated flags
	crop: { crop: true },
	hq: { quality: 100 },
	lq: { quality: 50 },
	// Static fit modes
	cover: { fit: "cover" },
	fill: { fit: "fill" },
	contain: { fit: "contain" },
	inside: { fit: "inside" },
	outside: { fit: "outside" },
	lossless: { lossless: true },
	// Animated options
	fps8: { fps: 8 },
	fps12: { fps: 12 },
	fps15: { fps: 15 },
	fps24: { fps: 24 },
	"3s": { duration: 3 },
	"5s": { duration: 5 },
	"8s": { duration: 8 },
	"10s": { duration: 10 },
	"15s": { duration: 15 },
	"20s": { duration: 20 },
	"25s": { duration: 25 },
	"30s": { duration: 30 },
}

export const MAX_STICKER_DURATION_SEC = 30
export const MAX_STICKER_WEBP_KB = 950
export const MAX_SOUND_STICKER_WEBP_KB = 950
export const MAX_SOUND_AUDIO_BYTES = 1024 * 1024

interface MediaProbeResult {
	hasVideo: boolean
	hasAudio: boolean
	durationSec: number | null
}

/**
 * Inspects media streams and duration via ffprobe without decoding frames.
 */
export async function probeMediaStreams(
	filePath: string,
): Promise<MediaProbeResult> {
	const res = await runCommandWithTimeout(
		[
			"ffprobe",
			"-v",
			"error",
			"-show_entries",
			"format=duration:stream=codec_type",
			"-of",
			"json",
			filePath,
		],
		15_000,
	).catch(() => null)

	if (!res?.ok) {
		return { hasVideo: false, hasAudio: false, durationSec: null }
	}

	try {
		const parsed = JSON.parse(res.stdout) as {
			streams?: Array<{ codec_type?: string }>
			format?: { duration?: string }
		}
		const streams = parsed.streams ?? []
		const hasVideo = streams.some((s) => s.codec_type === "video")
		const hasAudio = streams.some((s) => s.codec_type === "audio")
		const rawDuration = Number(parsed.format?.duration)
		const durationSec =
			Number.isFinite(rawDuration) && rawDuration > 0 ? rawDuration : null
		return { hasVideo, hasAudio, durationSec }
	} catch {
		return { hasVideo: false, hasAudio: false, durationSec: null }
	}
}

/**
 * Parses command args into StickerOptions, extracting flags (crop, hq, cover, fps15, 1s..30s, etc.) and EXIF Pack/Publisher names.
 */
export function parseStickerOptions(args: string[]): StickerOptions {
	const opt: StickerOptions = {}
	const remainingArgs: string[] = []

	for (const arg of args) {
		const lower = arg.trim().toLowerCase()
		const mapped = STICKER_ARG_MAP[lower]
		if (mapped) {
			Object.assign(opt, mapped)
			continue
		}

		const durationMatch = lower.match(/^(\d{1,3})s$/)
		if (durationMatch?.[1]) {
			const parsedSec = Number.parseInt(durationMatch[1], 10)
			if (Number.isFinite(parsedSec) && parsedSec >= 1) {
				opt.duration = Math.min(MAX_STICKER_DURATION_SEC, parsedSec)
				continue
			}
		}

		remainingArgs.push(arg)
	}

	const fullText = remainingArgs.join(" ").trim()
	if (fullText) {
		if (fullText.includes("|")) {
			const [pName, pubName] = fullText.split("|").map((s) => s.trim())
			if (pName) opt.packname = pName
			if (pubName) opt.publisher = pubName
		} else {
			opt.packname = fullText
		}
	}

	return opt
}

/**
 * Parses canvas width and height from a RIFF/WEBP buffer (`VP8X`, `VP8 `, or `VP8L`), falling back to 512x512.
 */
export function getWebpDimensions(buffer: Buffer): {
	width: number
	height: number
} {
	if (
		buffer.length < 30 ||
		buffer.subarray(0, 4).toString("ascii") !== "RIFF" ||
		buffer.subarray(8, 12).toString("ascii") !== "WEBP"
	) {
		return { width: 512, height: 512 }
	}

	const chunk = buffer.subarray(12, 16).toString("ascii")
	if (chunk === "VP8X") {
		const width = 1 + (buffer[24]! | (buffer[25]! << 8) | (buffer[26]! << 16))
		const height = 1 + (buffer[27]! | (buffer[28]! << 8) | (buffer[29]! << 16))
		if (width > 0 && height > 0) {
			return { width, height }
		}
	} else if (chunk === "VP8 ") {
		const width = buffer.readUInt16LE(26) & 0x3fff
		const height = buffer.readUInt16LE(28) & 0x3fff
		if (width > 0 && height > 0) {
			return { width, height }
		}
	} else if (chunk === "VP8L") {
		const bits = buffer.readUInt32LE(21)
		const width = (bits & 0x3fff) + 1
		const height = ((bits >> 14) & 0x3fff) + 1
		if (width > 0 && height > 0) {
			return { width, height }
		}
	}

	return { width: 512, height: 512 }
}

/**
 * Checks whether a WebP buffer carries an animated RIFF `ANIM` chunk.
 */
export function isAnimatedWebpBuffer(buffer: Buffer): boolean {
	if (buffer.length < 16) return false
	if (
		buffer.subarray(0, 4).toString("ascii") !== "RIFF" ||
		buffer.subarray(8, 12).toString("ascii") !== "WEBP"
	) {
		return false
	}
	return buffer
		.subarray(12, Math.min(buffer.length, 4096))
		.includes(Buffer.from("ANIM"))
}

/**
 * Writes WhatsApp Sticker EXIF Metadata (Pack Name & Publisher) using node-webpmux.
 */
export async function writeExif(
	media: Buffer,
	packname = "Hoshino Bot",
	publisher = "XNS-ivy",
): Promise<Buffer> {
	const stringJson = JSON.stringify({
		"sticker-pack-name": packname,
		"sticker-pack-publisher": publisher,
		emojis: ["✨"],
	})

	const exifAttr = Buffer.from("SUkqAAgAAAABAEFXBwAAAAAAFgAAAA==", "base64")
	const jsonBuff = Buffer.from(stringJson, "utf8")
	const exif = Buffer.concat([exifAttr, jsonBuff])
	exif.writeUIntLE(jsonBuff.length, 14, 4)

	const img = new webpmux.Image()
	await img.load(media)
	img.exif = exif
	const savedBuffer = await img.save(null)
	return Buffer.from(savedBuffer)
}

/**
 * Converts static image buffer into a 512x512 WebP WhatsApp sticker with options (crop, fit, quality, EXIF).
 */
export async function makeSticker(
	buffer: Buffer,
	opt: StickerOptions = {},
): Promise<Buffer> {
	const quality = opt.quality ?? 80
	const fit = opt.fit ?? "contain"
	const packname = opt.packname ?? "Hoshino Bot"
	const publisher = opt.publisher ?? "XNS-ivy"

	let pipeline = processImage(buffer)

	if (opt.crop) {
		const meta = await pipeline.metadata()
		if (meta.width && meta.height) {
			const size = Math.min(meta.width, meta.height)
			pipeline = pipeline.extract({
				left: Math.floor((meta.width - size) / 2),
				top: Math.floor((meta.height - size) / 2),
				width: size,
				height: size,
			})
		}
	}

	const webpBuffer = await pipeline
		.resize(512, 512, {
			fit,
			background: { r: 0, g: 0, b: 0, alpha: 0 },
		})
		.webp({ quality, lossless: opt.lossless ?? false })
		.toBuffer()

	return await writeExif(webpBuffer, packname, publisher)
}

async function buildAnimatedWebpWithFallback(
	input: string,
	output: string,
	rawBuffer: Buffer,
	opt: StickerOptions,
	defaultDuration: number,
	maxSizeKb = MAX_STICKER_WEBP_KB,
	probedDurationSec?: number | null,
): Promise<{ sticker: Buffer; durationSec: number; isAnimated: boolean }> {
	const packname = opt.packname ?? "Hoshino Bot"
	const publisher = opt.publisher ?? "XNS-ivy"
	const targetDuration = Math.min(
		MAX_STICKER_DURATION_SEC,
		Math.max(0.5, opt.duration ?? defaultDuration),
	)
	let duration =
		probedDurationSec && probedDurationSec > 0
			? Math.min(targetDuration, probedDurationSec)
			: targetDuration
	const defaultFps = duration > 20 ? 8 : duration > 10 ? 10 : 15
	let fps = opt.fps ?? defaultFps
	let quality = opt.quality ?? 65
	const crop = opt.crop ?? false
	let size = 512
	let decimate = duration > 12

	const buildVf = (
		f: number,
		isCrop: boolean,
		s: number,
		useDecimate: boolean,
	) => {
		const decim = useDecimate ? ",mpdecimate" : ""
		if (isCrop) {
			return `crop=min(iw\\,ih):min(iw\\,ih),scale=${s}:${s},fps=${f}${decim}`
		}
		return `scale=${s}:${s}:force_original_aspect_ratio=decrease,fps=${f}${decim},pad=${s}:${s}:(ow-iw)/2:(oh-ih)/2:color=black@0`
	}

	const runFfmpeg = async (
		vf: string,
		q: number,
		d: number,
		useDecimate: boolean,
	) => {
		const args = [
			"ffmpeg",
			"-loglevel",
			"quiet",
			"-i",
			input,
			"-an",
			"-vf",
			vf,
			...(useDecimate ? ["-fps_mode", "vfr"] : []),
			"-loop",
			"0",
			"-q:v",
			String(q),
			"-t",
			String(d),
			"-pix_fmt",
			"yuva420p",
			"-y",
			output,
		]
		await runCommandWithTimeout(args, 60_000)
	}

	const tiers: Array<{
		apply: () => void
		condition: (fileSizeKb: number) => boolean
	}> = [
		{
			apply: () => {},
			condition: () => true,
		},
		{
			apply: () => {
				quality = 45
				decimate = true
				if (!opt.fps) fps = Math.min(fps, 10)
			},
			condition: (kb) => kb > maxSizeKb && !opt.quality,
		},
		{
			apply: () => {
				size = 400
				quality = 40
				decimate = true
				if (!opt.fps) fps = Math.min(fps, 10)
			},
			condition: (kb) => kb > maxSizeKb,
		},
		{
			apply: () => {
				size = 320
				quality = 30
				decimate = true
				if (!opt.fps) fps = Math.min(fps, 8)
			},
			condition: (kb) => kb > maxSizeKb,
		},
		{
			apply: () => {
				size = 256
				quality = 22
				decimate = true
				if (!opt.fps) fps = Math.min(fps, 6)
			},
			condition: (kb) => kb > maxSizeKb,
		},
	]

	let stat = { size: 0 }
	for (const tier of tiers) {
		if (!tier.condition(stat.size / 1024)) continue
		tier.apply()
		await runFfmpeg(
			buildVf(fps, crop, size, decimate),
			quality,
			duration,
			decimate,
		)
		stat = await fs.stat(output).catch(() => ({ size: 0 }))
	}

	// Tier 6 (Last Resort): Gently trim duration only if lowest compression tier still exceeds maxSizeKb
	let trimAttempts = 0
	while (stat.size / 1024 > maxSizeKb && duration > 2.0 && trimAttempts < 8) {
		trimAttempts++
		duration = Math.max(2.0, Number((duration * 0.8).toFixed(2)))
		await runFfmpeg(
			buildVf(fps, crop, size, decimate),
			quality,
			duration,
			decimate,
		)
		stat = await fs.stat(output).catch(() => ({ size: 0 }))
	}

	if (stat.size === 0) {
		const staticWebp = await makeSticker(rawBuffer, opt)
		return { sticker: staticWebp, durationSec: duration, isAnimated: false }
	}

	const webpBuffer = await fs.readFile(output)
	const exifWebp = await writeExif(webpBuffer, packname, publisher)
	return { sticker: exifWebp, durationSec: duration, isAnimated: true }
}

async function extractOpusAudioFile(
	input: string,
	audioOutput: string,
	durationSec: number,
): Promise<Buffer> {
	const fadeOutStart = Math.max(0, durationSec - 0.12).toFixed(3)
	const audioFilter =
		durationSec > 0.25
			? `aresample=async=1:first_pts=0,afade=t=in:d=0.02,afade=t=out:st=${fadeOutStart}:d=0.12`
			: "aresample=async=1:first_pts=0"

	const runAudioEncode = async (bitrate: string) => {
		const res = await runCommandWithTimeout(
			[
				"ffmpeg",
				"-loglevel",
				"error",
				"-i",
				input,
				"-map",
				"0:a:0",
				"-vn",
				"-sn",
				"-dn",
				"-ac",
				"1",
				"-ar",
				"48000",
				"-af",
				audioFilter,
				"-c:a",
				"libopus",
				"-b:a",
				bitrate,
				"-application",
				"audio",
				"-map_metadata",
				"-1",
				"-t",
				String(durationSec),
				"-f",
				"ogg",
				"-y",
				audioOutput,
			],
			30_000,
		)
		if (!res.ok) {
			throw new SoundStickerConversionError(
				"AUDIO_EXTRACT_FAILED",
				`Failed to extract Ogg/Opus audio: ${res.stderr || `exit ${res.exitCode}`}`,
			)
		}
	}

	await runAudioEncode("64k")
	let stat = await fs.stat(audioOutput).catch(() => ({ size: 0 }))

	if (stat.size > MAX_SOUND_AUDIO_BYTES) {
		await runAudioEncode("32k")
		stat = await fs.stat(audioOutput).catch(() => ({ size: 0 }))
	}

	if (stat.size === 0) {
		throw new SoundStickerConversionError(
			"AUDIO_EXTRACT_FAILED",
			"Extracted Ogg/Opus audio output is empty.",
		)
	}

	if (stat.size > MAX_SOUND_AUDIO_BYTES) {
		throw new SoundStickerConversionError(
			"AUDIO_TOO_LARGE",
			"Extracted audio exceeds WhatsApp sound sticker size limit. Try a shorter duration.",
		)
	}

	return await fs.readFile(audioOutput)
}

/**
 * Converts video/GIF buffer into an animated 512x512 WebP WhatsApp sticker with options (crop, fps, duration, EXIF).
 */
export async function makeAnimatedSticker(
	buffer: Buffer,
	opt: StickerOptions = {},
): Promise<Buffer> {
	const id = randomUUID()
	const tmpDir = os.tmpdir()
	const input = path.join(tmpDir, `${id}.mp4`)
	const output = path.join(tmpDir, `${id}.webp`)

	await fs.writeFile(input, buffer)

	try {
		const probe = await probeMediaStreams(input)
		const { sticker } = await buildAnimatedWebpWithFallback(
			input,
			output,
			buffer,
			opt,
			MAX_STICKER_DURATION_SEC,
			MAX_STICKER_WEBP_KB,
			probe.durationSec,
		)
		return sticker
	} finally {
		await fs.unlink(input).catch(() => {})
		await fs.unlink(output).catch(() => {})
	}
}

/**
 * Converts a video with audio into a WhatsApp Sound Sticker bundle (animated 512x512 WebP + mono 48kHz Ogg/Opus audio).
 */
export async function makeSoundSticker(
	buffer: Buffer,
	opt: StickerOptions = {},
): Promise<SoundStickerMedia> {
	const id = randomUUID()
	const tmpDir = os.tmpdir()
	const input = path.join(tmpDir, `${id}.mp4`)
	const webpOutput = path.join(tmpDir, `${id}.webp`)
	const audioOutput = path.join(tmpDir, `${id}.ogg`)

	await fs.writeFile(input, buffer)

	try {
		const probe = await probeMediaStreams(input)
		if (!probe.hasVideo) {
			throw new SoundStickerConversionError(
				"NO_VIDEO_TRACK",
				"Input media does not contain a video stream.",
			)
		}
		if (!probe.hasAudio) {
			throw new SoundStickerConversionError(
				"NO_AUDIO_TRACK",
				"Video does not contain an audio track.",
			)
		}

		const { sticker, durationSec, isAnimated } =
			await buildAnimatedWebpWithFallback(
				input,
				webpOutput,
				buffer,
				opt,
				MAX_STICKER_DURATION_SEC,
				MAX_SOUND_STICKER_WEBP_KB,
				probe.durationSec,
			)

		const effectiveDurationSec = probe.durationSec
			? Math.min(durationSec, probe.durationSec)
			: durationSec

		const audio = await extractOpusAudioFile(
			input,
			audioOutput,
			effectiveDurationSec,
		)
		const audioProbe = await probeMediaStreams(audioOutput)
		const finalDurationSec = audioProbe.durationSec ?? effectiveDurationSec

		return {
			sticker,
			audio,
			durationSec: finalDurationSec,
			durationMs: Math.max(200, Math.round(finalDurationSec * 1000)),
			isAnimated,
		}
	} finally {
		await fs.unlink(input).catch(() => {})
		await fs.unlink(webpOutput).catch(() => {})
		await fs.unlink(audioOutput).catch(() => {})
	}
}
