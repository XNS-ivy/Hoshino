import React, { useCallback, useEffect, useMemo, useState } from "react"
import {
	ArrowLeft,
	BarChart3,
	Code2,
	Download,
	FlaskConical,
	Maximize2,
	Radio,
	RefreshCw,
	Terminal,
	Trash2,
	Users,
	X,
} from "lucide-react"
import {
	clearAnalyticsEvents,
	fetchAgents,
	fetchAnalyticsApps,
	fetchAnalyticsBlueArchive,
	fetchAnalyticsCommands,
	fetchAnalyticsEvents,
	fetchAnalyticsHttp,
	fetchAnalyticsOverview,
	fetchAnalyticsRealtime,
	fetchAnalyticsUsers,
	getAnalyticsExportUrl,
	triggerTestAnalytics,
} from "../../services/api"
import type {
	Agent,
	AnalyticsAppRecord,
	AnalyticsBlueArchiveStats,
	AnalyticsCommandStats,
	AnalyticsEventSummary,
	AnalyticsFilterParams,
	AnalyticsHttpStats,
	AnalyticsOverview,
	AnalyticsPlatform,
	AnalyticsRange,
	AnalyticsRealtime,
	AnalyticsUsersRetention,
} from "../../types"
import { AnalyticsEventsCommandsTab } from "./AnalyticsEventsCommandsTab"
import { AnalyticsOverviewTab } from "./AnalyticsOverviewTab"
import { AnalyticsRealtimeTab } from "./AnalyticsRealtimeTab"
import { AnalyticsSdkTab } from "./AnalyticsSdkTab"
import { AnalyticsUsersRetentionTab } from "./AnalyticsUsersRetentionTab"

type AnalyticsTab = "overview" | "realtime" | "events" | "users" | "sdk"

interface AnalyticsDashboardProps {
	mode: "modal" | "page"
	onClose?: () => void
	onExpandFullPage?: () => void
	onBackToHome?: () => void
	onRealtimeCountChanged?: (activeUsers30m: number) => void
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
	mode,
	onClose,
	onExpandFullPage,
	onBackToHome,
	onRealtimeCountChanged,
}) => {
	const [activeTab, setActiveTab] = useState<AnalyticsTab>("overview")
	const [range, setRange] = useState<AnalyticsRange>("7d")
	const [agentId, setAgentId] = useState<string>("all")
	const [platform, setPlatform] = useState<AnalyticsPlatform | "all">("all")
	const [appId, setAppId] = useState<string>("all")

	const [agents, setAgents] = useState<Agent[]>([])
	const [apps, setApps] = useState<AnalyticsAppRecord[]>([])
	const [overview, setOverview] = useState<AnalyticsOverview | null>(null)
	const [realtime, setRealtime] = useState<AnalyticsRealtime | null>(null)
	const [events, setEvents] = useState<AnalyticsEventSummary[]>([])
	const [commands, setCommands] = useState<AnalyticsCommandStats | null>(null)
	const [blueArchive, setBlueArchive] = useState<AnalyticsBlueArchiveStats | null>(null)
	const [users, setUsers] = useState<AnalyticsUsersRetention | null>(null)
	const [httpStats, setHttpStats] = useState<AnalyticsHttpStats | null>(null)

	const [loading, setLoading] = useState(true)
	const [actionBusy, setActionBusy] = useState<string | null>(null)
	const [realtimeAutoRefresh, setRealtimeAutoRefresh] = useState(true)
	const [toast, setToast] = useState<{
		type: "success" | "error"
		message: string
	} | null>(null)

	const showToast = useCallback((type: "success" | "error", message: string) => {
		setToast({ type, message })
		setTimeout(() => setToast(null), 3500)
	}, [])

	const filters = useMemo<AnalyticsFilterParams>(
		() => ({
			range,
			agentId,
			platform,
			appId,
		}),
		[range, agentId, platform, appId],
	)

	const loadAppsAndAgents = useCallback(async () => {
		try {
			const [agList, appList] = await Promise.all([
				fetchAgents().catch(() => [] as Agent[]),
				fetchAnalyticsApps().catch(() => [] as AnalyticsAppRecord[]),
			])
			setAgents(agList)
			setApps(appList)
		} catch {
			// Ignore metadata load errors
		}
	}, [])

	const loadTabData = useCallback(
		async (silent = false) => {
			if (!silent) setLoading(true)
			try {
				if (activeTab === "overview") {
					const ov = await fetchAnalyticsOverview(filters)
					setOverview(ov)
					onRealtimeCountChanged?.(ov.realtimeActiveUsers30m)
				} else if (activeTab === "realtime") {
					const rt = await fetchAnalyticsRealtime(filters)
					setRealtime(rt)
					onRealtimeCountChanged?.(rt.activeUsers30m)
				} else if (activeTab === "events") {
					const [evList, cmdStats, http] = await Promise.all([
						fetchAnalyticsEvents(filters),
						fetchAnalyticsCommands(filters),
						fetchAnalyticsHttp(filters),
					])
					setEvents(evList)
					setCommands(cmdStats)
					setHttpStats(http)
				} else if (activeTab === "users") {
					const [usr, ba] = await Promise.all([
						fetchAnalyticsUsers(filters),
						fetchAnalyticsBlueArchive(filters),
					])
					setUsers(usr)
					setBlueArchive(ba)
				} else if (activeTab === "sdk") {
					const appList = await fetchAnalyticsApps()
					setApps(appList)
				}
			} catch (err) {
				if (!silent) {
					showToast(
						"error",
						err instanceof Error ? err.message : "Failed to load analytics data",
					)
				}
			} finally {
				if (!silent) setLoading(false)
			}
		},
		[activeTab, filters, onRealtimeCountChanged, showToast],
	)

	useEffect(() => {
		let cancelled = false
		const run = async () => {
			if (!cancelled) await loadAppsAndAgents()
		}
		void run()
		return () => {
			cancelled = true
		}
	}, [loadAppsAndAgents])

	useEffect(() => {
		let cancelled = false
		const run = async () => {
			if (!cancelled) await loadTabData(false)
		}
		void run()
		return () => {
			cancelled = true
		}
	}, [loadTabData])

	// Live 5s polling when on the Realtime tab
	useEffect(() => {
		if (activeTab !== "realtime" || !realtimeAutoRefresh) return
		const timer = setInterval(() => {
			void loadTabData(true)
		}, 5000)
		return () => clearInterval(timer)
	}, [activeTab, realtimeAutoRefresh, loadTabData])

	const handleTestEvents = async () => {
		setActionBusy("test")
		try {
			const res = await triggerTestAnalytics()
			showToast("success", `Emitted ${res.emitted} simulated events into Hoshino Analytics`)
			await Promise.all([loadTabData(false), loadAppsAndAgents()])
		} catch (err) {
			showToast("error", err instanceof Error ? err.message : String(err))
		} finally {
			setActionBusy(null)
		}
	}

	const handlePurge = async () => {
		if (
			!confirm(
				"Purge ALL self-hosted analytics events and user profiles from PostgreSQL? This cannot be undone.",
			)
		) {
			return
		}
		setActionBusy("purge")
		try {
			const res = await clearAnalyticsEvents("all")
			showToast(
				"success",
				`Purged ${res.deletedEvents} event(s) and ${res.deletedUsers} user profile(s)`,
			)
			await Promise.all([loadTabData(false), loadAppsAndAgents()])
		} catch (err) {
			showToast("error", err instanceof Error ? err.message : String(err))
		} finally {
			setActionBusy(null)
		}
	}

	const tabs: Array<{ id: AnalyticsTab; label: string; icon: React.ReactNode }> = [
		{ id: "overview", label: "Overview", icon: <BarChart3 size={14} /> },
		{ id: "realtime", label: "Realtime (30m)", icon: <Radio size={14} color="#34d399" /> },
		{ id: "events", label: "Events, Commands & API", icon: <Terminal size={14} /> },
		{ id: "users", label: "Users, Retention & BA", icon: <Users size={14} /> },
		{ id: "sdk", label: "Measurement SDK & Keys", icon: <Code2 size={14} /> },
	]

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				height: "100%",
				minHeight: 0,
				gap: "14px",
			}}
		>
			{/* Header */}
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					gap: "12px",
					paddingBottom: "14px",
					borderBottom: "1px solid var(--border-color)",
					flexWrap: "wrap",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
					{mode === "page" && onBackToHome && (
						<button
							type="button"
							onClick={onBackToHome}
							className="secondary-btn"
							style={{ padding: "7px 10px", fontSize: "0.78rem" }}
						>
							<ArrowLeft size={14} />
							Back
						</button>
					)}
					<div
						style={{
							width: "40px",
							height: "40px",
							borderRadius: "10px",
							background: "rgba(0, 242, 254, 0.14)",
							border: "1px solid rgba(0, 242, 254, 0.35)",
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<BarChart3 size={20} color="#00f2fe" />
					</div>
					<div>
						<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
							<h3 style={{ fontSize: "1.18rem", fontWeight: 700 }}>Hoshino Analytics</h3>
							<span
								style={{
									fontSize: "0.7rem",
									padding: "2px 8px",
									borderRadius: "999px",
									background: "rgba(16, 185, 129, 0.14)",
									border: "1px solid rgba(16, 185, 129, 0.35)",
									color: "#34d399",
									fontWeight: 600,
								}}
							>
								Self-Hosted • Firebase-Style
							</span>
						</div>
						<p style={{ fontSize: "0.79rem", color: "var(--text-muted)" }}>
							WhatsApp Bot, Command Latency, Blue Archive Economy, Web Console, HTTP API & Measurement Protocol
						</p>
					</div>
				</div>

				<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
					<button
						type="button"
						onClick={() => void handleTestEvents()}
						disabled={actionBusy !== null}
						className="secondary-btn"
						style={{ fontSize: "0.76rem", padding: "6px 10px" }}
						title="Emit safe simulated events across platforms"
					>
						<FlaskConical size={14} color="#fbbf24" />
						Test Event
					</button>
					<a
						href={getAnalyticsExportUrl("csv", filters)}
						download
						className="secondary-btn"
						style={{ fontSize: "0.76rem", padding: "6px 10px", textDecoration: "none" }}
						title="Export filtered events as CSV"
					>
						<Download size={14} color="#38bdf8" />
						CSV
					</a>
					<a
						href={getAnalyticsExportUrl("json", filters)}
						download
						className="secondary-btn"
						style={{ fontSize: "0.76rem", padding: "6px 10px", textDecoration: "none" }}
						title="Export filtered events as JSON"
					>
						<Download size={14} color="#c084fc" />
						JSON
					</a>
					<button
						type="button"
						onClick={() => void handlePurge()}
						disabled={actionBusy !== null}
						className="danger-btn"
						style={{ fontSize: "0.76rem", padding: "6px 10px" }}
					>
						<Trash2 size={14} />
						Purge
					</button>
					<button
						type="button"
						onClick={() => void loadTabData(false)}
						disabled={loading}
						className="secondary-btn"
						style={{ fontSize: "0.76rem", padding: "6px 10px" }}
					>
						<RefreshCw size={14} className={loading ? "spin" : ""} />
						Refresh
					</button>
					{mode === "modal" && onExpandFullPage && (
						<button
							type="button"
							onClick={onExpandFullPage}
							className="secondary-btn"
							style={{ fontSize: "0.76rem", padding: "6px 10px" }}
							title="Open full page /analytics"
						>
							<Maximize2 size={14} color="#00f2fe" />
							Full Page
						</button>
					)}
					{mode === "modal" && onClose && (
						<button
							type="button"
							onClick={onClose}
							style={{
								background: "none",
								border: "none",
								color: "var(--text-muted)",
								cursor: "pointer",
								padding: "4px",
							}}
						>
							<X size={20} />
						</button>
					)}
				</div>
			</div>

			{/* Toast */}
			{toast && (
				<div
					style={{
						padding: "8px 14px",
						borderRadius: "8px",
						fontSize: "0.82rem",
						background:
							toast.type === "success"
								? "rgba(16, 185, 129, 0.14)"
								: "rgba(239, 68, 68, 0.14)",
						border:
							toast.type === "success"
								? "1px solid rgba(16, 185, 129, 0.35)"
								: "1px solid rgba(239, 68, 68, 0.35)",
						color: toast.type === "success" ? "#34d399" : "#fca5a5",
					}}
				>
					{toast.message}
				</div>
			)}

			{/* Tabs + Global Filter Strip */}
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					gap: "10px",
					flexWrap: "wrap",
				}}
			>
				<div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
					{tabs.map((tab) => {
						const isActive = activeTab === tab.id
						return (
							<button
								key={tab.id}
								type="button"
								onClick={() => setActiveTab(tab.id)}
								className={isActive ? "gradient-btn" : "secondary-btn"}
								style={{
									padding: "7px 12px",
									fontSize: "0.78rem",
									borderRadius: "9px",
								}}
							>
								{tab.icon}
								{tab.label}
							</button>
						)
					})}
				</div>

				{activeTab !== "sdk" && (
					<div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
						{activeTab !== "realtime" && (
							<div style={{ display: "inline-flex", background: "rgba(255,255,255,0.04)", borderRadius: "8px", padding: "2px", border: "1px solid var(--border-color)" }}>
								{(["24h", "7d", "30d", "90d"] as AnalyticsRange[]).map((r) => (
									<button
										key={r}
										type="button"
										onClick={() => setRange(r)}
										style={{
											padding: "4px 9px",
											borderRadius: "6px",
											border: "none",
											cursor: "pointer",
											fontSize: "0.73rem",
											fontWeight: 600,
											background: range === r ? "rgba(0, 242, 254, 0.2)" : "transparent",
											color: range === r ? "#00f2fe" : "var(--text-muted)",
										}}
									>
										{r.toUpperCase()}
									</button>
								))}
							</div>
						)}

						<select
							value={agentId}
							onChange={(e) => setAgentId(e.target.value)}
							style={{
								padding: "5px 9px",
								borderRadius: "8px",
								border: "1px solid var(--border-color)",
								background: "var(--bg-card)",
								color: "var(--text-main)",
								fontSize: "0.75rem",
							}}
						>
							<option value="all">All Agents</option>
							{agents.map((ag) => (
								<option key={ag.agentId} value={ag.agentId}>
									{ag.name} ({ag.agentId})
								</option>
							))}
						</select>

						<select
							value={platform}
							onChange={(e) => setPlatform(e.target.value as AnalyticsPlatform | "all")}
							style={{
								padding: "5px 9px",
								borderRadius: "8px",
								border: "1px solid var(--border-color)",
								background: "var(--bg-card)",
								color: "var(--text-main)",
								fontSize: "0.75rem",
							}}
						>
							<option value="all">All Platforms</option>
							<option value="whatsapp">WhatsApp</option>
							<option value="frontend">Web Console</option>
							<option value="http">HTTP API</option>
							<option value="backend">Backend</option>
							<option value="external">External SDK</option>
						</select>

						{apps.length > 1 && (
							<select
								value={appId}
								onChange={(e) => setAppId(e.target.value)}
								style={{
									padding: "5px 9px",
									borderRadius: "8px",
									border: "1px solid var(--border-color)",
									background: "var(--bg-card)",
									color: "var(--text-main)",
									fontSize: "0.75rem",
								}}
							>
								<option value="all">All Apps</option>
								{apps.map((a) => (
									<option key={a.appId} value={a.appId}>
										{a.name}
									</option>
								))}
							</select>
						)}
					</div>
				)}
			</div>

			{/* Active Tab Content */}
			<div style={{ flex: 1, overflowY: "auto", paddingRight: "4px", minHeight: 0 }}>
				{activeTab === "overview" && (
					<AnalyticsOverviewTab overview={overview} loading={loading} />
				)}
				{activeTab === "realtime" && (
					<AnalyticsRealtimeTab
						realtime={realtime}
						autoRefresh={realtimeAutoRefresh}
						onToggleAutoRefresh={() => setRealtimeAutoRefresh((v) => !v)}
					/>
				)}
				{activeTab === "events" && (
					<AnalyticsEventsCommandsTab
						events={events}
						commands={commands}
						httpStats={httpStats}
						filters={filters}
					/>
				)}
				{activeTab === "users" && (
					<AnalyticsUsersRetentionTab users={users} blueArchive={blueArchive} />
				)}
				{activeTab === "sdk" && (
					<AnalyticsSdkTab
						apps={apps}
						onRefreshApps={loadAppsAndAgents}
						onNotify={showToast}
					/>
				)}
			</div>
		</div>
	)
}
