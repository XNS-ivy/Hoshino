import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import fs from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import zlib from "node:zlib"
import * as esbuild from "esbuild"

interface BundleCliOptions {
	bundleVersion: string
	minNativeVersion: number
	outDir: string
	archiveUrl: string
	skipFrontend: boolean
}

const SCRIPT_DIR =
	import.meta.dirname ?? path.dirname(fileURLToPath(import.meta.url))
const BACKEND_ROOT = path.resolve(SCRIPT_DIR, "..")
const REPO_ROOT = path.resolve(BACKEND_ROOT, "..")
const FRONTEND_ROOT = path.join(REPO_ROOT, "Hoshino-Frontend")

function parseCliArgs(argv: string[]): BundleCliOptions {
	let bundleVersion = process.env.HOSHINO_BUNDLE_VERSION?.trim() || "2.7.2"
	let minNativeVersion = Number.parseInt(
		process.env.HOSHINO_MIN_NATIVE_VERSION || "1",
		10,
	)
	let outDir = path.join(BACKEND_ROOT, "dist", "android")
	let archiveUrl =
		process.env.HOSHINO_OTA_ARCHIVE_URL?.trim() ||
		`https://github.com/XNS-ivy/Hoshino/releases/download/ota-v${bundleVersion}/hoshino-ota-bundle.tar.gz`
	let skipFrontend = false

	for (let i = 0; i < argv.length; i++) {
		const arg = argv[i]
		const next = argv[i + 1]
		if (arg === "--version" && next) {
			bundleVersion = next.trim()
			i++
		} else if (arg === "--min-native" && next) {
			const parsed = Number.parseInt(next, 10)
			if (Number.isFinite(parsed) && parsed > 0) minNativeVersion = parsed
			i++
		} else if (arg === "--out" && next) {
			outDir = path.resolve(next)
			i++
		} else if (arg === "--archive-url" && next) {
			archiveUrl = next.trim()
			i++
		} else if (arg === "--skip-frontend") {
			skipFrontend = true
		}
	}

	return {
		bundleVersion,
		minNativeVersion: Number.isFinite(minNativeVersion) ? minNativeVersion : 1,
		outDir,
		archiveUrl,
		skipFrontend,
	}
}

function collectCommandFiles(
	commandsRoot: string,
	dir = commandsRoot,
): Array<{ absPath: string; category: string }> {
	const results: Array<{ absPath: string; category: string }> = []
	const entries = readdirSync(dir, { withFileTypes: true })
	for (const entry of entries) {
		const fullPath = path.join(dir, entry.name)
		if (entry.isDirectory()) {
			results.push(...collectCommandFiles(commandsRoot, fullPath))
			continue
		}
		if (!entry.name.endsWith(".ts") || entry.name.endsWith(".d.ts")) continue
		const relDir = path.relative(commandsRoot, dir)
		const category =
			relDir && relDir !== "."
				? relDir.split(path.sep)[0] || "general"
				: "general"
		results.push({ absPath: fullPath, category })
	}
	return results.sort((a, b) => a.absPath.localeCompare(b.absPath))
}

function createTarHeader(
	relPath: string,
	size: number,
	isDir: boolean,
	mtimeSec: number,
): Buffer {
	const header = Buffer.alloc(512, 0)
	const unixPath = relPath.replaceAll("\\", "/").replace(/^\/+/, "")
	const safeName = isDir && !unixPath.endsWith("/") ? `${unixPath}/` : unixPath
	let prefix = ""
	let name = safeName
	if (Buffer.byteLength(safeName) > 100) {
		const parts = safeName.split("/")
		while (parts.length > 1 && Buffer.byteLength(parts.join("/")) > 100) {
			const head = parts.shift()
			if (!head) break
			prefix = prefix ? `${prefix}/${head}` : head
		}
		name = parts.join("/")
	}

	header.write(name.slice(0, 100), 0, "utf8")
	header.write(isDir ? "0000755\0" : "0000644\0", 100, "ascii")
	header.write("0000000\0", 108, "ascii")
	header.write("0000000\0", 116, "ascii")
	header.write(`${size.toString(8).padStart(11, "0")}\0`, 124, "ascii")
	header.write(`${mtimeSec.toString(8).padStart(11, "0")}\0`, 136, "ascii")
	header.fill(0x20, 148, 156)
	header.write(isDir ? "5" : "0", 156, "ascii")
	header.write("ustar\0", 257, "ascii")
	header.write("00", 263, "ascii")
	if (prefix) {
		header.write(prefix.slice(0, 155), 345, "utf8")
	}

	let checksum = 0
	for (let i = 0; i < 512; i++) {
		checksum += header[i] ?? 0
	}
	header.write(`${checksum.toString(8).padStart(6, "0")}\0 `, 148, "ascii")
	return header
}

/**
 * Packages a directory deterministically into an in-memory POSIX ustar `.tar` buffer.
 */
function createTarBuffer(rootDir: string): Buffer {
	const chunks: Buffer[] = []
	const mtimeSec = Math.floor(Date.now() / 1000)

	const walk = (dir: string) => {
		const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
			a.name.localeCompare(b.name),
		)
		for (const entry of entries) {
			const fullPath = path.join(dir, entry.name)
			const relPath = path.relative(rootDir, fullPath)
			if (entry.isDirectory()) {
				chunks.push(createTarHeader(relPath, 0, true, mtimeSec))
				walk(fullPath)
			} else if (entry.isFile()) {
				const st = statSync(fullPath)
				chunks.push(createTarHeader(relPath, st.size, false, mtimeSec))
				const data = readFileSync(fullPath)
				chunks.push(data)
				const rem = data.length % 512
				if (rem !== 0) {
					chunks.push(Buffer.alloc(512 - rem, 0))
				}
			}
		}
	}

	walk(rootDir)
	chunks.push(Buffer.alloc(1024, 0))
	return Buffer.concat(chunks)
}

async function copyDirRecursive(
	srcDir: string,
	destDir: string,
): Promise<void> {
	await fs.mkdir(destDir, { recursive: true })
	const entries = await fs.readdir(srcDir, { withFileTypes: true })
	for (const entry of entries) {
		const srcPath = path.join(srcDir, entry.name)
		const destPath = path.join(destDir, entry.name)
		if (entry.isDirectory()) {
			await copyDirRecursive(srcPath, destPath)
		} else if (entry.isFile()) {
			await fs.copyFile(srcPath, destPath)
		}
	}
}

/**
 * Rewrites literal Unicode property escape regexes unsupported by non-ICU `nodejs-mobile v18.20.4`
 * (`SyntaxError: Invalid property name in character class` at ESM parse/link time) into equivalent
 * UTF-16 code-unit ranges, and fails the build if any unhandled literal `\p{...}`/`\P{...}` remains.
 */
function sanitizeNonIcuUnicodeRegexes(source: string): {
	code: string
	replaced: number
} {
	let replaced = 0
	const sanitized = source.replace(
		/\/\[\\p\{Cc\}\\p\{Zl\}\\p\{Zp\}\]\//g,
		() => {
			replaced++
			return "/[\\u0000-\\u001F\\u007F-\\u009F\\u2028\\u2029]/"
		},
	)
	const withoutU = sanitized.replace(
		/(\/\[\\u0000-\\u001F\\u007F-\\u009F\\u2028\\u2029\]\/[dgimsvy]*)u([dgimsvy]*)/g,
		"$1$2",
	)
	const unsafeControl = withoutU.match(
		/\/\[(?:\\.|[^\]\\\n])*\\[pP]\{(?:Cc|Zl|Zp)\}(?:\\.|[^\]\\\n])*\]\/[dgimsuvy]*/g,
	)
	if (unsafeControl && unsafeControl.length > 0) {
		throw new Error(
			`Found unhandled non-ICU Unicode property regex literal(s): ${unsafeControl.slice(0, 5).join(", ")}`,
		)
	}
	return { code: withoutU, replaced }
}

async function main(): Promise<void> {
	const opts = parseCliArgs(process.argv.slice(2))
	const bundleRoot = path.join(opts.outDir, "bundle")
	const backendOut = path.join(bundleRoot, "backend")
	const frontendOut = path.join(bundleRoot, "frontend")
	const scratchDir = path.join(BACKEND_ROOT, "scratch")
	const generatedEntry = path.join(
		scratchDir,
		`_android_entry_${Date.now()}.ts`,
	)

	await fs.rm(opts.outDir, { recursive: true, force: true })
	await fs.mkdir(backendOut, { recursive: true })
	await fs.mkdir(scratchDir, { recursive: true })

	const commands = collectCommandFiles(
		path.join(BACKEND_ROOT, "src", "commands"),
	)
	const importLines = commands.map((c, idx) => {
		const rel = path
			.relative(scratchDir, c.absPath)
			.replaceAll("\\", "/")
			.replace(/\.ts$/, "")
		return `import * as cmdMod_${idx} from "${rel.startsWith(".") ? rel : `./${rel}`}"`
	})
	const regLines = commands.map(
		(c, idx) =>
			`\t(() => { const m = cmdMod_${idx} as { default?: ICommand; command?: ICommand }; const cmd = m.default || m.command; return cmd && typeof cmd.execute === "function" ? { command: cmd, category: ${JSON.stringify(c.category)} } : null })(),`,
	)

	const entrySource = [
		'import { createRequire as __createRequire } from "node:module"',
		'import { dirname as __pathDirname } from "node:path"',
		'import { fileURLToPath as __fileURLToPath } from "node:url"',
		"const __entryFile = __fileURLToPath(import.meta.url)",
		"const __entryDir = __pathDirname(__entryFile)",
		'if (typeof require === "undefined") { (globalThis as Record<string, unknown>).require = __createRequire(import.meta.url) }',
		'if (typeof __filename === "undefined") { (globalThis as Record<string, unknown>).__filename = __entryFile }',
		'if (typeof __dirname === "undefined") { (globalThis as Record<string, unknown>).__dirname = __entryDir }',
		'import "../src/utils/androidShim"',
		'import type { ICommand } from "../src/types/command"',
		'import { commandLoader } from "../src/services/commandLoader"',
		...importLines,
		"",
		"const staticEntries = [",
		...regLines,
		"].filter((x): x is { command: ICommand; category: string } => x !== null)",
		"commandLoader.registerStaticCommands(staticEntries)",
		'await import("../src/index")',
		"",
	].join("\n")

	await fs.writeFile(generatedEntry, entrySource, "utf8")

	try {
		const result = await Bun.build({
			entrypoints: [generatedEntry],
			outdir: backendOut,
			target: "node",
			format: "esm",
			minify: true,
			splitting: false,
			naming: "backend.mjs",
			external: [
				"sharp",
				"bun",
				"@audio/decode-qoa",
				"@audio/decode-aac",
				"@audio/decode-aiff",
				"@audio/decode-caf",
				"@audio/decode-webm",
				"@audio/decode-avi",
				"@audio/decode-ac3",
				"@audio/decode-dts",
				"@audio/decode-amr",
				"@audio/decode-wma",
				"@audio/decode-wavpack",
				"@audio/decode-tta",
				"@audio/decode-ape",
				"@audio/decode-mpc",
				"@audio/decode-eac3",
				"@audio/decode-dsd",
				"@audio/decode-mod",
			],
		}).catch((err: unknown) => {
			if (err && typeof err === "object" && "errors" in err) {
				for (const item of (err as { errors: unknown[] }).errors) {
					console.error("[Bun.build error]", item)
				}
			}
			throw err
		})

		if (!result.success) {
			for (const msg of result.logs) {
				console.error(msg)
			}
			throw new Error(
				"Bun.build failed while generating Android backend bundle",
			)
		}

		// Downlevel ES2023+/RegExp /v syntax (e.g. file-type) to Node 18.20.4 (nodejs-mobile)
		const rawBundlePath = path.join(backendOut, "backend.mjs")
		const rawSource = await fs.readFile(rawBundlePath, "utf8")
		const downleveled = await esbuild.transform(rawSource, {
			loader: "js",
			target: "node18",
			format: "esm",
			minify: true,
			charset: "utf8",
		})
		const { code: nonIcuCode, replaced: regexReplacements } =
			sanitizeNonIcuUnicodeRegexes(downleveled.code)
		if (regexReplacements > 0) {
			console.log(
				`[build-android-bundle] Rewrote ${regexReplacements} non-ICU Unicode property regex literal(s) for nodejs-mobile v18.20.4`,
			)
		}
		await fs.writeFile(rawBundlePath, nonIcuCode, "utf8")
	} finally {
		await fs.unlink(generatedEntry).catch(() => {})
	}

	await fs.writeFile(
		path.join(backendOut, "package.json"),
		JSON.stringify(
			{ name: "hoshino-android-backend", type: "module" },
			null,
			2,
		),
	)

	const wasmAssets = [
		{
			src: path.join(
				BACKEND_ROOT,
				"node_modules/@electric-sql/pglite/dist/pglite.wasm",
			),
			relOut: "pglite.wasm",
		},
		{
			src: path.join(
				BACKEND_ROOT,
				"node_modules/@electric-sql/pglite/dist/initdb.wasm",
			),
			relOut: "initdb.wasm",
		},
		{
			src: path.join(
				BACKEND_ROOT,
				"node_modules/@electric-sql/pglite/dist/pglite.data",
			),
			relOut: "pglite.data",
		},
		{
			src: path.join(
				BACKEND_ROOT,
				"node_modules/@resvg/resvg-wasm/index_bg.wasm",
			),
			relOut: "index_bg.wasm",
		},
		{
			src: path.join(
				BACKEND_ROOT,
				"node_modules/baileys-core/dist/wasm/simd.wasm",
			),
			relOut: path.join("wasm", "simd.wasm"),
		},
		{
			src: path.join(
				BACKEND_ROOT,
				"node_modules/baileys-core/dist/wasm/nosimd.wasm",
			),
			relOut: path.join("wasm", "nosimd.wasm"),
		},
		{
			src: path.join(
				BACKEND_ROOT,
				"node_modules/node-webpmux/libwebp/libwebp.wasm",
			),
			relOut: "libwebp.wasm",
		},
	]

	for (const asset of wasmAssets) {
		if (existsSync(asset.src)) {
			const destPath = path.join(backendOut, asset.relOut)
			await fs.mkdir(path.dirname(destPath), { recursive: true })
			await fs.copyFile(asset.src, destPath)
		}
	}

	if (!opts.skipFrontend) {
		const builtFrontendDist = path.join(FRONTEND_ROOT, "dist")
		if (existsSync(path.join(builtFrontendDist, "index.html"))) {
			await copyDirRecursive(builtFrontendDist, frontendOut)
		}
	}

	const metadata = {
		bundleVersion: opts.bundleVersion,
		minNativeVersion: opts.minNativeVersion,
		commandCount: commands.length,
		builtAt: new Date().toISOString(),
	}
	await fs.writeFile(
		path.join(bundleRoot, "bundle-meta.json"),
		JSON.stringify(metadata, null, 2),
	)

	const tarBuf = createTarBuffer(bundleRoot)
	const tarGzBuf = zlib.gzipSync(tarBuf, { level: 9 })
	const archivePath = path.join(opts.outDir, "hoshino-ota-bundle.tar.gz")
	await fs.writeFile(archivePath, tarGzBuf)

	const sha256 = createHash("sha256").update(tarGzBuf).digest("hex")
	const manifest = {
		bundleVersion: opts.bundleVersion,
		minNativeVersion: opts.minNativeVersion,
		releasedAt: metadata.builtAt,
		archiveUrl: opts.archiveUrl,
		sha256,
		sizeBytes: tarGzBuf.length,
		commandCount: commands.length,
	}
	const manifestPath = path.join(opts.outDir, "manifest.json")
	await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2))

	console.log(
		JSON.stringify(
			{
				status: "built",
				backendEntry: path.relative(
					BACKEND_ROOT,
					path.join(backendOut, "backend.mjs"),
				),
				archivePath: path.relative(BACKEND_ROOT, archivePath),
				manifestPath: path.relative(BACKEND_ROOT, manifestPath),
				sizeBytes: tarGzBuf.length,
				sha256,
				commandsBundled: commands.length,
				frontendIncluded: existsSync(path.join(frontendOut, "index.html")),
			},
			null,
			2,
		),
	)
}

main().catch((err) => {
	console.error("Android bundle build failed:", err)
	process.exit(1)
})
