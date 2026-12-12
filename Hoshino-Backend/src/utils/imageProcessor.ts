import { existsSync, readFileSync } from "node:fs"
import fs from "node:fs/promises"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { isAndroidContainerMode, resolveNativeBinary } from "@utils/androidShim"
import { runCommandWithTimeout } from "@utils/networkGuard"
import { Jimp, ResizeStrategy } from "jimp"
import type sharp from "sharp"

export interface ImageMetadata {
	width?: number
	height?: number
	pages?: number
	format?: string
	hasAlpha?: boolean
}

export interface CreateImageOptions {
	create: {
		width: number
		height: number
		channels?: 3 | 4
		background?: { r: number; g: number; b: number; alpha?: number } | string
	}
}

export interface SharpInputOptions {
	animated?: boolean
	pages?: number
	page?: number
}

export interface ResizeOptions {
	width?: number
	height?: number
	fit?: "cover" | "contain" | "fill" | "inside" | "outside"
	position?: string
	background?: { r: number; g: number; b: number; alpha?: number } | string
	withoutEnlargement?: boolean
}

export interface ExtractRegion {
	left: number
	top: number
	width: number
	height: number
}

export interface CompositeLayer {
	input: Buffer | string
	blend?: string
	left?: number
	top?: number
}

type OpStep =
	| { kind: "resize"; width?: number; height?: number; opts?: ResizeOptions }
	| { kind: "extract"; region: ExtractRegion }
	| { kind: "blur"; sigma?: number }
	| { kind: "composite"; layers: CompositeLayer[] }
	| { kind: "png"; options?: Record<string, unknown> }
	| { kind: "jpeg"; options?: { quality?: number } }
	| { kind: "webp"; options?: { quality?: number; lossless?: boolean } }
	| { kind: "gif"; options?: Record<string, unknown> }

type SharpFactory = typeof sharp

let sharpLoadPromise: Promise<SharpFactory | null> | null = null
let resvgInitPromise: Promise<
	typeof import("@resvg/resvg-wasm").Resvg | null
> | null = null

async function loadNativeSharp(): Promise<SharpFactory | null> {
	if (isAndroidContainerMode()) return null
	if (!sharpLoadPromise) {
		sharpLoadPromise = (async () => {
			try {
				const dynamicName = "sharp"
				const mod = (await import(dynamicName)) as { default?: SharpFactory }
				return mod.default ?? (mod as unknown as SharpFactory)
			} catch {
				return null
			}
		})()
	}
	return sharpLoadPromise
}

async function loadResvgCtor(): Promise<
	typeof import("@resvg/resvg-wasm").Resvg | null
> {
	if (!resvgInitPromise) {
		resvgInitPromise = (async () => {
			try {
				const resvg = await import("@resvg/resvg-wasm")
				const currentDir =
					import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url))
				const wasmCandidates = [
					path.resolve(currentDir, "index_bg.wasm"),
					path.resolve(currentDir, "resvg.wasm"),
					path.resolve(process.cwd(), "index_bg.wasm"),
					path.resolve(
						process.cwd(),
						"node_modules/@resvg/resvg-wasm/index_bg.wasm",
					),
					path.resolve(
						currentDir,
						"../../node_modules/@resvg/resvg-wasm/index_bg.wasm",
					),
				]
				const wasmPath = wasmCandidates.find((p) => existsSync(p))
				if (!wasmPath) return null
				const wasmBytes = readFileSync(wasmPath)
				await resvg.initWasm(wasmBytes).catch((err: unknown) => {
					const msg = String(err)
					if (!msg.includes("Already initialized")) throw err
				})
				return resvg.Resvg
			} catch {
				return null
			}
		})()
	}
	return resvgInitPromise
}

function isSvgBuffer(buf: Buffer): boolean {
	const head = buf.subarray(0, 256).toString("utf8").trimStart()
	return head.startsWith("<svg") || head.startsWith("<?xml")
}

function isWebpBuffer(buf: Buffer): boolean {
	return (
		buf.length >= 12 &&
		buf.subarray(0, 4).toString("ascii") === "RIFF" &&
		buf.subarray(8, 12).toString("ascii") === "WEBP"
	)
}

function sniffWebpMetadata(buf: Buffer): ImageMetadata {
	let width: number | undefined
	let height: number | undefined
	let pages = 1
	let offset = 12
	let frameChunks = 0

	while (offset + 8 <= buf.length) {
		const fourCc = buf.subarray(offset, offset + 4).toString("ascii")
		const chunkSize = buf.readUInt32LE(offset + 4)
		const payloadStart = offset + 8

		if (fourCc === "VP8X" && payloadStart + 10 <= buf.length) {
			width = 1 + (buf.readUIntLE(payloadStart + 4, 3) & 0xffffff)
			height = 1 + (buf.readUIntLE(payloadStart + 7, 3) & 0xffffff)
		} else if (fourCc === "VP8 " && payloadStart + 10 <= buf.length && !width) {
			width = buf.readUInt16LE(payloadStart + 6) & 0x3fff
			height = buf.readUInt16LE(payloadStart + 8) & 0x3fff
		} else if (fourCc === "VP8L" && payloadStart + 5 <= buf.length && !width) {
			const bits = buf.readUInt32LE(payloadStart + 1)
			width = (bits & 0x3fff) + 1
			height = ((bits >> 14) & 0x3fff) + 1
		} else if (fourCc === "ANIM") {
			pages = Math.max(pages, 2)
		} else if (fourCc === "ANMF") {
			frameChunks++
		}

		offset = payloadStart + chunkSize + (chunkSize % 2)
	}

	if (frameChunks > 1) pages = frameChunks
	return { width, height, pages, format: "webp", hasAlpha: true }
}

async function transcodeWithFfmpeg(
	input: Buffer,
	inExt: string,
	outArgs: string[],
	outExt: string,
): Promise<Buffer> {
	const id = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
	const inPath = path.join(os.tmpdir(), `hoshino_img_in_${id}.${inExt}`)
	const outPath = path.join(os.tmpdir(), `hoshino_img_out_${id}.${outExt}`)
	await fs.writeFile(inPath, input)
	try {
		const bin = resolveNativeBinary("ffmpeg")
		const res = await runCommandWithTimeout(
			[bin, "-loglevel", "error", "-y", "-i", inPath, ...outArgs, outPath],
			30_000,
		)
		if (!res.ok) {
			throw new Error(
				res.stderr || `ffmpeg failed with exit code ${res.exitCode}`,
			)
		}
		return await fs.readFile(outPath)
	} finally {
		await fs.unlink(inPath).catch(() => {})
		await fs.unlink(outPath).catch(() => {})
	}
}

async function decodeToJimp(
	input: Buffer | CreateImageOptions,
): Promise<InstanceType<typeof Jimp>> {
	if (!(input instanceof Buffer || input instanceof Uint8Array)) {
		const spec = input.create
		const bg =
			typeof spec.background === "object" && spec.background !== null
				? spec.background
				: { r: 255, g: 255, b: 255, alpha: 1 }
		const a = Math.round(
			(bg.alpha ?? 1) <= 1 ? (bg.alpha ?? 1) * 255 : (bg.alpha ?? 255),
		)
		const hex =
			(((bg.r & 0xff) << 24) |
				((bg.g & 0xff) << 16) |
				((bg.b & 0xff) << 8) |
				(a & 0xff)) >>>
			0
		return new Jimp({ width: spec.width, height: spec.height, color: hex })
	}

	const rawBuf = Buffer.isBuffer(input) ? input : Buffer.from(input)
	if (isSvgBuffer(rawBuf)) {
		const ResvgCtor = await loadResvgCtor()
		if (!ResvgCtor) {
			throw new Error(
				"SVG rasterization unavailable without sharp or @resvg/resvg-wasm",
			)
		}
		const rendered = new ResvgCtor(rawBuf).render()
		const pngBytes = Buffer.from(rendered.asPng())
		rendered.free()
		return await Jimp.fromBuffer(pngBytes)
	}

	if (isWebpBuffer(rawBuf)) {
		const pngBuf = await transcodeWithFfmpeg(
			rawBuf,
			"webp",
			["-frames:v", "1"],
			"png",
		)
		return await Jimp.fromBuffer(pngBuf)
	}

	return await Jimp.fromBuffer(rawBuf)
}

/**
 * Fluent image transformation pipeline compatible with `sharp(...)`, automatically falling back
 * to `@resvg/resvg-wasm` + `jimp` + `ffmpeg` inside Android `libnode.so` containers.
 */
export class ImagePipeline {
	private readonly input: Buffer | Uint8Array | CreateImageOptions
	private readonly inputOptions?: SharpInputOptions
	private readonly ops: OpStep[] = []
	private outputFormat: "png" | "jpeg" | "webp" | "gif" | null = null
	private outputQuality = 90

	constructor(
		input: Buffer | Uint8Array | CreateImageOptions,
		options?: SharpInputOptions,
	) {
		this.input = input
		this.inputOptions = options
	}

	public resize(
		widthOrOpts?: number | ResizeOptions | null,
		heightOrOpts?: number | ResizeOptions | null,
		opts?: ResizeOptions,
	): this {
		if (typeof widthOrOpts === "object" && widthOrOpts !== null) {
			this.ops.push({
				kind: "resize",
				width: widthOrOpts.width,
				height: widthOrOpts.height,
				opts: widthOrOpts,
			})
			return this
		}
		const resolvedOpts =
			typeof heightOrOpts === "object" && heightOrOpts !== null
				? heightOrOpts
				: opts
		const height = typeof heightOrOpts === "number" ? heightOrOpts : undefined
		this.ops.push({
			kind: "resize",
			width: typeof widthOrOpts === "number" ? widthOrOpts : undefined,
			height,
			opts: resolvedOpts,
		})
		return this
	}

	public extract(region: ExtractRegion): this {
		this.ops.push({ kind: "extract", region })
		return this
	}

	public blur(sigma?: number): this {
		this.ops.push({ kind: "blur", sigma })
		return this
	}

	public composite(layers: CompositeLayer[]): this {
		this.ops.push({ kind: "composite", layers })
		return this
	}

	public png(options?: Record<string, unknown>): this {
		this.outputFormat = "png"
		this.ops.push({ kind: "png", options })
		return this
	}

	public jpeg(options?: { quality?: number }): this {
		this.outputFormat = "jpeg"
		if (options?.quality) this.outputQuality = options.quality
		this.ops.push({ kind: "jpeg", options })
		return this
	}

	public webp(options?: { quality?: number; lossless?: boolean }): this {
		this.outputFormat = "webp"
		if (options?.quality) this.outputQuality = options.quality
		this.ops.push({ kind: "webp", options })
		return this
	}

	public gif(options?: Record<string, unknown>): this {
		this.outputFormat = "gif"
		this.ops.push({ kind: "gif", options })
		return this
	}

	public async metadata(): Promise<ImageMetadata> {
		const sharpFn = await loadNativeSharp()
		if (sharpFn) {
			const meta = await sharpFn(
				this.input as Parameters<SharpFactory>[0],
				this.inputOptions,
			).metadata()
			return {
				width: meta.width,
				height: meta.height,
				pages: meta.pages,
				format: meta.format,
				hasAlpha: meta.hasAlpha,
			}
		}

		if (this.input instanceof Buffer || this.input instanceof Uint8Array) {
			const buf = Buffer.isBuffer(this.input)
				? this.input
				: Buffer.from(this.input)
			if (isWebpBuffer(buf)) {
				return sniffWebpMetadata(buf)
			}
			const img = await decodeToJimp(buf)
			return {
				width: img.width,
				height: img.height,
				pages: 1,
				format: "raster",
			}
		}

		return {
			width: this.input.create.width,
			height: this.input.create.height,
			pages: 1,
			format: "raw",
		}
	}

	public async toBuffer(): Promise<Buffer> {
		const sharpFn = await loadNativeSharp()
		if (sharpFn) {
			let instance = sharpFn(
				this.input as Parameters<SharpFactory>[0],
				this.inputOptions,
			)
			for (const op of this.ops) {
				if (op.kind === "resize") {
					instance = instance.resize({
						...op.opts,
						width: op.width ?? op.opts?.width,
						height: op.height ?? op.opts?.height,
					})
				} else if (op.kind === "extract") {
					instance = instance.extract(op.region)
				} else if (op.kind === "blur") {
					instance = instance.blur(op.sigma)
				} else if (op.kind === "composite") {
					instance = instance.composite(
						op.layers as Parameters<typeof instance.composite>[0],
					)
				} else if (op.kind === "png") {
					instance = instance.png(op.options)
				} else if (op.kind === "jpeg") {
					instance = instance.jpeg(op.options)
				} else if (op.kind === "webp") {
					instance = instance.webp(op.options)
				} else if (op.kind === "gif") {
					instance = instance.gif(op.options)
				}
			}
			return await instance.toBuffer()
		}

		// Portable Android fallback handles animated webp -> gif directly via ffmpeg when requested
		if (
			(this.input instanceof Buffer || this.input instanceof Uint8Array) &&
			this.outputFormat === "gif" &&
			isWebpBuffer(Buffer.from(this.input))
		) {
			return await transcodeWithFfmpeg(
				Buffer.from(this.input),
				"webp",
				[],
				"gif",
			)
		}

		const normalizedInput: Buffer | CreateImageOptions =
			this.input instanceof Uint8Array && !Buffer.isBuffer(this.input)
				? Buffer.from(this.input)
				: (this.input as Buffer | CreateImageOptions)
		const img = await decodeToJimp(normalizedInput)

		for (const op of this.ops) {
			if (op.kind === "extract") {
				img.crop({
					x: op.region.left,
					y: op.region.top,
					w: op.region.width,
					h: op.region.height,
				})
			} else if (op.kind === "resize") {
				const targetW = op.width ?? op.height ?? img.width
				const targetH = op.height ?? op.width ?? img.height
				const fit = op.opts?.fit ?? "cover"
				if (fit === "inside" || fit === "contain") {
					if (
						op.opts?.withoutEnlargement &&
						img.width <= targetW &&
						img.height <= targetH
					) {
						continue
					}
					img.contain({ w: targetW, h: targetH, mode: ResizeStrategy.BILINEAR })
				} else if (fit === "fill") {
					img.resize({ w: targetW, h: targetH, mode: ResizeStrategy.BILINEAR })
				} else {
					img.cover({ w: targetW, h: targetH, mode: ResizeStrategy.BILINEAR })
				}
			} else if (op.kind === "blur") {
				const radius = Math.max(1, Math.round((op.sigma ?? 1) * 3))
				img.blur(radius)
			} else if (op.kind === "composite") {
				for (const layer of op.layers) {
					const layerBuf =
						typeof layer.input === "string"
							? await fs.readFile(layer.input)
							: layer.input
					const layerImg = await decodeToJimp(layerBuf)
					const x = layer.left ?? 0
					const y = layer.top ?? 0
					if (layer.blend === "dest-in") {
						img.mask({ src: layerImg, x, y })
					} else {
						img.composite(layerImg, x, y)
					}
				}
			}
		}

		if (this.outputFormat === "jpeg") {
			return await img.getBuffer("image/jpeg", { quality: this.outputQuality })
		}
		const pngBuf = await img.getBuffer("image/png")
		if (this.outputFormat === "webp") {
			return await transcodeWithFfmpeg(
				pngBuf,
				"png",
				["-c:v", "libwebp", "-q:v", String(this.outputQuality)],
				"webp",
			)
		}
		if (this.outputFormat === "gif") {
			return await transcodeWithFfmpeg(pngBuf, "png", [], "gif")
		}
		return pngBuf
	}
}

/**
 * Creates a portable image pipeline routed to `sharp` on desktop/VPS servers and `jimp` + `resvg-wasm` + `ffmpeg` on Android.
 */
export function processImage(
	input: Buffer | Uint8Array | CreateImageOptions,
	options?: SharpInputOptions,
): ImagePipeline {
	return new ImagePipeline(input, options)
}
