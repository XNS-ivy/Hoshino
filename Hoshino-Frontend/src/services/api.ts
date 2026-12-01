import type {
	Agent,
	ApiResponse,
	CrashIssue,
	CrashIssueDetail,
	CrashPlatform,
	CrashSeverity,
	CrashStatus,
	CrashlyticsSummary,
	DatabaseCleanResult,
	DatabaseSettings,
	DatabaseStats,
	DatabaseVacuumResult,
	FlushLogsResult,
	LogStats,
	MigrateAgentRequest,
	MigrateAgentResult,
	MigrationPreview,
} from "../types"

export const API_BASE_URL =
	typeof window !== "undefined"
		? `${window.location.protocol}//${window.location.hostname}:3040`
		: "http://localhost:3040"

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


