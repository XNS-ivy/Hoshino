import { cors } from "@elysiajs/cors"
import { socketManager } from "@modules/baileys/socket"
import { agentRoutes } from "@routes/agents"
import { crashlyticsRoutes } from "@routes/crashlytics"
import { databaseRoutes } from "@routes/database"
import { messageRoutes } from "@routes/messages"
import { crashlytics } from "@services/crashlytics"
import { databaseMaintenance } from "@services/databaseMaintenance"
import { logger } from "@utils/logger"
import { Elysia } from "elysia"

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
	.listen(PORT)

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
