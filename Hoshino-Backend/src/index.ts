import "@utils/androidShim"
import { cors } from "@elysiajs/cors"
import { node as nodeAdapter } from "@elysiajs/node"
import { socketManager } from "@modules/baileys/socket"
import { agentRoutes } from "@routes/agents"
import { aiRoutes } from "@routes/ai"
import { analyticsRoutes } from "@routes/analytics"
import { cookieRoutes } from "@routes/cookies"
import { crashlyticsRoutes } from "@routes/crashlytics"
import { databaseRoutes } from "@routes/database"
import { messageRoutes } from "@routes/messages"
import { registerShutdownHandler, systemRoutes } from "@routes/system"
import { analytics } from "@services/analytics"
import { birthdayScheduler } from "@services/birthdayScheduler"
import { crashlytics } from "@services/crashlytics"
import { databaseMaintenance } from "@services/databaseMaintenance"
import { reminderScheduler } from "@services/reminderScheduler"
import { closeDatabase } from "@utils/db"
import {
	resolveFrontendBundleDir,
	serveFrontendAssetOrSpa,
} from "@utils/frontendHost"
import {
	inferSemanticErrorName,
	logger,
	redactSensitiveText,
} from "@utils/logger"
import { Elysia } from "elysia"

const requestStartTimes = new WeakMap<Request, number>()

/**
 * Normalizes dynamic API path segments so HTTP analytics aggregates routes cleanly.
 */
function normalizeApiRoute(pathname: string): string {
	return pathname
		.replace(/^\/api\/agents\/[^/]+/, "/api/agents/:id")
		.replace(/\/chats\/[^/]+/, "/chats/:jid")
		.replace(/\/groups\/[^/]+/, "/groups/:jid")
		.replace(/\/sensei\/[^/]+/, "/sensei/:userJid")
		.replace(/\/owners\/[^/]+/, "/owners/:userJid")
		.replace(/\/blacklist\/[^/]+/, "/blacklist/:userJid")
		.replace(/\/autodelete\/[^/]+/, "/autodelete/:userJid")
		.replace(/\/messages\/[^/]+/, "/messages/:msgId")
		.replace(/\/issues\/\d+/, "/issues/:id")
		.replace(/^\/api\/cookies\/[^/]+/, "/api/cookies/:platform")
		.replace(/^\/api\/ai\/providers\/[^/]+/, "/api/ai/providers/:id")
}

function shouldSkipHttpAnalytics(method: string, pathname: string): boolean {
	if (method === "OPTIONS") return true
	if (pathname === "/" || pathname === "/favicon.ico") return true
	if (pathname.startsWith("/api/analytics")) return true
	if (pathname === "/api/crashlytics/summary") return true
	if (pathname === "/api/system/version") return true
	if (pathname === "/api/system/shutdown") return true
	return false
}

// Connect global logger breadcrumbs & error capture into self-hosted Crashlytics
logger.setBreadcrumbHook((crumb) => {
	crashlytics.addBreadcrumb(crumb)
})
logger.setCrashHook((payload) => {
	const agentMatch = payload.message.match(/(?:Agent\s+)?\[([a-zA-Z0-9_-]+)\]/i)
	void crashlytics.reportCrash({
		severity: payload.severity,
		errorName: payload.errorName,
		message: payload.message,
		stack: payload.stack,
		source: payload.source,
		agentId: agentMatch?.[1] ?? null,
	})
})

const allowedCorsOrigins = process.env.CORS_ORIGINS?.split(",")
	.map((o) => o.trim())
	.filter(Boolean)

const PORT = Number(process.env.PORT) || 3040
const FRONTEND_BUNDLE_DIR = resolveFrontendBundleDir()

const app = new Elysia(
	typeof Bun === "undefined" ? { adapter: nodeAdapter() } : undefined,
)
	.use(
		cors(
			allowedCorsOrigins && allowedCorsOrigins.length > 0
				? { origin: allowedCorsOrigins }
				: undefined,
		),
	)
	.onRequest(({ request, set }) => {
		requestStartTimes.set(request, performance.now())
		set.headers["x-content-type-options"] = "nosniff"
		set.headers["x-frame-options"] = "SAMEORIGIN"
		set.headers["referrer-policy"] = "no-referrer"
	})
	.onAfterResponse(({ request, set }) => {
		const url = new URL(request.url)
		if (shouldSkipHttpAnalytics(request.method, url.pathname)) return
		const startedAt = requestStartTimes.get(request)
		const durationMs =
			startedAt !== undefined ? performance.now() - startedAt : undefined
		const statusCode = typeof set.status === "number" ? set.status : 200
		const agentMatch = url.pathname.match(/^\/api\/agents\/([^/]+)/)
		analytics.track({
			eventName: "api_request",
			category: "http",
			platform: "http",
			agentId: agentMatch?.[1] ?? null,
			durationMs,
			params: {
				method: request.method,
				route: normalizeApiRoute(url.pathname),
				statusCode,
			},
		})
	})
	.onAfterHandle(({ request, set, response }) => {
		const statusCode = typeof set.status === "number" ? set.status : 200
		if (statusCode < 500) return
		if (!response || typeof response !== "object") return
		const envelope = response as {
			success?: unknown
			code?: unknown
			message?: unknown
		}
		if (envelope.success !== false) return
		if (envelope.code === "LOCAL_LLM_UNAVAILABLE") return

		const url = new URL(request.url)
		if (url.pathname.startsWith("/api/crashlytics")) return

		const safePath = redactSensitiveText(url.pathname)
		const agentMatch = url.pathname.match(/^\/api\/agents\/([^/]+)/)
		const rawMsg =
			typeof envelope.message === "string"
				? envelope.message
				: `HTTP ${statusCode} failure at ${safePath}`
		const cleanMsg = redactSensitiveText(rawMsg)
		void crashlytics.reportCrash({
			platform: "http",
			severity: "error",
			errorName: inferSemanticErrorName(cleanMsg, safePath),
			message: cleanMsg,
			source: `${request.method} ${safePath}`,
			agentId: agentMatch?.[1] ?? null,
			metadata: {
				httpMethod: request.method,
				httpPath: safePath,
				statusCode,
			},
		})
	})
	.onError(({ code, error, request }) => {
		if (code === "NOT_FOUND") return
		const err = error instanceof Error ? error : new Error(String(error))
		const url = new URL(request.url)
		const safePath = redactSensitiveText(url.pathname)
		const agentMatch = url.pathname.match(/^\/api\/agents\/([^/]+)/)
		void crashlytics.reportCrash({
			platform: "http",
			severity: code === "VALIDATION" ? "warning" : "error",
			errorName:
				err.name && err.name !== "Error"
					? err.name
					: code === "VALIDATION"
						? "ValidationError"
						: "HttpServerError",
			message: redactSensitiveText(err.message || String(error)),
			stack: err.stack ? redactSensitiveText(err.stack) : undefined,
			source: `${request.method} ${safePath}`,
			agentId: agentMatch?.[1] ?? null,
			metadata: {
				httpMethod: request.method,
				httpPath: safePath,
				elysiaCode: String(code),
			},
		})
	})
	.get("/", async () => {
		if (FRONTEND_BUNDLE_DIR) {
			const res = await serveFrontendAssetOrSpa(FRONTEND_BUNDLE_DIR, "/")
			if (res) return res
		}
		return { status: "online", service: "Hoshino Backend" }
	})
	.use(agentRoutes)
	.use(aiRoutes)
	.use(messageRoutes)
	.use(databaseRoutes)
	.use(cookieRoutes)
	.use(crashlyticsRoutes)
	.use(analyticsRoutes)
	.use(systemRoutes)
	.get("/*", async ({ request, set }) => {
		if (!FRONTEND_BUNDLE_DIR) {
			set.status = 404
			return { success: false, message: "Not Found" }
		}
		const pathname = new URL(request.url).pathname
		const res = await serveFrontendAssetOrSpa(FRONTEND_BUNDLE_DIR, pathname)
		if (res) return res
		set.status = 404
		return { success: false, message: "Not Found" }
	})
	.listen(PORT)

let shuttingDown = false

async function performGracefulShutdown(): Promise<void> {
	if (shuttingDown) return
	shuttingDown = true

	const forceExitTimer = setTimeout(() => {
		process.exit(1)
	}, 5000)
	forceExitTimer.unref?.()

	birthdayScheduler.stop()
	reminderScheduler.stop()
	databaseMaintenance.stop()
	try {
		await socketManager.shutdownAll()
	} catch (err) {
		logger.error("/index.ts", `Socket shutdown error: ${err}`, err)
	}
	try {
		await analytics.flush()
	} catch {
		/* ignore */
	}
	try {
		await closeDatabase()
	} catch (err) {
		logger.error("/index.ts", `Database shutdown error: ${err}`, err)
	}
	await logger.closeStream()
	clearTimeout(forceExitTimer)
	process.exit(0)
}

registerShutdownHandler(performGracefulShutdown)

for (const signal of ["SIGINT", "SIGTERM"] as const) {
	process.once(signal, () => {
		void performGracefulShutdown()
	})
}

// Initialize database schema and boot active agents on startup
socketManager
	.initDatabase()
	.then(async () => {
		logger.system(
			"/index.ts",
			`Hoshino Backend running at http://${app.server?.hostname}:${app.server?.port}`,
		)
		// Start automated database pruning, reminder, and student birthday loops
		databaseMaintenance.start()
		reminderScheduler.start()
		birthdayScheduler.start()
		await socketManager.bootAllAgents()
	})
	.catch((err) => {
		logger.error("/index.ts", `Failed to initialize database: ${err}`)
	})
