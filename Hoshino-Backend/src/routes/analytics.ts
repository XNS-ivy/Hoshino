import {
	type AnalyticsCategory,
	type AnalyticsPlatform,
	type AnalyticsRange,
	analytics,
	type TrackEventInput,
} from "@services/analytics"
import { Elysia, t } from "elysia"

const ALLOWED_RANGES = new Set<AnalyticsRange>(["24h", "7d", "30d", "90d"])

function parseRange(raw?: string): AnalyticsRange {
	if (raw && ALLOWED_RANGES.has(raw as AnalyticsRange)) {
		return raw as AnalyticsRange
	}
	return "7d"
}

export const analyticsRoutes = new Elysia({ prefix: "/api/analytics" })
	// POST /api/analytics/collect - Firebase-style Measurement Protocol ingestion (single or batch)
	.post("/collect", async ({ request, query, set }) => {
		try {
			// Support both application/json and text/plain payloads (navigator.sendBeacon)
			const rawText = await request.text()
			if (!rawText.trim()) {
				set.status = 400
				return { success: false, message: "Empty analytics payload" }
			}

			let parsed: Record<string, unknown>
			try {
				parsed = JSON.parse(rawText) as Record<string, unknown>
			} catch {
				set.status = 400
				return { success: false, message: "Invalid JSON payload" }
			}

			const headerKey =
				request.headers.get("x-analytics-key") ||
				(typeof query.apiKey === "string" ? query.apiKey : "") ||
				(typeof parsed.apiKey === "string" ? parsed.apiKey : "")

			let resolvedAppId = "hoshino-internal"
			let defaultPlatform: AnalyticsPlatform = "frontend"

			if (headerKey && headerKey !== "hsh_internal_default") {
				const app = await analytics.resolveAppByApiKey(headerKey)
				if (!app) {
					set.status = 401
					return { success: false, message: "Invalid analytics API key" }
				}
				if (!app.isActive) {
					set.status = 403
					return {
						success: false,
						message: `Analytics app '${app.appId}' is disabled`,
					}
				}
				resolvedAppId = app.appId
				defaultPlatform = "external"
			} else if (
				typeof parsed.appId === "string" &&
				parsed.appId.trim() &&
				parsed.appId !== "hoshino-internal"
			) {
				set.status = 401
				return {
					success: false,
					message:
						"External appId requires a valid x-analytics-key header or apiKey parameter",
				}
			}

			const rawEvents = Array.isArray(parsed.events)
				? (parsed.events as Array<Record<string, unknown>>)
				: [parsed]

			const normalized: TrackEventInput[] = []
			for (const item of rawEvents.slice(0, 200)) {
				if (!item || typeof item !== "object") continue
				const eventName =
					typeof item.eventName === "string"
						? item.eventName
						: typeof item.name === "string"
							? item.name
							: ""
				if (!eventName.trim()) continue

				normalized.push({
					appId: resolvedAppId,
					eventName,
					category: (typeof item.category === "string"
						? item.category
						: defaultPlatform === "frontend"
							? "web"
							: "custom") as AnalyticsCategory,
					platform: (typeof item.platform === "string"
						? item.platform
						: defaultPlatform) as AnalyticsPlatform,
					agentId: typeof item.agentId === "string" ? item.agentId : null,
					userId: typeof item.userId === "string" ? item.userId : null,
					displayName:
						typeof item.displayName === "string" ? item.displayName : null,
					sessionId: typeof item.sessionId === "string" ? item.sessionId : null,
					chatJid: typeof item.chatJid === "string" ? item.chatJid : null,
					durationMs:
						typeof item.durationMs === "number" ? item.durationMs : null,
					value: typeof item.value === "number" ? item.value : null,
					params:
						item.params && typeof item.params === "object"
							? (item.params as Record<string, unknown>)
							: {},
					deviceInfo:
						item.deviceInfo && typeof item.deviceInfo === "object"
							? (item.deviceInfo as Record<string, unknown>)
							: {},
					userProperties:
						item.userProperties && typeof item.userProperties === "object"
							? (item.userProperties as Record<string, unknown>)
							: {},
					occurredAt:
						typeof item.occurredAt === "string" ? item.occurredAt : undefined,
				})
			}

			if (normalized.length === 0) {
				set.status = 400
				return { success: false, message: "No valid events found in payload" }
			}

			const accepted = analytics.trackBatch(normalized)
			set.status = 202
			return {
				success: true,
				data: { appId: resolvedAppId, accepted },
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to ingest analytics event(s): ${error}`,
			}
		}
	})

	// POST /api/analytics/user-properties - Merge Firebase-style user properties
	.post(
		"/user-properties",
		async ({ request, body, set }) => {
			try {
				const headerKey = request.headers.get("x-analytics-key") || ""
				let resolvedAppId = "hoshino-internal"
				let defaultPlatform: AnalyticsPlatform = "frontend"

				if (headerKey && headerKey !== "hsh_internal_default") {
					const app = await analytics.resolveAppByApiKey(headerKey)
					if (!app) {
						set.status = 401
						return { success: false, message: "Invalid analytics API key" }
					}
					if (!app.isActive) {
						set.status = 403
						return { success: false, message: "Analytics app is disabled" }
					}
					resolvedAppId = app.appId
					defaultPlatform = "external"
				}

				await analytics.setUserProperties({
					appId: resolvedAppId,
					platform: (body.platform as AnalyticsPlatform) || defaultPlatform,
					userId: body.userId,
					displayName: body.displayName ?? null,
					agentId: body.agentId ?? null,
					properties: body.properties,
				})

				return {
					success: true,
					message: "User properties updated",
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update user properties: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				userId: t.String({ minLength: 1 }),
				platform: t.Optional(t.String()),
				displayName: t.Optional(t.Union([t.String(), t.Null()])),
				agentId: t.Optional(t.Union([t.String(), t.Null()])),
				properties: t.Record(t.String(), t.Unknown()),
			}),
		},
	)

	// GET /api/analytics/overview - Aggregate KPIs, time-series, platform/category/agent breakdowns
	.get("/overview", async ({ query, set }) => {
		try {
			const data = await analytics.getOverview({
				range: parseRange(query.range),
				appId: query.appId,
				agentId: query.agentId,
				platform: query.platform as AnalyticsPlatform | "all" | undefined,
			})
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch analytics overview: ${error}`,
			}
		}
	})

	// GET /api/analytics/realtime - Last 30 min active users, per-minute pulse, live DebugView feed
	.get("/realtime", async ({ query, set }) => {
		try {
			const data = await analytics.getRealtime({
				appId: query.appId,
				agentId: query.agentId,
				platform: query.platform as AnalyticsPlatform | "all" | undefined,
			})
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch realtime analytics: ${error}`,
			}
		}
	})

	// GET /api/analytics/events - Ranked events catalog
	.get("/events", async ({ query, set }) => {
		try {
			const data = await analytics.getEventsBreakdown({
				range: parseRange(query.range),
				appId: query.appId,
				agentId: query.agentId,
				platform: query.platform as AnalyticsPlatform | "all" | undefined,
				category: query.category as AnalyticsCategory | "all" | undefined,
				search: query.search,
				limit: query.limit ? Number(query.limit) : 100,
			})
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch analytics events breakdown: ${error}`,
			}
		}
	})

	// GET /api/analytics/events/:eventName - Parameter breakdown & recent occurrences for an event
	.get("/events/:eventName", async ({ params: { eventName }, query, set }) => {
		try {
			const data = await analytics.getEventDetail(
				decodeURIComponent(eventName),
				{
					range: parseRange(query.range),
					appId: query.appId,
					agentId: query.agentId,
					platform: query.platform as AnalyticsPlatform | "all" | undefined,
				},
			)
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch event detail: ${error}`,
			}
		}
	})

	// GET /api/analytics/commands - Top commands, latency P95, anti-spam funnel, message types
	.get("/commands", async ({ query, set }) => {
		try {
			const data = await analytics.getCommandAnalytics({
				range: parseRange(query.range),
				appId: query.appId,
				agentId: query.agentId,
			})
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch command analytics: ${error}`,
			}
		}
	})

	// GET /api/analytics/bluearchive - Blue Archive economy metrics
	.get("/bluearchive", async ({ query, set }) => {
		try {
			const data = await analytics.getBlueArchiveAnalytics({
				range: parseRange(query.range),
				appId: query.appId,
				agentId: query.agentId,
			})
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch Blue Archive analytics: ${error}`,
			}
		}
	})

	// GET /api/analytics/users - DAU/WAU/MAU, top users, top groups, 7x24 heatmap, cohort retention
	.get("/users", async ({ query, set }) => {
		try {
			const data = await analytics.getUsersAndRetention({
				range: parseRange(query.range),
				appId: query.appId,
				agentId: query.agentId,
				platform: query.platform as AnalyticsPlatform | "all" | undefined,
			})
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch user retention analytics: ${error}`,
			}
		}
	})

	// GET /api/analytics/http - HTTP API route volume, latency P95, status distribution
	.get("/http", async ({ query, set }) => {
		try {
			const data = await analytics.getHttpAnalytics({
				range: parseRange(query.range),
				appId: query.appId,
			})
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to fetch HTTP analytics: ${error}`,
			}
		}
	})

	// GET /api/analytics/export - Export raw filtered events as JSON or CSV
	.get("/export", async ({ query, set }) => {
		try {
			const format = query.format === "csv" ? "csv" : "json"
			const exported = await analytics.exportEvents(
				{
					range: parseRange(query.range),
					appId: query.appId,
					agentId: query.agentId,
					platform: query.platform as AnalyticsPlatform | "all" | undefined,
					category: query.category as AnalyticsCategory | "all" | undefined,
				},
				format,
			)
			return new Response(exported.content, {
				headers: {
					"Content-Type": exported.contentType,
					"Content-Disposition": `attachment; filename="${exported.filename}"`,
				},
			})
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to export analytics events: ${error}`,
			}
		}
	})

	// GET /api/analytics/apps - List registered analytics apps & API keys
	.get("/apps", async ({ set }) => {
		try {
			const data = await analytics.listApps()
			return { success: true, data }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to list analytics apps: ${error}`,
			}
		}
	})

	// POST /api/analytics/apps - Create external app & generate Measurement Protocol API key
	.post(
		"/apps",
		async ({ body, set }) => {
			try {
				const data = await analytics.createApp({
					name: body.name,
					platform: body.platform,
				})
				set.status = 201
				return {
					success: true,
					data,
					message: `Analytics app '${data.name}' created`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to create analytics app: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				name: t.String({ minLength: 1 }),
				platform: t.Optional(t.String()),
			}),
		},
	)

	// PATCH /api/analytics/apps/:appId - Enable or disable an external analytics app
	.patch(
		"/apps/:appId",
		async ({ params: { appId }, body, set }) => {
			try {
				if (appId === "hoshino-internal") {
					set.status = 400
					return {
						success: false,
						message: "Internal Hoshino app cannot be disabled",
					}
				}
				const updated = await analytics.updateAppStatus(appId, body.isActive)
				if (!updated) {
					set.status = 404
					return { success: false, message: `App '${appId}' not found` }
				}
				return {
					success: true,
					data: updated,
					message: `App '${appId}' ${body.isActive ? "enabled" : "disabled"}`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to update analytics app: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				isActive: t.Boolean(),
			}),
		},
	)

	// DELETE /api/analytics/apps/:appId - Delete an external analytics app
	.delete("/apps/:appId", async ({ params: { appId }, set }) => {
		try {
			if (appId === "hoshino-internal") {
				set.status = 400
				return {
					success: false,
					message: "Internal Hoshino app cannot be deleted",
				}
			}
			const deleted = await analytics.deleteApp(appId)
			if (!deleted) {
				set.status = 404
				return { success: false, message: `App '${appId}' not found` }
			}
			return { success: true, message: `App '${appId}' deleted` }
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to delete analytics app: ${error}`,
			}
		}
	})

	// POST /api/analytics/test - Emit simulated test events across platforms
	.post("/test", async ({ set }) => {
		try {
			const count = await analytics.emitTestEvents()
			return {
				success: true,
				data: { emitted: count },
				message: `Emitted ${count} simulated analytics events`,
			}
		} catch (error) {
			set.status = 500
			return {
				success: false,
				message: `Failed to emit test analytics events: ${error}`,
			}
		}
	})

	// POST /api/analytics/clear - Purge old or all analytics records
	.post(
		"/clear",
		async ({ body, set }) => {
			try {
				const res = await analytics.clearEvents(
					body.scope || "older_than_30d",
					body.appId,
				)
				return {
					success: true,
					data: res,
					message: `Cleared ${res.deletedEvents} event(s) and ${res.deletedUsers} user profile(s)`,
				}
			} catch (error) {
				set.status = 500
				return {
					success: false,
					message: `Failed to clear analytics events: ${error}`,
				}
			}
		},
		{
			body: t.Object({
				scope: t.Optional(
					t.Union([
						t.Literal("older_than_30d"),
						t.Literal("all"),
						t.Literal("app"),
					]),
				),
				appId: t.Optional(t.String()),
			}),
		},
	)
