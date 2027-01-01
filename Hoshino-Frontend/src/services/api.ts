import type {
	Agent,
	AiCompareEntry,
	AiModelInfo,
	AiPlaygroundMode,
	AiProviderItem,
	AiProviderType,
	AiQualityReport,
	AiRoutingSettings,
	AnalyticsAppRecord,
	AnalyticsBlueArchiveStats,
	AnalyticsCommandStats,
	AnalyticsEventDetail,
	AnalyticsEventSummary,
	AnalyticsFilterParams,
	AnalyticsHttpStats,
	AnalyticsOverview,
	AnalyticsRealtime,
	AnalyticsUsersRetention,
	ApiResponse,
	ChatMessage,
	ChatModifyPayload,
	ChatSummary,
	ChatUnreadSummaryResult,
	CookieDetail,
	CookieSummary,
	CrashIssue,
	CrashIssueDetail,
	CrashPlatform,
	CrashSeverity,
	CrashStatus,
	CrashTriageResult,
	CrashlyticsSummary,
	DatabaseCleanResult,
	DatabaseSettings,
	DatabaseStats,
	DatabaseVacuumResult,
	FlushLogsResult,
	LogStats,
	MessageActionPayload,
	MigrateAgentRequest,
	MigrateAgentResult,
	MigrationPreview,
	SendMessagePayload,
	SystemVersionSnapshot,
} from "../types"

function resolveBackendHttpOrigin(): string {
	if (typeof window === "undefined") {
		return "http://localhost:3040"
	}

	const { protocol, hostname, port, origin } = window.location
	if (port === "3041") {
		return `${protocol}//${hostname}:3040`
	}

	if ((protocol === "http:" || protocol === "https:") && port !== "") {
		return origin
	}

	const bridgeUrl = window.HoshinoAndroid?.getBackendBaseUrl?.()?.trim()
	if (
		bridgeUrl &&
		(bridgeUrl.startsWith("http://") || bridgeUrl.startsWith("https://"))
	) {
		return bridgeUrl.replace(/\/+$/, "")
	}

	return `${protocol === "https:" ? "https:" : "http:"}//${hostname || "localhost"}:3040`
}

export const API_BASE_URL = resolveBackendHttpOrigin()

export function resolveBackendWsUrl(path: string): string {
	const normalizedPath = path.startsWith("/") ? path : `/${path}`
	const base = resolveBackendHttpOrigin()
	const wsBase = base.replace(/^https:/i, "wss:").replace(/^http:/i, "ws:")
	return `${wsBase}${normalizedPath}`
}

export async function fetchAgents(): Promise<Agent[]> {
	const res = await fetch(`${API_BASE_URL}/api/agents`)
	if (!res.ok) throw new Error("Backend non-200 response")
	const json: ApiResponse<Agent[]> = await res.json()
	if (!json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch agents")
	}
	return json.data
}

export async function createAgent(
	name: string,
	phoneNumber?: string,
): Promise<Agent> {
	const res = await fetch(`${API_BASE_URL}/api/agents`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ name, phoneNumber }),
	})
	const json: ApiResponse<Agent> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to create agent")
	}
	return json.data
}

export async function reconnectAgent(
	agentId: string,
	phoneNumber?: string,
): Promise<void> {
	const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}/reconnect`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ phoneNumber }),
	})
	if (!res.ok) throw new Error("Failed to reconnect agent")
}

export async function deleteAgent(agentId: string): Promise<void> {
	const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}`, {
		method: "DELETE",
	})
	if (!res.ok) throw new Error("Failed to delete agent")
}

// ── Database Management APIs ──
export async function fetchDatabaseStats(): Promise<DatabaseStats> {
	const res = await fetch(`${API_BASE_URL}/api/database/stats`)
	if (!res.ok) throw new Error("Failed to fetch database metrics")
	const json: ApiResponse<DatabaseStats> = await res.json()
	if (!json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch database metrics")
	}
	return json.data
}

export async function fetchDatabaseSettings(): Promise<DatabaseSettings> {
	const res = await fetch(`${API_BASE_URL}/api/database/settings`)
	if (!res.ok) throw new Error("Failed to fetch database settings")
	const json: ApiResponse<DatabaseSettings> = await res.json()
	if (!json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch database settings")
	}
	return json.data
}

export async function updateDatabaseSettings(
	settings: Partial<DatabaseSettings>,
): Promise<DatabaseSettings> {
	const res = await fetch(`${API_BASE_URL}/api/database/settings`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(settings),
	})
	const json: ApiResponse<DatabaseSettings> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to update database settings")
	}
	return json.data
}

export async function cleanDatabaseMessages(options: {
	retentionDays?: number
	maxMessagesPerChat?: number
	purgeMediaOnly?: boolean
}): Promise<DatabaseCleanResult> {
	const res = await fetch(`${API_BASE_URL}/api/database/clean`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(options),
	})
	const json: ApiResponse<DatabaseCleanResult> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to clean database messages")
	}
	return json.data
}

export async function runDatabaseVacuum(table?: string): Promise<DatabaseVacuumResult> {
	const res = await fetch(`${API_BASE_URL}/api/database/vacuum`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ table }),
	})
	const json: ApiResponse<DatabaseVacuumResult> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to run database VACUUM")
	}
	return json.data
}

// ── Log Management APIs ──
export async function fetchLogStats(): Promise<LogStats> {
	const res = await fetch(`${API_BASE_URL}/api/database/logs`)
	if (!res.ok) throw new Error("Failed to fetch log statistics")
	const json: ApiResponse<LogStats> = await res.json()
	if (!json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch log statistics")
	}
	return json.data
}

export async function flushLogs(options: {
	retentionDays?: number
	flushAll?: boolean
}): Promise<FlushLogsResult> {
	const res = await fetch(`${API_BASE_URL}/api/database/logs/flush`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(options),
	})
	const json: ApiResponse<FlushLogsResult> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to flush log files")
	}
	return json.data
}

// ── Agent Database Migration APIs ──
export async function fetchMigrationPreview(
	sourceAgentId: string,
	targetAgentId: string,
): Promise<MigrationPreview> {
	const params = new URLSearchParams({ sourceAgentId, targetAgentId })
	const res = await fetch(`${API_BASE_URL}/api/database/migrate/preview?${params.toString()}`)
	const json: ApiResponse<MigrationPreview> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load migration preview")
	}
	return json.data
}

export async function migrateAgentDatabase(
	payload: MigrateAgentRequest,
): Promise<MigrateAgentResult> {
	const res = await fetch(`${API_BASE_URL}/api/database/migrate`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	})
	const json: ApiResponse<MigrateAgentResult> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to migrate agent database")
	}
	return json.data
}

// ── Self-Hosted Crashlytics APIs ──
export async function fetchCrashlyticsSummary(): Promise<CrashlyticsSummary> {
	const res = await fetch(`${API_BASE_URL}/api/crashlytics/summary`)
	const json: ApiResponse<CrashlyticsSummary> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load Crashlytics summary")
	}
	return json.data
}

export async function fetchCrashIssues(filters?: {
	status?: CrashStatus | "all"
	platform?: CrashPlatform | "all"
	severity?: CrashSeverity | "all"
	search?: string
	limit?: number
}): Promise<CrashIssue[]> {
	const params = new URLSearchParams()
	if (filters?.status) params.set("status", filters.status)
	if (filters?.platform) params.set("platform", filters.platform)
	if (filters?.severity) params.set("severity", filters.severity)
	if (filters?.search) params.set("search", filters.search)
	if (filters?.limit) params.set("limit", String(filters.limit))

	const res = await fetch(`${API_BASE_URL}/api/crashlytics/issues?${params.toString()}`)
	const json: ApiResponse<CrashIssue[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load crash issues")
	}
	return json.data
}

export async function fetchCrashIssueDetail(issueId: number): Promise<CrashIssueDetail> {
	const res = await fetch(`${API_BASE_URL}/api/crashlytics/issues/${issueId}`)
	const json: ApiResponse<CrashIssueDetail> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load crash issue detail")
	}
	return json.data
}

export async function updateCrashIssueStatus(
	issueId: number,
	status: CrashStatus,
): Promise<CrashIssue> {
	const res = await fetch(`${API_BASE_URL}/api/crashlytics/issues/${issueId}/status`, {
		method: "PATCH",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ status }),
	})
	const json: ApiResponse<CrashIssue> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to update crash issue status")
	}
	return json.data
}

export async function deleteCrashIssue(issueId: number): Promise<void> {
	const res = await fetch(`${API_BASE_URL}/api/crashlytics/issues/${issueId}`, {
		method: "DELETE",
	})
	if (!res.ok) throw new Error("Failed to delete crash issue")
}

export async function clearCrashIssues(scope: "resolved" | "all"): Promise<{ deletedCount: number }> {
	const res = await fetch(`${API_BASE_URL}/api/crashlytics/clear`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ scope }),
	})
	const json: ApiResponse<{ deletedCount: number }> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to clear crash issues")
	}
	return json.data
}

export async function triggerTestCrash(): Promise<void> {
	const res = await fetch(`${API_BASE_URL}/api/crashlytics/test`, {
		method: "POST",
	})
	if (!res.ok) throw new Error("Failed to trigger test crash")
}

// ── Self-Hosted Hoshino Analytics APIs ──
function buildAnalyticsQuery(filters?: AnalyticsFilterParams): string {
	const params = new URLSearchParams()
	if (filters?.range) params.set("range", filters.range)
	if (filters?.appId && filters.appId !== "all") params.set("appId", filters.appId)
	if (filters?.agentId && filters.agentId !== "all") params.set("agentId", filters.agentId)
	if (filters?.platform && filters.platform !== "all") params.set("platform", filters.platform)
	if (filters?.category && filters.category !== "all") params.set("category", filters.category)
	if (filters?.search) params.set("search", filters.search)
	if (filters?.limit) params.set("limit", String(filters.limit))
	const qs = params.toString()
	return qs ? `?${qs}` : ""
}

export async function fetchAnalyticsOverview(
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsOverview> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/overview${buildAnalyticsQuery(filters)}`)
	const json: ApiResponse<AnalyticsOverview> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load analytics overview")
	}
	return json.data
}

export async function fetchAnalyticsRealtime(
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsRealtime> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/realtime${buildAnalyticsQuery(filters)}`)
	const json: ApiResponse<AnalyticsRealtime> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load realtime analytics")
	}
	return json.data
}

export async function fetchAnalyticsEvents(
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsEventSummary[]> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/events${buildAnalyticsQuery(filters)}`)
	const json: ApiResponse<AnalyticsEventSummary[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load analytics events")
	}
	return json.data
}

export async function fetchAnalyticsEventDetail(
	eventName: string,
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsEventDetail> {
	const res = await fetch(
		`${API_BASE_URL}/api/analytics/events/${encodeURIComponent(eventName)}${buildAnalyticsQuery(filters)}`,
	)
	const json: ApiResponse<AnalyticsEventDetail> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load event detail")
	}
	return json.data
}

export async function fetchAnalyticsCommands(
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsCommandStats> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/commands${buildAnalyticsQuery(filters)}`)
	const json: ApiResponse<AnalyticsCommandStats> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load command analytics")
	}
	return json.data
}

export async function fetchAnalyticsBlueArchive(
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsBlueArchiveStats> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/bluearchive${buildAnalyticsQuery(filters)}`)
	const json: ApiResponse<AnalyticsBlueArchiveStats> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load Blue Archive analytics")
	}
	return json.data
}

export async function fetchAnalyticsUsers(
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsUsersRetention> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/users${buildAnalyticsQuery(filters)}`)
	const json: ApiResponse<AnalyticsUsersRetention> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load users & retention analytics")
	}
	return json.data
}

export async function fetchAnalyticsHttp(
	filters?: AnalyticsFilterParams,
): Promise<AnalyticsHttpStats> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/http${buildAnalyticsQuery(filters)}`)
	const json: ApiResponse<AnalyticsHttpStats> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load HTTP API analytics")
	}
	return json.data
}

export async function fetchAnalyticsApps(): Promise<AnalyticsAppRecord[]> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/apps`)
	const json: ApiResponse<AnalyticsAppRecord[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load analytics apps")
	}
	return json.data
}

export async function createAnalyticsApp(
	name: string,
	platform = "external",
): Promise<AnalyticsAppRecord> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/apps`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ name, platform }),
	})
	const json: ApiResponse<AnalyticsAppRecord> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to create analytics app")
	}
	return json.data
}

export async function toggleAnalyticsApp(
	appId: string,
	isActive: boolean,
): Promise<AnalyticsAppRecord> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/apps/${encodeURIComponent(appId)}`, {
		method: "PATCH",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ isActive }),
	})
	const json: ApiResponse<AnalyticsAppRecord> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to update analytics app")
	}
	return json.data
}

export async function deleteAnalyticsApp(appId: string): Promise<void> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/apps/${encodeURIComponent(appId)}`, {
		method: "DELETE",
	})
	if (!res.ok) throw new Error("Failed to delete analytics app")
}

export async function sendCustomAnalyticsEvent(payload: {
	eventName: string
	category?: string
	platform?: string
	userId?: string
	agentId?: string
	value?: number
	durationMs?: number
	params?: Record<string, unknown>
	apiKey?: string
}): Promise<{ appId: string; accepted: number }> {
	const headers: Record<string, string> = { "Content-Type": "application/json" }
	if (payload.apiKey) {
		headers["x-analytics-key"] = payload.apiKey
	}
	const { apiKey: _unused, ...body } = payload
	const res = await fetch(`${API_BASE_URL}/api/analytics/collect`, {
		method: "POST",
		headers,
		body: JSON.stringify(body),
	})
	const json: ApiResponse<{ appId: string; accepted: number }> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to send custom analytics event")
	}
	return json.data
}

export async function triggerTestAnalytics(): Promise<{ emitted: number }> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/test`, {
		method: "POST",
	})
	const json: ApiResponse<{ emitted: number }> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to emit test analytics events")
	}
	return json.data
}

export async function clearAnalyticsEvents(
	scope: "older_than_30d" | "all" | "app",
	appId?: string,
): Promise<{ deletedEvents: number; deletedUsers: number }> {
	const res = await fetch(`${API_BASE_URL}/api/analytics/clear`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ scope, appId }),
	})
	const json: ApiResponse<{ deletedEvents: number; deletedUsers: number }> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to clear analytics events")
	}
	return json.data
}

export function getAnalyticsExportUrl(
	format: "json" | "csv",
	filters?: AnalyticsFilterParams,
): string {
	const qs = buildAnalyticsQuery(filters)
	const sep = qs ? "&" : "?"
	return `${API_BASE_URL}/api/analytics/export${qs}${sep}format=${format}`
}

// ── Live Chat Console & WhatsApp Action APIs ──

export async function fetchAgentChats(agentId: string): Promise<ChatSummary[]> {
	const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}/chats`)
	const json: ApiResponse<ChatSummary[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch chats")
	}
	return json.data
}

export async function fetchChatMessages(
	agentId: string,
	jid: string,
): Promise<ChatMessage[]> {
	const res = await fetch(
		`${API_BASE_URL}/api/agents/${agentId}/chats/${encodeURIComponent(jid)}/messages`,
	)
	const json: ApiResponse<ChatMessage[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch messages")
	}
	return json.data
}

export async function sendAgentMessage(
	agentId: string,
	payload: SendMessagePayload,
): Promise<{ messageId?: string }> {
	const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}/messages`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	})
	const json: ApiResponse<{ messageId?: string }> = await res.json()
	if (!res.ok || !json.success) {
		throw new Error(json.message || "Failed to send message")
	}
	return json.data || {}
}

export async function performMessageAction(
	agentId: string,
	msgId: string,
	payload: MessageActionPayload,
): Promise<ChatMessage> {
	const res = await fetch(
		`${API_BASE_URL}/api/agents/${agentId}/messages/${encodeURIComponent(msgId)}/action`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		},
	)
	const json: ApiResponse<ChatMessage> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to perform message action")
	}
	return json.data
}

export async function modifyAgentChat(
	agentId: string,
	jid: string,
	payload: ChatModifyPayload,
): Promise<ChatSummary> {
	const res = await fetch(
		`${API_BASE_URL}/api/agents/${agentId}/chats/${encodeURIComponent(jid)}`,
		{
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		},
	)
	const json: ApiResponse<ChatSummary> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to update chat state")
	}
	return json.data
}

export function getMessageMediaUrl(
	agentId: string,
	msgId: string,
	jid?: string,
): string {
	const qs = jid ? `?jid=${encodeURIComponent(jid)}` : ""
	return `${API_BASE_URL}/api/agents/${agentId}/messages/${encodeURIComponent(msgId)}/media${qs}`
}

// ── Downloader Cookie Management APIs ──
export async function fetchCookies(): Promise<CookieSummary[]> {
	const res = await fetch(`${API_BASE_URL}/api/cookies`)
	if (!res.ok) throw new Error("Failed to fetch cookie files")
	const json: ApiResponse<CookieSummary[]> = await res.json()
	if (!json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch cookie files")
	}
	return json.data
}

export async function fetchCookieDetail(platform: string): Promise<CookieDetail> {
	const res = await fetch(
		`${API_BASE_URL}/api/cookies/${encodeURIComponent(platform)}`,
	)
	const json: ApiResponse<CookieDetail> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load cookie file")
	}
	return json.data
}

export async function createCookieFile(payload: {
	platform: string
	content: string
	overwrite?: boolean
}): Promise<CookieDetail> {
	const res = await fetch(`${API_BASE_URL}/api/cookies`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	})
	const json: ApiResponse<CookieDetail> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to create cookie file")
	}
	return json.data
}

export async function updateCookieFile(
	platform: string,
	payload: { content: string; newPlatform?: string },
): Promise<CookieDetail> {
	const res = await fetch(
		`${API_BASE_URL}/api/cookies/${encodeURIComponent(platform)}`,
		{
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		},
	)
	const json: ApiResponse<CookieDetail> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to update cookie file")
	}
	return json.data
}

export async function deleteCookieFile(
	platform: string,
): Promise<{ platform: string; fileName: string }> {
	const res = await fetch(
		`${API_BASE_URL}/api/cookies/${encodeURIComponent(platform)}`,
		{ method: "DELETE" },
	)
	const json: ApiResponse<{ platform: string; fileName: string }> =
		await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to delete cookie file")
	}
	return json.data
}

// ── On-Device Local AI & Android Container System APIs ──

export async function fetchSystemVersion(): Promise<SystemVersionSnapshot> {
	const res = await fetch(`${API_BASE_URL}/api/system/version`)
	const json: ApiResponse<SystemVersionSnapshot> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch system version")
	}
	return json.data
}

export async function summarizeAgentChat(
	agentId: string,
	jid: string,
	limit?: number,
): Promise<ChatUnreadSummaryResult> {
	const res = await fetch(
		`${API_BASE_URL}/api/agents/${agentId}/chats/${encodeURIComponent(jid)}/summarize`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(limit ? { limit } : {}),
		},
	)
	const json: ApiResponse<ChatUnreadSummaryResult> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(
			json.message || "Failed to summarize chat with local AI engine",
		)
	}
	return json.data
}

export async function triageCrashIssue(
	issueId: number,
): Promise<CrashTriageResult> {
	const res = await fetch(
		`${API_BASE_URL}/api/crashlytics/issues/${issueId}/triage`,
		{
			method: "POST",
		},
	)
	const json: ApiResponse<CrashTriageResult> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(
			json.message || "Failed to analyze crash issue with local AI engine",
		)
	}
	return json.data
}

export async function listAiProviders(): Promise<AiProviderItem[]> {
	const res = await fetch(`${API_BASE_URL}/api/ai/providers`)
	const json: ApiResponse<AiProviderItem[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load AI providers")
	}
	return json.data
}

export async function saveAiProvider(
	id: string,
	payload: {
		providerType?: AiProviderType
		displayName?: string
		baseUrl?: string | null
		apiKey?: string | null
		clearApiKey?: boolean
		enabled?: boolean
		priority?: number
		selectedModel?: string | null
		fallbackModel?: string | null
		supportsVision?: boolean
		supportsAudio?: boolean
		allowPrivateUrl?: boolean
	},
): Promise<AiProviderItem> {
	const res = await fetch(
		`${API_BASE_URL}/api/ai/providers/${encodeURIComponent(id)}`,
		{
			method: "PUT",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		},
	)
	const json: ApiResponse<AiProviderItem> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to save AI provider")
	}
	return json.data
}

export async function createCustomAiProvider(payload: {
	displayName: string
	baseUrl: string
	apiKey?: string | null
	selectedModel?: string | null
	supportsVision?: boolean
	supportsAudio?: boolean
	allowPrivateUrl?: boolean
	priority?: number
}): Promise<AiProviderItem> {
	const res = await fetch(`${API_BASE_URL}/api/ai/providers/custom`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	})
	const json: ApiResponse<AiProviderItem> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to add custom AI provider")
	}
	return json.data
}

export async function deleteAiProvider(id: string): Promise<void> {
	const res = await fetch(
		`${API_BASE_URL}/api/ai/providers/${encodeURIComponent(id)}`,
		{ method: "DELETE" },
	)
	const json: ApiResponse<unknown> = await res.json()
	if (!res.ok || !json.success) {
		throw new Error(json.message || "Failed to remove AI provider")
	}
}

export async function fetchAiProviderModels(
	id: string,
	overrides?: {
		apiKey?: string
		baseUrl?: string
		providerType?: AiProviderType
		allowPrivateUrl?: boolean
	},
): Promise<AiModelInfo[]> {
	const res = await fetch(
		`${API_BASE_URL}/api/ai/providers/${encodeURIComponent(id)}/models`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(overrides ?? {}),
		},
	)
	const json: ApiResponse<AiModelInfo[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to fetch models")
	}
	return json.data
}

export async function testAiProvider(
	id: string,
	payload: {
		mode: "quick" | "quality" | "custom"
		model?: string
		customPrompt?: string
		apiKey?: string
		baseUrl?: string
		allowPrivateUrl?: boolean
	},
): Promise<AiQualityReport> {
	const res = await fetch(
		`${API_BASE_URL}/api/ai/providers/${encodeURIComponent(id)}/test`,
		{
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
		},
	)
	const json: ApiResponse<AiQualityReport> = await res.json()
	if (!json.data) {
		throw new Error(json.message || "Failed to test AI provider")
	}
	return json.data
}

export async function compareAiProviders(payload: {
	targets: Array<{ providerId: string; model?: string }>
	prompt: string
	systemInstruction?: string
}): Promise<AiCompareEntry[]> {
	const res = await fetch(`${API_BASE_URL}/api/ai/compare`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	})
	const json: ApiResponse<AiCompareEntry[]> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to compare AI providers")
	}
	return json.data
}

export async function getAiRoutingSettings(): Promise<AiRoutingSettings> {
	const res = await fetch(`${API_BASE_URL}/api/ai/routing`)
	const json: ApiResponse<AiRoutingSettings> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to load AI routing settings")
	}
	return json.data
}

export async function saveAiRoutingSettings(
	payload: Partial<AiRoutingSettings>,
): Promise<AiRoutingSettings> {
	const res = await fetch(`${API_BASE_URL}/api/ai/routing`, {
		method: "PUT",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	})
	const json: ApiResponse<AiRoutingSettings> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Failed to save AI routing settings")
	}
	return json.data
}

export async function sendAiPlaygroundChat(payload: {
	providerId: string
	model?: string
	mode: AiPlaygroundMode
	customSystemPrompt?: string
	temperature?: number
	messages: Array<{ role: "user" | "assistant"; content: string }>
}): Promise<{
	reply: string
	rawText: string
	providerId: string
	model: string
	latencyMs: number
	speedTier: "fast" | "normal" | "slow"
	finishReason: string | null
	promptTokens?: number
	completionTokens?: number
	mood?: string
	action?: { command: string; args: string[] } | null
}> {
	const res = await fetch(`${API_BASE_URL}/api/ai/playground`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(payload),
	})
	const json: ApiResponse<{
		reply: string
		rawText: string
		providerId: string
		model: string
		latencyMs: number
		speedTier: "fast" | "normal" | "slow"
		finishReason: string | null
		promptTokens?: number
		completionTokens?: number
		mood?: string
		action?: { command: string; args: string[] } | null
	}> = await res.json()
	if (!res.ok || !json.success || !json.data) {
		throw new Error(json.message || "Playground request failed")
	}
	return json.data
}


