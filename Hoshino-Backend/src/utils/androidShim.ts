import { Blob as NodeBlob, File as NodeFile } from "node:buffer"
import { webcrypto } from "node:crypto"
import fs from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

export type TextDecoderCtor = {
	new (
		label?: string,
		options?: { fatal?: boolean; ignoreBOM?: boolean },
	): TextDecoder
	prototype: object
}

/**
 * Wraps a `TextDecoder` constructor so `{ fatal: true }` or non-UTF8 ICU labels never throw `ERR_NO_ICU` on `nodejs-mobile`.
 */
export function createNonIcuTextDecoderCtor(
	NativeTextDecoder: TextDecoderCtor,
): TextDecoderCtor {
	function SafeTextDecoder(
		label?: string,
		options?: { fatal?: boolean; ignoreBOM?: boolean },
	): TextDecoder {
		const safeLabel = label?.trim() || "utf-8"
		const safeOptions = options?.fatal ? { ...options, fatal: false } : options
		try {
			return new NativeTextDecoder(safeLabel, safeOptions)
		} catch {
			return new NativeTextDecoder(
				"utf-8",
				safeOptions?.ignoreBOM !== undefined
					? { ignoreBOM: safeOptions.ignoreBOM }
					: undefined,
			)
		}
	}
	SafeTextDecoder.prototype = NativeTextDecoder.prototype
	return SafeTextDecoder as unknown as TextDecoderCtor
}

let shimsInstalled = false

/**
 * Installs lightweight Node.js 18/20 compatibility polyfills required by Baileys 7.2+ and Android libnode.so before app modules execute.
 */
export function installAndroidRuntimeShims(): void {
	if (shimsInstalled) return
	shimsInstalled = true

	const g = globalThis as {
		crypto?: unknown
		File?: unknown
		TextDecoder?: unknown
		URL?: typeof URL & {
			canParse?: (url: string | URL, base?: string | URL) => boolean
		}
		Promise?: PromiseConstructor & {
			withResolvers?: <T>() => {
				promise: Promise<T>
				resolve: (value: T | PromiseLike<T>) => void
				reject: (reason?: unknown) => void
			}
		}
		Object?: ObjectConstructor & {
			groupBy?: <T, K extends PropertyKey>(
				items: Iterable<T>,
				keySelector: (item: T, index: number) => K,
			) => Partial<Record<K, T[]>>
		}
		AbortSignal?: typeof AbortSignal & {
			any?: (signals: AbortSignal[]) => AbortSignal
		}
	}

	// nodejs-mobile libnode.so is compiled without ICU (ERR_NO_ICU on TextDecoder(..., { fatal: true }))
	if (typeof g.TextDecoder === "function") {
		const NativeTextDecoder = g.TextDecoder as TextDecoderCtor
		let supportsFatal = true
		try {
			new NativeTextDecoder("utf-8", { fatal: true })
		} catch {
			supportsFatal = false
		}
		if (!supportsFatal) {
			g.TextDecoder = createNonIcuTextDecoderCtor(NativeTextDecoder)
		}
	}

	if (!g.crypto || !(g.crypto as { subtle?: unknown }).subtle) {
		g.crypto = webcrypto
	}

	if (typeof g.File !== "function") {
		if (typeof NodeFile === "function") {
			g.File = NodeFile
		} else if (typeof NodeBlob === "function") {
			g.File = class File extends NodeBlob {
				public readonly name: string
				public readonly lastModified: number

				constructor(
					fileBits: unknown[],
					fileName: string,
					options?: { type?: string; lastModified?: number },
				) {
					super(fileBits as never[], options)
					this.name = String(fileName)
					this.lastModified = options?.lastModified ?? Date.now()
				}
			}
		}
	}

	if (typeof URL.canParse !== "function") {
		URL.canParse = (input: string | URL, base?: string | URL): boolean => {
			try {
				new URL(String(input), base !== undefined ? String(base) : undefined)
				return true
			} catch {
				return false
			}
		}
	}

	const promiseCtor = Promise as PromiseConstructor & {
		withResolvers?: <T>() => {
			promise: Promise<T>
			resolve: (value: T | PromiseLike<T>) => void
			reject: (reason?: unknown) => void
		}
	}
	if (typeof promiseCtor.withResolvers !== "function") {
		promiseCtor.withResolvers = <T>() => {
			let resolve!: (value: T | PromiseLike<T>) => void
			let reject!: (reason?: unknown) => void
			const promise = new Promise<T>((res, rej) => {
				resolve = res
				reject = rej
			})
			return { promise, resolve, reject }
		}
	}

	const objCtor = Object as ObjectConstructor & {
		groupBy?: <T, K extends PropertyKey>(
			items: Iterable<T>,
			keySelector: (item: T, index: number) => K,
		) => Record<PropertyKey, T[]>
	}
	if (typeof objCtor.groupBy !== "function") {
		objCtor.groupBy = <T, K extends PropertyKey>(
			items: Iterable<T>,
			keySelector: (item: T, index: number) => K,
		): Record<PropertyKey, T[]> => {
			const out: Record<PropertyKey, T[]> = Object.create(null)
			let idx = 0
			for (const item of items) {
				const key = keySelector(item, idx++)
				const bucket = out[key]
				if (bucket) {
					bucket.push(item)
				} else {
					out[key] = [item]
				}
			}
			return out
		}
	}

	const abortCtor = AbortSignal as typeof AbortSignal & {
		any?: (signals: AbortSignal[]) => AbortSignal
	}
	if (typeof abortCtor.any !== "function") {
		abortCtor.any = (signals: AbortSignal[]): AbortSignal => {
			const controller = new AbortController()
			for (const sig of signals) {
				if (sig.aborted) {
					controller.abort(sig.reason)
					return controller.signal
				}
			}
			for (const sig of signals) {
				sig.addEventListener(
					"abort",
					() => {
						if (!controller.signal.aborted) {
							controller.abort(sig.reason)
						}
					},
					{ once: true },
				)
			}
			return controller.signal
		}
	}

	// Node 18 lacks zlib.createZstdDecompress & util/worker_threads.markAsUncloneable (required by undici at module load)
	try {
		const req = createRequire(import.meta.url)
		const zlibMod = req("node:zlib") as Record<string, unknown> & {
			constants?: Record<string, unknown>
		}
		if (zlibMod && typeof zlibMod.createZstdDecompress !== "function") {
			try {
				zlibMod.createZstdDecompress = () => {
					throw new Error("Zstd decompression is unsupported on Node 18")
				}
			} catch {
				// Ignore non-writable ESM/CJS exports in strict environments
			}
		}
		if (
			zlibMod?.constants &&
			zlibMod.constants.ZSTD_d_windowLogMax === undefined
		) {
			try {
				zlibMod.constants.ZSTD_d_windowLogMax = 101
			} catch {
				// Ignore frozen constants
			}
		}

		for (const modName of ["node:util", "node:worker_threads"]) {
			try {
				const mod = req(modName) as Record<string, unknown>
				if (mod && typeof mod.markAsUncloneable !== "function") {
					mod.markAsUncloneable = (val: unknown) => val
				}
			} catch {
				// Ignore read-only built-in exports
			}
		}
	} catch {
		// Ignore environments without CJS access
	}
}

installAndroidRuntimeShims()

/**
 * Returns true when running inside Android container sandbox or forced embedded PGlite mode.
 */
export function isAndroidContainerMode(): boolean {
	return (
		process.env.HOSHINO_CONTAINER === "1" ||
		process.env.HOSHINO_DB_MODE === "pglite"
	)
}

/**
 * Returns human-readable JS runtime label across Bun and Node.js hosts.
 */
export function getRuntimeVersionLabel(): string {
	return typeof Bun !== "undefined"
		? `Bun ${Bun.version}`
		: `Node ${process.version}`
}

/**
 * Runtime-portable async sleep avoiding Bun-only globals when running on libnode.so.
 */
export function sleepMs(ms: number): Promise<void> {
	if (typeof Bun !== "undefined" && typeof Bun.sleep === "function") {
		return Bun.sleep(ms)
	}
	return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Resolves a persistent data path inside `HOSHINO_DATA_DIR` (surviving Android OTA Slot A/B swaps),
 * or falls back to `<cwd>/<segments>` on desktop/VPS servers.
 */
export function resolveDataSubdir(...segments: string[]): string {
	const customRoot = process.env.HOSHINO_DATA_DIR?.trim()
	if (customRoot) {
		return path.resolve(customRoot, ...segments)
	}
	return path.resolve(process.cwd(), ...segments)
}

/**
 * Resolves an executable binary from `HOSHINO_NATIVE_LIB_DIR` / Android `jniLibs` first (e.g. `libffmpeg.so`),
 * falling back cleanly to the plain binary name on PATH.
 */
export function resolveNativeBinary(binaryName: string): string {
	const nativeLibDir = process.env.HOSHINO_NATIVE_LIB_DIR?.trim()
	if (nativeLibDir) {
		const soName = binaryName.startsWith("lib")
			? binaryName
			: `lib${binaryName}.so`
		const candidate = path.join(nativeLibDir, soName)
		try {
			if (fs.existsSync(candidate)) {
				return candidate
			}
		} catch {
			// Fall back to system PATH binary name
		}
	}
	return binaryName
}
