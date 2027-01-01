export type AgentStatus =
	| "connecting"
	| "connected"
	| "disconnected"
	| "qr_code"
	| "pairing_code"

export interface Agent {
	agentId: string
	name: string
	phoneNumber?: string
	status: AgentStatus
	pairingCode?: string
	qrCode?: string
	createdAt?: string
	updatedAt?: string
}

export interface ApiResponse<T> {
	success: boolean
	data?: T
	message?: string
}

export type MessageType =
	| "text"
	| "image"
	| "video"
	| "audio"
	| "sticker"
	| "document"
	| "location"
	| "contact"
	| "reaction"
	| "poll"
	| "event"
	| "other"

export interface ChatMessage {
	id: string
	agentId: string
	jid: string
	fromMe: boolean
	sender?: string | null
	pushName?: string | null
	messageType: MessageType
	content: Record<string, unknown>
	status: "sending" | "sent" | "delivered" | "read" | "received" | "failed"
	timestamp: string
}

export interface ChatSummary {
	agentId: string
	jid: string
	name?: string | null
	unreadCount: number
	isArchived?: boolean
	isPinned?: boolean
	pinnedAt?: string | null
	muteUntil?: number | null
	lastMessageAt: string
	createdAt?: string
	updatedAt?: string
}

export type ComposerMessageType =
	| "text"
	| "image"
	| "video"
	| "document"
	| "sticker"
	| "audio"
	| "location"
	| "contact"
	| "poll"

export interface SendMessagePayload {
	recipient: string
	type: ComposerMessageType
	text?: string
	mediaUrl?: string
	mediaBase64?: string
	fileName?: string
	mimetype?: string
	ptt?: boolean
	gifPlayback?: boolean
	packname?: string
	publisher?: string
	quotedMsgId?: string
	location?: {
		degreesLatitude: number
		degreesLongitude: number
		name?: string
		address?: string
	}
	contact?: {
		displayName: string
		phoneNumber: string
		vcard?: string
	}
	poll?: {
		name: string
		options: string[]
		selectableCount?: number
	}
}

export interface MessageActionPayload {
	action: "react" | "edit" | "delete" | "pin" | "unpin"
	jid: string
	emoji?: string
	text?: string
	duration?: "24h" | "7d" | "30d"
}

export interface ChatModifyPayload {
	archive?: boolean
	pin?: boolean
	muteDurationMs?: number | null
	markRead?: boolean
}

export interface WSEvent {
	type:
		| "message_new"
		| "message_update"
		| "chat_update"
		| "status_change"
		| "qr_update"
		| "qr_code"
		| "pairing_code"
	agentId: string
	payload: unknown
}

export interface SenseiProfileItem {
	agentId: string
	userJid: string
	pushName?: string
	pyroxenes: number
	sparkPoints: number
	totalPulls: number
	totalStudents?: number
	totalBonds?: number
	highestBondLevel?: number
	lastDaily?: string | null
	createdAt?: string
	updatedAt?: string
}

export interface SenseiStudentItem {
	agentId: string
	userJid: string
	studentId: number
	studentName: string
	starGrade: number
	count: number
	firstObtainedAt: string
}

export interface SenseiBondItem {
	agentId: string
	userJid: string
	studentId: number
	studentName: string
	bondLevel: number
	bondExp: number
	totalTalks: number
	lastTalk: string
}

export interface ElephSummaryItem {
	studentId: number
	studentName: string
	starGrade: number
	count: number
	duplicateCount: number
	elephCount: number
	pyroxeneValue: number
}

export interface ElephSummary {
	totalDuplicates: number
	totalEleph: number
	totalPyroxenes: number
	studentsWithEleph: ElephSummaryItem[]
	breakdown: {
		threeStar: { duplicates: number; eleph: number; pyroxenes: number }
		twoStar: { duplicates: number; eleph: number; pyroxenes: number }
		oneStar: { duplicates: number; eleph: number; pyroxenes: number }
	}
}

export interface ClaimElephResult {
	success: boolean
	claimedStudents: number
	claimedDuplicates: number
	claimedEleph: number
	pyroxenesGained: number
}


export interface AgentGeneralSettings {
	prefix: string
	welcomeMessage?: string | null
	goodbyeMessage?: string | null
	autoRead: boolean
	typingIndicator: boolean
	interactiveButtonsEnabled?: boolean
	panelUpdateMode?: "hybrid" | "new"
	cooldownEnabled?: boolean
	cooldownWindowMinutes?: number
	cooldownQuota?: number
	cooldownWarningThreshold?: number
	cooldownBlacklistThreshold?: number
	antiCallEnabled?: boolean
	antiCallAutoBlacklist?: boolean
	autoReadStatus?: boolean
	autoReactStatusEmoji?: string | null
	aiAutoReplyEnabled?: boolean
	aiAutoReplyDmEnabled?: boolean
	aiReplyMode?: "concise" | "normal"
	aiReactionStickerEnabled?: boolean
	aiSplitMessagesEnabled?: boolean
	aiCooldownSeconds?: number
	aiTimezone?: string
}

export interface AgentBlueArchiveSettings {
	agentId: string
	gacha3StarRate: number
	gacha2StarRate: number
	gacha1StarRate: number
	gachaSingleCost: number
	gachaTenCost: number
	sparkCost: number
	dailyPyroxenes: number
	dailyCredits: number
	dailyResetHour: number
	dailyRaidTickets: number
	dailyBountyTickets: number
	duelEnabled: boolean
	duelMinBet: number
	duelMaxBet: number
	duelFeePercent: number
	raidTicketsMax: number
	bountyTicketsMax: number
	raidCreditMultiplier: number
	bountyDropMultiplier: number
	bondXpMultiplier: number
	relationshipRewardPyroxenes: number
	birthdayRewardPyroxenes?: number
	createdAt?: string
	updatedAt?: string
}

export interface GroupCommandItem {
	name: string
	aliases: string[]
	category: string
	description?: string
	access: string
	needAdminRegisterThisCommand: boolean
	globalStatus: "enabled" | "disabled"
	status: "enabled" | "disabled"
	isCustomized: boolean
}

export interface DatabaseSettings {
	id: string
	autoPruneEnabled: boolean
	retentionDays: number
	maxMessagesPerChat: number
	cleanMediaBloat: boolean
	autoCleanLogsEnabled?: boolean
	logRetentionDays?: number
	autoPruneAnalyticsEnabled?: boolean
	analyticsRetentionDays?: number
	lastPrunedAt: string | null
	updatedAt: string
}

export interface TableStat {
	tableSchema: string
	tableName: string
	totalSize: string
	tableSize: string
	indexSize: string
	rowCount: number
	rawSize: number
}

export interface LogFileInfo {
	filename: string
	filePath: string
	date: string
	sizeBytes: number
	size: string
	modifiedAt: string
	isCurrent: boolean
}

export interface LogStats {
	totalFiles: number
	totalSizeBytes: number
	totalSize: string
	logDirs: string[]
	files: LogFileInfo[]
}

export interface FlushLogsResult {
	deletedFiles: number
	freedBytes: number
	freedSize: string
	remainingFiles: number
}

export interface DatabaseStats {
	databaseName: string
	totalSize: string
	totalSizeBytes: number
	messagesCount: number
	chatsCount: number
	authKeysCount: number
	mediaBloatCount: number
	tables: TableStat[]
	settings: DatabaseSettings
	logsStats?: LogStats
}

export interface DatabaseCleanResult {
	deletedMessages: number
	strippedMedia: number
	remainingMessages: number
	durationMs: number
}

export interface DatabaseVacuumResult {
	success: boolean
	durationMs: number
	message: string
}

export type MigrationConflictMode = "overwrite" | "merge"
export type MigrationTransferMode = "copy" | "move"

export interface MigrationCategories {
	settings: boolean
	blueArchive: boolean
	chats: boolean
}

export interface MigrationCategoryCounts {
	settings: {
		agentConfig: number
		blueArchiveSettings: number
		owners: number
		blacklists: number
		autodeletes: number
		groupSettings: number
		commandToggles: number
		groupCommands: number
		total: number
	}
	blueArchive: {
		profiles: number
		students: number
		inventory: number
		raidRecords: number
		bonds: number
		total: number
	}
	chats: {
		chats: number
		messages: number
		total: number
	}
	totalRows: number
}

export interface MigrationPreview {
	sourceAgent: {
		agentId: string
		name: string
		status: string
		counts: MigrationCategoryCounts
	}
	targetAgent: {
		agentId: string
		name: string
		status: string
		counts: MigrationCategoryCounts
	}
}

export interface MigrateAgentRequest {
	sourceAgentId: string
	targetAgentId: string
	categories: MigrationCategories
	conflictMode: MigrationConflictMode
	transferMode: MigrationTransferMode
	deleteSourceAgent?: boolean
}

export interface MigrateAgentResult {
	sourceAgentId: string
	targetAgentId: string
	conflictMode: MigrationConflictMode
	transferMode: MigrationTransferMode
	deletedSourceAgent: boolean
	durationMs: number
	migratedCounts: Record<string, number>
	totalRowsMigrated: number
}

// ── Self-Hosted Crashlytics Types ──
export type CrashPlatform = "backend" | "frontend" | "http" | "socket" | "command"
export type CrashSeverity = "fatal" | "error" | "warning"
export type CrashStatus = "open" | "resolved" | "ignored"

export interface CrashBreadcrumb {
	timestamp: string
	level: string
	source: string
	message: string
}

export interface CrashIssue {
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

export interface CrashEvent {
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

export interface CrashIssueDetail {
	issue: CrashIssue
	events: CrashEvent[]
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

// ── Self-Hosted Analytics (Firebase Analytics Alternative) Types ──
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

export interface AnalyticsFilterParams {
	range?: AnalyticsRange
	appId?: string
	agentId?: string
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

export interface CookieSummary {
	platform: string
	fileName: string
	sizeBytes: number
	cookieCount: number
	domains: string[]
	updatedAt: string
}

export interface CookieDetail extends CookieSummary {
	content: string
}

export interface LocalLlmHealth {
	available: boolean
	endpoint: string
	model: string
	latencyMs: number
	reason?: string
}

export interface SystemVersionSnapshot {
	service: "hoshino-backend"
	bundleVersion: string
	minNativeVersion: number
	activeSlot: string
	containerMode: boolean
	runtime: string
	frontendBundled: boolean
	dbConnected: boolean
	uptimeSec: number
	localLlm: LocalLlmHealth
}

export interface ChatUnreadSummaryResult {
	summary: string
	keyTopics: string[]
	actionItems: string[]
	analyzedCount: number
	unreadCount: number
	model: string
	durationMs: number
	privacyNotice: string
}

export interface CrashTriageResult {
	rootCause: string
	impactedModule: string
	severityAssessment: string
	suggestedFix: string
	confidence: "high" | "medium" | "low"
	model: string
	durationMs: number
	privacyNotice: string
}

export interface HoshinoAndroidBridge {
	getContainerStatusJson?: () => string
	getBackendBaseUrl?: () => string
	requestStartContainer?: () => void
	requestStopContainer?: () => void
	logFromWeb?: (level: string, message: string) => void
}

declare global {
	interface Window {
		HoshinoAndroid?: HoshinoAndroidBridge
	}
}

export type AiProviderType =
	| "gemini"
	| "openai"
	| "anthropic"
	| "openrouter"
	| "groq"
	| "deepseek"
	| "local_llm"
	| "custom"

export type AiTestStatus = "pass" | "warn" | "fail"
export type AiSpeedTier = "fast" | "normal" | "slow"

export interface AiModelInfo {
	id: string
	name: string
	contextLength?: number
	supportsVision: boolean
	supportsAudio: boolean
	supportsReasoning: boolean
	isFree?: boolean
	description?: string
}

export interface AiQualityCheckItem {
	id: string
	label: string
	status: AiTestStatus
	latencyMs: number
	detail: string
	preview?: string
}

export interface AiQualityReport {
	mode: "quick" | "quality" | "custom"
	providerId: string
	model: string
	status: AiTestStatus
	score: number
	speedTier: AiSpeedTier
	latencyMs: number
	finishReason: string | null
	promptTokens?: number
	completionTokens?: number
	checks: AiQualityCheckItem[]
	previewText: string
	error?: string
	testedAt: string
}

export interface AiProviderItem {
	id: string
	providerType: AiProviderType
	displayName: string
	baseUrl: string | null
	defaultBaseUrl: string | null
	envVarName: string | null
	configured: boolean
	keySource: "db" | "env" | "none"
	keyHint: string | null
	requiresApiKey: boolean
	enabled: boolean
	priority: number
	selectedModel: string | null
	fallbackModel: string | null
	supportsVision: boolean
	supportsAudio: boolean
	allowPrivateUrl: boolean
	isCustom: boolean
	lastModelsCache: AiModelInfo[]
	lastModelsFetchedAt: string | null
	lastTestStatus: AiTestStatus | null
	lastTestLatencyMs: number | null
	lastTestSummary: AiQualityReport | null
	lastTestedAt: string | null
}

export interface AiRoutingSettings {
	scopeId: string
	chatProviderId: string | null
	chatModel: string | null
	visionProviderId: string | null
	visionModel: string | null
	audioProviderId: string | null
	audioModel: string | null
	utilityProviderId: string | null
	utilityModel: string | null
	updatedAt?: string | null
}

export interface AiCompareEntry {
	providerId: string
	displayName: string
	model: string
	status: AiTestStatus
	speedTier: AiSpeedTier
	latencyMs: number
	finishReason: string | null
	promptTokens?: number
	completionTokens?: number
	text: string
	error?: string
}

export type AiPlaygroundMode =
	| "hoshino_concise"
	| "hoshino_normal"
	| "general"
	| "custom"

export interface AiPlaygroundTurn {
	role: "user" | "assistant"
	content: string
	meta?: {
		providerId: string
		model: string
		latencyMs: number
		speedTier: AiSpeedTier
		finishReason: string | null
		promptTokens?: number
		completionTokens?: number
		mood?: string
		action?: { command: string; args: string[] } | null
	}
	error?: boolean
}




