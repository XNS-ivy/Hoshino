import { webcrypto } from "node:crypto"
import fs from "node:fs"
import path from "node:path"

let shimsInstalled = false

/**
 * Installs lightweight Node.js 18/20 compatibility polyfills required by Baileys 7.2+ and Android libnode.so before app modules execute.
 */
export function installAndroidRuntimeShims(): void {
	if (shimsInstalled) return
	shimsInstalled = true

	const g = globalThis as {
		crypto?: unknown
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
	}

	if (!g.crypto || !(g.crypto as { subtle?: unknown }).subtle) {
		g.crypto = webcrypto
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
