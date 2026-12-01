import React, { useEffect, useState } from "react"
import { Globe, MessageSquare, Search, ShieldAlert, Terminal } from "lucide-react"
import { fetchAnalyticsEventDetail } from "../../services/api"
import type {
	AnalyticsCommandStats,
	AnalyticsEventDetail,
	AnalyticsEventSummary,
	AnalyticsFilterParams,
	AnalyticsHttpStats,
} from "../../types"
import { CATEGORY_COLORS, PLATFORM_COLORS, formatMs, formatRelativeTime } from "./analyticsHelpers"

interface AnalyticsEventsCommandsTabProps {
	events: AnalyticsEventSummary[]
	commands: AnalyticsCommandStats | null
	httpStats: AnalyticsHttpStats | null
	filters: AnalyticsFilterParams
}

export const AnalyticsEventsCommandsTab: React.FC<AnalyticsEventsCommandsTabProps> = ({
	events,
	commands,
	httpStats,
	filters,
}) => {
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
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "minmax(380px, 1.7fr) minmax(260px, 1fr)",
					gap: "14px",
				}}
			>
				{/* Top Commands Table */}
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
						<h4 style={{ fontSize: "0.92rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
							<Terminal size={15} color="#00f2fe" />
							Top WhatsApp Commands Leaderboard
						</h4>
						<span style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}>
							{commands?.topCommands.length ?? 0} commands tracked
						</span>
					</div>

					{!commands || commands.topCommands.length === 0 ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)", padding: "24px 0", textAlign: "center" }}>
							No command executions recorded in this window yet.
						</p>
					) : (
						<div style={{ overflowX: "auto", maxHeight: "290px", overflowY: "auto" }}>
							<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.78rem" }}>
								<thead>
									<tr style={{ color: "var(--text-dim)", textAlign: "left", borderBottom: "1px solid var(--border-color)" }}>
										<th style={{ padding: "6px 8px" }}>Command</th>
										<th style={{ padding: "6px 8px" }}>Category</th>
										<th style={{ padding: "6px 8px", textAlign: "right" }}>Runs</th>
										<th style={{ padding: "6px 8px", textAlign: "right" }}>Users</th>
										<th style={{ padding: "6px 8px", textAlign: "right" }}>Success</th>
										<th style={{ padding: "6px 8px", textAlign: "right" }}>Avg / P95</th>
									</tr>
								</thead>
								<tbody>
									{commands.topCommands.map((cmd, i) => (
										<tr key={cmd.commandName} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
											<td style={{ padding: "7px 8px", fontFamily: "var(--font-mono)", fontWeight: 600 }}>
												<span style={{ color: "var(--text-dim)", marginRight: "6px" }}>#{i + 1}</span>
												<span style={{ color: "#00f2fe" }}>.{cmd.commandName}</span>
												{cmd.aiDelegatedCount > 0 && (
													<span
														title={`${cmd.aiDelegatedCount} delegated by Hoshino AI`}
														style={{
															marginLeft: "6px",
															fontSize: "0.65rem",
															padding: "1px 5px",
															borderRadius: "4px",
															background: "rgba(192, 132, 252, 0.16)",
															color: "#c084fc",
														}}
													>
														AI:{cmd.aiDelegatedCount}
													</span>
												)}
											</td>
											<td style={{ padding: "7px 8px", color: "var(--text-muted)", textTransform: "capitalize" }}>
												{cmd.commandCategory}
											</td>
											<td style={{ padding: "7px 8px", textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 700 }}>
												{cmd.executions.toLocaleString()}
											</td>
											<td style={{ padding: "7px 8px", textAlign: "right", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
												{cmd.uniqueUsers}
											</td>
											<td
												style={{
													padding: "7px 8px",
													textAlign: "right",
													fontFamily: "var(--font-mono)",
													color: cmd.successRate >= 95 ? "#34d399" : cmd.successRate >= 80 ? "#fbbf24" : "#f87171",
												}}
											>
												{cmd.successRate}%
											</td>
											<td style={{ padding: "7px 8px", textAlign: "right", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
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
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					<div className="glass-card" style={{ padding: "16px" }}>
						<h4 style={{ fontSize: "0.88rem", fontWeight: 600, marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
							<ShieldAlert size={15} color="#fb923c" />
							Command & Anti-Spam Funnel
						</h4>
						{funnel && (
							<div style={{ display: "flex", flexDirection: "column", gap: "7px", fontSize: "0.76rem" }}>
								{[
									{ label: "Total Triggered", val: funnel.triggered, color: "#38bdf8" },
									{ label: "Executed Successfully", val: funnel.executedSuccess, color: "#34d399" },
									{ label: "Failed / Timeout", val: funnel.failedOrTimeout, color: "#f87171" },
									{ label: "Cooldown Blocked", val: funnel.cooldownBlocked, color: "#fbbf24" },
									{ label: "Spam Warnings", val: funnel.spamWarnings, color: "#fb923c" },
									{ label: "Auto-Blacklisted", val: funnel.autoBlacklisted, color: "#ef4444" },
								].map((step) => (
									<div key={step.label}>
										<div style={{ display: "flex", justifyContent: "space-between", marginBottom: "3px" }}>
											<span style={{ color: "var(--text-muted)" }}>{step.label}</span>
											<span style={{ fontFamily: "var(--font-mono)", fontWeight: 600, color: step.color }}>{step.val}</span>
										</div>
										<div style={{ height: "5px", borderRadius: "999px", background: "rgba(255,255,255,0.06)" }}>
											<div
												style={{
													width: `${step.val > 0 ? Math.max(4, Math.round((step.val / maxFunnel) * 100)) : 0}%`,
													height: "100%",
													borderRadius: "999px",
													background: step.color,
												}}
											/>
										</div>
									</div>
								))}
							</div>
						)}
					</div>

					<div className="glass-card" style={{ padding: "16px" }}>
						<h4 style={{ fontSize: "0.88rem", fontWeight: 600, marginBottom: "8px", display: "flex", alignItems: "center", gap: "6px" }}>
							<MessageSquare size={14} color="#25d366" />
							Message Types & Chat Scope
						</h4>
						{commands && (
							<>
								<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "10px", fontSize: "0.74rem" }}>
									<div style={{ padding: "6px 8px", borderRadius: "6px", background: "rgba(255,255,255,0.03)" }}>
										<div style={{ color: "var(--text-dim)", fontSize: "0.68rem" }}>Group Chats</div>
										<div style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
											{commands.chatScopeSplit.groupMessages} msgs / {commands.chatScopeSplit.groupCommands} cmds
										</div>
									</div>
									<div style={{ padding: "6px 8px", borderRadius: "6px", background: "rgba(255,255,255,0.03)" }}>
										<div style={{ color: "var(--text-dim)", fontSize: "0.68rem" }}>Private DMs</div>
										<div style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
											{commands.chatScopeSplit.privateMessages} msgs / {commands.chatScopeSplit.privateCommands} cmds
										</div>
									</div>
								</div>
								<div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
									{commands.messageTypes.map((m) => (
										<span
											key={m.messageType}
											style={{
												fontSize: "0.72rem",
												padding: "3px 8px",
												borderRadius: "6px",
												background: "rgba(37, 211, 102, 0.1)",
												border: "1px solid rgba(37, 211, 102, 0.25)",
												color: "#34d399",
												fontFamily: "var(--font-mono)",
											}}
										>
											{m.messageType}: {m.count} ({m.sharePercent}%)
										</span>
									))}
								</div>
							</>
						)}
					</div>
				</div>
			</div>

			{/* Firebase Event Catalog + Parameter Drill-Down */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "minmax(360px, 1.4fr) minmax(300px, 1fr)",
					gap: "14px",
				}}
			>
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", marginBottom: "10px", flexWrap: "wrap" }}>
						<h4 style={{ fontSize: "0.92rem", fontWeight: 600 }}>All Tracked Events</h4>
						<div style={{ position: "relative", minWidth: "200px" }}>
							<Search size={13} style={{ position: "absolute", left: "9px", top: "9px", color: "var(--text-dim)" }} />
							<input
								type="text"
								value={search}
								onChange={(e) => setSearch(e.target.value)}
								placeholder="Filter event name..."
								style={{
									width: "100%",
									padding: "6px 10px 6px 28px",
									borderRadius: "8px",
									border: "1px solid var(--border-color)",
									background: "rgba(255,255,255,0.04)",
									color: "var(--text-main)",
									fontSize: "0.78rem",
								}}
							/>
						</div>
					</div>

					<div style={{ maxHeight: "310px", overflowY: "auto" }}>
						<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.77rem" }}>
							<thead>
								<tr style={{ color: "var(--text-dim)", textAlign: "left", borderBottom: "1px solid var(--border-color)" }}>
									<th style={{ padding: "6px 8px" }}>Event Name</th>
									<th style={{ padding: "6px 8px" }}>Platform</th>
									<th style={{ padding: "6px 8px", textAlign: "right" }}>Count</th>
									<th style={{ padding: "6px 8px", textAlign: "right" }}>Users</th>
									<th style={{ padding: "6px 8px", textAlign: "right" }}>Share</th>
								</tr>
							</thead>
							<tbody>
								{filteredEvents.map((ev) => {
									const isActive = activeEventName === ev.eventName
									return (
										<tr
											key={ev.eventName}
											onClick={() => setSelectedEventName(ev.eventName)}
											style={{
												cursor: "pointer",
												background: isActive ? "rgba(0, 242, 254, 0.1)" : "transparent",
												borderBottom: "1px solid rgba(255,255,255,0.04)",
											}}
										>
											<td style={{ padding: "7px 8px", fontFamily: "var(--font-mono)", fontWeight: 600, color: CATEGORY_COLORS[ev.category] || "#00f2fe" }}>
												{ev.eventName}
											</td>
											<td style={{ padding: "7px 8px", color: PLATFORM_COLORS[ev.platform] || "var(--text-muted)", fontSize: "0.72rem" }}>
												{ev.platform}
											</td>
											<td style={{ padding: "7px 8px", textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 600 }}>
												{ev.count.toLocaleString()}
											</td>
											<td style={{ padding: "7px 8px", textAlign: "right", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
												{ev.uniqueUsers}
											</td>
											<td style={{ padding: "7px 8px", textAlign: "right", fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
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
				<div className="glass-card" style={{ padding: "16px 18px", maxHeight: "375px", overflowY: "auto" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "10px" }}>
						Parameter Breakdown {activeEventName ? `— ${activeEventName}` : ""}
					</h4>
					{detailLoading ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Loading parameter breakdown...</p>
					) : !displayedDetail ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Select an event to inspect parameter distributions.</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
							<div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "6px", fontSize: "0.74rem" }}>
								<div style={{ padding: "6px 8px", borderRadius: "6px", background: "rgba(255,255,255,0.03)" }}>
									<div style={{ color: "var(--text-dim)", fontSize: "0.68rem" }}>Occurrences</div>
									<div style={{ fontWeight: 700, color: "#00f2fe" }}>{displayedDetail.totalCount.toLocaleString()}</div>
								</div>
								<div style={{ padding: "6px 8px", borderRadius: "6px", background: "rgba(255,255,255,0.03)" }}>
									<div style={{ color: "var(--text-dim)", fontSize: "0.68rem" }}>Avg Duration</div>
									<div style={{ fontWeight: 700, color: "#fbbf24" }}>{formatMs(displayedDetail.avgDurationMs)}</div>
								</div>
								<div style={{ padding: "6px 8px", borderRadius: "6px", background: "rgba(255,255,255,0.03)" }}>
									<div style={{ color: "var(--text-dim)", fontSize: "0.68rem" }}>Total Value</div>
									<div style={{ fontWeight: 700, color: "#34d399" }}>
										{displayedDetail.totalValue !== null ? displayedDetail.totalValue.toLocaleString() : "—"}
									</div>
								</div>
							</div>

							{displayedDetail.paramDistributions.length === 0 ? (
								<p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>No structured JSON parameters recorded for this event.</p>
							) : (
								displayedDetail.paramDistributions.slice(0, 6).map((dist) => (
									<div key={dist.paramKey} style={{ padding: "8px 10px", borderRadius: "8px", background: "rgba(255,255,255,0.025)", border: "1px solid var(--border-color)" }}>
										<div style={{ fontSize: "0.74rem", fontFamily: "var(--font-mono)", fontWeight: 600, color: "#a78bfa", marginBottom: "5px" }}>
											{dist.paramKey}
										</div>
										<div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
											{dist.values.map((v) => (
												<span
													key={`${dist.paramKey}-${v.value}`}
													style={{
														fontSize: "0.7rem",
														padding: "2px 7px",
														borderRadius: "6px",
														background: "rgba(255,255,255,0.05)",
														fontFamily: "var(--font-mono)",
													}}
												>
													{v.value || "(empty)"}: <strong>{v.count}</strong>
												</span>
											))}
										</div>
									</div>
								))
							)}

							{displayedDetail.recentEvents.length > 0 && (
								<div style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}>
									Last seen: {formatRelativeTime(displayedDetail.recentEvents[0].occurredAt)}
								</div>
							)}
						</div>
					)}
				</div>
			</div>

			{/* HTTP API Route Telemetry */}
			<div className="glass-card" style={{ padding: "16px 18px" }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
					<h4 style={{ fontSize: "0.92rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
						<Globe size={15} color="#fbbf24" />
						Backend HTTP API Telemetry
					</h4>
					{httpStats && (
						<div style={{ display: "flex", gap: "12px", fontSize: "0.74rem", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
							<span>Reqs: <strong>{httpStats.totalRequests.toLocaleString()}</strong></span>
							<span>Avg: <strong>{formatMs(httpStats.avgLatencyMs)}</strong></span>
							<span>P95: <strong>{formatMs(httpStats.p95LatencyMs)}</strong></span>
							<span>Err: <strong style={{ color: httpStats.errorRate > 5 ? "#f87171" : "#34d399" }}>{httpStats.errorRate}%</strong></span>
						</div>
					)}
				</div>
				{!httpStats || httpStats.topEndpoints.length === 0 ? (
					<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No HTTP API telemetry recorded in this range yet.</p>
				) : (
					<div style={{ overflowX: "auto", maxHeight: "220px", overflowY: "auto" }}>
						<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.76rem" }}>
							<thead>
								<tr style={{ color: "var(--text-dim)", textAlign: "left", borderBottom: "1px solid var(--border-color)" }}>
									<th style={{ padding: "6px 8px" }}>Method</th>
									<th style={{ padding: "6px 8px" }}>Normalized Route</th>
									<th style={{ padding: "6px 8px", textAlign: "right" }}>Requests</th>
									<th style={{ padding: "6px 8px", textAlign: "right" }}>2xx / 4xx / 5xx</th>
									<th style={{ padding: "6px 8px", textAlign: "right" }}>Avg / P95</th>
								</tr>
							</thead>
							<tbody>
								{httpStats.topEndpoints.map((ep) => (
									<tr key={`${ep.method}-${ep.route}`} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
										<td style={{ padding: "6px 8px", fontFamily: "var(--font-mono)", fontWeight: 700, color: ep.method === "GET" ? "#38bdf8" : ep.method === "POST" ? "#34d399" : ep.method === "DELETE" ? "#f87171" : "#fbbf24" }}>
											{ep.method}
										</td>
										<td style={{ padding: "6px 8px", fontFamily: "var(--font-mono)" }}>{ep.route}</td>
										<td style={{ padding: "6px 8px", textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 600 }}>{ep.requests}</td>
										<td style={{ padding: "6px 8px", textAlign: "right", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
											<span style={{ color: "#34d399" }}>{ep.s2xx}</span> /{" "}
											<span style={{ color: "#fbbf24" }}>{ep.s4xx}</span> /{" "}
											<span style={{ color: "#f87171" }}>{ep.s5xx}</span>
										</td>
										<td style={{ padding: "6px 8px", textAlign: "right", fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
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
