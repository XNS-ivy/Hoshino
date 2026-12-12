import { socketManager } from "@modules/baileys/socket"
import { databaseRepository } from "@repositories/database.repository"
import { migrationRepository } from "@repositories/migration.repository"
import { logger } from "@utils/logger"
import { Elysia, t } from "elysia"

export const databaseRoutes = new Elysia({ prefix: "/api/database" })
	// GET /api/database/stats - Full storage metrics & table sizing
	.get("/stats", async ({ set }) => {
		try {
			const stats = await databaseRepository.getDatabaseStats()
			return {
				success: true,
				data: stats,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch database metrics: ${error}`,
			}
		}
	})

	// GET /api/database/settings - Retention policy configuration
	.get("/settings", async ({ set }) => {
		try {
			const settings = await databaseRepository.getSettings()
			return {
				success: true,
				data: settings,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch database settings: ${error}`,
			}
		}
	})

	// PUT /api/database/settings - Update retention policy configuration
	.put(
		"/settings",
		async ({ body, set }) => {
			try {
				const updated = await databaseRepository.updateSettings({
					autoPruneEnabled: body.autoPruneEnabled,
					retentionDays: body.retentionDays,
					maxMessagesPerChat: body.maxMessagesPerChat,
					cleanMediaBloat: body.cleanMediaBloat,
					autoCleanLogsEnabled: body.autoCleanLogsEnabled,
					logRetentionDays: body.logRetentionDays,
					autoPruneAnalyticsEnabled: body.autoPruneAnalyticsEnabled,
					analyticsRetentionDays: body.analyticsRetentionDays,
				})
				return {
					success: true,
					data: updated,
					message:
						"Database, log, and analytics retention settings updated successfully",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update database settings: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				autoPruneEnabled: t.Optional(t.Boolean()),
				retentionDays: t.Optional(t.Number()),
				maxMessagesPerChat: t.Optional(t.Number()),
				cleanMediaBloat: t.Optional(t.Boolean()),
				autoCleanLogsEnabled: t.Optional(t.Boolean()),
				logRetentionDays: t.Optional(t.Number()),
				autoPruneAnalyticsEnabled: t.Optional(t.Boolean()),
				analyticsRetentionDays: t.Optional(t.Number()),
			}),
		},
	)

	// GET /api/database/logs - Retrieve log storage statistics and active file list
	.get("/logs", async ({ set }) => {
		try {
			const stats = logger.getLogStats()
			return {
				success: true,
				data: stats,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch log statistics: ${error}`,
			}
		}
	})

	// POST /api/database/logs/flush - Manually prune or flush log files
	.post(
		"/logs/flush",
		async ({ body, set }) => {
			try {
				const result = logger.flushLogs({
					retentionDays: body.retentionDays,
					flushAll: body.flushAll,
				})
				return {
					success: true,
					data: result,
					message: `Flushed ${result.deletedFiles} log file(s), freed ${result.freedSize}`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to flush log files: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				retentionDays: t.Optional(t.Number()),
				flushAll: t.Optional(t.Boolean()),
			}),
		},
	)

	// POST /api/database/clean - Trigger manual message pruning or media bloat purge
	.post(
		"/clean",
		async ({ body, set }) => {
			try {
				const res = await databaseRepository.pruneMessages({
					retentionDays: body.retentionDays,
					maxMessagesPerChat: body.maxMessagesPerChat,
					purgeMediaOnly: body.purgeMediaOnly,
				})
				return {
					success: true,
					data: res,
					message: `Pruning complete: deleted ${res.deletedMessages} messages, purged ${res.strippedMedia} media payloads`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to prune database: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				retentionDays: t.Optional(t.Number()),
				maxMessagesPerChat: t.Optional(t.Number()),
				purgeMediaOnly: t.Optional(t.Boolean()),
			}),
		},
	)

	// POST /api/database/vacuum - Trigger VACUUM FULL to reclaim physical disk space
	.post(
		"/vacuum",
		async ({ body, set }) => {
			try {
				const res = await databaseRepository.runVacuum(body?.table)
				return {
					success: true,
					data: res,
					message: res.message,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to execute VACUUM: ${error}`,
				}
			}
		},
		{
			body: t.Optional(
				t.Object({
					table: t.Optional(t.String()),
				}),
			),
		},
	)

	// GET /api/database/migrate/preview - Side-by-side migratable row counts for source & target agents
	.get(
		"/migrate/preview",
		async ({ query, set }) => {
			try {
				const sourceAgentId = socketManager.sanitizeAgentId(query.sourceAgentId)
				const targetAgentId = socketManager.sanitizeAgentId(query.targetAgentId)
				const preview = await migrationRepository.getMigrationPreview(
					sourceAgentId,
					targetAgentId,
				)
				return {
					success: true,
					data: preview,
				}
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error)
				set.status = msg.includes("not found") ? 404 : 400
				return {
					success: false,
					message: msg,
				}
			}
		},
		{
			query: t.Object({
				sourceAgentId: t.String({ minLength: 1 }),
				targetAgentId: t.String({ minLength: 1 }),
			}),
		},
	)

	// POST /api/database/migrate - Atomically transfer agent-scoped database records between agents
	.post(
		"/migrate",
		async ({ body, set }) => {
			try {
				const sourceAgentId = socketManager.sanitizeAgentId(body.sourceAgentId)
				const targetAgentId = socketManager.sanitizeAgentId(body.targetAgentId)

				const result = await migrationRepository.migrateAgentData({
					sourceAgentId,
					targetAgentId,
					categories: body.categories,
					conflictMode: body.conflictMode,
					transferMode: body.transferMode,
				})

				let deletedSourceAgent = false
				if (body.deleteSourceAgent) {
					await socketManager.deleteAgent(sourceAgentId)
					deletedSourceAgent = true
				}

				return {
					success: true,
					data: {
						...result,
						deletedSourceAgent,
					},
					message: `Successfully migrated ${result.totalRowsMigrated} record(s) from '${sourceAgentId}' to '${targetAgentId}' in ${result.durationMs}ms${deletedSourceAgent ? " (source agent deleted)" : ""}`,
				}
			} catch (error) {
				const msg = error instanceof Error ? error.message : String(error)
				set.status = msg.includes("not found")
					? 404
					: msg.includes("must be different") ||
							msg.includes("Select at least one")
						? 400
						: 500
				return {
					success: false,
					message: `Database migration failed: ${msg}`,
				}
			}
		},
		{
			body: t.Object({
				sourceAgentId: t.String({ minLength: 1 }),
				targetAgentId: t.String({ minLength: 1 }),
				categories: t.Object({
					settings: t.Boolean(),
					blueArchive: t.Boolean(),
					chats: t.Boolean(),
				}),
				conflictMode: t.Union([t.Literal("overwrite"), t.Literal("merge")]),
				transferMode: t.Union([t.Literal("copy"), t.Literal("move")]),
				deleteSourceAgent: t.Optional(t.Boolean()),
			}),
		},
	)
