import { createHash } from "node:crypto"
import os from "node:os"
import { agentRepository } from "@repositories/agent.repository"
import { getRuntimeVersionLabel } from "@utils/androidShim"
import { sql } from "@utils/db"
import {
	cleanLoggerStackFrames,
	inferSemanticErrorName,
	redactSensitiveText,
} from "@utils/logger"

export type CrashPlatform =
	| "backend"
	| "frontend"
	| "http"
	| "socket"
	| "command"
export type CrashSeverity = "fatal" | "error" | "warning"
export type CrashStatus = "open" | "resolved" | "ignored"

export interface CrashBreadcrumb {
	timestamp: string
	level: string
	source: string
	message: string
}

export interface ReportCrashInput {
	platform?: CrashPlatform
	severity?: CrashSeverity
	errorName?: string
	message: string
	stack?: string
	source?: string
	agentId?: string | null
	metadata?: Record<string, unknown>
	breadcrumbs?: CrashBreadcrumb[]
}

export interface CrashIssueRecord {
	id: number
	fingerprint: string
	platform: CrashPlatform
	severity: CrashSeverity
	status: CrashStatus
	errorName: string
	message: string
	source: string
	agentId: string | null
	occurrenceCount: number
	firstSeenAt: string
	lastSeenAt: string
	resolvedAt: string | null
	sampleStack: string | null
	sampleMetadata: Record<string, unknown>
}

export interface CrashEventRecord {
	id: number
	issueId: number
	platform: CrashPlatform
	severity: CrashSeverity
	errorName: string
	message: string
	stack: string | null
	source: string
	agentId: string | null
	metadata: Record<string, unknown>
	breadcrumbs: CrashBreadcrumb[]
	occurredAt: string
}

export interface CrashlyticsSummary {
	totalIssues: number
	openIssues: number
	fatalOpenIssues: number
	resolvedIssues: number
	ignoredIssues: number
	totalEvents24h: number
	totalEvents7d: number
	byPlatform: Record<string, number>
	hourlyTrend: Array<{ hour: string; count: number }>
}

const MAX_BREADCRUMBS = 25
const MAX_EVENTS_PER_ISSUE = 50

class CrashlyticsService {
	private static instance: CrashlyticsService
	private breadcrumbs: CrashBreadcrumb[] = []
	private isReporting = false
	private legacyMigrated = false

	private constructor() {}

	public static getInstance(): CrashlyticsService {
		if (!CrashlyticsService.instance) {
			CrashlyticsService.instance = new CrashlyticsService()
		}
		return CrashlyticsService.instance
	}

	/**
	 * Adds an in-memory breadcrumb for backend runtime context prior to any crash.
	 */
	public addBreadcrumb(crumb: CrashBreadcrumb): void {
		const cleanMessage =
			crumb.message.length > 300
				? `${crumb.message.slice(0, 300)}...`
				: crumb.message
		this.breadcrumbs.push({
			...crumb,
			message: cleanMessage,
		})
		if (this.breadcrumbs.length > MAX_BREADCRUMBS) {
			this.breadcrumbs.shift()
		}
	}

	public getRecentBreadcrumbs(): CrashBreadcrumb[] {
		return [...this.breadcrumbs]
	}

	/**
	 * Infers platform tag from backend source file path when not explicitly provided.
	 */
	private inferPlatform(source: string): CrashPlatform {
		const lower = source.toLowerCase()
		if (lower.includes("/baileys/") || lower.includes("socket")) return "socket"
		if (lower.includes("/commands/") || lower.includes("commandloader"))
			return "command"
		if (lower.includes("/routes/") || lower.includes("http")) return "http"
		return "backend"
	}

	/**
	 * Normalizes dynamic numbers, UUIDs, JIDs, and timestamps so identical crashes group together.
	 */
	private normalizeForFingerprint(text: string): string {
		return text
			.replace(
				/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi,
				"<uuid>",
			)
			.replace(/\d{10,}@[a-z.]+/gi, "<jid>")
			.replace(/\b\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}[^\s]*/g, "<ts>")
			.replace(/\d+/g, "<n>")
			.slice(0, 240)
			.trim()
	}

	private extractTopFrame(stack?: string): string {
		if (!stack) return ""
		const lines = stack
			.split("\n")
			.map((l) => l.trim())
			.filter((l) => l.startsWith("at "))
		return (lines[0] || "").slice(0, 180)
	}

	private computeFingerprint(
		platform: string,
		source: string,
		errorName: string,
		message: string,
		stack?: string,
	): string {
		const key = [
			platform,
			source.toLowerCase().trim(),
			errorName.trim(),
			this.normalizeForFingerprint(message),
			this.extractTopFrame(stack),
		].join("|")

		return createHash("sha256").update(key).digest("hex")
	}

	private getRuntimeTelemetry(): Record<string, unknown> {
		const mem = process.memoryUsage()
		return {
			runtime: getRuntimeVersionLabel(),
			os: `${os.platform()} ${os.release()} (${os.arch()})`,
			memoryRssMB: Number((mem.rss / (1024 * 1024)).toFixed(1)),
			heapUsedMB: Number((mem.heapUsed / (1024 * 1024)).toFixed(1)),
			uptimeSec: Math.floor(process.uptime()),
		}
	}

	/**
	 * Upgrades legacy generic "LoggedError" rows into semantic error names once per boot.
	 */
	private async migrateLegacyLoggedErrors(): Promise<void> {
		if (this.legacyMigrated) return
		this.legacyMigrated = true
		try {
			const legacyIssues = await sql`
				SELECT id, message, source
				FROM public.crash_issues
				WHERE error_name IN ('LoggedError', 'Error')
				LIMIT 200
			`
			for (const row of legacyIssues) {
				const issueId = Number(row.id)
				const nextName = inferSemanticErrorName(
					String(row.message || ""),
					String(row.source || ""),
				).slice(0, 255)
				if (nextName && nextName !== "LoggedError" && nextName !== "Error") {
					await sql`
						UPDATE public.crash_issues
						SET error_name = ${nextName}
						WHERE id = ${issueId}
					`
					await sql`
						UPDATE public.crash_events
						SET error_name = ${nextName}
						WHERE issue_id = ${issueId} AND error_name IN ('LoggedError', 'Error')
					`
				}
			}
		} catch {
			// Best-effort non-blocking normalization
		}
	}

	/**
	 * Records a crash issue + event into PostgreSQL with deterministic deduplication.
	 */
	public async reportCrash(
		input: ReportCrashInput,
	): Promise<{ issueId: number; eventId: number; fingerprint: string } | null> {
		// Guard against recursive crash loops (e.g., if DB itself is down)
		if (this.isReporting) return null
		this.isReporting = true

		try {
			await agentRepository.initDatabase()
			void this.migrateLegacyLoggedErrors()

			const source = (input.source || "unknown").slice(0, 255)
			const platform = input.platform || this.inferPlatform(source)
			const severity: CrashSeverity = input.severity || "error"
			const message = redactSensitiveText(
				input.message || "Unknown error",
			).slice(0, 4000)
			const rawName = (input.errorName || "").trim()
			const resolvedName =
				!rawName || rawName === "LoggedError" || rawName === "Error"
					? inferSemanticErrorName(message, source)
					: rawName
			const errorName = resolvedName.slice(0, 255)
			const cleanedStack = cleanLoggerStackFrames(input.stack)
			const stack = cleanedStack
				? redactSensitiveText(cleanedStack).slice(0, 12000)
				: null
			const agentId = input.agentId || null

			const fingerprint = this.computeFingerprint(
				platform,
				source,
				errorName,
				message,
				stack || undefined,
			)

			const metadata: Record<string, unknown> =
				platform === "frontend"
					? { ...(input.metadata || {}) }
					: { ...this.getRuntimeTelemetry(), ...(input.metadata || {}) }

			const breadcrumbs =
				input.breadcrumbs && input.breadcrumbs.length > 0
					? input.breadcrumbs.slice(-MAX_BREADCRUMBS)
					: platform === "frontend"
						? []
						: this.getRecentBreadcrumbs()

			const issueRows = await sql`
				INSERT INTO public.crash_issues (
					fingerprint, platform, severity, status,
					error_name, message, source, agent_id,
					occurrence_count, first_seen_at, last_seen_at,
					sample_stack, sample_metadata
				)
				VALUES (
					${fingerprint}, ${platform}, ${severity}, 'open',
					${errorName}, ${message}, ${source}, ${agentId},
					1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP,
					${stack}, ${metadata}
				)
				ON CONFLICT (fingerprint)
				DO UPDATE SET
					occurrence_count = public.crash_issues.occurrence_count + 1,
					last_seen_at = CURRENT_TIMESTAMP,
					severity = CASE
						WHEN EXCLUDED.severity = 'fatal' THEN 'fatal'
						WHEN public.crash_issues.severity = 'fatal' THEN 'fatal'
						ELSE EXCLUDED.severity
					END,
					status = CASE
						WHEN public.crash_issues.status = 'resolved' THEN 'open'
						ELSE public.crash_issues.status
					END,
					resolved_at = CASE
						WHEN public.crash_issues.status = 'resolved' THEN NULL
						ELSE public.crash_issues.resolved_at
					END,
					sample_stack = COALESCE(EXCLUDED.sample_stack, public.crash_issues.sample_stack),
					error_name = EXCLUDED.error_name,
					sample_metadata = EXCLUDED.sample_metadata,
					agent_id = COALESCE(EXCLUDED.agent_id, public.crash_issues.agent_id)
				RETURNING id
			`

			const issueId = Number(issueRows[0]?.id)
			if (!issueId) return null

			const eventRows = await sql`
				INSERT INTO public.crash_events (
					issue_id, platform, severity, error_name, message,
					stack, source, agent_id, metadata, breadcrumbs, occurred_at
				)
				VALUES (
					${issueId}, ${platform}, ${severity}, ${errorName}, ${message},
					${stack}, ${source}, ${agentId}, ${metadata}, ${breadcrumbs}, CURRENT_TIMESTAMP
				)
				RETURNING id
			`
			const eventId = Number(eventRows[0]?.id || 0)

			// Keep per-issue event history bounded so storage stays lean
			await sql`
				DELETE FROM public.crash_events
				WHERE issue_id = ${issueId}
				  AND id NOT IN (
					SELECT id FROM public.crash_events
					WHERE issue_id = ${issueId}
					ORDER BY occurred_at DESC, id DESC
					LIMIT ${MAX_EVENTS_PER_ISSUE}
				  )
			`

			return { issueId, eventId, fingerprint }
		} catch {
			// Silently swallow to prevent recursive logging / crash storms
			return null
		} finally {
			this.isReporting = false
		}
	}

	/**
	 * Fetches aggregate Crashlytics KPIs, platform breakdown, and 24-hour event trend.
	 */
	public async getSummary(): Promise<CrashlyticsSummary> {
		await agentRepository.initDatabase()
		await this.migrateLegacyLoggedErrors()

		const [
			issueCountsRows,
			events24hRows,
			events7dRows,
			platformRows,
			hourlyRows,
		] = await Promise.all([
			sql`
				SELECT
					COUNT(*)::int AS total_issues,
					COUNT(*) FILTER (WHERE status = 'open')::int AS open_issues,
					COUNT(*) FILTER (WHERE status = 'open' AND severity = 'fatal')::int AS fatal_open_issues,
					COUNT(*) FILTER (WHERE status = 'resolved')::int AS resolved_issues,
					COUNT(*) FILTER (WHERE status = 'ignored')::int AS ignored_issues
				FROM public.crash_issues
			`,
			sql`
				SELECT COUNT(*)::int AS c FROM public.crash_events
				WHERE occurred_at >= NOW() - INTERVAL '24 hours'
			`,
			sql`
				SELECT COUNT(*)::int AS c FROM public.crash_events
				WHERE occurred_at >= NOW() - INTERVAL '7 days'
			`,
			sql`
				SELECT platform, COUNT(*)::int AS c
				FROM public.crash_issues
				WHERE status = 'open'
				GROUP BY platform
			`,
			sql`
				SELECT
					TO_CHAR(gs.hour_bucket AT TIME ZONE 'UTC', 'HH24:00') AS hour,
					COALESCE(COUNT(e.id), 0)::int AS count
				FROM generate_series(
					date_trunc('hour', NOW() - INTERVAL '23 hours'),
					date_trunc('hour', NOW()),
					INTERVAL '1 hour'
				) AS gs(hour_bucket)
				LEFT JOIN public.crash_events e
					ON date_trunc('hour', e.occurred_at) = gs.hour_bucket
				GROUP BY gs.hour_bucket
				ORDER BY gs.hour_bucket ASC
			`,
		])

		const byPlatform: Record<string, number> = {}
		for (const row of platformRows) {
			byPlatform[String(row.platform)] = Number(row.c || 0)
		}

		const hourlyTrend = hourlyRows.map((row: Record<string, unknown>) => ({
			hour: String(row.hour || "00:00"),
			count: Number(row.count || 0),
		}))

		const counts = issueCountsRows[0] || {}
		return {
			totalIssues: Number(counts.total_issues || 0),
			openIssues: Number(counts.open_issues || 0),
			fatalOpenIssues: Number(counts.fatal_open_issues || 0),
			resolvedIssues: Number(counts.resolved_issues || 0),
			ignoredIssues: Number(counts.ignored_issues || 0),
			totalEvents24h: Number(events24hRows[0]?.c || 0),
			totalEvents7d: Number(events7dRows[0]?.c || 0),
			byPlatform,
			hourlyTrend,
		}
	}

	/**
	 * Lists grouped crash issues with optional status, platform, severity, and text filters.
	 */
	public async listIssues(filters: {
		status?: CrashStatus | "all"
		platform?: CrashPlatform | "all"
		severity?: CrashSeverity | "all"
		search?: string
		limit?: number
	}): Promise<CrashIssueRecord[]> {
		await agentRepository.initDatabase()
		await this.migrateLegacyLoggedErrors()

		const status =
			filters.status && filters.status !== "all" ? filters.status : null
		const platform =
			filters.platform && filters.platform !== "all" ? filters.platform : null
		const severity =
			filters.severity && filters.severity !== "all" ? filters.severity : null
		const search = filters.search?.trim() ? `%${filters.search.trim()}%` : null
		const limit = Math.min(Math.max(filters.limit || 50, 1), 200)

		const rows = await sql`
			SELECT
				id,
				fingerprint,
				platform,
				severity,
				status,
				error_name AS "errorName",
				message,
				source,
				agent_id AS "agentId",
				occurrence_count AS "occurrenceCount",
				first_seen_at AS "firstSeenAt",
				last_seen_at AS "lastSeenAt",
				resolved_at AS "resolvedAt",
				sample_stack AS "sampleStack",
				sample_metadata AS "sampleMetadata"
			FROM public.crash_issues
			WHERE (${status}::text IS NULL OR status = ${status})
			  AND (${platform}::text IS NULL OR platform = ${platform})
			  AND (${severity}::text IS NULL OR severity = ${severity})
			  AND (
				${search}::text IS NULL
				OR error_name ILIKE ${search}
				OR message ILIKE ${search}
				OR source ILIKE ${search}
				OR COALESCE(agent_id, '') ILIKE ${search}
			  )
			ORDER BY
				CASE WHEN severity = 'fatal' AND status = 'open' THEN 0 ELSE 1 END ASC,
				last_seen_at DESC
			LIMIT ${limit}
		`

		return rows as unknown as CrashIssueRecord[]
	}

	/**
	 * Fetches a single crash issue together with its recent event occurrences.
	 */
	public async getIssueDetail(
		issueId: number,
		eventLimit = 20,
	): Promise<{ issue: CrashIssueRecord; events: CrashEventRecord[] } | null> {
		await agentRepository.initDatabase()

		const issueRows = await sql`
			SELECT
				id,
				fingerprint,
				platform,
				severity,
				status,
				error_name AS "errorName",
				message,
				source,
				agent_id AS "agentId",
				occurrence_count AS "occurrenceCount",
				first_seen_at AS "firstSeenAt",
				last_seen_at AS "lastSeenAt",
				resolved_at AS "resolvedAt",
				sample_stack AS "sampleStack",
				sample_metadata AS "sampleMetadata"
			FROM public.crash_issues
			WHERE id = ${issueId}
		`

		if (issueRows.length === 0) return null

		const events = await sql`
			SELECT
				id,
				issue_id AS "issueId",
				platform,
				severity,
				error_name AS "errorName",
				message,
				stack,
				source,
				agent_id AS "agentId",
				metadata,
				breadcrumbs,
				occurred_at AS "occurredAt"
			FROM public.crash_events
			WHERE issue_id = ${issueId}
			ORDER BY occurred_at DESC, id DESC
			LIMIT ${eventLimit}
		`

		return {
			issue: issueRows[0] as unknown as CrashIssueRecord,
			events: events as unknown as CrashEventRecord[],
		}
	}

	/**
	 * Updates issue triage status (open / resolved / ignored).
	 */
	public async updateIssueStatus(
		issueId: number,
		status: CrashStatus,
	): Promise<CrashIssueRecord | null> {
		await agentRepository.initDatabase()

		const rows = await sql`
			UPDATE public.crash_issues
			SET
				status = ${status},
				resolved_at = CASE WHEN ${status} = 'resolved' THEN CURRENT_TIMESTAMP ELSE NULL END
			WHERE id = ${issueId}
			RETURNING
				id,
				fingerprint,
				platform,
				severity,
				status,
				error_name AS "errorName",
				message,
				source,
				agent_id AS "agentId",
				occurrence_count AS "occurrenceCount",
				first_seen_at AS "firstSeenAt",
				last_seen_at AS "lastSeenAt",
				resolved_at AS "resolvedAt",
				sample_stack AS "sampleStack",
				sample_metadata AS "sampleMetadata"
		`
		return (rows[0] as unknown as CrashIssueRecord) || null
	}

	/**
	 * Deletes a single crash issue (cascades to crash_events).
	 */
	public async deleteIssue(issueId: number): Promise<boolean> {
		await agentRepository.initDatabase()
		const rows = await sql`
			DELETE FROM public.crash_issues WHERE id = ${issueId} RETURNING id
		`
		return rows.length > 0
	}

	/**
	 * Clears resolved issues or purges all crash issues.
	 */
	public async clearIssues(scope: "resolved" | "all"): Promise<number> {
		await agentRepository.initDatabase()
		const rows =
			scope === "all"
				? await sql`DELETE FROM public.crash_issues RETURNING id`
				: await sql`DELETE FROM public.crash_issues WHERE status = 'resolved' RETURNING id`
		return rows.length
	}
}

export const crashlytics = CrashlyticsService.getInstance()
