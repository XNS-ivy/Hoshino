import { existsSync } from "node:fs"
import { readFile, stat } from "node:fs/promises"
import path from "node:path"

const MIME_TYPES: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript; charset=utf-8",
	".mjs": "text/javascript; charset=utf-8",
	".css": "text/css; charset=utf-8",
	".json": "application/json; charset=utf-8",
	".svg": "image/svg+xml",
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp",
	".ico": "image/x-icon",
	".woff": "font/woff",
	".woff2": "font/woff2",
	".ttf": "font/ttf",
}

/**
 * Resolves the active static frontend build directory when `HOSHINO_FRONTEND_DIR` contains `index.html`.
 */
export function resolveFrontendBundleDir(): string | null {
	const raw = process.env.HOSHINO_FRONTEND_DIR?.trim()
	if (!raw) return null
	const resolved = path.resolve(raw)
	if (!existsSync(path.join(resolved, "index.html"))) {
		return null
	}
	return resolved
}

/**
 * Safely maps a request pathname inside `frontendDir` preventing directory traversal outside root.
 */
export function resolveSafeStaticFilePath(
	frontendDir: string,
	requestPathname: string,
): string | null {
	let decoded: string
	try {
		decoded = decodeURIComponent(requestPathname)
	} catch {
		return null
	}
	const normalizedRel = decoded.replace(/^\/+/, "")
	const rootPrefix = frontendDir.endsWith(path.sep)
		? frontendDir
		: `${frontendDir}${path.sep}`
	const target = path.resolve(frontendDir, normalizedRel || "index.html")
	if (target !== frontendDir && !target.startsWith(rootPrefix)) {
		return null
	}
	return target
}

/**
 * Attempts to serve a static asset or SPA fallback (`index.html`) from `frontendDir`. Returns `null` for `/api/*`.
 */
export async function serveFrontendAssetOrSpa(
	frontendDir: string,
	requestPathname: string,
): Promise<Response | null> {
	if (requestPathname.startsWith("/api/") || requestPathname === "/api") {
		return null
	}

	const candidate = resolveSafeStaticFilePath(frontendDir, requestPathname)
	if (!candidate) {
		return new Response("Forbidden", { status: 403 })
	}

	const indexFile = path.join(frontendDir, "index.html")
	let fileToServe: string | null = null

	try {
		const st = await stat(candidate)
		if (st.isFile()) {
			fileToServe = candidate
		}
	} catch {
		// File does not exist; fall through to SPA index.html if extensionless route
	}

	if (!fileToServe) {
		const hasExtension = path.posix.basename(requestPathname).includes(".")
		if (hasExtension) {
			return new Response("Not Found", { status: 404 })
		}
		fileToServe = indexFile
	}

	try {
		const content = await readFile(fileToServe)
		const ext = path.extname(fileToServe).toLowerCase()
		const contentType = MIME_TYPES[ext] ?? "application/octet-stream"
		const isAsset = requestPathname.startsWith("/assets/")
		return new Response(content, {
			status: 200,
			headers: {
				"Content-Type": contentType,
				"Cache-Control": isAsset
					? "public, max-age=31536000, immutable"
					: "no-cache",
			},
		})
	} catch {
		return new Response("Not Found", { status: 404 })
	}
}
