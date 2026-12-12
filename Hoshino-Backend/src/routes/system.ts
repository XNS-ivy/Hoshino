import { sql } from "@utils/db"
import { resolveFrontendBundleDir } from "@utils/frontendHost"
import { probeLocalLlmHealth } from "@utils/localLlm"
import { Elysia } from "elysia"
import pkg from "../../package.json"

export interface SystemVersionSnapshot {
	service: "hoshino-backend"
	bundleVersion: string
	minNativeVersion: number
	activeSlot: string
	containerMode: boolean
	runtime: string
	frontendBundled: boolean
	dbConnected: boolean
	uptimeSec: number
	localLlm: Awaited<ReturnType<typeof probeLocalLlmHealth>>
}

const PROCESS_STARTED_AT_MS = Date.now()
let shutdownHandler: (() => Promise<void>) | null = null

/**
 * Registers the server graceful shutdown callback triggered by Android container lifecycle control.
 */
export function registerShutdownHandler(handler: () => Promise<void>): void {
	shutdownHandler = handler
}

/**
 * Computes runtime environment, bundle metadata, DB health, and local LLM availability for Android OTA probes.
 */
export async function getSystemVersionSnapshot(): Promise<SystemVersionSnapshot> {
	const runtime =
		typeof Bun !== "undefined"
			? `bun-${Bun.version}`
			: `node-${process.version}`
	const pkgVersion = (pkg as { version?: string }).version
	const bundleVersion =
		process.env.HOSHINO_BUNDLE_VERSION?.trim() || pkgVersion || "1.0.0"
	const parsedNative = Number.parseInt(
		process.env.HOSHINO_MIN_NATIVE_VERSION || "1",
		10,
	)
	const minNativeVersion = Number.isFinite(parsedNative) ? parsedNative : 1
	const activeSlot = process.env.HOSHINO_OTA_SLOT?.trim() || "host"
	const containerMode = process.env.HOSHINO_CONTAINER === "1"
	const frontendBundled = resolveFrontendBundleDir() !== null

	let dbConnected = false
	try {
		await sql`SELECT 1 AS ok`
		dbConnected = true
	} catch {
		dbConnected = false
	}

	const localLlm = await probeLocalLlmHealth(800)

	return {
		service: "hoshino-backend",
		bundleVersion,
		minNativeVersion,
		activeSlot,
		containerMode,
		runtime,
		frontendBundled,
		dbConnected,
		uptimeSec: Math.max(
			0,
			Math.floor((Date.now() - PROCESS_STARTED_AT_MS) / 1000),
		),
		localLlm,
	}
}

export const systemRoutes = new Elysia({ prefix: "/api/system" })
	// GET /api/system/version - Runtime, OTA bundle version, DB readiness, and local LLM health probe
	.get("/version", async ({ set }) => {
		try {
			const snapshot = await getSystemVersionSnapshot()
			return {
				success: true,
				data: snapshot,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to inspect system version: ${error instanceof Error ? error.message : String(error)}`,
			}
		}
	})
	// POST /api/system/shutdown - Loopback graceful shutdown for Android isolated :container restarts/OTA swaps
	.post("/shutdown", async ({ request, set }) => {
		const isContainer = process.env.HOSHINO_CONTAINER === "1"
		const expectedToken = process.env.HOSHINO_CONTROL_TOKEN?.trim()
		const providedToken = request.headers.get("x-hoshino-control-token")?.trim()

		if (!isContainer || !expectedToken || providedToken !== expectedToken) {
			set.status = 403
			return {
				success: false,
				message: "Forbidden: valid container control token required",
			}
		}

		if (shutdownHandler) {
			const timer = setTimeout(() => {
				void shutdownHandler?.()
			}, 40)
			timer.unref?.()
		}

		return {
			success: true,
			message: "Hoshino container shutdown initiated",
		}
	})
