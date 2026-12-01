import crypto from "node:crypto"
import { agentRepository } from "@repositories/agent.repository"
import { sql } from "@utils/db"

export type AnalyticsPlatform =
	| "whatsapp"
	| "frontend"
	| "backend"
	| "http"
	| "external"

export type AnalyticsCategory =
	| "whatsapp"
	| "command"
	| "game"
	| "web"
	| "http"
	| "system"
	| "custom"

export type AnalyticsRange = "24h" | "7d" | "30d" | "90d"

export interface TrackEventInput {
	appId?: string
	eventName: string
	category?: AnalyticsCategory
	platform?: AnalyticsPlatform
	agentId?: string | null
	userId?: string | null
	displayName?: string | null
	sessionId?: string | null
	chatJid?: string | null
	durationMs?: number | null
	value?: number | null
	params?: Record<string, unknown>
	deviceInfo?: Record<string, unknown>
	userProperties?: Record<string, unknown>
	occurredAt?: string | Date
}

export interface AnalyticsQueryFilters {
	range?: AnalyticsRange
	appId?: string | "all"
	agentId?: string | "all"
	platform?: AnalyticsPlatform | "all"
	category?: AnalyticsCategory | "all"
	search?: string
	limit?: number
}

export interface AnalyticsLiveEvent {
	id: number
	appId: string
	eventName: string
	category: AnalyticsCategory
	platform: AnalyticsPlatform
	agentId: string | null
	userId: string | null
	sessionId: string | null
	chatJid: string | null
	durationMs: number | null
	value: number | null
	params: Record<string, unknown>
	deviceInfo: Record<string, unknown>
	occurredAt: string
}

export interface AnalyticsOverview {
	range: AnalyticsRange
	realtimeActiveUsers30m: number
	dau: number
	wau: number
	mau: number
	stickinessPercent: number
	activeUsersInRange: number
	newUsersInRange: number
	returningUsersInRange: number
	totalEvents: number
	totalCommands: number
	commandSuccessRate: number
	avgCommandLatencyMs: number
	messagesReceived: number
	messagesSent: number
	timeSeries: Array<{
		label: string
		events: number
		activeUsers: number
		commands: number
	}>
	byPlatform: Array<{ platform: string; count: number; sharePercent: number }>
	byCategory: Array<{ category: string; count: number; sharePercent: number }>
	byAgent: Array<{
		agentId: string
		events: number
		commands: number
		messages: number
		activeUsers: number
	}>
}

export interface AnalyticsRealtime {
	activeUsers30m: number
	events30m: number
	eventsPerMinute: number
	perMinuteTrend: Array<{ minute: string; events: number; users: number }>
	activeByPlatform: Array<{ platform: string; count: number }>
	activeByAgent: Array<{ agentId: string; count: number }>
	topEvents30m: Array<{
		eventName: string
		category: string
		count: number
		uniqueUsers: number
	}>
	liveFeed: AnalyticsLiveEvent[]
}

export interface AnalyticsEventSummary {
	eventName: string
	category: string
	platform: string
	count: number
	uniqueUsers: number
	eventsPerUser: number
	avgDurationMs: number | null
	totalValue: number | null
	sharePercent: number
	lastOccurredAt: string
}

export interface AnalyticsEventDetail {
	eventName: string
	totalCount: number
	uniqueUsers: number
	avgDurationMs: number | null
	totalValue: number | null
	paramDistributions: Array<{
		paramKey: string
		values: Array<{ value: string; count: number }>
	}>
	recentEvents: AnalyticsLiveEvent[]
}

export interface AnalyticsCommandStats {
	topCommands: Array<{
		commandName: string
		commandCategory: string
		executions: number
		uniqueUsers: number
		successCount: number
		failCount: number
		timeoutCount: number
		successRate: number
		avgLatencyMs: number
		p95LatencyMs: number
		aiDelegatedCount: number
	}>
	antiSpamFunnel: {
		triggered: number
		executedSuccess: number
		failedOrTimeout: number
		cooldownBlocked: number
		spamWarnings: number
		autoBlacklisted: number
	}
	messageTypes: Array<{
		messageType: string
		count: number
		sharePercent: number
	}>
	chatScopeSplit: {
		groupMessages: number
		privateMessages: number
		groupCommands: number
		privateCommands: number
	}
}

export interface AnalyticsBlueArchiveStats {
	totalGameEvents: number
	activeSenseis: number
	gachaPulls: number
	pyroxenesSpent: number
	dailyClaims: number
	raidBattles: number
	pvpDuels: number
	studentUpgrades: number
	momotalkBonds: number
	sparkRedeems: number
	elephClaims: number
	topSenseis: Array<{
		userId: string
		displayName: string | null
		events: number
		pulls: number
		raids: number
		duels: number
	}>
	eventBreakdown: Array<{ eventName: string; count: number; totalValue: number }>
}

export interface AnalyticsHttpStats {
	totalRequests: number
	avgLatencyMs: number
	p95LatencyMs: number
	errorRate: number
	statusBreakdown: {
		s2xx: number
		s3xx: number
		s4xx: number
		s5xx: number
	}
	topEndpoints: Array<{
		method: string
		route: string
		requests: number
		avgLatencyMs: number
		p95LatencyMs: number
		errorRate: number
		s2xx: number
		s4xx: number
		s5xx: number
	}>
}

export interface AnalyticsUsersRetention {
	dau: number
	wau: number
	mau: number
	stickinessPercent: number
	newUsersInRange: number
	returningUsersInRange: number
	totalKnownUsers: number
	topUsers: Array<{
		userId: string
		displayName: string | null
		platform: string
		lastAgentId: string | null
		events: number
		commands: number
		lastSeenAt: string
	}>
	topGroups: Array<{
		chatJid: string
		groupName: string | null
		agentId: string | null
		messages: number
		commands: number
		activeUsers: number
	}>
	activityHeatmap: Array<{
		dayOfWeek: number
		hour: number
		count: number
	}>
	cohortRetention: Array<{
		cohortDate: string
		cohortSize: number
		d1Users: number
		d1Rate: number
		d3Users: number
		d3Rate: number
		d7Users: number
		d7Rate: number
	}>
}

export interface AnalyticsAppRecord {
	appId: string
	name: string
	platform: string
	apiKey: string
	isActive: boolean
	eventsCount: number
	lastEventAt: string | null
	createdAt: string
	updatedAt: string
}

interface BufferedEvent {
	appId: string
	eventName: string
	category: AnalyticsCategory
	platform: AnalyticsPlatform
	agentId: string | null
	userId: string | null
	displayName: string | null
	sessionId: string | null
	chatJid: string | null
	durationMs: number | null
	value: number | null
	params: Record<string, unknown>
	deviceInfo: Record<string, unknown>
	userProperties: Record<string, unknown>
	occurredAt: Date
}

const DEFAULT_APP_ID = "hoshino-internal"
const MAX_QUEUE_SIZE = 2000
const FLUSH_BATCH_SIZE = 40
const FLUSH_INTERVAL_MS = 2000
const MAX_RING_BUFFER = 100

function sanitizeEventName(raw: string): string {
	const cleaned = raw
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9_.:-]/g, "_")
		.slice(0, 120)
	return cleaned || "custom_event"
}

function sanitizeJsonObject(
	input?: Record<string, unknown>,
	maxKeys = 32,
): Record<string, unknown> {
	if (!input || typeof input !== "object" || Array.isArray(input)) return {}
	const out: Record<string, unknown> = {}
	let count = 0
	for (const [k, v] of Object.entries(input)) {
		if (count >= maxKeys) break
		if (v === undefined) continue
		const cleanKey = k.slice(0, 80)
		if (typeof v === "string") {
			out[cleanKey] = v.slice(0, 500)
		} else if (typeof v === "number") {
			if (Number.isFinite(v)) out[cleanKey] = v
		} else if (typeof v === "boolean" || v === null) {
			out[cleanKey] = v
		} else {
			try {
				const serialized = JSON.stringify(v)
				if (serialized && serialized.length <= 1000) {
					out[cleanKey] = JSON.parse(serialized)
				}
			} catch {
				// Skip non-serializable values
			}
		}
		count++
	}
	return out
}

function rangeToHours(range?: AnalyticsRange): number {
	switch (range) {
		case "24h":
			return 24
		case "30d":
			return 30 * 24
		case "90d":
			return 90 * 24
		default:
			return 7 * 24
	}
}

function rangeToDays(range?: AnalyticsRange): number {
	switch (range) {
		case "24h":
			return 1
		case "30d":
			return 30
		case "90d":
			return 90
		default:
			return 7
	}
}

function normalizeFilterValue(val?: string | null): string | null {
	if (!val || val === "all" || !val.trim()) return null
	return val.trim()
}

function escapeCsvCell(val: unknown): string {
	if (val === null || val === undefined) return ""
	const str = typeof val === "object" ? JSON.stringify(val) : String(val)
	if (/[",\n\r]/.test(str)) {
		return `"${str.replace(/"/g, '""')}"`
	}
	return str
}

class AnalyticsService {
	private static instance: AnalyticsService
	private queue: BufferedEvent[] = []
	private liveRingBuffer: AnalyticsLiveEvent[] = []
	private flushTimer: ReturnType<typeof setTimeout> | null = null
	private isFlushing = false
	private ephemeralIdSeq = -1

	private constructor() {}

	public static getInstance(): AnalyticsService {
		if (!AnalyticsService.instance) {
			AnalyticsService.instance = new AnalyticsService()
		}
		return AnalyticsService.instance
	}

	/**
	 * Normalizes an incoming event payload and enqueues it for non-blocking batched DB persistence.
	 */
	public track(input: TrackEventInput): void {
		if (!input?.eventName) return

		const occurredAt =
			input.occurredAt instanceof Date
				? input.occurredAt
				: input.occurredAt
					? new Date(input.occurredAt)
					: new Date()
		const validOccurredAt = Number.isNaN(occurredAt.getTime())
			? new Date()
			: occurredAt

		const normalized: BufferedEvent = {
			appId: (input.appId || DEFAULT_APP_ID).slice(0, 100),
			eventName: sanitizeEventName(input.eventName),
			category: input.category || "custom",
			platform: input.platform || "backend",
			agentId: input.agentId ? input.agentId.slice(0, 255) : null,
			userId: input.userId ? input.userId.slice(0, 255) : null,
			displayName: input.displayName ? input.displayName.slice(0, 255) : null,
			sessionId: input.sessionId ? input.sessionId.slice(0, 120) : null,
			chatJid: input.chatJid ? input.chatJid.slice(0, 255) : null,
			durationMs:
				typeof input.durationMs === "number" && Number.isFinite(input.durationMs)
					? Number(input.durationMs.toFixed(2))
					: null,
			value:
				typeof input.value === "number" && Number.isFinite(input.value)
					? input.value
					: null,
			params: sanitizeJsonObject(input.params),
			deviceInfo: sanitizeJsonObject(input.deviceInfo),
			userProperties: sanitizeJsonObject(input.userProperties),
			occurredAt: validOccurredAt,
		}

		// Record in in-memory ring buffer for instant DebugView inspection
		this.liveRingBuffer.unshift({
			id: this.ephemeralIdSeq--,
			appId: normalized.appId,
			eventName: normalized.eventName,
			category: normalized.category,
			platform: normalized.platform,
			agentId: normalized.agentId,
			userId: normalized.userId,
			sessionId: normalized.sessionId,
			chatJid: normalized.chatJid,
			durationMs: normalized.durationMs,
			value: normalized.value,
			params: normalized.params,
			deviceInfo: normalized.deviceInfo,
			occurredAt: normalized.occurredAt.toISOString(),
		})
		if (this.liveRingBuffer.length > MAX_RING_BUFFER) {
			this.liveRingBuffer.length = MAX_RING_BUFFER
		}

		// Bound write queue to guarantee constant memory even if DB is down
		if (this.queue.length >= MAX_QUEUE_SIZE) {
			this.queue.shift()
		}
		this.queue.push(normalized)

		if (this.queue.length >= FLUSH_BATCH_SIZE) {
			void this.flush()
		} else if (!this.flushTimer) {
			this.flushTimer = setTimeout(() => {
				this.flushTimer = null
				void this.flush()
			}, FLUSH_INTERVAL_MS)
		}
	}

	public trackBatch(inputs: TrackEventInput[]): number {
		let accepted = 0
		for (const item of inputs.slice(0, 200)) {
			if (!item?.eventName) continue
			this.track(item)
			accepted++
		}
		return accepted
	}

	/**
	 * Flushes buffered events and user upserts to PostgreSQL safely.
	 */
	public async flush(): Promise<number> {
		if (this.flushTimer) {
			clearTimeout(this.flushTimer)
			this.flushTimer = null
		}
		if (this.isFlushing || this.queue.length === 0) return 0

		this.isFlushing = true
		const batch = this.queue.splice(0, 250)

		try {
			await agentRepository.initDatabase()

			// Deduplicate user updates within this batch
			const userAgg = new Map<
				string,
				{
					appId: string
					platform: AnalyticsPlatform
					userId: string
					displayName: string | null
					lastAgentId: string | null
					eventCount: number
					sessionIds: Set<string>
					firstAt: Date
					lastAt: Date
					props: Record<string, unknown>
				}
			>()

			for (const ev of batch) {
				if (!ev.userId) continue
				const key = `${ev.appId}|${ev.platform}|${ev.userId}`
				const existing = userAgg.get(key)
				if (!existing) {
					const sessionIds = new Set<string>()
					if (ev.sessionId) sessionIds.add(ev.sessionId)
					userAgg.set(key, {
						appId: ev.appId,
						platform: ev.platform,
						userId: ev.userId,
						displayName: ev.displayName,
						lastAgentId: ev.agentId,
						eventCount: 1,
						sessionIds,
						firstAt: ev.occurredAt,
						lastAt: ev.occurredAt,
						props: { ...ev.userProperties },
					})
				} else {
					existing.eventCount += 1
					if (ev.displayName) existing.displayName = ev.displayName
					if (ev.agentId) existing.lastAgentId = ev.agentId
					if (ev.sessionId) existing.sessionIds.add(ev.sessionId)
					if (ev.occurredAt < existing.firstAt) existing.firstAt = ev.occurredAt
					if (ev.occurredAt > existing.lastAt) existing.lastAt = ev.occurredAt
					Object.assign(existing.props, ev.userProperties)
				}
			}

			await sql.begin(async (tx) => {
				for (const ev of batch) {
					await tx`
						INSERT INTO public.analytics_events (
							app_id, event_name, category, platform,
							agent_id, user_id, session_id, chat_jid,
							duration_ms, value, params, device_info, occurred_at
						)
						VALUES (
							${ev.appId}, ${ev.eventName}, ${ev.category}, ${ev.platform},
							${ev.agentId}, ${ev.userId}, ${ev.sessionId}, ${ev.chatJid},
							${ev.durationMs}, ${ev.value}, ${ev.params}, ${ev.deviceInfo}, ${ev.occurredAt}
						)
					`
				}

				for (const u of userAgg.values()) {
					const sessionDelta =
						u.sessionIds.size > 0 ? u.sessionIds.size : 0
					await tx`
						INSERT INTO public.analytics_users (
							app_id, platform, user_id, display_name, last_agent_id,
							first_seen_at, last_seen_at, total_events, total_sessions, user_properties
						)
						VALUES (
							${u.appId}, ${u.platform}, ${u.userId}, ${u.displayName}, ${u.lastAgentId},
							${u.firstAt}, ${u.lastAt}, ${u.eventCount}, ${Math.max(1, sessionDelta)}, ${u.props}
						)
						ON CONFLICT (app_id, platform, user_id)
						DO UPDATE SET
							display_name = COALESCE(EXCLUDED.display_name, public.analytics_users.display_name),
							last_agent_id = COALESCE(EXCLUDED.last_agent_id, public.analytics_users.last_agent_id),
							last_seen_at = GREATEST(public.analytics_users.last_seen_at, EXCLUDED.last_seen_at),
							total_events = public.analytics_users.total_events + EXCLUDED.total_events,
							total_sessions = public.analytics_users.total_sessions + ${sessionDelta > 0 ? 1 : 0},
							user_properties = public.analytics_users.user_properties || EXCLUDED.user_properties
					`
				}
			})

			return batch.length
		} catch {
			// Silently drop failed batch to prevent telemetry storms when DB is down
			return 0
		} finally {
			this.isFlushing = false
			if (this.queue.length > 0 && !this.flushTimer) {
				this.flushTimer = setTimeout(() => {
					this.flushTimer = null
					void this.flush()
				}, FLUSH_INTERVAL_MS)
			}
		}
	}

	/**
	 * Firebase setUserProperty equivalent — merges custom user properties into analytics_users.
	 */
	public async setUserProperties(params: {
		appId?: string
		platform?: AnalyticsPlatform
		userId: string
		displayName?: string | null
		agentId?: string | null
		properties: Record<string, unknown>
	}): Promise<void> {
		await agentRepository.initDatabase()
		const appId = (params.appId || DEFAULT_APP_ID).slice(0, 100)
		const platform = params.platform || "frontend"
		const userId = params.userId.slice(0, 255)
		const cleanProps = sanitizeJsonObject(params.properties)

		await sql`
			INSERT INTO public.analytics_users (
				app_id, platform, user_id, display_name, last_agent_id,
				first_seen_at, last_seen_at, total_events, total_sessions, user_properties
			)
			VALUES (
				${appId}, ${platform}, ${userId}, ${params.displayName ?? null}, ${params.agentId ?? null},
				CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, 0, 1, ${cleanProps}
			)
			ON CONFLICT (app_id, platform, user_id)
			DO UPDATE SET
				display_name = COALESCE(EXCLUDED.display_name, public.analytics_users.display_name),
				last_agent_id = COALESCE(EXCLUDED.last_agent_id, public.analytics_users.last_agent_id),
				last_seen_at = CURRENT_TIMESTAMP,
				user_properties = public.analytics_users.user_properties || EXCLUDED.user_properties
		`
	}

	// ──────────────────────────────────────────────────────────────────────────
	// Query & Aggregation Engine
	// ──────────────────────────────────────────────────────────────────────────

	public async getOverview(
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsOverview> {
		await agentRepository.initDatabase()
		await this.flush()

		const range: AnalyticsRange = filters.range || "7d"
		const hours = rangeToHours(range)
		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)
		const platform = normalizeFilterValue(filters.platform)

		const [
			kpiRows,
			engagementRows,
			newUsersRows,
			seriesRows,
			platformRows,
			categoryRows,
			agentRows,
		] = await Promise.all([
			sql`
				SELECT
					COUNT(*)::int AS total_events,
					COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL)::int AS active_users,
					COUNT(*) FILTER (WHERE event_name IN ('command_executed', 'command_failed', 'command_timeout'))::int AS total_commands,
					COUNT(*) FILTER (WHERE event_name = 'command_executed')::int AS success_commands,
					COALESCE(AVG(duration_ms) FILTER (WHERE event_name = 'command_executed' AND duration_ms IS NOT NULL), 0)::float8 AS avg_cmd_latency,
					COUNT(*) FILTER (WHERE event_name = 'message_received')::int AS messages_received,
					COUNT(*) FILTER (WHERE event_name = 'message_sent')::int AS messages_sent
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
			`,
			sql`
				SELECT
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - INTERVAL '30 minutes' AND user_id IS NOT NULL)::int AS rt30,
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - INTERVAL '24 hours' AND user_id IS NOT NULL)::int AS dau,
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - INTERVAL '7 days' AND user_id IS NOT NULL)::int AS wau,
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - INTERVAL '30 days' AND user_id IS NOT NULL)::int AS mau
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - INTERVAL '30 days'
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
			`,
			sql`
				SELECT COUNT(*)::int AS new_users
				FROM public.analytics_users
				WHERE first_seen_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR last_agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
			`,
			range === "24h"
				? sql`
					SELECT
						TO_CHAR(gs.bucket AT TIME ZONE 'UTC', 'HH24:00') AS label,
						COALESCE(COUNT(e.id), 0)::int AS events,
						COALESCE(COUNT(DISTINCT e.user_id) FILTER (WHERE e.user_id IS NOT NULL), 0)::int AS active_users,
						COALESCE(COUNT(e.id) FILTER (WHERE e.event_name IN ('command_executed', 'command_failed', 'command_timeout')), 0)::int AS commands
					FROM generate_series(
						date_trunc('hour', NOW() - INTERVAL '23 hours'),
						date_trunc('hour', NOW()),
						INTERVAL '1 hour'
					) AS gs(bucket)
					LEFT JOIN public.analytics_events e
						ON date_trunc('hour', e.occurred_at) = gs.bucket
					   AND (${appId}::text IS NULL OR e.app_id = ${appId})
					   AND (${agentId}::text IS NULL OR e.agent_id = ${agentId})
					   AND (${platform}::text IS NULL OR e.platform = ${platform})
					GROUP BY gs.bucket
					ORDER BY gs.bucket ASC
				`
				: sql`
					SELECT
						TO_CHAR(gs.bucket AT TIME ZONE 'UTC', 'MM-DD') AS label,
						COALESCE(COUNT(e.id), 0)::int AS events,
						COALESCE(COUNT(DISTINCT e.user_id) FILTER (WHERE e.user_id IS NOT NULL), 0)::int AS active_users,
						COALESCE(COUNT(e.id) FILTER (WHERE e.event_name IN ('command_executed', 'command_failed', 'command_timeout')), 0)::int AS commands
					FROM generate_series(
						date_trunc('day', NOW() - (${rangeToDays(range) - 1}::int * INTERVAL '1 day')),
						date_trunc('day', NOW()),
						INTERVAL '1 day'
					) AS gs(bucket)
					LEFT JOIN public.analytics_events e
						ON date_trunc('day', e.occurred_at) = gs.bucket
					   AND (${appId}::text IS NULL OR e.app_id = ${appId})
					   AND (${agentId}::text IS NULL OR e.agent_id = ${agentId})
					   AND (${platform}::text IS NULL OR e.platform = ${platform})
					GROUP BY gs.bucket
					ORDER BY gs.bucket ASC
				`,
			sql`
				SELECT platform, COUNT(*)::int AS count
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
				GROUP BY platform
				ORDER BY count DESC
			`,
			sql`
				SELECT category, COUNT(*)::int AS count
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
				GROUP BY category
				ORDER BY count DESC
			`,
			sql`
				SELECT
					COALESCE(agent_id, 'global') AS agent_id,
					COUNT(*)::int AS events,
					COUNT(*) FILTER (WHERE event_name IN ('command_executed', 'command_failed', 'command_timeout'))::int AS commands,
					COUNT(*) FILTER (WHERE event_name IN ('message_received', 'message_sent'))::int AS messages,
					COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL)::int AS active_users
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
				GROUP BY COALESCE(agent_id, 'global')
				ORDER BY events DESC
				LIMIT 12
			`,
		])

		const k = kpiRows[0] || {}
		const eng = engagementRows[0] || {}
		const totalEvents = Number(k.total_events || 0)
		const totalCommands = Number(k.total_commands || 0)
		const successCommands = Number(k.success_commands || 0)
		const activeUsersInRange = Number(k.active_users || 0)
		const newUsersInRange = Math.min(
			activeUsersInRange,
			Number(newUsersRows[0]?.new_users || 0),
		)
		const returningUsersInRange = Math.max(
			0,
			activeUsersInRange - newUsersInRange,
		)
		const dau = Number(eng.dau || 0)
		const wau = Number(eng.wau || 0)
		const mau = Number(eng.mau || 0)
		const stickinessPercent =
			mau > 0 ? Number(((dau / mau) * 100).toFixed(1)) : 0

		return {
			range,
			realtimeActiveUsers30m: Number(eng.rt30 || 0),
			dau,
			wau,
			mau,
			stickinessPercent,
			activeUsersInRange,
			newUsersInRange,
			returningUsersInRange,
			totalEvents,
			totalCommands,
			commandSuccessRate:
				totalCommands > 0
					? Number(((successCommands / totalCommands) * 100).toFixed(1))
					: 100,
			avgCommandLatencyMs: Number(Number(k.avg_cmd_latency || 0).toFixed(1)),
			messagesReceived: Number(k.messages_received || 0),
			messagesSent: Number(k.messages_sent || 0),
			timeSeries: seriesRows.map((row: Record<string, unknown>) => ({
				label: String(row.label || ""),
				events: Number(row.events || 0),
				activeUsers: Number(row.active_users || 0),
				commands: Number(row.commands || 0),
			})),
			byPlatform: platformRows.map((row: Record<string, unknown>) => {
				const c = Number(row.count || 0)
				return {
					platform: String(row.platform || "unknown"),
					count: c,
					sharePercent:
						totalEvents > 0 ? Number(((c / totalEvents) * 100).toFixed(1)) : 0,
				}
			}),
			byCategory: categoryRows.map((row: Record<string, unknown>) => {
				const c = Number(row.count || 0)
				return {
					category: String(row.category || "custom"),
					count: c,
					sharePercent:
						totalEvents > 0 ? Number(((c / totalEvents) * 100).toFixed(1)) : 0,
				}
			}),
			byAgent: agentRows.map((row: Record<string, unknown>) => ({
				agentId: String(row.agent_id || "global"),
				events: Number(row.events || 0),
				commands: Number(row.commands || 0),
				messages: Number(row.messages || 0),
				activeUsers: Number(row.active_users || 0),
			})),
		}
	}

	public async getRealtime(
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsRealtime> {
		await agentRepository.initDatabase()
		await this.flush()

		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)
		const platform = normalizeFilterValue(filters.platform)

		const [summaryRows, minuteRows, platformRows, agentRows, topRows, feedRows] =
			await Promise.all([
				sql`
					SELECT
						COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL)::int AS active_users,
						COUNT(*)::int AS events_30m
					FROM public.analytics_events
					WHERE occurred_at >= NOW() - INTERVAL '30 minutes'
					  AND (${appId}::text IS NULL OR app_id = ${appId})
					  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
					  AND (${platform}::text IS NULL OR platform = ${platform})
				`,
				sql`
					SELECT
						TO_CHAR(gs.bucket AT TIME ZONE 'UTC', 'HH24:MI') AS minute,
						COALESCE(COUNT(e.id), 0)::int AS events,
						COALESCE(COUNT(DISTINCT e.user_id) FILTER (WHERE e.user_id IS NOT NULL), 0)::int AS users
					FROM generate_series(
						date_trunc('minute', NOW() - INTERVAL '29 minutes'),
						date_trunc('minute', NOW()),
						INTERVAL '1 minute'
					) AS gs(bucket)
					LEFT JOIN public.analytics_events e
						ON date_trunc('minute', e.occurred_at) = gs.bucket
					   AND (${appId}::text IS NULL OR e.app_id = ${appId})
					   AND (${agentId}::text IS NULL OR e.agent_id = ${agentId})
					   AND (${platform}::text IS NULL OR e.platform = ${platform})
					GROUP BY gs.bucket
					ORDER BY gs.bucket ASC
				`,
				sql`
					SELECT platform, COUNT(*)::int AS count
					FROM public.analytics_events
					WHERE occurred_at >= NOW() - INTERVAL '30 minutes'
					  AND (${appId}::text IS NULL OR app_id = ${appId})
					  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
					  AND (${platform}::text IS NULL OR platform = ${platform})
					GROUP BY platform
					ORDER BY count DESC
				`,
				sql`
					SELECT COALESCE(agent_id, 'global') AS agent_id, COUNT(*)::int AS count
					FROM public.analytics_events
					WHERE occurred_at >= NOW() - INTERVAL '30 minutes'
					  AND (${appId}::text IS NULL OR app_id = ${appId})
					  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
					  AND (${platform}::text IS NULL OR platform = ${platform})
					GROUP BY COALESCE(agent_id, 'global')
					ORDER BY count DESC
					LIMIT 10
				`,
				sql`
					SELECT
						event_name AS "eventName",
						category,
						COUNT(*)::int AS count,
						COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL)::int AS "uniqueUsers"
					FROM public.analytics_events
					WHERE occurred_at >= NOW() - INTERVAL '30 minutes'
					  AND (${appId}::text IS NULL OR app_id = ${appId})
					  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
					  AND (${platform}::text IS NULL OR platform = ${platform})
					GROUP BY event_name, category
					ORDER BY count DESC
					LIMIT 15
				`,
				sql`
					SELECT
						id::int AS id,
						app_id AS "appId",
						event_name AS "eventName",
						category,
						platform,
						agent_id AS "agentId",
						user_id AS "userId",
						session_id AS "sessionId",
						chat_jid AS "chatJid",
						duration_ms AS "durationMs",
						value,
						params,
						device_info AS "deviceInfo",
						occurred_at AS "occurredAt"
					FROM public.analytics_events
					WHERE (${appId}::text IS NULL OR app_id = ${appId})
					  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
					  AND (${platform}::text IS NULL OR platform = ${platform})
					ORDER BY occurred_at DESC, id DESC
					LIMIT 50
				`,
			])

		const events30m = Number(summaryRows[0]?.events_30m || 0)

		return {
			activeUsers30m: Number(summaryRows[0]?.active_users || 0),
			events30m,
			eventsPerMinute: Number((events30m / 30).toFixed(2)),
			perMinuteTrend: minuteRows.map((row: Record<string, unknown>) => ({
				minute: String(row.minute || "00:00"),
				events: Number(row.events || 0),
				users: Number(row.users || 0),
			})),
			activeByPlatform: platformRows.map((row: Record<string, unknown>) => ({
				platform: String(row.platform || "unknown"),
				count: Number(row.count || 0),
			})),
			activeByAgent: agentRows.map((row: Record<string, unknown>) => ({
				agentId: String(row.agent_id || "global"),
				count: Number(row.count || 0),
			})),
			topEvents30m: topRows.map((row: Record<string, unknown>) => ({
				eventName: String(row.eventName || ""),
				category: String(row.category || "custom"),
				count: Number(row.count || 0),
				uniqueUsers: Number(row.uniqueUsers || 0),
			})),
			liveFeed: feedRows as unknown as AnalyticsLiveEvent[],
		}
	}

	public async getEventsBreakdown(
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsEventSummary[]> {
		await agentRepository.initDatabase()
		await this.flush()

		const hours = rangeToHours(filters.range)
		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)
		const platform = normalizeFilterValue(filters.platform)
		const category = normalizeFilterValue(filters.category)
		const search = filters.search?.trim() ? `%${filters.search.trim()}%` : null
		const limit = Math.min(Math.max(filters.limit || 100, 1), 300)

		const rows = await sql`
			WITH scoped AS (
				SELECT *
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
				  AND (${category}::text IS NULL OR category = ${category})
				  AND (${search}::text IS NULL OR event_name ILIKE ${search} OR category ILIKE ${search})
			),
			tot AS (
				SELECT GREATEST(COUNT(*), 1)::float8 AS total_count FROM scoped
			)
			SELECT
				s.event_name AS "eventName",
				MIN(s.category) AS category,
				MIN(s.platform) AS platform,
				COUNT(*)::int AS count,
				COUNT(DISTINCT s.user_id) FILTER (WHERE s.user_id IS NOT NULL)::int AS "uniqueUsers",
				AVG(s.duration_ms)::float8 AS "avgDurationMs",
				SUM(s.value)::float8 AS "totalValue",
				ROUND((COUNT(*)::numeric / t.total_count::numeric) * 100, 1)::float8 AS "sharePercent",
				MAX(s.occurred_at) AS "lastOccurredAt"
			FROM scoped s
			CROSS JOIN tot t
			GROUP BY s.event_name, t.total_count
			ORDER BY count DESC
			LIMIT ${limit}
		`

		return rows.map((row: Record<string, unknown>) => {
			const count = Number(row.count || 0)
			const uniqueUsers = Number(row.uniqueUsers || 0)
			return {
				eventName: String(row.eventName || ""),
				category: String(row.category || "custom"),
				platform: String(row.platform || "backend"),
				count,
				uniqueUsers,
				eventsPerUser:
					uniqueUsers > 0 ? Number((count / uniqueUsers).toFixed(2)) : count,
				avgDurationMs:
					row.avgDurationMs !== null && row.avgDurationMs !== undefined
						? Number(Number(row.avgDurationMs).toFixed(1))
						: null,
				totalValue:
					row.totalValue !== null && row.totalValue !== undefined
						? Number(Number(row.totalValue).toFixed(2))
						: null,
				sharePercent: Number(row.sharePercent || 0),
				lastOccurredAt: row.lastOccurredAt
					? new Date(String(row.lastOccurredAt)).toISOString()
					: new Date().toISOString(),
			}
		})
	}

	public async getEventDetail(
		eventName: string,
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsEventDetail> {
		await agentRepository.initDatabase()
		await this.flush()

		const hours = rangeToHours(filters.range)
		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)
		const platform = normalizeFilterValue(filters.platform)
		const cleanName = sanitizeEventName(eventName)

		const [summaryRows, paramRows, recentRows] = await Promise.all([
			sql`
				SELECT
					COUNT(*)::int AS total_count,
					COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL)::int AS unique_users,
					AVG(duration_ms)::float8 AS avg_duration_ms,
					SUM(value)::float8 AS total_value
				FROM public.analytics_events
				WHERE event_name = ${cleanName}
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
			`,
			sql`
				SELECT
					kv.key AS param_key,
					LEFT(kv.value, 120) AS param_value,
					COUNT(*)::int AS count
				FROM public.analytics_events e
				CROSS JOIN LATERAL jsonb_each_text(e.params) AS kv(key, value)
				WHERE e.event_name = ${cleanName}
				  AND e.occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR e.app_id = ${appId})
				  AND (${agentId}::text IS NULL OR e.agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR e.platform = ${platform})
				GROUP BY kv.key, LEFT(kv.value, 120)
				ORDER BY kv.key ASC, count DESC
				LIMIT 120
			`,
			sql`
				SELECT
					id::int AS id,
					app_id AS "appId",
					event_name AS "eventName",
					category,
					platform,
					agent_id AS "agentId",
					user_id AS "userId",
					session_id AS "sessionId",
					chat_jid AS "chatJid",
					duration_ms AS "durationMs",
					value,
					params,
					device_info AS "deviceInfo",
					occurred_at AS "occurredAt"
				FROM public.analytics_events
				WHERE event_name = ${cleanName}
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
				ORDER BY occurred_at DESC, id DESC
				LIMIT 25
			`,
		])

		const paramMap = new Map<string, Array<{ value: string; count: number }>>()
		for (const row of paramRows as Array<Record<string, unknown>>) {
			const k = String(row.param_key || "")
			if (!k) continue
			const list = paramMap.get(k) || []
			if (list.length < 8) {
				list.push({
					value: String(row.param_value ?? ""),
					count: Number(row.count || 0),
				})
			}
			paramMap.set(k, list)
		}

		const s = summaryRows[0] || {}
		return {
			eventName: cleanName,
			totalCount: Number(s.total_count || 0),
			uniqueUsers: Number(s.unique_users || 0),
			avgDurationMs:
				s.avg_duration_ms !== null && s.avg_duration_ms !== undefined
					? Number(Number(s.avg_duration_ms).toFixed(1))
					: null,
			totalValue:
				s.total_value !== null && s.total_value !== undefined
					? Number(Number(s.total_value).toFixed(2))
					: null,
			paramDistributions: Array.from(paramMap.entries()).map(
				([paramKey, values]) => ({ paramKey, values }),
			),
			recentEvents: recentRows as unknown as AnalyticsLiveEvent[],
		}
	}

	public async getCommandAnalytics(
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsCommandStats> {
		await agentRepository.initDatabase()
		await this.flush()

		const hours = rangeToHours(filters.range)
		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)

		const [cmdRows, funnelRows, msgTypeRows, scopeRows] = await Promise.all([
			sql`
				SELECT
					COALESCE(params->>'commandName', 'unknown') AS command_name,
					COALESCE(MAX(params->>'commandCategory'), 'uncategorized') AS command_category,
					COUNT(*)::int AS executions,
					COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL)::int AS unique_users,
					COUNT(*) FILTER (WHERE event_name = 'command_executed')::int AS success_count,
					COUNT(*) FILTER (WHERE event_name = 'command_failed')::int AS fail_count,
					COUNT(*) FILTER (WHERE event_name = 'command_timeout')::int AS timeout_count,
					COALESCE(AVG(duration_ms), 0)::float8 AS avg_latency_ms,
					COALESCE(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY duration_ms), 0)::float8 AS p95_latency_ms,
					COUNT(*) FILTER (WHERE COALESCE(params->>'delegatedByAi', 'false') = 'true')::int AS ai_delegated_count
				FROM public.analytics_events
				WHERE event_name IN ('command_executed', 'command_failed', 'command_timeout')
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				GROUP BY COALESCE(params->>'commandName', 'unknown')
				ORDER BY executions DESC
				LIMIT 50
			`,
			sql`
				SELECT
					COUNT(*) FILTER (WHERE event_name = 'command_executed')::int AS executed_success,
					COUNT(*) FILTER (WHERE event_name IN ('command_failed', 'command_timeout'))::int AS failed_or_timeout,
					COUNT(*) FILTER (WHERE event_name = 'command_rate_limited')::int AS cooldown_blocked,
					COUNT(*) FILTER (WHERE event_name = 'command_spam_warning')::int AS spam_warnings,
					COUNT(*) FILTER (WHERE event_name = 'user_auto_blacklisted')::int AS auto_blacklisted
				FROM public.analytics_events
				WHERE event_name IN (
					'command_executed',
					'command_failed',
					'command_timeout',
					'command_rate_limited',
					'command_spam_warning',
					'user_auto_blacklisted'
				)
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
			`,
			sql`
				SELECT
					COALESCE(params->>'messageType', 'text') AS message_type,
					COUNT(*)::int AS count
				FROM public.analytics_events
				WHERE event_name IN ('message_received', 'message_sent')
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				GROUP BY COALESCE(params->>'messageType', 'text')
				ORDER BY count DESC
			`,
			sql`
				SELECT
					COUNT(*) FILTER (WHERE event_name IN ('message_received', 'message_sent') AND COALESCE(params->>'isGroup', 'false') = 'true')::int AS group_messages,
					COUNT(*) FILTER (WHERE event_name IN ('message_received', 'message_sent') AND COALESCE(params->>'isGroup', 'false') <> 'true')::int AS private_messages,
					COUNT(*) FILTER (WHERE event_name IN ('command_executed', 'command_failed', 'command_timeout') AND COALESCE(params->>'isGroup', 'false') = 'true')::int AS group_commands,
					COUNT(*) FILTER (WHERE event_name IN ('command_executed', 'command_failed', 'command_timeout') AND COALESCE(params->>'isGroup', 'false') <> 'true')::int AS private_commands
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
			`,
		])

		const f = funnelRows[0] || {}
		const executedSuccess = Number(f.executed_success || 0)
		const failedOrTimeout = Number(f.failed_or_timeout || 0)
		const cooldownBlocked = Number(f.cooldown_blocked || 0)
		const spamWarnings = Number(f.spam_warnings || 0)
		const autoBlacklisted = Number(f.auto_blacklisted || 0)
		const triggered =
			executedSuccess +
			failedOrTimeout +
			cooldownBlocked +
			spamWarnings +
			autoBlacklisted

		const totalMsgTypes = msgTypeRows.reduce(
			(sum: number, row: Record<string, unknown>) =>
				sum + Number(row.count || 0),
			0,
		)
		const sc = scopeRows[0] || {}

		return {
			topCommands: cmdRows.map((row: Record<string, unknown>) => {
				const executions = Number(row.executions || 0)
				const successCount = Number(row.success_count || 0)
				return {
					commandName: String(row.command_name || "unknown"),
					commandCategory: String(row.command_category || "uncategorized"),
					executions,
					uniqueUsers: Number(row.unique_users || 0),
					successCount,
					failCount: Number(row.fail_count || 0),
					timeoutCount: Number(row.timeout_count || 0),
					successRate:
						executions > 0
							? Number(((successCount / executions) * 100).toFixed(1))
							: 100,
					avgLatencyMs: Number(Number(row.avg_latency_ms || 0).toFixed(1)),
					p95LatencyMs: Number(Number(row.p95_latency_ms || 0).toFixed(1)),
					aiDelegatedCount: Number(row.ai_delegated_count || 0),
				}
			}),
			antiSpamFunnel: {
				triggered,
				executedSuccess,
				failedOrTimeout,
				cooldownBlocked,
				spamWarnings,
				autoBlacklisted,
			},
			messageTypes: msgTypeRows.map((row: Record<string, unknown>) => {
				const c = Number(row.count || 0)
				return {
					messageType: String(row.message_type || "text"),
					count: c,
					sharePercent:
						totalMsgTypes > 0
							? Number(((c / totalMsgTypes) * 100).toFixed(1))
							: 0,
				}
			}),
			chatScopeSplit: {
				groupMessages: Number(sc.group_messages || 0),
				privateMessages: Number(sc.private_messages || 0),
				groupCommands: Number(sc.group_commands || 0),
				privateCommands: Number(sc.private_commands || 0),
			},
		}
	}

	public async getBlueArchiveAnalytics(
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsBlueArchiveStats> {
		await agentRepository.initDatabase()
		await this.flush()

		const hours = rangeToHours(filters.range)
		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)

		const [summaryRows, breakdownRows, senseiRows] = await Promise.all([
			sql`
				SELECT
					COUNT(*)::int AS total_game_events,
					COUNT(DISTINCT user_id) FILTER (WHERE user_id IS NOT NULL)::int AS active_senseis,
					COALESCE(SUM(value) FILTER (WHERE event_name = 'ba_gacha_pull'), 0)::int AS gacha_pulls,
					COALESCE(SUM((params->>'costPyroxenes')::numeric) FILTER (WHERE event_name = 'ba_gacha_pull' AND (params->>'costPyroxenes') ~ '^[0-9.]+$'), 0)::bigint AS pyroxenes_spent,
					COUNT(*) FILTER (WHERE event_name = 'ba_daily_claim')::int AS daily_claims,
					COUNT(*) FILTER (WHERE event_name = 'ba_raid_battle')::int AS raid_battles,
					COUNT(*) FILTER (WHERE event_name = 'ba_pvp_duel')::int AS pvp_duels,
					COUNT(*) FILTER (WHERE event_name = 'ba_student_upgrade')::int AS student_upgrades,
					COUNT(*) FILTER (WHERE event_name = 'ba_momotalk_bond')::int AS momotalk_bonds,
					COUNT(*) FILTER (WHERE event_name = 'ba_spark_redeem')::int AS spark_redeems,
					COUNT(*) FILTER (WHERE event_name = 'ba_eleph_claim')::int AS eleph_claims
				FROM public.analytics_events
				WHERE category = 'game'
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
			`,
			sql`
				SELECT
					event_name AS "eventName",
					COUNT(*)::int AS count,
					COALESCE(SUM(value), 0)::float8 AS "totalValue"
				FROM public.analytics_events
				WHERE category = 'game'
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				GROUP BY event_name
				ORDER BY count DESC
			`,
			sql`
				SELECT
					e.user_id AS "userId",
					MAX(u.display_name) AS "displayName",
					COUNT(*)::int AS events,
					COALESCE(SUM(e.value) FILTER (WHERE e.event_name = 'ba_gacha_pull'), 0)::int AS pulls,
					COUNT(*) FILTER (WHERE e.event_name = 'ba_raid_battle')::int AS raids,
					COUNT(*) FILTER (WHERE e.event_name = 'ba_pvp_duel')::int AS duels
				FROM public.analytics_events e
				LEFT JOIN public.analytics_users u
					ON u.app_id = e.app_id AND u.platform = e.platform AND u.user_id = e.user_id
				WHERE e.category = 'game'
				  AND e.user_id IS NOT NULL
				  AND e.occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR e.app_id = ${appId})
				  AND (${agentId}::text IS NULL OR e.agent_id = ${agentId})
				GROUP BY e.user_id
				ORDER BY events DESC
				LIMIT 15
			`,
		])

		const s = summaryRows[0] || {}
		return {
			totalGameEvents: Number(s.total_game_events || 0),
			activeSenseis: Number(s.active_senseis || 0),
			gachaPulls: Number(s.gacha_pulls || 0),
			pyroxenesSpent: Number(s.pyroxenes_spent || 0),
			dailyClaims: Number(s.daily_claims || 0),
			raidBattles: Number(s.raid_battles || 0),
			pvpDuels: Number(s.pvp_duels || 0),
			studentUpgrades: Number(s.student_upgrades || 0),
			momotalkBonds: Number(s.momotalk_bonds || 0),
			sparkRedeems: Number(s.spark_redeems || 0),
			elephClaims: Number(s.eleph_claims || 0),
			topSenseis: senseiRows.map((row: Record<string, unknown>) => ({
				userId: String(row.userId || ""),
				displayName: row.displayName ? String(row.displayName) : null,
				events: Number(row.events || 0),
				pulls: Number(row.pulls || 0),
				raids: Number(row.raids || 0),
				duels: Number(row.duels || 0),
			})),
			eventBreakdown: breakdownRows.map((row: Record<string, unknown>) => ({
				eventName: String(row.eventName || ""),
				count: Number(row.count || 0),
				totalValue: Number(row.totalValue || 0),
			})),
		}
	}

	public async getHttpAnalytics(
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsHttpStats> {
		await agentRepository.initDatabase()
		await this.flush()

		const hours = rangeToHours(filters.range)
		const appId = normalizeFilterValue(filters.appId)

		const [summaryRows, endpointRows] = await Promise.all([
			sql`
				SELECT
					COUNT(*)::int AS total_requests,
					COALESCE(AVG(duration_ms), 0)::float8 AS avg_latency_ms,
					COALESCE(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY duration_ms), 0)::float8 AS p95_latency_ms,
					COUNT(*) FILTER (WHERE COALESCE((params->>'statusCode')::int, 200) BETWEEN 200 AND 299)::int AS s2xx,
					COUNT(*) FILTER (WHERE COALESCE((params->>'statusCode')::int, 200) BETWEEN 300 AND 399)::int AS s3xx,
					COUNT(*) FILTER (WHERE COALESCE((params->>'statusCode')::int, 200) BETWEEN 400 AND 499)::int AS s4xx,
					COUNT(*) FILTER (WHERE COALESCE((params->>'statusCode')::int, 200) >= 500)::int AS s5xx
				FROM public.analytics_events
				WHERE event_name = 'api_request'
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
			`,
			sql`
				SELECT
					COALESCE(params->>'method', 'GET') AS method,
					COALESCE(params->>'route', '/') AS route,
					COUNT(*)::int AS requests,
					COALESCE(AVG(duration_ms), 0)::float8 AS avg_latency_ms,
					COALESCE(PERCENTILE_CONT(0.95) WITHIN GROUP (ORDER BY duration_ms), 0)::float8 AS p95_latency_ms,
					COUNT(*) FILTER (WHERE COALESCE((params->>'statusCode')::int, 200) BETWEEN 200 AND 299)::int AS s2xx,
					COUNT(*) FILTER (WHERE COALESCE((params->>'statusCode')::int, 200) BETWEEN 400 AND 499)::int AS s4xx,
					COUNT(*) FILTER (WHERE COALESCE((params->>'statusCode')::int, 200) >= 500)::int AS s5xx
				FROM public.analytics_events
				WHERE event_name = 'api_request'
				  AND occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				GROUP BY COALESCE(params->>'method', 'GET'), COALESCE(params->>'route', '/')
				ORDER BY requests DESC
				LIMIT 30
			`,
		])

		const s = summaryRows[0] || {}
		const totalRequests = Number(s.total_requests || 0)
		const s2xx = Number(s.s2xx || 0)
		const s3xx = Number(s.s3xx || 0)
		const s4xx = Number(s.s4xx || 0)
		const s5xx = Number(s.s5xx || 0)
		const errorRate =
			totalRequests > 0
				? Number((((s4xx + s5xx) / totalRequests) * 100).toFixed(1))
				: 0

		return {
			totalRequests,
			avgLatencyMs: Number(Number(s.avg_latency_ms || 0).toFixed(1)),
			p95LatencyMs: Number(Number(s.p95_latency_ms || 0).toFixed(1)),
			errorRate,
			statusBreakdown: { s2xx, s3xx, s4xx, s5xx },
			topEndpoints: endpointRows.map((row: Record<string, unknown>) => {
				const reqs = Number(row.requests || 0)
				const r4 = Number(row.s4xx || 0)
				const r5 = Number(row.s5xx || 0)
				return {
					method: String(row.method || "GET"),
					route: String(row.route || "/"),
					requests: reqs,
					avgLatencyMs: Number(Number(row.avg_latency_ms || 0).toFixed(1)),
					p95LatencyMs: Number(Number(row.p95_latency_ms || 0).toFixed(1)),
					errorRate:
						reqs > 0 ? Number((((r4 + r5) / reqs) * 100).toFixed(1)) : 0,
					s2xx: Number(row.s2xx || 0),
					s4xx: r4,
					s5xx: r5,
				}
			}),
		}
	}

	public async getUsersAndRetention(
		filters: AnalyticsQueryFilters = {},
	): Promise<AnalyticsUsersRetention> {
		await agentRepository.initDatabase()
		await this.flush()

		const hours = rangeToHours(filters.range)
		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)
		const platform = normalizeFilterValue(filters.platform)

		const [
			engRows,
			knownUsersRows,
			newUsersRows,
			topUserRows,
			topGroupRows,
			heatmapRows,
			cohortRows,
		] = await Promise.all([
			sql`
				SELECT
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - INTERVAL '24 hours' AND user_id IS NOT NULL)::int AS dau,
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - INTERVAL '7 days' AND user_id IS NOT NULL)::int AS wau,
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - INTERVAL '30 days' AND user_id IS NOT NULL)::int AS mau,
					COUNT(DISTINCT user_id) FILTER (WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour') AND user_id IS NOT NULL)::int AS active_in_range
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - GREATEST(${hours}::int * INTERVAL '1 hour', INTERVAL '30 days')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
			`,
			sql`
				SELECT COUNT(*)::int AS total_known
				FROM public.analytics_users
				WHERE (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR last_agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
			`,
			sql`
				SELECT COUNT(*)::int AS new_users
				FROM public.analytics_users
				WHERE first_seen_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR last_agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
			`,
			sql`
				SELECT
					e.user_id AS "userId",
					MAX(u.display_name) AS "displayName",
					MIN(e.platform) AS platform,
					MAX(e.agent_id) AS "lastAgentId",
					COUNT(*)::int AS events,
					COUNT(*) FILTER (WHERE e.event_name IN ('command_executed', 'command_failed', 'command_timeout'))::int AS commands,
					MAX(e.occurred_at) AS "lastSeenAt"
				FROM public.analytics_events e
				LEFT JOIN public.analytics_users u
					ON u.app_id = e.app_id AND u.platform = e.platform AND u.user_id = e.user_id
				WHERE e.user_id IS NOT NULL
				  AND e.occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR e.app_id = ${appId})
				  AND (${agentId}::text IS NULL OR e.agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR e.platform = ${platform})
				GROUP BY e.user_id
				ORDER BY events DESC
				LIMIT 20
			`,
			sql`
				SELECT
					e.chat_jid AS "chatJid",
					COALESCE(MAX(c.name), MAX(e.params->>'groupName')) AS "groupName",
					MAX(e.agent_id) AS "agentId",
					COUNT(*) FILTER (WHERE e.event_name IN ('message_received', 'message_sent'))::int AS messages,
					COUNT(*) FILTER (WHERE e.event_name IN ('command_executed', 'command_failed', 'command_timeout'))::int AS commands,
					COUNT(DISTINCT e.user_id) FILTER (WHERE e.user_id IS NOT NULL)::int AS "activeUsers"
				FROM public.analytics_events e
				LEFT JOIN public.chats c
					ON c.agent_id = e.agent_id AND c.jid = e.chat_jid
				WHERE e.chat_jid LIKE '%@g.us'
				  AND e.occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR e.app_id = ${appId})
				  AND (${agentId}::text IS NULL OR e.agent_id = ${agentId})
				GROUP BY e.chat_jid
				ORDER BY (COUNT(*)) DESC
				LIMIT 15
			`,
			sql`
				SELECT
					EXTRACT(DOW FROM occurred_at)::int AS day_of_week,
					EXTRACT(HOUR FROM occurred_at)::int AS hour,
					COUNT(*)::int AS count
				FROM public.analytics_events
				WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
				  AND (${appId}::text IS NULL OR app_id = ${appId})
				  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
				  AND (${platform}::text IS NULL OR platform = ${platform})
				GROUP BY day_of_week, hour
				ORDER BY day_of_week ASC, hour ASC
			`,
			sql`
				WITH cohorts AS (
					SELECT
						app_id,
						platform,
						user_id,
						date_trunc('day', first_seen_at AT TIME ZONE 'UTC')::date AS cohort_date
					FROM public.analytics_users
					WHERE first_seen_at >= date_trunc('day', NOW() AT TIME ZONE 'UTC') - INTERVAL '6 days'
					  AND (${appId}::text IS NULL OR app_id = ${appId})
					  AND (${agentId}::text IS NULL OR last_agent_id = ${agentId})
					  AND (${platform}::text IS NULL OR platform = ${platform})
				),
				user_activity AS (
					SELECT DISTINCT
						app_id,
						platform,
						user_id,
						date_trunc('day', occurred_at AT TIME ZONE 'UTC')::date AS active_date
					FROM public.analytics_events
					WHERE user_id IS NOT NULL
					  AND occurred_at >= date_trunc('day', NOW() AT TIME ZONE 'UTC') - INTERVAL '7 days'
				)
				SELECT
					TO_CHAR(c.cohort_date, 'YYYY-MM-DD') AS cohort_date,
					COUNT(DISTINCT c.user_id)::int AS cohort_size,
					COUNT(DISTINCT c.user_id) FILTER (WHERE a.active_date = c.cohort_date + INTERVAL '1 day')::int AS d1_users,
					COUNT(DISTINCT c.user_id) FILTER (WHERE a.active_date = c.cohort_date + INTERVAL '3 days')::int AS d3_users,
					COUNT(DISTINCT c.user_id) FILTER (WHERE a.active_date = c.cohort_date + INTERVAL '7 days')::int AS d7_users
				FROM cohorts c
				LEFT JOIN user_activity a
					ON a.app_id = c.app_id AND a.platform = c.platform AND a.user_id = c.user_id
				GROUP BY c.cohort_date
				ORDER BY c.cohort_date DESC
			`,
		])

		const eng = engRows[0] || {}
		const dau = Number(eng.dau || 0)
		const wau = Number(eng.wau || 0)
		const mau = Number(eng.mau || 0)
		const activeInRange = Number(eng.active_in_range || 0)
		const newUsersInRange = Math.min(
			activeInRange,
			Number(newUsersRows[0]?.new_users || 0),
		)
		const returningUsersInRange = Math.max(0, activeInRange - newUsersInRange)

		return {
			dau,
			wau,
			mau,
			stickinessPercent:
				mau > 0 ? Number(((dau / mau) * 100).toFixed(1)) : 0,
			newUsersInRange,
			returningUsersInRange,
			totalKnownUsers: Number(knownUsersRows[0]?.total_known || 0),
			topUsers: topUserRows.map((row: Record<string, unknown>) => ({
				userId: String(row.userId || ""),
				displayName: row.displayName ? String(row.displayName) : null,
				platform: String(row.platform || "whatsapp"),
				lastAgentId: row.lastAgentId ? String(row.lastAgentId) : null,
				events: Number(row.events || 0),
				commands: Number(row.commands || 0),
				lastSeenAt: row.lastSeenAt
					? new Date(String(row.lastSeenAt)).toISOString()
					: new Date().toISOString(),
			})),
			topGroups: topGroupRows.map((row: Record<string, unknown>) => ({
				chatJid: String(row.chatJid || ""),
				groupName: row.groupName ? String(row.groupName) : null,
				agentId: row.agentId ? String(row.agentId) : null,
				messages: Number(row.messages || 0),
				commands: Number(row.commands || 0),
				activeUsers: Number(row.activeUsers || 0),
			})),
			activityHeatmap: heatmapRows.map((row: Record<string, unknown>) => ({
				dayOfWeek: Number(row.day_of_week || 0),
				hour: Number(row.hour || 0),
				count: Number(row.count || 0),
			})),
			cohortRetention: cohortRows.map((row: Record<string, unknown>) => {
				const size = Number(row.cohort_size || 0)
				const d1 = Number(row.d1_users || 0)
				const d3 = Number(row.d3_users || 0)
				const d7 = Number(row.d7_users || 0)
				return {
					cohortDate: String(row.cohort_date || ""),
					cohortSize: size,
					d1Users: d1,
					d1Rate: size > 0 ? Number(((d1 / size) * 100).toFixed(1)) : 0,
					d3Users: d3,
					d3Rate: size > 0 ? Number(((d3 / size) * 100).toFixed(1)) : 0,
					d7Users: d7,
					d7Rate: size > 0 ? Number(((d7 / size) * 100).toFixed(1)) : 0,
				}
			}),
		}
	}

	/**
	 * Exports raw filtered events in JSON or CSV format (capped at 10,000 rows).
	 */
	public async exportEvents(
		filters: AnalyticsQueryFilters,
		format: "json" | "csv",
	): Promise<{ content: string; contentType: string; filename: string }> {
		await agentRepository.initDatabase()
		await this.flush()

		const hours = rangeToHours(filters.range)
		const appId = normalizeFilterValue(filters.appId)
		const agentId = normalizeFilterValue(filters.agentId)
		const platform = normalizeFilterValue(filters.platform)
		const category = normalizeFilterValue(filters.category)

		const rows = await sql`
			SELECT
				id::int AS id,
				app_id AS "appId",
				event_name AS "eventName",
				category,
				platform,
				agent_id AS "agentId",
				user_id AS "userId",
				session_id AS "sessionId",
				chat_jid AS "chatJid",
				duration_ms AS "durationMs",
				value,
				params,
				device_info AS "deviceInfo",
				occurred_at AS "occurredAt"
			FROM public.analytics_events
			WHERE occurred_at >= NOW() - (${hours}::int * INTERVAL '1 hour')
			  AND (${appId}::text IS NULL OR app_id = ${appId})
			  AND (${agentId}::text IS NULL OR agent_id = ${agentId})
			  AND (${platform}::text IS NULL OR platform = ${platform})
			  AND (${category}::text IS NULL OR category = ${category})
			ORDER BY occurred_at DESC, id DESC
			LIMIT 10000
		`

		const stamp = new Date().toISOString().slice(0, 10)
		if (format === "csv") {
			const headers = [
				"id",
				"occurredAt",
				"appId",
				"eventName",
				"category",
				"platform",
				"agentId",
				"userId",
				"sessionId",
				"chatJid",
				"durationMs",
				"value",
				"params",
			]
			const lines = [headers.join(",")]
			for (const r of rows as Array<Record<string, unknown>>) {
				lines.push(headers.map((h) => escapeCsvCell(r[h])).join(","))
			}
			return {
				content: lines.join("\n"),
				contentType: "text/csv; charset=utf-8",
				filename: `hoshino-analytics-${filters.range || "7d"}-${stamp}.csv`,
			}
		}

		return {
			content: JSON.stringify(rows, null, 2),
			contentType: "application/json; charset=utf-8",
			filename: `hoshino-analytics-${filters.range || "7d"}-${stamp}.json`,
		}
	}

	// ──────────────────────────────────────────────────────────────────────────
	// Measurement Protocol Apps & API Key Management
	// ──────────────────────────────────────────────────────────────────────────

	public async listApps(): Promise<AnalyticsAppRecord[]> {
		await agentRepository.initDatabase()
		const rows = await sql`
			SELECT
				a.app_id AS "appId",
				a.name,
				a.platform,
				a.api_key AS "apiKey",
				a.is_active AS "isActive",
				COALESCE(stats.cnt, 0)::int AS "eventsCount",
				stats.last_event_at AS "lastEventAt",
				a.created_at AS "createdAt",
				a.updated_at AS "updatedAt"
			FROM public.analytics_apps a
			LEFT JOIN (
				SELECT app_id, COUNT(*)::int AS cnt, MAX(occurred_at) AS last_event_at
				FROM public.analytics_events
				GROUP BY app_id
			) stats ON stats.app_id = a.app_id
			ORDER BY CASE WHEN a.app_id = 'hoshino-internal' THEN 0 ELSE 1 END, a.created_at DESC
		`
		return rows as unknown as AnalyticsAppRecord[]
	}

	public async createApp(input: {
		name: string
		platform?: string
	}): Promise<AnalyticsAppRecord> {
		await agentRepository.initDatabase()
		const cleanName = input.name.trim().slice(0, 255)
		const slug = cleanName
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-|-$/g, "")
			.slice(0, 40)
		const suffix = crypto.randomBytes(3).toString("hex")
		const appId = `${slug || "app"}-${suffix}`
		const apiKey = `hsh_anl_${crypto.randomBytes(20).toString("hex")}`
		const platform = (input.platform || "external").slice(0, 30)

		const rows = await sql`
			INSERT INTO public.analytics_apps (app_id, name, platform, api_key, is_active)
			VALUES (${appId}, ${cleanName}, ${platform}, ${apiKey}, true)
			RETURNING
				app_id AS "appId",
				name,
				platform,
				api_key AS "apiKey",
				is_active AS "isActive",
				created_at AS "createdAt",
				updated_at AS "updatedAt"
		`
		const created = rows[0] as Record<string, unknown>
		return {
			appId: String(created.appId),
			name: String(created.name),
			platform: String(created.platform),
			apiKey: String(created.apiKey),
			isActive: Boolean(created.isActive),
			eventsCount: 0,
			lastEventAt: null,
			createdAt: new Date(String(created.createdAt)).toISOString(),
			updatedAt: new Date(String(created.updatedAt)).toISOString(),
		}
	}

	public async updateAppStatus(
		appId: string,
		isActive: boolean,
	): Promise<AnalyticsAppRecord | null> {
		await agentRepository.initDatabase()
		if (appId === DEFAULT_APP_ID) return null
		const rows = await sql`
			UPDATE public.analytics_apps
			SET is_active = ${isActive}, updated_at = CURRENT_TIMESTAMP
			WHERE app_id = ${appId}
			RETURNING
				app_id AS "appId",
				name,
				platform,
				api_key AS "apiKey",
				is_active AS "isActive",
				created_at AS "createdAt",
				updated_at AS "updatedAt"
		`
		if (rows.length === 0) return null
		const r = rows[0] as Record<string, unknown>
		return {
			appId: String(r.appId),
			name: String(r.name),
			platform: String(r.platform),
			apiKey: String(r.apiKey),
			isActive: Boolean(r.isActive),
			eventsCount: 0,
			lastEventAt: null,
			createdAt: new Date(String(r.createdAt)).toISOString(),
			updatedAt: new Date(String(r.updatedAt)).toISOString(),
		}
	}

	public async deleteApp(appId: string): Promise<boolean> {
		await agentRepository.initDatabase()
		if (appId === DEFAULT_APP_ID) return false
		const rows = await sql`
			DELETE FROM public.analytics_apps WHERE app_id = ${appId} RETURNING app_id
		`
		return rows.length > 0
	}

	public async resolveAppByApiKey(
		apiKey: string,
	): Promise<{ appId: string; isActive: boolean; platform: string } | null> {
		await agentRepository.initDatabase()
		const rows = await sql`
			SELECT app_id AS "appId", is_active AS "isActive", platform
			FROM public.analytics_apps
			WHERE api_key = ${apiKey}
			LIMIT 1
		`
		if (rows.length === 0) return null
		return {
			appId: String(rows[0].appId),
			isActive: Boolean(rows[0].isActive),
			platform: String(rows[0].platform),
		}
	}

	// ──────────────────────────────────────────────────────────────────────────
	// Maintenance, Testing & Cleanup
	// ──────────────────────────────────────────────────────────────────────────

	public async pruneOldEvents(retentionDays: number): Promise<number> {
		await agentRepository.initDatabase()
		const days = Math.max(1, Math.floor(retentionDays))
		const rows = await sql`
			WITH deleted AS (
				DELETE FROM public.analytics_events
				WHERE occurred_at < NOW() - (${days}::int * INTERVAL '1 day')
				RETURNING id
			)
			SELECT COUNT(*)::int AS count FROM deleted
		`
		return Number(rows[0]?.count || 0)
	}

	public async clearEvents(
		scope: "older_than_30d" | "all" | "app",
		appId?: string,
	): Promise<{ deletedEvents: number; deletedUsers: number }> {
		await agentRepository.initDatabase()
		await this.flush()

		if (scope === "older_than_30d") {
			const deletedEvents = await this.pruneOldEvents(30)
			return { deletedEvents, deletedUsers: 0 }
		}

		if (scope === "app" && appId) {
			const [evRows, usrRows] = await Promise.all([
				sql`WITH d AS (DELETE FROM public.analytics_events WHERE app_id = ${appId} RETURNING id) SELECT COUNT(*)::int AS c FROM d`,
				sql`WITH d AS (DELETE FROM public.analytics_users WHERE app_id = ${appId} RETURNING user_id) SELECT COUNT(*)::int AS c FROM d`,
			])
			return {
				deletedEvents: Number(evRows[0]?.c || 0),
				deletedUsers: Number(usrRows[0]?.c || 0),
			}
		}

		const [evRows, usrRows] = await Promise.all([
			sql`WITH d AS (DELETE FROM public.analytics_events RETURNING id) SELECT COUNT(*)::int AS c FROM d`,
			sql`WITH d AS (DELETE FROM public.analytics_users RETURNING user_id) SELECT COUNT(*)::int AS c FROM d`,
		])
		this.liveRingBuffer = []
		return {
			deletedEvents: Number(evRows[0]?.c || 0),
			deletedUsers: Number(usrRows[0]?.c || 0),
		}
	}

	/**
	 * Emits a safe bundle of realistic simulated events across platforms to verify the analytics pipeline.
	 */
	public async emitTestEvents(): Promise<number> {
		const now = new Date()
		const sessionId = `test-sess-${now.getTime()}`
		const samples: TrackEventInput[] = [
			{
				eventName: "message_received",
				category: "whatsapp",
				platform: "whatsapp",
				agentId: "demo-agent",
				userId: "6280000000001@s.whatsapp.net",
				displayName: "Sensei Tester",
				chatJid: "120363000000000001@g.us",
				sessionId,
				params: {
					messageType: "text",
					isGroup: true,
					groupName: "Schale Test Lounge",
					simulated: true,
				},
			},
			{
				eventName: "command_executed",
				category: "command",
				platform: "whatsapp",
				agentId: "demo-agent",
				userId: "6280000000001@s.whatsapp.net",
				displayName: "Sensei Tester",
				chatJid: "120363000000000001@g.us",
				sessionId,
				durationMs: 142.5,
				params: {
					commandName: "gacha",
					trigger: "gacha",
					commandCategory: "bluearchive",
					isGroup: true,
					delegatedByAi: false,
					simulated: true,
				},
			},
			{
				eventName: "ba_gacha_pull",
				category: "game",
				platform: "whatsapp",
				agentId: "demo-agent",
				userId: "6280000000001@s.whatsapp.net",
				displayName: "Sensei Tester",
				sessionId,
				value: 10,
				params: {
					costPyroxenes: 1200,
					mode: "ten",
					simulated: true,
				},
			},
			{
				eventName: "page_view",
				category: "web",
				platform: "frontend",
				userId: "web-tester-local",
				displayName: "Dashboard Admin",
				sessionId,
				durationMs: 1200,
				params: {
					path: "/analytics",
					title: "Hoshino Analytics",
					simulated: true,
				},
			},
		]

		this.trackBatch(samples)
		await this.flush()
		return samples.length
	}
}

export const analytics = AnalyticsService.getInstance()
