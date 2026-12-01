import React, { useCallback, useEffect, useState } from "react"
import {
	Activity,
	AlertOctagon,
	AlertTriangle,
	Bug,
	CheckCircle2,
	Clock,
	Copy,
	EyeOff,
	FlaskConical,
	RefreshCw,
	RotateCcw,
	Search,
	Server,
	Terminal,
	Trash2,
	X,
} from "lucide-react"
import {
	clearCrashIssues,
	deleteCrashIssue,
	fetchCrashIssueDetail,
	fetchCrashIssues,
	fetchCrashlyticsSummary,
	triggerTestCrash,
	updateCrashIssueStatus,
} from "../../services/api"
import type {
	CrashIssue,
	CrashIssueDetail,
	CrashPlatform,
	CrashSeverity,
	CrashStatus,
	CrashlyticsSummary,
} from "../../types"

interface CrashlyticsModalProps {
	onClose: () => void
	onSummaryChanged?: (openIssues: number) => void
}

function formatRelativeTime(iso: string): string {
	const diffMs = Date.now() - new Date(iso).getTime()
	if (diffMs < 60_000) return `${Math.max(1, Math.floor(diffMs / 1000))}s ago`
	if (diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)}m ago`
	if (diffMs < 86_400_000) return `${Math.floor(diffMs / 3_600_000)}h ago`
	return `${Math.floor(diffMs / 86_400_000)}d ago`
}

const SEVERITY_STYLE: Record<
	CrashSeverity,
	{ bg: string; border: string; color: string; label: string }
> = {
	fatal: {
		bg: "rgba(239, 68, 68, 0.18)",
		border: "rgba(239, 68, 68, 0.5)",
		color: "#f87171",
		label: "FATAL",
	},
	error: {
		bg: "rgba(249, 115, 22, 0.16)",
		border: "rgba(249, 115, 22, 0.45)",
		color: "#fb923c",
		label: "ERROR",
	},
	warning: {
		bg: "rgba(245, 158, 11, 0.16)",
		border: "rgba(245, 158, 11, 0.45)",
		color: "#fbbf24",
		label: "WARN",
	},
}

const PLATFORM_COLOR: Record<CrashPlatform, string> = {
	backend: "#38bdf8",
	frontend: "#c084fc",
	http: "#34d399",
	socket: "#fbbf24",
	command: "#f472b6",
}

export const CrashlyticsModal: React.FC<CrashlyticsModalProps> = ({
	onClose,
	onSummaryChanged,
}) => {
	const [summary, setSummary] = useState<CrashlyticsSummary | null>(null)
	const [issues, setIssues] = useState<CrashIssue[]>([])
	const [selectedIssueId, setSelectedIssueId] = useState<number | null>(null)
	const [detail, setDetail] = useState<CrashIssueDetail | null>(null)
	const [selectedEventIdx, setSelectedEventIdx] = useState(0)

	const [statusFilter, setStatusFilter] = useState<CrashStatus | "all">("open")
	const [platformFilter, setPlatformFilter] = useState<CrashPlatform | "all">("all")
	const [severityFilter, setSeverityFilter] = useState<CrashSeverity | "all">("all")
	const [searchQuery, setSearchQuery] = useState("")

	const [loading, setLoading] = useState(true)
	const [detailLoading, setDetailLoading] = useState(false)
	const [actionBusy, setActionBusy] = useState<string | null>(null)
	const [copied, setCopied] = useState(false)
	const [toast, setToast] = useState<{
		type: "success" | "error"
		message: string
	} | null>(null)

	const showToast = useCallback((type: "success" | "error", message: string) => {
		setToast({ type, message })
		setTimeout(() => setToast(null), 3500)
	}, [])

	const loadData = useCallback(async () => {
		setLoading(true)
		try {
			const [sumData, listData] = await Promise.all([
				fetchCrashlyticsSummary(),
				fetchCrashIssues({
					status: statusFilter,
					platform: platformFilter,
					severity: severityFilter,
					search: searchQuery || undefined,
					limit: 100,
				}),
			])
			setSummary(sumData)
			setIssues(listData)
			onSummaryChanged?.(sumData.openIssues)

			setSelectedIssueId((prev) => {
				if (prev && listData.some((i) => i.id === prev)) return prev
				return listData[0]?.id ?? null
			})
		} catch (err) {
			showToast(
				"error",
				err instanceof Error ? err.message : "Failed to load Crashlytics data",
			)
		} finally {
			setLoading(false)
		}
	}, [statusFilter, platformFilter, severityFilter, searchQuery, onSummaryChanged, showToast])

	useEffect(() => {
		let cancelled = false
		const run = async () => {
			if (!cancelled) await loadData()
		}
		void run()
		return () => {
			cancelled = true
		}
	}, [loadData])

	useEffect(() => {
		if (!selectedIssueId) return

		let cancelled = false
		const loadDetail = async () => {
			setDetailLoading(true)
			try {
				const data = await fetchCrashIssueDetail(selectedIssueId)
				if (!cancelled) {
					setDetail(data)
					setSelectedEventIdx(0)
				}
			} catch {
				if (!cancelled) setDetail(null)
			} finally {
				if (!cancelled) setDetailLoading(false)
			}
		}

		void loadDetail()
		return () => {
			cancelled = true
		}
	}, [selectedIssueId])

	const activeDetail =
		selectedIssueId && detail?.issue.id === selectedIssueId ? detail : null
	const activeEvent = activeDetail?.events[selectedEventIdx] ?? null

	const handleStatusChange = async (issueId: number, nextStatus: CrashStatus) => {
		setActionBusy(`status-${nextStatus}`)
		try {
			await updateCrashIssueStatus(issueId, nextStatus)
			showToast("success", `Issue #${issueId} marked as ${nextStatus}`)
			await loadData()
			if (selectedIssueId === issueId) {
				const refreshed = await fetchCrashIssueDetail(issueId)
				setDetail(refreshed)
			}
		} catch (err) {
			showToast("error", err instanceof Error ? err.message : String(err))
		} finally {
			setActionBusy(null)
		}
	}

	const handleDeleteIssue = async (issueId: number) => {
		if (!confirm(`Delete crash issue #${issueId} and all its event records?`)) {
			return
		}
		setActionBusy("delete")
		try {
			await deleteCrashIssue(issueId)
			showToast("success", `Issue #${issueId} deleted`)
			setDetail(null)
			setSelectedIssueId(null)
			await loadData()
		} catch (err) {
			showToast("error", err instanceof Error ? err.message : String(err))
		} finally {
			setActionBusy(null)
		}
	}

	const handleClear = async (scope: "resolved" | "all") => {
		const msg =
			scope === "all"
				? "Purge ALL crash issues and events from PostgreSQL?"
				: "Clear all resolved crash issues?"
		if (!confirm(msg)) return

		setActionBusy(`clear-${scope}`)
		try {
			const res = await clearCrashIssues(scope)
			showToast("success", `Cleared ${res.deletedCount} crash issue(s)`)
			if (scope === "all") {
				setDetail(null)
				setSelectedIssueId(null)
			}
			await loadData()
		} catch (err) {
			showToast("error", err instanceof Error ? err.message : String(err))
		} finally {
			setActionBusy(null)
		}
	}

	const handleTriggerTest = async () => {
		setActionBusy("test")
		try {
			await triggerTestCrash()
			showToast("success", "Test crash captured by Hoshino Crashlytics!")
			if (statusFilter !== "open" && statusFilter !== "all") {
				setStatusFilter("open")
			} else {
				await loadData()
			}
		} catch (err) {
			showToast("error", err instanceof Error ? err.message : String(err))
		} finally {
			setActionBusy(null)
		}
	}

	const handleCopyStack = async (text: string) => {
		try {
			await navigator.clipboard.writeText(text)
			setCopied(true)
			setTimeout(() => setCopied(false), 1800)
		} catch {
			// Ignore clipboard permission errors
		}
	}

	const maxTrendCount = Math.max(
		1,
		...(summary?.hourlyTrend.map((h) => h.count) ?? [1]),
	)

	return (
		<div
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose()
			}}
			style={{
				position: "fixed",
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				background: "rgba(0, 0, 0, 0.8)",
				backdropFilter: "blur(8px)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				zIndex: 120,
				padding: "20px",
			}}
		>
			<div
				className="glass-panel"
				style={{
					width: "100%",
					maxWidth: "1200px",
					height: "90vh",
					display: "flex",
					flexDirection: "column",
					padding: "24px",
					background: "var(--bg-card)",
					overflow: "hidden",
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
						<div
							style={{
								width: "40px",
								height: "40px",
								borderRadius: "10px",
								background: "rgba(239, 68, 68, 0.14)",
								border: "1px solid rgba(239, 68, 68, 0.35)",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<Bug size={20} color="#f87171" />
						</div>
						<div>
							<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
								<h3 style={{ fontSize: "1.18rem", fontWeight: 700 }}>
									Hoshino Crashlytics
								</h3>
								<span
									style={{
										fontSize: "0.7rem",
										padding: "2px 8px",
										borderRadius: "999px",
										background: "rgba(0, 242, 254, 0.12)",
										border: "1px solid rgba(0, 242, 254, 0.3)",
										color: "#00f2fe",
										fontWeight: 600,
									}}
								>
									Self-Hosted • PostgreSQL
								</span>
							</div>
							<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
								Real-time Backend, Socket, HTTP & Frontend crash aggregation with stack traces and breadcrumbs
							</p>
						</div>
					</div>

					<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
						<button
							type="button"
							onClick={handleTriggerTest}
							disabled={actionBusy !== null}
							className="secondary-btn"
							style={{ fontSize: "0.78rem", padding: "6px 10px" }}
							title="Record a safe simulated crash event to verify pipeline"
						>
							<FlaskConical size={14} color="#fbbf24" />
							Test Crash
						</button>
						<button
							type="button"
							onClick={() => handleClear("resolved")}
							disabled={actionBusy !== null || (summary?.resolvedIssues ?? 0) === 0}
							className="secondary-btn"
							style={{ fontSize: "0.78rem", padding: "6px 10px" }}
						>
							<Trash2 size={14} />
							Clear Resolved
						</button>
						<button
							type="button"
							onClick={() => handleClear("all")}
							disabled={actionBusy !== null || (summary?.totalIssues ?? 0) === 0}
							className="danger-btn"
							style={{ fontSize: "0.78rem", padding: "6px 10px" }}
						>
							<Trash2 size={14} />
							Purge All
						</button>
						<button
							type="button"
							onClick={() => void loadData()}
							disabled={loading}
							className="secondary-btn"
							style={{ fontSize: "0.78rem", padding: "6px 10px" }}
						>
							<RefreshCw size={14} className={loading ? "spin" : ""} />
							Refresh
						</button>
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
					</div>
				</div>

				{/* Toast */}
				{toast && (
					<div
						style={{
							marginTop: "10px",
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

				{/* KPI Strip + 24h Sparkline */}
				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(5, minmax(110px, 1fr)) minmax(220px, 2fr)",
						gap: "10px",
						marginTop: "14px",
					}}
				>
					<div className="glass-card" style={{ padding: "10px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Open Issues</div>
						<div style={{ fontSize: "1.35rem", fontWeight: 700, color: (summary?.openIssues ?? 0) > 0 ? "#fb923c" : "#34d399" }}>
							{summary?.openIssues ?? 0}
						</div>
					</div>
					<div className="glass-card" style={{ padding: "10px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Fatal Open</div>
						<div style={{ fontSize: "1.35rem", fontWeight: 700, color: (summary?.fatalOpenIssues ?? 0) > 0 ? "#f87171" : "var(--text-main)" }}>
							{summary?.fatalOpenIssues ?? 0}
						</div>
					</div>
					<div className="glass-card" style={{ padding: "10px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Events (24h)</div>
						<div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#00f2fe" }}>
							{summary?.totalEvents24h ?? 0}
						</div>
					</div>
					<div className="glass-card" style={{ padding: "10px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Events (7d)</div>
						<div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#a78bfa" }}>
							{summary?.totalEvents7d ?? 0}
						</div>
					</div>
					<div className="glass-card" style={{ padding: "10px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Resolved</div>
						<div style={{ fontSize: "1.35rem", fontWeight: 700, color: "#34d399" }}>
							{summary?.resolvedIssues ?? 0}
						</div>
					</div>

					{/* 24h Trend Bar Chart */}
					<div className="glass-card" style={{ padding: "10px 14px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
						<div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--text-muted)", marginBottom: "6px" }}>
							<span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
								<Activity size={12} color="#00f2fe" />
								24h Crash Velocity (UTC)
							</span>
							<span>Peak: {maxTrendCount === 1 && (summary?.totalEvents24h ?? 0) === 0 ? 0 : maxTrendCount}</span>
						</div>
						<div style={{ display: "flex", alignItems: "flex-end", gap: "2px", height: "32px" }}>
							{(summary?.hourlyTrend ?? []).map((pt, idx) => {
								const pct = pt.count > 0 ? Math.max(15, (pt.count / maxTrendCount) * 100) : 6
								return (
									<div
										key={`${pt.hour}-${idx}`}
										title={`${pt.hour} UTC: ${pt.count} event(s)`}
										style={{
											flex: 1,
											height: `${pct}%`,
											borderRadius: "2px",
											background:
												pt.count > 0
													? "linear-gradient(180deg, #f87171 0%, #fb923c 100%)"
													: "rgba(255, 255, 255, 0.08)",
										}}
									/>
								)
							})}
						</div>
					</div>
				</div>

				{/* Filters Row */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "10px",
						marginTop: "14px",
						marginBottom: "12px",
						flexWrap: "wrap",
					}}
				>
					{/* Status Tabs */}
					<div style={{ display: "flex", gap: "6px" }}>
						{(["open", "resolved", "ignored", "all"] as const).map((tab) => {
							const active = statusFilter === tab
							return (
								<button
									key={tab}
									type="button"
									onClick={() => setStatusFilter(tab)}
									style={{
										padding: "6px 12px",
										borderRadius: "8px",
										fontSize: "0.8rem",
										fontWeight: 600,
										textTransform: "capitalize",
										cursor: "pointer",
										border: active
											? "1px solid rgba(0, 242, 254, 0.45)"
											: "1px solid var(--border-color)",
										background: active
											? "rgba(0, 242, 254, 0.14)"
											: "rgba(255, 255, 255, 0.03)",
										color: active ? "#00f2fe" : "var(--text-muted)",
									}}
								>
									{tab}
								</button>
							)
						})}
					</div>

					{/* Platform + Severity + Search */}
					<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
						<select
							value={platformFilter}
							onChange={(e) => setPlatformFilter(e.target.value as CrashPlatform | "all")}
							style={{
								padding: "6px 10px",
								borderRadius: "8px",
								background: "rgba(15, 23, 42, 0.85)",
								border: "1px solid var(--border-color)",
								color: "var(--text-main)",
								fontSize: "0.8rem",
							}}
						>
							<option value="all">All Platforms</option>
							<option value="backend">Backend</option>
							<option value="frontend">Frontend</option>
							<option value="http">HTTP</option>
							<option value="socket">Socket</option>
							<option value="command">Command</option>
						</select>

						<select
							value={severityFilter}
							onChange={(e) => setSeverityFilter(e.target.value as CrashSeverity | "all")}
							style={{
								padding: "6px 10px",
								borderRadius: "8px",
								background: "rgba(15, 23, 42, 0.85)",
								border: "1px solid var(--border-color)",
								color: "var(--text-main)",
								fontSize: "0.8rem",
							}}
						>
							<option value="all">All Severities</option>
							<option value="fatal">Fatal</option>
							<option value="error">Error</option>
							<option value="warning">Warning</option>
						</select>

						<div style={{ position: "relative" }}>
							<Search
								size={14}
								style={{
									position: "absolute",
									left: "10px",
									top: "50%",
									transform: "translateY(-50%)",
									color: "var(--text-dim)",
								}}
							/>
							<input
								type="text"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Search error, file, agent..."
								style={{
									padding: "6px 10px 6px 30px",
									borderRadius: "8px",
									background: "rgba(15, 23, 42, 0.85)",
									border: "1px solid var(--border-color)",
									color: "var(--text-main)",
									fontSize: "0.8rem",
									width: "210px",
								}}
							/>
						</div>
					</div>
				</div>

				{/* Master-Detail Split View */}
				<div
					style={{
						flex: 1,
						minHeight: 0,
						display: "grid",
						gridTemplateColumns: "380px 1fr",
						gap: "14px",
					}}
				>
					{/* Left: Grouped Issues List */}
					<div
						style={{
							overflowY: "auto",
							border: "1px solid var(--border-color)",
							borderRadius: "12px",
							background: "rgba(0, 0, 0, 0.22)",
							padding: "8px",
							display: "flex",
							flexDirection: "column",
							gap: "6px",
						}}
					>
						{loading && issues.length === 0 ? (
							<div style={{ padding: "40px 16px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem" }}>
								Loading crash issues...
							</div>
						) : issues.length === 0 ? (
							<div style={{ padding: "50px 16px", textAlign: "center", color: "var(--text-muted)" }}>
								<CheckCircle2 size={38} color="#34d399" style={{ marginBottom: "10px", opacity: 0.8 }} />
								<div style={{ fontWeight: 600, color: "var(--text-main)", marginBottom: "4px" }}>
									No Crash Issues Found
								</div>
								<div style={{ fontSize: "0.8rem" }}>
									Everything is running smoothly for the selected filter.
								</div>
							</div>
						) : (
							issues.map((issue) => {
								const sev = SEVERITY_STYLE[issue.severity] || SEVERITY_STYLE.error
								const isSelected = issue.id === selectedIssueId
								return (
									<button
										key={issue.id}
										type="button"
										onClick={() => setSelectedIssueId(issue.id)}
										style={{
											width: "100%",
											textAlign: "left",
											padding: "11px 12px",
											borderRadius: "10px",
											cursor: "pointer",
											border: isSelected
												? "1px solid rgba(0, 242, 254, 0.5)"
												: "1px solid var(--border-color)",
											background: isSelected
												? "rgba(0, 242, 254, 0.08)"
												: "rgba(255, 255, 255, 0.025)",
											color: "var(--text-main)",
										}}
									>
										<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
											<div style={{ display: "flex", alignItems: "center", gap: "5px" }}>
												<span
													style={{
														fontSize: "0.66rem",
														fontWeight: 700,
														padding: "1px 6px",
														borderRadius: "5px",
														background: sev.bg,
														border: `1px solid ${sev.border}`,
														color: sev.color,
													}}
												>
													{sev.label}
												</span>
												<span
													style={{
														fontSize: "0.68rem",
														fontWeight: 600,
														color: PLATFORM_COLOR[issue.platform] || "#94a3b8",
														textTransform: "uppercase",
													}}
												>
													{issue.platform}
												</span>
												{issue.agentId && (
													<span
														style={{
															fontSize: "0.66rem",
															padding: "1px 5px",
															borderRadius: "4px",
															background: "rgba(255,255,255,0.06)",
															color: "var(--text-muted)",
															fontFamily: "var(--font-mono)",
														}}
													>
														{issue.agentId}
													</span>
												)}
											</div>
											<span
												style={{
													fontSize: "0.72rem",
													fontWeight: 700,
													padding: "1px 7px",
													borderRadius: "999px",
													background: "rgba(239, 68, 68, 0.14)",
													color: "#fca5a5",
												}}
											>
												×{issue.occurrenceCount}
											</span>
										</div>

										<div style={{ fontSize: "0.86rem", fontWeight: 600, marginBottom: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											{issue.errorName}
										</div>
										<div style={{ fontSize: "0.77rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: "6px" }}>
											{issue.message}
										</div>
										<div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "var(--text-dim)" }}>
											<span style={{ fontFamily: "var(--font-mono)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "230px" }}>
												{issue.source}
											</span>
											<span style={{ display: "flex", alignItems: "center", gap: "3px", flexShrink: 0 }}>
												<Clock size={10} />
												{formatRelativeTime(issue.lastSeenAt)}
											</span>
										</div>
									</button>
								)
							})
						)}
					</div>

					{/* Right: Issue Inspector */}
					<div
						style={{
							overflowY: "auto",
							border: "1px solid var(--border-color)",
							borderRadius: "12px",
							background: "rgba(0, 0, 0, 0.22)",
							padding: "18px",
						}}
					>
						{detailLoading ? (
							<div style={{ padding: "60px 20px", textAlign: "center", color: "var(--text-muted)" }}>
								Loading crash details...
							</div>
						) : !activeDetail ? (
							<div style={{ padding: "60px 20px", textAlign: "center", color: "var(--text-muted)" }}>
								<AlertOctagon size={36} style={{ opacity: 0.3, marginBottom: "10px" }} />
								<div>Select a crash issue on the left to inspect its stack trace, telemetry, and breadcrumbs.</div>
							</div>
						) : (
							<>
								{/* Issue Detail Header */}
								<div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
									<div style={{ flex: 1, minWidth: "240px" }}>
										<div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px", flexWrap: "wrap" }}>
											<span style={{ fontSize: "0.74rem", fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
												#{activeDetail.issue.id}
											</span>
											<span
												style={{
													fontSize: "0.7rem",
													fontWeight: 700,
													padding: "2px 8px",
													borderRadius: "6px",
													background: SEVERITY_STYLE[activeDetail.issue.severity].bg,
													border: `1px solid ${SEVERITY_STYLE[activeDetail.issue.severity].border}`,
													color: SEVERITY_STYLE[activeDetail.issue.severity].color,
												}}
											>
												{SEVERITY_STYLE[activeDetail.issue.severity].label}
											</span>
											<span
												style={{
													fontSize: "0.72rem",
													padding: "2px 8px",
													borderRadius: "6px",
													background: "rgba(255,255,255,0.06)",
													color: PLATFORM_COLOR[activeDetail.issue.platform],
													textTransform: "uppercase",
													fontWeight: 600,
												}}
											>
												{activeDetail.issue.platform}
											</span>
											<span
												style={{
													fontSize: "0.72rem",
													padding: "2px 8px",
													borderRadius: "6px",
													background: "rgba(255,255,255,0.06)",
													color: "var(--text-muted)",
													textTransform: "capitalize",
												}}
											>
												Status: {activeDetail.issue.status}
											</span>
										</div>

										<h4 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "4px" }}>
											{activeDetail.issue.errorName}
										</h4>
										<div style={{ fontSize: "0.86rem", color: "#fca5a5", wordBreak: "break-word", marginBottom: "6px" }}>
											{activeDetail.issue.message}
										</div>
										<div style={{ fontSize: "0.74rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
											Source: {activeDetail.issue.source} • Seen {activeDetail.issue.occurrenceCount}× • First:{" "}
											{new Date(activeDetail.issue.firstSeenAt).toLocaleString()} • Last:{" "}
											{new Date(activeDetail.issue.lastSeenAt).toLocaleString()}
										</div>
									</div>

									{/* Triage Actions */}
									<div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
										{activeDetail.issue.status !== "resolved" ? (
											<button
												type="button"
												onClick={() => void handleStatusChange(activeDetail.issue.id, "resolved")}
												disabled={actionBusy !== null}
												className="gradient-btn"
												style={{ fontSize: "0.78rem", padding: "6px 10px" }}
											>
												<CheckCircle2 size={14} />
												Resolve
											</button>
										) : (
											<button
												type="button"
												onClick={() => void handleStatusChange(activeDetail.issue.id, "open")}
												disabled={actionBusy !== null}
												className="secondary-btn"
												style={{ fontSize: "0.78rem", padding: "6px 10px" }}
											>
												<RotateCcw size={14} />
												Reopen
											</button>
										)}

										{activeDetail.issue.status !== "ignored" && (
											<button
												type="button"
												onClick={() => void handleStatusChange(activeDetail.issue.id, "ignored")}
												disabled={actionBusy !== null}
												className="secondary-btn"
												style={{ fontSize: "0.78rem", padding: "6px 10px" }}
											>
												<EyeOff size={14} />
												Ignore
											</button>
										)}

										<button
											type="button"
											onClick={() => void handleDeleteIssue(activeDetail.issue.id)}
											disabled={actionBusy !== null}
											className="danger-btn"
											style={{ fontSize: "0.78rem", padding: "6px 10px" }}
										>
											<Trash2 size={14} />
											Delete
										</button>
									</div>
								</div>

								{/* Event Occurrence Selector */}
								{activeDetail.events.length > 1 && (
									<div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "14px", fontSize: "0.78rem", color: "var(--text-muted)" }}>
										<span>Inspecting occurrence:</span>
										<select
											value={selectedEventIdx}
											onChange={(e) => setSelectedEventIdx(Number(e.target.value))}
											style={{
												padding: "4px 8px",
												borderRadius: "6px",
												background: "rgba(15, 23, 42, 0.9)",
												border: "1px solid var(--border-color)",
												color: "var(--text-main)",
												fontSize: "0.78rem",
											}}
										>
											{activeDetail.events.map((ev, i) => (
												<option key={ev.id} value={i}>
													#{ev.id} — {new Date(ev.occurredAt).toLocaleString()}
												</option>
											))}
										</select>
									</div>
								)}

								{/* Stack Trace */}
								<div style={{ marginBottom: "16px" }}>
									<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
										<span style={{ fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
											<Terminal size={14} color="#00f2fe" />
											Stack Trace
										</span>
										{(activeEvent?.stack || activeDetail.issue.sampleStack) && (
											<button
												type="button"
												onClick={() =>
													void handleCopyStack(
														activeEvent?.stack || activeDetail.issue.sampleStack || "",
													)
												}
												className="secondary-btn"
												style={{ fontSize: "0.72rem", padding: "3px 8px" }}
											>
												<Copy size={12} />
												{copied ? "Copied!" : "Copy Stack"}
											</button>
										)}
									</div>
									<pre
										style={{
											margin: 0,
											padding: "12px",
											borderRadius: "8px",
											background: "rgba(2, 6, 23, 0.85)",
											border: "1px solid var(--border-color)",
											color: "#e2e8f0",
											fontSize: "0.74rem",
											fontFamily: "var(--font-mono)",
											overflowX: "auto",
											maxHeight: "220px",
											whiteSpace: "pre-wrap",
											wordBreak: "break-word",
										}}
									>
										{activeEvent?.stack ||
											activeDetail.issue.sampleStack ||
											"(No stack trace captured)"}
									</pre>
								</div>

								{/* Environment & Metadata */}
								{(() => {
									const meta =
										activeEvent?.metadata || activeDetail.issue.sampleMetadata || {}
									const entries = Object.entries(meta)
									if (entries.length === 0) return null
									return (
										<div style={{ marginBottom: "16px" }}>
											<div style={{ fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
												<Server size={14} color="#a78bfa" />
												Environment & Context Metadata
											</div>
											<div
												style={{
													display: "grid",
													gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
													gap: "8px",
												}}
											>
												{entries.map(([k, v]) => (
													<div
														key={k}
														style={{
															padding: "8px 10px",
															borderRadius: "8px",
															background: "rgba(255, 255, 255, 0.03)",
															border: "1px solid var(--border-color)",
															fontSize: "0.75rem",
														}}
													>
														<div style={{ color: "var(--text-dim)", fontSize: "0.68rem", marginBottom: "2px" }}>
															{k}
														</div>
														<div style={{ fontFamily: "var(--font-mono)", wordBreak: "break-word", color: "#e2e8f0" }}>
															{typeof v === "string" ? v : JSON.stringify(v)}
														</div>
													</div>
												))}
											</div>
										</div>
									)
								})()}

								{/* Breadcrumbs Timeline */}
								<div>
									<div style={{ fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
										<AlertTriangle size={14} color="#fbbf24" />
										Breadcrumbs ({activeEvent?.breadcrumbs?.length ?? 0})
									</div>
									{!activeEvent?.breadcrumbs || activeEvent.breadcrumbs.length === 0 ? (
										<div style={{ fontSize: "0.78rem", color: "var(--text-dim)", padding: "10px", borderRadius: "8px", background: "rgba(255,255,255,0.02)" }}>
											No breadcrumbs recorded for this event.
										</div>
									) : (
										<div
											style={{
												display: "flex",
												flexDirection: "column",
												gap: "4px",
												maxHeight: "210px",
												overflowY: "auto",
												padding: "8px",
												borderRadius: "8px",
												background: "rgba(2, 6, 23, 0.65)",
												border: "1px solid var(--border-color)",
												fontFamily: "var(--font-mono)",
												fontSize: "0.72rem",
											}}
										>
											{activeEvent.breadcrumbs.map((crumb, idx) => (
												<div
													key={`${crumb.timestamp}-${idx}`}
													style={{
														display: "grid",
														gridTemplateColumns: "135px 54px 150px 1fr",
														gap: "8px",
														padding: "3px 4px",
														borderBottom: "1px solid rgba(255,255,255,0.04)",
													}}
												>
													<span style={{ color: "var(--text-dim)" }}>
														{crumb.timestamp.slice(0, 19).replace("T", " ")}
													</span>
													<span
														style={{
															fontWeight: 700,
															textTransform: "uppercase",
															color:
																crumb.level === "error"
																	? "#f87171"
																	: crumb.level === "warn"
																		? "#fbbf24"
																		: crumb.level === "system"
																			? "#c084fc"
																			: "#38bdf8",
														}}
													>
														{crumb.level}
													</span>
													<span style={{ color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
														{crumb.source}
													</span>
													<span style={{ color: "#e2e8f0", wordBreak: "break-word" }}>
														{crumb.message}
													</span>
												</div>
											))}
										</div>
									)}
								</div>
							</>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}
