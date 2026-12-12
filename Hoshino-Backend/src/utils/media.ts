import { randomUUID } from "node:crypto"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { processImage } from "./imageProcessor"
import { logger } from "./logger"
import { runCommandWithTimeout } from "./networkGuard"
import { probeMediaStreams } from "./sticker"

export interface SniffedMediaResult {
	kind: "image" | "video" | "invalid" | "unknown"
	mimetype: string
}

const ISO_BMFF_IMAGE_BRANDS = new Set([
	"avif",
	"avis",
	"heic",
	"heix",
	"hevc",
	"hevx",
	"mif1",
	"msf1",
])

/**
 * Inspects binary magic bytes and HTTP response headers to reliably classify downloaded image vs video buffers
 * and reject HTML/JSON error pages before WhatsApp dispatch.
 */
export function sniffMediaBuffer(
	buf: Buffer,
	contentType?: string,
	contentDisposition?: string,
): SniffedMediaResult {
	const normalizedCt = contentType?.split(";")[0]?.trim().toLowerCase() || ""
	if (!buf || buf.length < 4) {
		return {
			kind: "invalid",
			mimetype: normalizedCt || "application/octet-stream",
		}
	}

	// 1. Reject HTML/XML/JSON error responses disguised under HTTP 200
	if (
		normalizedCt.startsWith("text/") ||
		normalizedCt === "application/json" ||
		normalizedCt.includes("xhtml") ||
		normalizedCt.includes("xml")
	) {
		return { kind: "invalid", mimetype: normalizedCt }
	}
	const textHead = buf
		.subarray(0, Math.min(buf.length, 64))
		.toString("utf8")
		.trimStart()
		.toLowerCase()
	if (
		textHead.startsWith("<!doctype") ||
		textHead.startsWith("<html") ||
		textHead.startsWith("<head") ||
		textHead.startsWith("<body") ||
		textHead.startsWith("<?xml") ||
		textHead.startsWith("{") ||
		textHead.startsWith("[")
	) {
		return { kind: "invalid", mimetype: normalizedCt || "text/plain" }
	}

	// 2. Binary image signatures
	if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
		return { kind: "image", mimetype: "image/jpeg" }
	}
	if (
		buf[0] === 0x89 &&
		buf[1] === 0x50 &&
		buf[2] === 0x4e &&
		buf[3] === 0x47
	) {
		return { kind: "image", mimetype: "image/png" }
	}
	const ascii3 = buf.toString("ascii", 0, 3)
	if (ascii3 === "GIF") {
		return { kind: "image", mimetype: "image/gif" }
	}
	const ascii4 = buf.toString("ascii", 0, 4)
	if (ascii4 === "RIFF" && buf.length >= 12) {
		const riffType = buf.toString("ascii", 8, 12)
		if (riffType === "WEBP") {
			return { kind: "image", mimetype: "image/webp" }
		}
		if (riffType === "AVI ") {
			return { kind: "video", mimetype: "video/x-msvideo" }
		}
	}

	// 3. Binary video signatures (ISO BMFF MP4/MOV, EBML WebM/MKV, FLV)
	if (buf.length >= 8) {
		const boxType = buf.toString("ascii", 4, 8)
		if (boxType === "ftyp") {
			const brand =
				buf.length >= 12 ? buf.toString("ascii", 8, 12).toLowerCase() : ""
			if (ISO_BMFF_IMAGE_BRANDS.has(brand)) {
				return {
					kind: "image",
					mimetype: brand.startsWith("avif") ? "image/avif" : "image/heic",
				}
			}
			return { kind: "video", mimetype: "video/mp4" }
		}
		if (
			boxType === "moov" ||
			boxType === "mdat" ||
			boxType === "free" ||
			boxType === "wide"
		) {
			return { kind: "video", mimetype: "video/mp4" }
		}
	}
	if (
		buf[0] === 0x1a &&
		buf[1] === 0x45 &&
		buf[2] === 0xdf &&
		buf[3] === 0xa3
	) {
		return { kind: "video", mimetype: "video/webm" }
	}
	if (ascii4 === "FLV\x01") {
		return { kind: "video", mimetype: "video/x-flv" }
	}

	// 4. Header / Content-Disposition filename fallback when magic bytes are unrecognized
	const disposition = contentDisposition || ""
	if (
		normalizedCt.startsWith("video/") ||
		/\.(mp4|mov|webm|mkv|m4v)(?:["';\s]|$)/i.test(disposition)
	) {
		return {
			kind: "video",
			mimetype: normalizedCt.startsWith("video/") ? normalizedCt : "video/mp4",
		}
	}
	if (
		normalizedCt.startsWith("image/") ||
		/\.(jpe?g|png|webp|gif)(?:["';\s]|$)/i.test(disposition)
	) {
		return {
			kind: "image",
			mimetype: normalizedCt.startsWith("image/") ? normalizedCt : "image/jpeg",
		}
	}

	return {
		kind: "unknown",
		mimetype: normalizedCt || "application/octet-stream",
	}
}

export interface NormalizedWhatsappImage {
	buffer: Buffer
	mimetype: string
	width?: number
	height?: number
}

const WHATSAPP_NATIVE_IMAGE_MIMES = new Set(["image/jpeg", "image/png"])

/**
 * Validates an image buffer and converts modern formats (`webp`, `avif`, `heic`, `gif`)
 * into WhatsApp-compatible JPEG so thumbnail generation and mobile rendering never fail.
 */
export async function normalizeImageForWhatsapp(
	inputBuffer: Buffer,
	fallbackMimetype = "image/jpeg",
): Promise<NormalizedWhatsappImage> {
	const sniffed = sniffMediaBuffer(inputBuffer, fallbackMimetype)
	if (sniffed.kind === "invalid") {
		throw new Error("Downloaded payload is not a valid image.")
	}

	const meta = await processImage(inputBuffer)
		.metadata()
		.catch(() => null)

	if (WHATSAPP_NATIVE_IMAGE_MIMES.has(sniffed.mimetype)) {
		return {
			buffer: inputBuffer,
			mimetype: sniffed.mimetype,
			width: meta?.width,
			height: meta?.height,
		}
	}

	try {
		const jpegBuffer = await processImage(inputBuffer)
			.jpeg({ quality: 92 })
			.toBuffer()
		if (jpegBuffer.length > 0) {
			return {
				buffer: jpegBuffer,
				mimetype: "image/jpeg",
				width: meta?.width,
				height: meta?.height,
			}
		}
	} catch (err) {
		if (sniffed.kind === "unknown") {
			throw new Error(`Unsupported or corrupted image buffer: ${err}`)
		}
		logger.warn(
			"/utils/media.ts",
			`Image JPEG normalization skipped for ${sniffed.mimetype}, using raw buffer: ${err}`,
		)
	}

	return {
		buffer: inputBuffer,
		mimetype: sniffed.mimetype.startsWith("image/")
			? sniffed.mimetype
			: fallbackMimetype,
		width: meta?.width,
		height: meta?.height,
	}
}

/**
 * Detects the media format/extension from buffer magic bytes.
 */
function detectExtension(buf: Buffer): string {
	if (!buf || buf.length < 4) return "mp4"
	const header = buf.subarray(0, Math.min(buf.length, 12))
	if (header.toString("ascii", 0, 3) === "GIF") return "gif"
	if (header[0] === 0x89 && header.toString("ascii", 1, 4) === "PNG")
		return "png"
	if (header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff)
		return "jpg"
	if (header.toString("ascii", 0, 4) === "OggS") return "ogg"
	if (
		header.toString("ascii", 0, 3) === "ID3" ||
		(header[0] === 0xff && ((header[1] ?? 0) & 0xe0) === 0xe0)
	) {
		return "mp3"
	}
	if (header.toString("ascii", 0, 4) === "RIFF") {
		if (header.length >= 12 && header.toString("ascii", 8, 12) === "WAVE") {
			return "wav"
		}
		return "webp"
	}
	return "mp4"
}

async function runFfmpegCommand(
	ffmpegArgs: string[],
	timeoutMs = 35_000,
): Promise<{ ok: boolean; exitCode: number; stderr: string }> {
	const res = await runCommandWithTimeout(
		["ffmpeg", "-loglevel", "error", ...ffmpegArgs],
		timeoutMs,
	)
	return {
		ok: res.ok,
		exitCode: res.exitCode,
		stderr: res.stderr,
	}
}

/**
 * Transcodes a video or GIF buffer into a standard WhatsApp-compatible MP4 format.
 * - Auto-detects input format (raw .gif, .mp4, .webp) to prevent demuxer failures
 * - Forces H.264 (libx264) Baseline Profile Level 3.0 and yuv420p pixel format
 * - Normalizes dimensions to even numbers (scale=trunc(iw/2)*2:trunc(ih/2)*2)
 * - Enables +faststart for instant streaming/looping playback on WhatsApp
 * - Strips audio (-an) for GIFs or encodes to AAC for regular videos
 */
export async function transcodeForWhatsapp(
	inputBuffer: Buffer,
	isGif = false,
): Promise<Buffer> {
	if (!inputBuffer || inputBuffer.length === 0) {
		return inputBuffer
	}

	const tmpDir = os.tmpdir()
	const id = Math.random().toString(36).slice(2, 9)
	const ext = detectExtension(inputBuffer)
	const inPath = path.join(tmpDir, `hoshino_wa_in_${id}.${ext}`)
	const outPath = path.join(tmpDir, `hoshino_wa_out_${id}.mp4`)

	await fs.writeFile(inPath, inputBuffer)

	try {
		const ffmpegArgs = [
			"-i",
			inPath,
			"-c:v",
			"libx264",
			"-profile:v",
			"baseline",
			"-level",
			"3.0",
			"-preset",
			"veryfast",
			"-crf",
			"23",
			"-pix_fmt",
			"yuv420p",
			"-vf",
			"scale=trunc(iw/2)*2:trunc(ih/2)*2",
			"-movflags",
			"+faststart",
		]

		if (isGif) {
			ffmpegArgs.push("-an")
		} else {
			ffmpegArgs.push("-c:a", "aac", "-b:a", "128k")
		}

		ffmpegArgs.push("-y", outPath)

		const res = await runFfmpegCommand(ffmpegArgs, 30_000)

		if (res.ok) {
			const outBuf = await fs.readFile(outPath)
			if (outBuf.length > 0) {
				return outBuf
			}
		}

		logger.warn(
			"/utils/media.ts",
			`ffmpeg exited with code ${res.exitCode}${res.stderr ? ` (${res.stderr})` : ""}, falling back to original buffer`,
		)
		return inputBuffer
	} catch (err) {
		logger.warn(
			"/utils/media.ts",
			`transcodeForWhatsapp failed: ${err}, using raw buffer`,
		)
		return inputBuffer
	} finally {
		await fs.unlink(inPath).catch(() => {})
		await fs.unlink(outPath).catch(() => {})
	}
}

/**
 * Extracts or converts an audio/video buffer into a 192kbps MP3 buffer (`audio/mpeg`).
 */
export async function convertToMp3(inputBuffer: Buffer): Promise<Buffer> {
	const id = randomUUID()
	const tmpDir = os.tmpdir()
	const ext = detectExtension(inputBuffer)
	const inPath = path.join(tmpDir, `hoshino_mp3_in_${id}.${ext}`)
	const outPath = path.join(tmpDir, `hoshino_mp3_out_${id}.mp3`)

	await fs.writeFile(inPath, inputBuffer)

	try {
		const probe = await probeMediaStreams(inPath)
		if (!probe.hasAudio && ext !== "mp3" && ext !== "ogg" && ext !== "wav") {
			throw new Error("Input media does not contain an audio stream.")
		}

		const res = await runFfmpegCommand([
			"-i",
			inPath,
			"-vn",
			"-sn",
			"-dn",
			"-c:a",
			"libmp3lame",
			"-b:a",
			"192k",
			"-map_metadata",
			"-1",
			"-y",
			outPath,
		])
		if (!res.ok) {
			throw new Error(res.stderr || `ffmpeg exited with code ${res.exitCode}`)
		}

		const outBuf = await fs.readFile(outPath)
		if (outBuf.length === 0) {
			throw new Error("Converted MP3 buffer is empty.")
		}
		return outBuf
	} finally {
		await fs.unlink(inPath).catch(() => {})
		await fs.unlink(outPath).catch(() => {})
	}
}

/**
 * Encodes audio or video into an iOS/Android-compatible mono 48kHz Ogg/Opus voice note (`ptt: true`).
 */
export async function convertToVoiceNote(
	inputBuffer: Buffer,
): Promise<{ buffer: Buffer; durationSec: number }> {
	const id = randomUUID()
	const tmpDir = os.tmpdir()
	const ext = detectExtension(inputBuffer)
	const inPath = path.join(tmpDir, `hoshino_vn_in_${id}.${ext}`)
	const outPath = path.join(tmpDir, `hoshino_vn_out_${id}.ogg`)

	await fs.writeFile(inPath, inputBuffer)

	try {
		const probe = await probeMediaStreams(inPath)
		if (!probe.hasAudio && ext !== "ogg" && ext !== "mp3" && ext !== "wav") {
			throw new Error("Input media does not contain an audio stream.")
		}

		const res = await runFfmpegCommand([
			"-i",
			inPath,
			"-vn",
			"-sn",
			"-dn",
			"-ac",
			"1",
			"-ar",
			"48000",
			"-avoid_negative_ts",
			"make_zero",
			"-af",
			"aresample=async=1:first_pts=0",
			"-c:a",
			"libopus",
			"-b:a",
			"64k",
			"-application",
			"voip",
			"-map_metadata",
			"-1",
			"-f",
			"ogg",
			"-y",
			outPath,
		])
		if (!res.ok) {
			throw new Error(res.stderr || `ffmpeg exited with code ${res.exitCode}`)
		}

		const [outBuf, outProbe] = await Promise.all([
			fs.readFile(outPath),
			probeMediaStreams(outPath),
		])
		if (outBuf.length === 0) {
			throw new Error("Converted Ogg/Opus voice note buffer is empty.")
		}

		return {
			buffer: outBuf,
			durationSec: Math.max(
				1,
				Math.round(outProbe.durationSec ?? probe.durationSec ?? 1),
			),
		}
	} finally {
		await fs.unlink(inPath).catch(() => {})
		await fs.unlink(outPath).catch(() => {})
	}
}

/**
 * Transcodes a video or looping GIF buffer into a 1:1 square H.264 MP4 suitable for circular WhatsApp Video Notes (`ptv: true`).
 */
export async function convertToVideoNote(
	inputBuffer: Buffer,
	maxDurationSec = 60,
): Promise<Buffer> {
	const id = randomUUID()
	const tmpDir = os.tmpdir()
	const ext = detectExtension(inputBuffer)
	const inPath = path.join(tmpDir, `hoshino_ptv_in_${id}.${ext}`)
	const outPath = path.join(tmpDir, `hoshino_ptv_out_${id}.mp4`)

	await fs.writeFile(inPath, inputBuffer)

	try {
		const probe = await probeMediaStreams(inPath)
		const audioFlags = probe.hasAudio
			? ["-c:a", "aac", "-b:a", "128k"]
			: ["-an"]

		const res = await runFfmpegCommand([
			"-i",
			inPath,
			"-t",
			String(Math.max(1, Math.min(maxDurationSec, 60))),
			"-c:v",
			"libx264",
			"-profile:v",
			"baseline",
			"-level",
			"3.0",
			"-preset",
			"veryfast",
			"-crf",
			"24",
			"-pix_fmt",
			"yuv420p",
			"-vf",
			"crop=min(iw\\,ih):min(iw\\,ih),scale=512:512",
			...audioFlags,
			"-movflags",
			"+faststart",
			"-y",
			outPath,
		])
		if (!res.ok) {
			throw new Error(res.stderr || `ffmpeg exited with code ${res.exitCode}`)
		}

		const outBuf = await fs.readFile(outPath)
		if (outBuf.length === 0) {
			throw new Error("Converted Video Note MP4 buffer is empty.")
		}
		return outBuf
	} finally {
		await fs.unlink(inPath).catch(() => {})
		await fs.unlink(outPath).catch(() => {})
	}
}

/**
 * Converts a WhatsApp WebP sticker (animated or Sound Sticker) into an H.264 MP4 video.
 * - Uses libvips (`sharp`) to unpack animated WebP frames into GIF so ffmpeg never depends on WebP demuxers.
 * - Loops static Sound Stickers alongside their embedded Ogg/Opus audio track via `-tune stillimage`.
 */
export async function convertStickerWebpToMp4(
	webpBuffer: Buffer,
	audioBuffer?: Buffer | null,
): Promise<{ buffer: Buffer; isAnimated: boolean; hasAudio: boolean }> {
	const meta = await processImage(webpBuffer, { animated: true }).metadata()
	const isAnimated = (meta.pages ?? 1) > 1
	const hasAudio = Boolean(audioBuffer && audioBuffer.length > 0)

	if (!isAnimated && !hasAudio) {
		const pngBuf = await processImage(webpBuffer).png().toBuffer()
		return { buffer: pngBuf, isAnimated: false, hasAudio: false }
	}

	const id = randomUUID()
	const tmpDir = os.tmpdir()
	const visualPath = path.join(
		tmpDir,
		`hoshino_stk_${id}.${isAnimated ? "gif" : "png"}`,
	)
	const audioPath = path.join(tmpDir, `hoshino_stk_aud_${id}.ogg`)
	const outPath = path.join(tmpDir, `hoshino_stk_out_${id}.mp4`)

	try {
		if (!isAnimated && audioBuffer) {
			const stillPng = await processImage(webpBuffer).png().toBuffer()
			await fs.writeFile(visualPath, stillPng)
			await fs.writeFile(audioPath, audioBuffer)

			const res = await runFfmpegCommand([
				"-loop",
				"1",
				"-i",
				visualPath,
				"-i",
				audioPath,
				"-c:v",
				"libx264",
				"-tune",
				"stillimage",
				"-profile:v",
				"baseline",
				"-level",
				"3.0",
				"-pix_fmt",
				"yuv420p",
				"-vf",
				"scale=trunc(iw/2)*2:trunc(ih/2)*2",
				"-c:a",
				"aac",
				"-b:a",
				"128k",
				"-shortest",
				"-movflags",
				"+faststart",
				"-y",
				outPath,
			])
			if (!res.ok) {
				throw new Error(res.stderr || `ffmpeg exited with code ${res.exitCode}`)
			}
			const mp4Buf = await fs.readFile(outPath)
			return { buffer: mp4Buf, isAnimated: false, hasAudio: true }
		}

		const gifBuffer = await processImage(webpBuffer, { animated: true })
			.gif()
			.toBuffer()

		if (!audioBuffer || audioBuffer.length === 0) {
			const mp4Buf = await transcodeForWhatsapp(gifBuffer, true)
			return { buffer: mp4Buf, isAnimated: true, hasAudio: false }
		}

		await fs.writeFile(visualPath, gifBuffer)
		await fs.writeFile(audioPath, audioBuffer)

		const res = await runFfmpegCommand([
			"-stream_loop",
			"-1",
			"-i",
			visualPath,
			"-i",
			audioPath,
			"-map",
			"0:v:0",
			"-map",
			"1:a:0",
			"-c:v",
			"libx264",
			"-profile:v",
			"baseline",
			"-level",
			"3.0",
			"-pix_fmt",
			"yuv420p",
			"-vf",
			"scale=trunc(iw/2)*2:trunc(ih/2)*2",
			"-c:a",
			"aac",
			"-b:a",
			"128k",
			"-shortest",
			"-movflags",
			"+faststart",
			"-y",
			outPath,
		])
		if (!res.ok) {
			throw new Error(res.stderr || `ffmpeg exited with code ${res.exitCode}`)
		}
		const mp4Buf = await fs.readFile(outPath)
		if (mp4Buf.length === 0) {
			throw new Error("Converted sticker MP4 buffer is empty.")
		}
		return { buffer: mp4Buf, isAnimated: true, hasAudio: true }
	} finally {
		await fs.unlink(visualPath).catch(() => {})
		await fs.unlink(audioPath).catch(() => {})
		await fs.unlink(outPath).catch(() => {})
	}
}
