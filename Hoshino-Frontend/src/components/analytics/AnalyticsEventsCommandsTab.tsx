import type React from "react"
import { useEffect, useState } from "react"
import { Globe, MessageSquare, Search, ShieldAlert, Terminal } from "lucide-react"
import { fetchAnalyticsEventDetail } from "../../services/api"
import type {
	AnalyticsCommandStats,
	AnalyticsEventDetail,
	AnalyticsEventSummary,
	AnalyticsFilterParams,
	AnalyticsHttpStats,
} from "../../types"
import { SharpTag } from "../ui/SharpTag"
import {
	CATEGORY_COLORS,
	PLATFORM_COLORS,
	formatMs,
	formatRelativeTime,
} from "./analyticsHelpers"

interface AnalyticsEventsCommandsTabProps {
	events: AnalyticsEventSummary[]
	commands: AnalyticsCommandStats | null
	httpStats: AnalyticsHttpStats | null
	filters: AnalyticsFilterParams
}

/** Command leaderboard, anti-spam funnel, event catalog & HTTP API telemetry tab (`12262`). */
export const AnalyticsEventsCommandsTab: React.FC<
	AnalyticsEventsCommandsTabProps
> = ({ events, commands, httpStats, filters }) => {
	const [search, setSearch] = useState("")
	const [selectedEventName, setSelectedEventName] = useState<string | null>(null)
	const [eventDetail, setEventDetail] = useState<AnalyticsEventDetail | null>(null)
	const [detailLoading, setDetailLoading] = useState(false)

	const filteredEvents = events.filter((ev) => {
		if (!search.trim()) return true
		const q = search.trim().toLowerCase()
		return (
			ev.eventName.toLowerCase().includes(q) ||
			ev.category.toLowerCase().includes(q) ||
			ev.platform.toLowerCase().includes(q)
		)
	})

	const activeEventName = selectedEventName || filteredEvents[0]?.eventName || null

	useEffect(() => {
		if (!activeEventName) return
		let cancelled = false
		const load = async () => {
			setDetailLoading(true)
			try {
				const detail = await fetchAnalyticsEventDetail(activeEventName, filters)
				if (!cancelled) setEventDetail(detail)
			} catch {
				if (!cancelled) setEventDetail(null)
			} finally {
				if (!cancelled) setDetailLoading(false)
			}
		}
		void load()
		return () => {
			cancelled = true
		}
	}, [activeEventName, filters])

	const displayedDetail =
		activeEventName && eventDetail?.eventName === activeEventName
			? eventDetail
			: null

	const funnel = commands?.antiSpamFunnel
	const maxFunnel = Math.max(1, funnel?.triggered || 1)

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* Top WhatsApp Commands Leaderboard + Anti-Spam Funnel */}
			<div className="analytics-split-wide">
				<div className="sharp-card" style={{ padding: "16px 18px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", gap: "8px", flexWrap: "wrap" }}>
						<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
							<Terminal size={15} color="var(--color-primary-pink)" />
							<span>Top WhatsApp Commands Leaderboard</span>
						</h3>
						<span className="mono" style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
							{commands?.topCommands.length ?? 0} tracked
						</span>
					</div>

					{!commands || commands.topCommands.length === 0 ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)", padding: "24px 0", textAlign: "center" }}>
							No command executions recorded in this window yet.
						</p>
					) : (
						<div className="sharp-table-wrap" style={{ maxHeight: "290px" }}>
							<table className="sharp-table">
								<thead>
									<tr>
										<th>Command</th>
										<th>Category</th>
										<th style={{ textAlign: "right" }}>Runs</th>
										<th style={{ textAlign: "right" }}>Users</th>
										<th style={{ textAlign: "right" }}>Success</th>
										<th style={{ textAlign: "right" }}>Avg / P95</th>
									</tr>
								</thead>
								<tbody>
									{commands.topCommands.map((cmd, i) => (
										<tr key={cmd.commandName}>
											<td className="mono" style={{ fontWeight: 600 }}>
												<span style={{ color: "var(--color-text-dim)", marginRight: "6px" }}>
													#{i + 1}
												</span>
												<span style={{ color: "var(--color-primary-pink)" }}>
													.{cmd.commandName}
												</span>
												{cmd.aiDelegatedCount > 0 && (
													<span style={{ marginLeft: "8px" }}>
														<SharpTag tone="lavender">
															AI:{cmd.aiDelegatedCount}
														</SharpTag>
													</span>
												)}
											</td>
											<td style={{ color: "var(--color-text-muted)", textTransform: "capitalize" }}>
												{cmd.commandCategory}
											</td>
											<td className="mono" style={{ textAlign: "right", fontWeight: 700 }}>
												{cmd.executions.toLocaleString()}
											</td>
											<td className="mono" style={{ textAlign: "right", color: "var(--color-text-muted)" }}>
												{cmd.uniqueUsers}
											</td>
											<td
												className="mono"
												style={{
													textAlign: "right",
													color:
														cmd.successRate >= 95
															? "var(--color-status-green)"
															: cmd.successRate >= 80
																? "var(--color-status-amber)"
																: "var(--color-status-red)",
												}}
											>
												{cmd.successRate}%
											</td>
											<td className="mono" style={{ textAlign: "right", color: "var(--color-text-muted)" }}>
												{formatMs(cmd.avgLatencyMs)} / {formatMs(cmd.p95LatencyMs)}
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</div>

				{/* Right Column: Anti-Spam Funnel & Message Types */}
				<div style={{ display: "flex", flexDirection: "column", gap: "12px", minWidth: 0 }}>
					<div className="sharp-card" style={{ padding: "16px 18px" }}>
						<h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
							<ShieldAlert size={15} color="var(--color-status-amber)" />
							<span>Command & Anti-Spam Funnel</span>
						</h3>
						{funnel && (
							<div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "12.5px" }}>
								{[
									{ label: "Total Triggered", val: funnel.triggered, color: "var(--color-primary-pink)" },
									{ label: "Executed Successfully", val: funnel.executedSuccess, color: "var(--color-status-green)" },
									{ label: "Failed / Timeout", val: funnel.failedOrTimeout, color: "var(--color-status-red)" },
									{ label: "Cooldown Blocked", val: funnel.cooldownBlocked, color: "var(--color-status-amber)" },
									{ label: "Spam Warnings", val: funnel.spamWarnings, color: "var(--color-accent-lavender)" },
									{ label: "Auto-Blacklisted", val: funnel.autoBlacklisted, color: "var(--color-status-red)" },
								].map((step) => (
									<div key={step.label}>
										<div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
											<span style={{ color: "var(--color-text-muted)" }}>{step.label}</span>
											<span className="mono" style={{ fontWeight: 600, color: step.color }}>
												{step.val}
											</span>
										</div>
										<div className="sharp-progress-track">
											<div
												className="sharp-progress-fill"
												style={{
													width: `${step.val > 0 ? Math.max(4, Math.round((step.val / maxFunnel) * 100)) : 0}%`,
													background: step.color,
												}}
											/>
										</div>
									</div>
								))}
							</div>
						)}
					</div>

					<div className="sharp-card" style={{ padding: "16px 18px" }}>
						<h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
							<MessageSquare size={14} color="var(--color-status-green)" />
							<span>Message Types & Chat Scope</span>
						</h3>
						{commands && (
							<>
								<div className="analytics-form-grid-2" style={{ marginBottom: "10px", fontSize: "12px" }}>
									<div className="sharp-subcard">
										<div style={{ color: "var(--color-text-dim)", fontSize: "11px" }}>Group Chats</div>
										<div className="mono" style={{ fontWeight: 600, overflowWrap: "anywhere" }}>
											{commands.chatScopeSplit.groupMessages} msgs / {commands.chatScopeSplit.groupCommands} cmds
										</div>
									</div>
									<div className="sharp-subcard">
										<div style={{ color: "var(--color-text-dim)", fontSize: "11px" }}>Private DMs</div>
										<div className="mono" style={{ fontWeight: 600, overflowWrap: "anywhere" }}>
											{commands.chatScopeSplit.privateMessages} msgs / {commands.chatScopeSplit.privateCommands} cmds
										</div>
									</div>
								</div>
								<div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
									{commands.messageTypes.map((m) => (
										<SharpTag key={m.messageType} wrap>
											<span className="mono" style={{ color: "var(--color-status-green)" }}>
												{m.messageType}: {m.count} ({m.sharePercent}%)
											</span>
										</SharpTag>
									))}
								</div>
							</>
						)}
					</div>
				</div>
			</div>

			{/* Event Catalog + Parameter Drill-Down */}
			<div className="analytics-split-wide">
				<div className="sharp-card" style={{ padding: "16px 18px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
						<h3 style={{ fontSize: "15px", fontWeight: 600 }}>All Tracked Events</h3>
						<div style={{ position: "relative", flex: "1 1 200px", minWidth: 0, maxWidth: "100%" }}>
							<Search size={13} style={{ position: "absolute", left: "10px", top: "10px", color: "var(--color-text-dim)", pointerEvents: "none" }} />
							<input
								id="analytics-events-search"
								name="analyticsEventsSearch"
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Filter event name..."
								className="sharp-input"
								style={{ paddingLeft: "30px" }}
							/>
						</div>
					</div>

					<div className="sharp-table-wrap" style={{ maxHeight: "310px" }}>
						<table className="sharp-table">
							<thead>
								<tr>
									<th>Event Name</th>
									<th>Platform</th>
									<th style={{ textAlign: "right" }}>Count</th>
									<th style={{ textAlign: "right" }}>Users</th>
									<th style={{ textAlign: "right" }}>Share</th>
								</tr>
							</thead>
							<tbody>
								{filteredEvents.map((ev) => {
									const isActive = activeEventName === ev.eventName
									return (
										<tr
											key={ev.eventName}
											onClick={() => setSelectedEventName(ev.eventName)}
											className={`sharp-table__clickable ${isActive ? "sharp-table__active" : ""}`}
										>
											<td
												className="mono"
												style={{
													fontWeight: 600,
													color: CATEGORY_COLORS[ev.category] ?? "var(--color-primary-pink)",
												}}
											>
												{ev.eventName}
											</td>
											<td style={{ color: PLATFORM_COLORS[ev.platform] ?? "var(--color-text-muted)", fontSize: "12px" }}>
												{ev.platform}
											</td>
											<td className="mono" style={{ textAlign: "right", fontWeight: 600 }}>
												{ev.count.toLocaleString()}
											</td>
											<td className="mono" style={{ textAlign: "right", color: "var(--color-text-muted)" }}>
												{ev.uniqueUsers}
											</td>
											<td className="mono" style={{ textAlign: "right", color: "var(--color-text-dim)" }}>
												{ev.sharePercent}%
											</td>
										</tr>
									)
								})}
							</tbody>
						</table>
					</div>
				</div>

				{/* Event Parameter Drill-Down */}
				<div className="sharp-card" style={{ padding: "16px 18px", maxHeight: "385px", overflowY: "auto" }}>
					<h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: "10px" }}>
						Parameter Breakdown {activeEventName ? `— ${activeEventName}` : ""}
					</h3>
					{detailLoading ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							Loading parameter breakdown...
						</p>
					) : !displayedDetail ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							Select an event to inspect parameter distributions.
						</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: 0 }}>
							<div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(92px, 1fr))", gap: "8px", fontSize: "12px" }}>
								<div className="sharp-subcard">
									<div style={{ color: "var(--color-text-dim)", fontSize: "11px" }}>Occurrences</div>
									<div className="mono" style={{ fontWeight: 700, color: "var(--color-primary-pink)" }}>
										{displayedDetail.totalCount.toLocaleString()}
									</div>
								</div>
								<div className="sharp-subcard">
									<div style={{ color: "var(--color-text-dim)", fontSize: "11px" }}>Avg Duration</div>
									<div className="mono" style={{ fontWeight: 700, color: "var(--color-status-amber)" }}>
										{formatMs(displayedDetail.avgDurationMs)}
									</div>
								</div>
								<div className="sharp-subcard">
									<div style={{ color: "var(--color-text-dim)", fontSize: "11px" }}>Total Value</div>
									<div className="mono" style={{ fontWeight: 700, color: "var(--color-status-green)" }}>
										{displayedDetail.totalValue !== null
											? displayedDetail.totalValue.toLocaleString()
											: "—"}
									</div>
								</div>
							</div>

							{displayedDetail.paramDistributions.length === 0 ? (
								<p style={{ fontSize: "12.5px", color: "var(--color-text-muted)" }}>
									No structured JSON parameters recorded for this event.
								</p>
							) : (
								displayedDetail.paramDistributions.slice(0, 6).map((dist) => (
									<div key={dist.paramKey} className="sharp-subcard">
										<div
											className="mono"
											style={{
												fontSize: "12px",
												fontWeight: 600,
												color: "var(--color-accent-lavender)",
												marginBottom: "6px",
											}}
										>
											{dist.paramKey}
										</div>
										<div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
											{dist.values.map((v) => (
												<SharpTag key={`${dist.paramKey}-${v.value}`} wrap>
													<span className="mono">
														{v.value || "(empty)"}: <strong>{v.count}</strong>
													</span>
												</SharpTag>
											))}
										</div>
									</div>
								))
							)}

							{displayedDetail.recentEvents.length > 0 && (
								<div className="mono" style={{ fontSize: "11.5px", color: "var(--color-text-dim)" }}>
									Last seen: {formatRelativeTime(displayedDetail.recentEvents[0].occurredAt)}
								</div>
							)}
						</div>
					)}
				</div>
			</div>

			{/* HTTP API Route Telemetry */}
			<div className="sharp-card" style={{ padding: "16px 18px" }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
					<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
						<Globe size={15} color="var(--color-status-amber)" />
						<span>Backend HTTP API Telemetry</span>
					</h3>
					{httpStats && (
						<div className="mono" style={{ display: "flex", gap: "14px", fontSize: "12px", color: "var(--color-text-muted)", flexWrap: "wrap" }}>
							<span>
								Reqs: <strong>{httpStats.totalRequests.toLocaleString()}</strong>
							</span>
							<span>
								Avg: <strong>{formatMs(httpStats.avgLatencyMs)}</strong>
							</span>
							<span>
								P95: <strong>{formatMs(httpStats.p95LatencyMs)}</strong>
							</span>
							<span>
								Err:{" "}
								<strong
									style={{
										color:
											httpStats.errorRate > 5
												? "var(--color-status-red)"
												: "var(--color-status-green)",
									}}
								>
									{httpStats.errorRate}%
								</strong>
							</span>
						</div>
					)}
				</div>
				{!httpStats || httpStats.topEndpoints.length === 0 ? (
					<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
						No HTTP API telemetry recorded in this range yet.
					</p>
				) : (
					<div className="sharp-table-wrap" style={{ maxHeight: "230px" }}>
						<table className="sharp-table">
							<thead>
								<tr>
									<th>Method</th>
									<th>Normalized Route</th>
									<th style={{ textAlign: "right" }}>Requests</th>
									<th style={{ textAlign: "right" }}>2xx / 4xx / 5xx</th>
									<th style={{ textAlign: "right" }}>Avg / P95</th>
								</tr>
							</thead>
							<tbody>
								{httpStats.topEndpoints.map((ep) => (
									<tr key={`${ep.method}-${ep.route}`}>
										<td
											className="mono"
											style={{
												fontWeight: 700,
												color:
													ep.method === "GET"
														? "var(--color-accent-lavender)"
														: ep.method === "POST"
															? "var(--color-status-green)"
															: ep.method === "DELETE"
																? "var(--color-status-red)"
																: "var(--color-status-amber)",
											}}
										>
											{ep.method}
										</td>
										<td className="mono">{ep.route}</td>
										<td className="mono" style={{ textAlign: "right", fontWeight: 600 }}>
											{ep.requests}
										</td>
										<td className="mono" style={{ textAlign: "right", color: "var(--color-text-muted)" }}>
											<span style={{ color: "var(--color-status-green)" }}>{ep.s2xx}</span> /{" "}
											<span style={{ color: "var(--color-status-amber)" }}>{ep.s4xx}</span> /{" "}
											<span style={{ color: "var(--color-status-red)" }}>{ep.s5xx}</span>
										</td>
										<td className="mono" style={{ textAlign: "right", color: "var(--color-text-muted)" }}>
											{formatMs(ep.avgLatencyMs)} / {formatMs(ep.p95LatencyMs)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}
			</div>
		</div>
	)
}
