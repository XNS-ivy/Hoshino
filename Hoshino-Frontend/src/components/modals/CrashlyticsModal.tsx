import type React from "react"
import { useCallback, useEffect, useState } from "react"
import {
	Activity,
	AlertCircle,
	CheckCircle2,
	Clock,
	FlaskConical,
	RefreshCw,
	Search,
	Trash2,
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
import { copyTextToClipboard } from "../../utils/clipboard"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import { SharpTabs } from "../ui/SharpTabs"
import type { SharpTabOption } from "../ui/uiTypes"
import { CrashlyticsIssueDetail } from "./CrashlyticsIssueDetail"
import {
	formatRelativeTime,
	PLATFORM_COLOR,
	SEVERITY_STYLE,
} from "./crashlyticsHelpers"

interface CrashlyticsModalProps {
	onClose: () => void
	onSummaryChanged?: (openIssues: number) => void
}

const STATUS_TABS: Array<SharpTabOption<CrashStatus | "all">> = [
	{ id: "open", label: "Open" },
	{ id: "resolved", label: "Resolved" },
	{ id: "ignored", label: "Ignored" },
	{ id: "all", label: "All" },
]

/** Self-hosted Crashlytics diagnostic modal showing KPI summary, 24h velocity trend, issue list & stack traces. */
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
	const [platformFilter, setPlatformFilter] = useState<CrashPlatform | "all">(
		"all",
	)
	const [severityFilter, setSeverityFilter] = useState<CrashSeverity | "all">(
		"all",
	)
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
		window.setTimeout(() => setToast(null), 3500)
	}, [])

	const loadData = useCallback(async () => {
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
	}, [
		statusFilter,
		platformFilter,
		severityFilter,
		searchQuery,
		onSummaryChanged,
		showToast,
	])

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

	const handleSelectIssue = (issueId: number) => {
		if (issueId !== selectedIssueId) {
			setDetailLoading(true)
			setSelectedIssueId(issueId)
		}
	}

	const handleStatusChange = async (
		issueId: number,
		nextStatus: CrashStatus,
	) => {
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
		if (
			!window.confirm(
				`Delete crash issue #${issueId} and all its event records?`,
			)
		) {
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
		if (!window.confirm(msg)) return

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
		const ok = await copyTextToClipboard(text)
		if (ok) {
			setCopied(true)
			window.setTimeout(() => setCopied(false), 1800)
		} else {
			showToast("error", "Clipboard access unavailable — please copy manually")
		}
	}

	const maxTrendCount = Math.max(
		1,
		...(summary?.hourlyTrend.map((h) => h.count) ?? [1]),
	)

	return (
		<ModalShell
			title="Hoshino Crashlytics"
			eyebrow="SEC-11 // CRASHLYTICS"
			subtitle="Self-hosted PostgreSQL Backend, Socket, HTTP & Frontend crash aggregation"
			size="full"
			onClose={onClose}
			headerExtra={
				<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
					<SharpButton
						variant="surface"
						size="sm"
						onClick={handleTriggerTest}
						disabled={actionBusy !== null}
						title="Record a safe simulated crash event to verify pipeline"
					>
						<FlaskConical size={14} color="var(--color-status-amber)" />
						Test Crash
					</SharpButton>
					<SharpButton
						variant="surface"
						size="sm"
						onClick={() => handleClear("resolved")}
						disabled={
							actionBusy !== null || (summary?.resolvedIssues ?? 0) === 0
						}
					>
						<Trash2 size={14} />
						Clear Resolved
					</SharpButton>
					<SharpButton
						variant="danger"
						size="sm"
						onClick={() => handleClear("all")}
						disabled={actionBusy !== null || (summary?.totalIssues ?? 0) === 0}
					>
						<Trash2 size={14} />
						Purge All
					</SharpButton>
					<SharpButton
						variant="surface"
						size="sm"
						onClick={() => {
							setLoading(true)
							void loadData()
						}}
						disabled={loading}
					>
						<RefreshCw size={14} className={loading ? "spin" : ""} />
						Refresh
					</SharpButton>
				</div>
			}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
				{toast && (
					<div
						className={`modal-alert ${toast.type === "success" ? "modal-alert--green" : "modal-alert--error"}`}
					>
						{toast.type === "success" ? (
							<CheckCircle2 size={15} />
						) : (
							<AlertCircle size={15} />
						)}
						<span>{toast.message}</span>
					</div>
				)}

				<div className="modal-kpi-grid">
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div className="modal-field__label">Open Issues</div>
						<div
							style={{
								fontSize: "22px",
								fontWeight: 700,
								marginTop: "4px",
								color:
									(summary?.openIssues ?? 0) > 0
										? "var(--color-status-amber)"
										: "var(--color-status-green)",
							}}
						>
							{summary?.openIssues ?? 0}
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div className="modal-field__label">Fatal Open</div>
						<div
							style={{
								fontSize: "22px",
								fontWeight: 700,
								marginTop: "4px",
								color:
									(summary?.fatalOpenIssues ?? 0) > 0
										? "var(--color-status-red)"
										: "var(--color-text-main)",
							}}
						>
							{summary?.fatalOpenIssues ?? 0}
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div className="modal-field__label">Events (24h)</div>
						<div
							style={{
								fontSize: "22px",
								fontWeight: 700,
								marginTop: "4px",
								color: "var(--color-primary-pink)",
							}}
						>
							{summary?.totalEvents24h ?? 0}
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div className="modal-field__label">Events (7d)</div>
						<div
							style={{
								fontSize: "22px",
								fontWeight: 700,
								marginTop: "4px",
								color: "var(--color-accent-lavender)",
							}}
						>
							{summary?.totalEvents7d ?? 0}
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div className="modal-field__label">Resolved</div>
						<div
							style={{
								fontSize: "22px",
								fontWeight: 700,
								marginTop: "4px",
								color: "var(--color-status-green)",
							}}
						>
							{summary?.resolvedIssues ?? 0}
						</div>
					</div>
					<div
						className="sharp-card"
						style={{
							padding: "12px 14px",
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
						}}
					>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								fontSize: "11px",
								color: "var(--color-text-dim)",
								marginBottom: "6px",
							}}
						>
							<span
								style={{ display: "flex", alignItems: "center", gap: "4px" }}
							>
								<Activity size={12} color="var(--color-primary-pink)" />
								24h Velocity
							</span>
							<span style={{ fontFamily: "var(--font-mono)" }}>
								Peak:{" "}
								{maxTrendCount === 1 && (summary?.totalEvents24h ?? 0) === 0
									? 0
									: maxTrendCount}
							</span>
						</div>
						<div
							style={{
								display: "flex",
								alignItems: "flex-end",
								gap: "2px",
								height: "30px",
							}}
						>
							{(summary?.hourlyTrend ?? []).map((pt, idx) => {
								const pct =
									pt.count > 0
										? Math.max(15, (pt.count / maxTrendCount) * 100)
										: 8
								return (
									<div
										key={`${pt.hour}-${idx}`}
										title={`${pt.hour} UTC: ${pt.count} event(s)`}
										style={{
											flex: 1,
											height: `${pct}%`,
											borderRadius: "var(--radius-button)",
											background:
												pt.count > 0
													? "var(--color-primary-pink)"
													: "var(--color-border-subtle)",
										}}
									/>
								)
							})}
						</div>
					</div>
				</div>

				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "10px",
						flexWrap: "wrap",
					}}
				>
					<SharpTabs
						tabs={STATUS_TABS}
						activeTab={statusFilter}
						onChange={(tab) => {
							if (tab !== statusFilter) {
								setLoading(true)
								setStatusFilter(tab)
							}
						}}
					/>

					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							flexWrap: "wrap",
						}}
					>
						<select
							id="crash-platform-filter"
							name="crashPlatformFilter"
							aria-label="Filter crash issues by platform"
							value={platformFilter}
							onChange={(e) => {
								const next = e.target.value as CrashPlatform | "all"
								if (next !== platformFilter) {
									setLoading(true)
									setPlatformFilter(next)
								}
							}}
							className="sharp-select"
						>
							<option value="all">All Platforms</option>
							<option value="backend">Backend</option>
							<option value="frontend">Frontend</option>
							<option value="http">HTTP</option>
							<option value="socket">Socket</option>
							<option value="command">Command</option>
						</select>

						<select
							id="crash-severity-filter"
							name="crashSeverityFilter"
							aria-label="Filter crash issues by severity"
							value={severityFilter}
							onChange={(e) => {
								const next = e.target.value as CrashSeverity | "all"
								if (next !== severityFilter) {
									setLoading(true)
									setSeverityFilter(next)
								}
							}}
							className="sharp-select"
						>
							<option value="all">All Severities</option>
							<option value="fatal">Fatal</option>
							<option value="error">Error</option>
							<option value="warning">Warning</option>
						</select>

						<div style={{ position: "relative", flex: "1 1 180px", minWidth: 0 }}>
							<Search
								size={14}
								style={{
									position: "absolute",
									left: "10px",
									top: "50%",
									transform: "translateY(-50%)",
									color: "var(--color-text-dim)",
									pointerEvents: "none",
								}}
							/>
							<input
								id="crash-search-input"
								name="crashSearchQuery"
								type="text"
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Search error, file, agent..."
								className="sharp-input"
								style={{ paddingLeft: "30px", width: "100%" }}
							/>
						</div>
					</div>
				</div>

				<div className="modal-split-2col">
					<div
						className="sharp-card"
						style={{
							overflowY: "auto",
							padding: "8px",
							display: "flex",
							flexDirection: "column",
							gap: "6px",
							minHeight: "420px",
							maxHeight: "540px",
						}}
					>
						{loading && issues.length === 0 ? (
							<div
								style={{
									padding: "40px 16px",
									textAlign: "center",
									color: "var(--color-text-muted)",
									fontSize: "13px",
								}}
							>
								Loading crash issues...
							</div>
						) : issues.length === 0 ? (
							<div
								style={{
									padding: "50px 16px",
									textAlign: "center",
									color: "var(--color-text-muted)",
								}}
							>
								<CheckCircle2
									size={36}
									color="var(--color-status-green)"
									style={{
										margin: "0 auto 10px",
										display: "block",
										opacity: 0.85,
									}}
								/>
								<div
									style={{
										fontWeight: 700,
										color: "var(--color-text-main)",
										marginBottom: "4px",
									}}
								>
									No Crash Issues Found
								</div>
								<div style={{ fontSize: "12.5px" }}>
									Everything is running smoothly for the selected filter.
								</div>
							</div>
						) : (
							issues.map((issue) => {
								const sev =
									SEVERITY_STYLE[issue.severity] || SEVERITY_STYLE.error
								const isSelected = issue.id === selectedIssueId
								return (
									<button
										key={issue.id}
										type="button"
										onClick={() => handleSelectIssue(issue.id)}
										className={`sharp-row-btn ${isSelected ? "sharp-row-btn--active" : ""}`}
										style={{
											flexDirection: "column",
											alignItems: "stretch",
											gap: "4px",
										}}
									>
										<div
											style={{
												display: "flex",
												justifyContent: "space-between",
												alignItems: "center",
												gap: "6px",
											}}
										>
											<div
												style={{
													display: "flex",
													alignItems: "center",
													gap: "5px",
													flexWrap: "wrap",
												}}
											>
												<span
													style={{
														fontFamily: "var(--font-mono)",
														fontSize: "10.5px",
														fontWeight: 700,
														padding: "1px 6px",
														borderRadius: "var(--radius-callout-chip)",
														background: sev.bg,
														border: `1px solid ${sev.border}`,
														color: sev.color,
													}}
												>
													{sev.label}
												</span>
												<span
													style={{
														fontFamily: "var(--font-mono)",
														fontSize: "11px",
														fontWeight: 700,
														color:
															PLATFORM_COLOR[issue.platform] ||
															"var(--color-text-muted)",
														textTransform: "uppercase",
													}}
												>
													{issue.platform}
												</span>
												{issue.agentId && (
													<span
														style={{
															fontSize: "10.5px",
															padding: "1px 5px",
															borderRadius: "var(--radius-callout-chip)",
															background: "var(--color-bg-card)",
															color: "var(--color-text-dim)",
															fontFamily: "var(--font-mono)",
														}}
													>
														{issue.agentId}
													</span>
												)}
											</div>
											<span
												style={{
													fontFamily: "var(--font-mono)",
													fontSize: "11px",
													fontWeight: 700,
													padding: "1px 6px",
													borderRadius: "var(--radius-callout-chip)",
													background: "var(--color-status-red-bg)",
													color: "var(--color-status-red)",
												}}
											>
												×{issue.occurrenceCount}
											</span>
										</div>

										<div
											style={{
												fontSize: "13px",
												fontWeight: 700,
												color: "var(--color-text-main)",
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap",
											}}
										>
											{issue.errorName}
										</div>
										<div
											style={{
												fontSize: "12px",
												color: "var(--color-text-muted)",
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap",
											}}
										>
											{issue.message}
										</div>
										<div
											style={{
												display: "flex",
												justifyContent: "space-between",
												fontSize: "11px",
												color: "var(--color-text-dim)",
											}}
										>
											<span
												style={{
													fontFamily: "var(--font-mono)",
													overflow: "hidden",
													textOverflow: "ellipsis",
													whiteSpace: "nowrap",
													maxWidth: "200px",
												}}
											>
												{issue.source}
											</span>
											<span
												style={{
													display: "flex",
													alignItems: "center",
													gap: "3px",
													flexShrink: 0,
												}}
											>
												<Clock size={10} />
												{formatRelativeTime(issue.lastSeenAt)}
											</span>
										</div>
									</button>
								)
							})
						)}
					</div>

					<CrashlyticsIssueDetail
						detailLoading={detailLoading}
						activeDetail={activeDetail}
						selectedEventIdx={selectedEventIdx}
						onSelectEventIdx={setSelectedEventIdx}
						actionBusy={actionBusy}
						copied={copied}
						onCopyStack={(text) => void handleCopyStack(text)}
						onStatusChange={(id, status) => void handleStatusChange(id, status)}
						onDeleteIssue={(id) => void handleDeleteIssue(id)}
					/>
				</div>
			</div>
		</ModalShell>
	)
}
