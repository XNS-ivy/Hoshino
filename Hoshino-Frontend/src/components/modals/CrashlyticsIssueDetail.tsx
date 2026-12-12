import type React from "react"
import { useState } from "react"
import {
	AlertOctagon,
	AlertTriangle,
	CheckCircle2,
	Copy,
	Cpu,
	EyeOff,
	RotateCcw,
	Server,
	Terminal,
	Trash2,
} from "lucide-react"
import { triageCrashIssue } from "../../services/api"
import type {
	CrashIssueDetail,
	CrashStatus,
	CrashTriageResult,
} from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { SharpTag } from "../ui/SharpTag"
import { CrashTriageCard } from "./CrashTriageCard"
import { PLATFORM_COLOR, SEVERITY_STYLE } from "./crashlyticsHelpers"

interface CrashlyticsIssueDetailProps {
	detailLoading: boolean
	activeDetail: CrashIssueDetail | null
	selectedEventIdx: number
	onSelectEventIdx: (idx: number) => void
	actionBusy: string | null
	copied: boolean
	onCopyStack: (text: string) => void
	onStatusChange: (issueId: number, status: CrashStatus) => void
	onDeleteIssue: (issueId: number) => void
}

/** Right-hand crash inspector pane showing triage actions, occurrences, stack trace, metadata, and breadcrumbs. */
export const CrashlyticsIssueDetail: React.FC<CrashlyticsIssueDetailProps> = ({
	detailLoading,
	activeDetail,
	selectedEventIdx,
	onSelectEventIdx,
	actionBusy,
	copied,
	onCopyStack,
	onStatusChange,
	onDeleteIssue,
}) => {
	const activeEvent = activeDetail?.events[selectedEventIdx] ?? null
	const metaEntries = Object.entries(
		activeEvent?.metadata || activeDetail?.issue.sampleMetadata || {},
	)
	const [triagingIssueId, setTriagingIssueId] = useState<number | null>(null)
	const [triageResult, setTriageResult] = useState<{
		issueId: number
		data: CrashTriageResult
	} | null>(null)
	const [triageError, setTriageError] = useState<{
		issueId: number
		message: string
	} | null>(null)
	const [dismissedTriageId, setDismissedTriageId] = useState<number | null>(null)

	const currentIssueId = activeDetail?.issue.id ?? null
	const isTriagingCurrent =
		currentIssueId !== null && triagingIssueId === currentIssueId
	const currentTriageData =
		currentIssueId !== null &&
		triageResult?.issueId === currentIssueId &&
		dismissedTriageId !== currentIssueId
			? triageResult.data
			: null
	const currentTriageError =
		currentIssueId !== null &&
		triageError?.issueId === currentIssueId &&
		dismissedTriageId !== currentIssueId
			? triageError.message
			: null

	const handleRunLocalTriage = async (issueId: number) => {
		setDismissedTriageId(null)
		setTriagingIssueId(issueId)
		setTriageError(null)
		try {
			const res = await triageCrashIssue(issueId)
			setTriageResult({ issueId, data: res })
		} catch (err) {
			setTriageError({
				issueId,
				message: err instanceof Error ? err.message : String(err),
			})
		} finally {
			setTriagingIssueId((prev) => (prev === issueId ? null : prev))
		}
	}

	return (
		<div
			className="sharp-card"
			style={{
				overflowY: "auto",
				padding: "18px",
				minHeight: "420px",
				maxHeight: "540px",
			}}
		>
			{detailLoading ? (
				<div
					style={{
						padding: "60px 20px",
						textAlign: "center",
						color: "var(--color-text-muted)",
					}}
				>
					Loading crash details...
				</div>
			) : !activeDetail ? (
				<div
					style={{
						padding: "60px 20px",
						textAlign: "center",
						color: "var(--color-text-muted)",
					}}
				>
					<AlertOctagon
						size={36}
						style={{ opacity: 0.35, margin: "0 auto 10px", display: "block" }}
					/>
					<div>
						Select a crash issue on the left to inspect its stack trace,
						telemetry, and breadcrumbs.
					</div>
				</div>
			) : (
				<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
					<div
						style={{
							display: "flex",
							justifyContent: "space-between",
							alignItems: "flex-start",
							gap: "12px",
							flexWrap: "wrap",
						}}
					>
						<div style={{ flex: "1 1 200px", minWidth: 0 }}>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									gap: "8px",
									marginBottom: "6px",
									flexWrap: "wrap",
								}}
							>
								<span
									style={{
										fontSize: "12px",
										fontFamily: "var(--font-mono)",
										color: "var(--color-text-dim)",
									}}
								>
									#{activeDetail.issue.id}
								</span>
								<span
									style={{
										fontFamily: "var(--font-mono)",
										fontSize: "11px",
										fontWeight: 700,
										padding: "2px 8px",
										borderRadius: "var(--radius-callout-chip)",
										background:
											SEVERITY_STYLE[activeDetail.issue.severity].bg,
										border: `1px solid ${SEVERITY_STYLE[activeDetail.issue.severity].border}`,
										color: SEVERITY_STYLE[activeDetail.issue.severity].color,
									}}
								>
									{SEVERITY_STYLE[activeDetail.issue.severity].label}
								</span>
								<SharpTag tone="lavender">
									<span
										style={{
											color: PLATFORM_COLOR[activeDetail.issue.platform],
											textTransform: "uppercase",
										}}
									>
										{activeDetail.issue.platform}
									</span>
								</SharpTag>
								<SharpTag tone="default">
									<span style={{ textTransform: "capitalize" }}>
										Status: {activeDetail.issue.status}
									</span>
								</SharpTag>
							</div>

							<h4
								style={{
									fontSize: "16px",
									fontWeight: 700,
									color: "var(--color-text-main)",
									marginBottom: "4px",
								}}
							>
								{activeDetail.issue.errorName}
							</h4>
							<div
								style={{
									fontSize: "13.5px",
									color: "var(--color-status-red)",
									wordBreak: "break-word",
									marginBottom: "6px",
								}}
							>
								{activeDetail.issue.message}
							</div>
							<div
								style={{
									fontSize: "11.5px",
									color: "var(--color-text-dim)",
									fontFamily: "var(--font-mono)",
								}}
							>
								Source: {activeDetail.issue.source} • Seen{" "}
								{activeDetail.issue.occurrenceCount}× • First:{" "}
								{new Date(activeDetail.issue.firstSeenAt).toLocaleString()} •
								Last: {new Date(activeDetail.issue.lastSeenAt).toLocaleString()}
							</div>
						</div>

						<div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
							<SharpButton
								variant="surface"
								size="sm"
								onClick={() => void handleRunLocalTriage(activeDetail.issue.id)}
								disabled={actionBusy !== null || isTriagingCurrent}
								style={{
									borderColor: "var(--color-accent-lavender)",
									color: "var(--color-accent-lavender)",
								}}
								title="Analyze stack trace privately via on-device local LLM"
							>
								<Cpu size={14} />
								{isTriagingCurrent ? "Triaging..." : "Triage (Local AI)"}
							</SharpButton>
							{activeDetail.issue.status !== "resolved" ? (
								<SharpButton
									variant="primary"
									size="sm"
									onClick={() =>
										onStatusChange(activeDetail.issue.id, "resolved")
									}
									disabled={actionBusy !== null}
								>
									<CheckCircle2 size={14} />
									Resolve
								</SharpButton>
							) : (
								<SharpButton
									variant="surface"
									size="sm"
									onClick={() => onStatusChange(activeDetail.issue.id, "open")}
									disabled={actionBusy !== null}
								>
									<RotateCcw size={14} />
									Reopen
								</SharpButton>
							)}

							{activeDetail.issue.status !== "ignored" && (
								<SharpButton
									variant="surface"
									size="sm"
									onClick={() =>
										onStatusChange(activeDetail.issue.id, "ignored")
									}
									disabled={actionBusy !== null}
								>
									<EyeOff size={14} />
									Ignore
								</SharpButton>
							)}

							<SharpButton
								variant="danger"
								size="sm"
								onClick={() => onDeleteIssue(activeDetail.issue.id)}
								disabled={actionBusy !== null}
							>
								<Trash2 size={14} />
								Delete
							</SharpButton>
						</div>
					</div>

					<CrashTriageCard
						loading={isTriagingCurrent}
						error={currentTriageError}
						triage={currentTriageData}
						onDismiss={() => setDismissedTriageId(activeDetail.issue.id)}
					/>

					{activeDetail.events.length > 1 && (
						<div
							style={{
								display: "flex",
								alignItems: "center",
								gap: "8px",
								fontSize: "12.5px",
								color: "var(--color-text-muted)",
								flexWrap: "wrap",
							}}
						>
							<label htmlFor="crash-occurrence-select">Inspecting occurrence:</label>
							<select
								id="crash-occurrence-select"
								name="crashOccurrence"
								value={selectedEventIdx}
								onChange={(e) => onSelectEventIdx(Number(e.target.value))}
								className="sharp-select"
							>
								{activeDetail.events.map((ev, i) => (
									<option key={ev.id} value={i}>
										#{ev.id} — {new Date(ev.occurredAt).toLocaleString()}
									</option>
								))}
							</select>
						</div>
					)}

					<div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								marginBottom: "6px",
							}}
						>
							<span
								style={{
									fontSize: "12.5px",
									fontWeight: 700,
									color: "var(--color-text-main)",
									display: "flex",
									alignItems: "center",
									gap: "6px",
								}}
							>
								<Terminal size={14} color="var(--color-primary-pink)" />
								Stack Trace
							</span>
							{(activeEvent?.stack || activeDetail.issue.sampleStack) && (
								<SharpButton
									variant="surface"
									size="sm"
									onClick={() =>
										onCopyStack(
											activeEvent?.stack ||
												activeDetail.issue.sampleStack ||
												"",
										)
									}
								>
									<Copy size={12} />
									{copied ? "Copied!" : "Copy Stack"}
								</SharpButton>
							)}
						</div>
						<pre className="sharp-codebox" style={{ maxHeight: "220px" }}>
							{activeEvent?.stack ||
								activeDetail.issue.sampleStack ||
								"(No stack trace captured)"}
						</pre>
					</div>

					{metaEntries.length > 0 && (
						<div>
							<div
								style={{
									fontSize: "12.5px",
									fontWeight: 700,
									color: "var(--color-text-main)",
									display: "flex",
									alignItems: "center",
									gap: "6px",
									marginBottom: "6px",
								}}
							>
								<Server size={14} color="var(--color-accent-lavender)" />
								Environment &amp; Context Metadata
							</div>
							<div
								style={{
									display: "grid",
									gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
									gap: "8px",
								}}
							>
								{metaEntries.map(([k, v]) => (
									<div
										key={k}
										className="sharp-subcard"
										style={{ fontSize: "12px" }}
									>
										<div
											style={{
												color: "var(--color-text-dim)",
												fontSize: "11px",
												marginBottom: "2px",
											}}
										>
											{k}
										</div>
										<div
											style={{
												fontFamily: "var(--font-mono)",
												wordBreak: "break-word",
												color: "var(--color-text-main)",
											}}
										>
											{typeof v === "string" ? v : JSON.stringify(v)}
										</div>
									</div>
								))}
							</div>
						</div>
					)}

					<div>
						<div
							style={{
								fontSize: "12.5px",
								fontWeight: 700,
								color: "var(--color-text-main)",
								display: "flex",
								alignItems: "center",
								gap: "6px",
								marginBottom: "6px",
							}}
						>
							<AlertTriangle size={14} color="var(--color-status-amber)" />
							Breadcrumbs ({activeEvent?.breadcrumbs?.length ?? 0})
						</div>
						{!activeEvent?.breadcrumbs ||
						activeEvent.breadcrumbs.length === 0 ? (
							<div
								className="sharp-subcard"
								style={{ fontSize: "12.5px", color: "var(--color-text-dim)" }}
							>
								No breadcrumbs recorded for this event.
							</div>
						) : (
							<div
								className="sharp-codebox"
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "4px",
									maxHeight: "210px",
									fontSize: "11.5px",
								}}
							>
								{activeEvent.breadcrumbs.map((crumb, idx) => (
									<div
										key={`${crumb.timestamp}-${idx}`}
										className="crash-breadcrumb-row"
									>
										<span style={{ color: "var(--color-text-dim)" }}>
											{crumb.timestamp.slice(0, 19).replace("T", " ")}
										</span>
										<span
											style={{
												fontWeight: 700,
												textTransform: "uppercase",
												color:
													crumb.level === "error"
														? "var(--color-status-red)"
														: crumb.level === "warn"
															? "var(--color-status-amber)"
															: crumb.level === "system"
																? "var(--color-accent-lavender)"
																: "var(--color-primary-pink)",
											}}
										>
											{crumb.level}
										</span>
										<span
											style={{
												color: "var(--color-text-muted)",
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap",
											}}
										>
											{crumb.source}
										</span>
										<span
											style={{
												color: "var(--color-text-main)",
												wordBreak: "break-word",
											}}
										>
											{crumb.message}
										</span>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			)}
		</div>
	)
}
