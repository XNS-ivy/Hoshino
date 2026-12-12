import {
	type CrashPlatform,
	type CrashSeverity,
	type CrashStatus,
	crashlytics,
} from "@services/crashlytics"
import { completeLocalChat, LocalLlmUnavailableError } from "@utils/localLlm"
import {
	formatCrashTriageMessages,
	parseCrashTriageResponse,
} from "@utils/privacyTriage"
import { Elysia, t } from "elysia"

export const crashlyticsRoutes = new Elysia({ prefix: "/api/crashlytics" })
	// GET /api/crashlytics/summary - Aggregate crash KPIs & 24h trend
	.get("/summary", async ({ set }) => {
		try {
			const summary = await crashlytics.getSummary()
			return {
				success: true,
				data: summary,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch Crashlytics summary: ${error}`,
			}
		}
	})

	// GET /api/crashlytics/issues - Filterable grouped crash issues
	.get(
		"/issues",
		async ({ query, set }) => {
			try {
				const issues = await crashlytics.listIssues({
					status: (query.status as CrashStatus | "all") || "all",
					platform: (query.platform as CrashPlatform | "all") || "all",
					severity: (query.severity as CrashSeverity | "all") || "all",
					search: query.search,
					limit: query.limit ? Number(query.limit) : 50,
				})
				return {
					success: true,
					data: issues,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to list crash issues: ${error}`,
				}
			}
		},
		{
			query: t.Object({
				status: t.Optional(t.String()),
				platform: t.Optional(t.String()),
				severity: t.Optional(t.String()),
				search: t.Optional(t.String()),
				limit: t.Optional(t.String()),
			}),
		},
	)

	// GET /api/crashlytics/issues/:id - Single issue + recent event occurrences
	.get("/issues/:id", async ({ params: { id }, set }) => {
		try {
			const issueId = Number.parseInt(id, 10)
			if (!Number.isFinite(issueId) || issueId <= 0) {
				set.status = 400
				return { success: false, message: "Invalid crash issue ID" }
			}
			const detail = await crashlytics.getIssueDetail(issueId)
			if (!detail) {
				set.status = 404
				return { success: false, message: `Crash issue #${issueId} not found` }
			}
			return {
				success: true,
				data: detail,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch crash issue detail: ${error}`,
			}
		}
	})

	// POST /api/crashlytics/issues/:id/triage - On-device local LLM root-cause crash triage
	.post("/issues/:id/triage", async ({ params: { id }, set }) => {
		try {
			const issueId = Number.parseInt(id, 10)
			if (!Number.isFinite(issueId) || issueId <= 0) {
				set.status = 400
				return { success: false, message: "Invalid crash issue ID" }
			}
			const detail = await crashlytics.getIssueDetail(issueId, 1)
			if (!detail) {
				set.status = 404
				return { success: false, message: `Crash issue #${issueId} not found` }
			}

			const promptMessages = formatCrashTriageMessages(
				detail.issue,
				detail.events[0] ?? null,
			)
			const completion = await completeLocalChat(promptMessages, {
				maxTokens: 420,
				temperature: 0.15,
			})
			const triage = parseCrashTriageResponse(
				completion.text,
				completion.model,
				completion.durationMs,
				detail.issue.source,
			)
			return {
				success: true,
				data: triage,
			}
		} catch (error) {
			if (error instanceof LocalLlmUnavailableError) {
				set.status = 503
				return {
					success: false,
					code: "LOCAL_LLM_UNAVAILABLE",
					message: error.message,
				}
			}
			set.status = 500
			return {
				success: false,
				message: `Failed to triage crash issue: ${error instanceof Error ? error.message : String(error)}`,
			}
		}
	})

	// POST /api/crashlytics/report - Ingest crash report (e.g., from frontend ErrorBoundary / window.onerror)
	.post(
		"/report",
		async ({ body, set }) => {
			try {
				const saved = await crashlytics.reportCrash({
					platform: body.platform || "frontend",
					severity: body.severity || "error",
					errorName: body.errorName || "Error",
					message: body.message,
					stack: body.stack,
					source: body.source || "frontend",
					agentId: body.agentId ?? null,
					metadata: body.metadata,
					breadcrumbs: body.breadcrumbs,
				})
				if (!saved) {
					set.status = 500
					return { success: false, message: "Crash report could not be stored" }
				}
				set.status = 201
				return {
					success: true,
					data: saved,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to record crash report: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				platform: t.Optional(
					t.Union([
						t.Literal("backend"),
						t.Literal("frontend"),
						t.Literal("http"),
						t.Literal("socket"),
						t.Literal("command"),
					]),
				),
				severity: t.Optional(
					t.Union([
						t.Literal("fatal"),
						t.Literal("error"),
						t.Literal("warning"),
					]),
				),
				errorName: t.Optional(t.String()),
				message: t.String({ minLength: 1 }),
				stack: t.Optional(t.String()),
				source: t.Optional(t.String()),
				agentId: t.Optional(t.Union([t.String(), t.Null()])),
				metadata: t.Optional(t.Record(t.String(), t.Unknown())),
				breadcrumbs: t.Optional(
					t.Array(
						t.Object({
							timestamp: t.String(),
							level: t.String(),
							source: t.String(),
							message: t.String(),
						}),
					),
				),
			}),
		},
	)

	// PATCH /api/crashlytics/issues/:id/status - Resolve / Ignore / Reopen an issue
	.patch(
		"/issues/:id/status",
		async ({ params: { id }, body, set }) => {
			try {
				const issueId = Number.parseInt(id, 10)
				if (!Number.isFinite(issueId) || issueId <= 0) {
					set.status = 400
					return { success: false, message: "Invalid crash issue ID" }
				}
				const updated = await crashlytics.updateIssueStatus(
					issueId,
					body.status,
				)
				if (!updated) {
					set.status = 404
					return {
						success: false,
						message: `Crash issue #${issueId} not found`,
					}
				}
				return {
					success: true,
					data: updated,
					message: `Crash issue #${issueId} marked as ${body.status}`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update issue status: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				status: t.Union([
					t.Literal("open"),
					t.Literal("resolved"),
					t.Literal("ignored"),
				]),
			}),
		},
	)

	// DELETE /api/crashlytics/issues/:id - Delete a single crash issue
	.delete("/issues/:id", async ({ params: { id }, set }) => {
		try {
			const issueId = Number.parseInt(id, 10)
			if (!Number.isFinite(issueId) || issueId <= 0) {
				set.status = 400
				return { success: false, message: "Invalid crash issue ID" }
			}
			const deleted = await crashlytics.deleteIssue(issueId)
			if (!deleted) {
				set.status = 404
				return { success: false, message: `Crash issue #${issueId} not found` }
			}
			return {
				success: true,
				message: `Crash issue #${issueId} deleted`,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to delete crash issue: ${error}`,
			}
		}
	})

	// POST /api/crashlytics/clear - Clear resolved or all crash issues
	.post(
		"/clear",
		async ({ body, set }) => {
			try {
				const deletedCount = await crashlytics.clearIssues(
					body.scope || "resolved",
				)
				return {
					success: true,
					data: { deletedCount },
					message: `Cleared ${deletedCount} crash issue(s)`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to clear crash issues: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				scope: t.Optional(t.Union([t.Literal("resolved"), t.Literal("all")])),
			}),
		},
	)

	// POST /api/crashlytics/test - Emit a safe simulated crash event to verify pipeline
	.post("/test", async ({ set }) => {
		try {
			const err = new Error(
				"Simulated Hoshino Crashlytics verification event (safe test)",
			)
			err.name = "CrashlyticsTestError"
			const saved = await crashlytics.reportCrash({
				platform: "backend",
				severity: "warning",
				errorName: err.name,
				message: err.message,
				stack: err.stack,
				source: "/routes/crashlytics.ts",
				metadata: { simulated: true, triggeredFrom: "dashboard" },
			})
			return {
				success: true,
				data: saved,
				message: "Simulated test crash recorded successfully",
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to record test crash: ${error}`,
			}
		}
	})
