import { cors } from "@elysiajs/cors"
import { socketManager } from "@modules/baileys/socket"
import { agentRoutes } from "@routes/agents"
import { analyticsRoutes } from "@routes/analytics"
import { crashlyticsRoutes } from "@routes/crashlytics"
import { databaseRoutes } from "@routes/database"
import { messageRoutes } from "@routes/messages"
import { analytics } from "@services/analytics"
import { crashlytics } from "@services/crashlytics"
import { databaseMaintenance } from "@services/databaseMaintenance"
import { logger } from "@utils/logger"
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
}

function shouldSkipHttpAnalytics(method: string, pathname: string): boolean {
	if (method === "OPTIONS") return true
	if (pathname === "/" || pathname === "/favicon.ico") return true
	if (pathname.startsWith("/api/analytics")) return true
	if (pathname === "/api/crashlytics/summary") return true
	return false
}

// Connect global logger breadcrumbs & error capture into self-hosted Crashlytics
logger.setBreadcrumbHook((crumb) => {
	crashlytics.addBreadcrumb(crumb)
})
logger.setCrashHook((payload) => {
	const agentMatch = payload.message.match(/Agent \[([^\]]+)\]/i)
	void crashlytics.reportCrash({
		severity: payload.severity,
		errorName: payload.errorName,
		message: payload.message,
		stack: payload.stack,
		source: payload.source,
		agentId: agentMatch?.[1] ?? null,
	})
})

const PORT = Number(process.env.PORT) || 3040

const app = new Elysia()
	.use(cors())
	.onRequest(({ request }) => {
		requestStartTimes.set(request, performance.now())
	})
	.onAfterResponse(({ request, set }) => {
		const url = new URL(request.url)
		if (shouldSkipHttpAnalytics(request.method, url.pathname)) return
		const startedAt = requestStartTimes.get(request)
		const durationMs =
			startedAt !== undefined ? performance.now() - startedAt : undefined
		const statusCode =
			typeof set.status === "number" ? set.status : 200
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
	.onError(({ code, error, request }) => {
		if (code === "NOT_FOUND") return
		const err = error instanceof Error ? error : new Error(String(error))
		const url = new URL(request.url)
		void crashlytics.reportCrash({
			platform: "http",
			severity: code === "VALIDATION" ? "warning" : "error",
			errorName: err.name || String(code),
			message: err.message || String(error),
			stack: err.stack,
			source: `${request.method} ${url.pathname}`,
			metadata: {
				httpMethod: request.method,
				httpPath: url.pathname,
				elysiaCode: String(code),
			},
		})
	})
	.get("/", () => ({ status: "online", service: "Hoshino Backend" }))
	.use(agentRoutes)
	.use(messageRoutes)
	.use(databaseRoutes)
	.use(crashlyticsRoutes)
	.use(analyticsRoutes)
	.listen(PORT)

for (const signal of ["SIGINT", "SIGTERM"] as const) {
	process.on(signal, () => {
		void analytics.flush().finally(() => {
			process.exit(0)
		})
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
		// Start automated database pruning loop
		databaseMaintenance.start()
		await socketManager.bootAllAgents()
	})
	.catch((err) => {
		logger.error("/index.ts", `Failed to initialize database: ${err}`)
	})
