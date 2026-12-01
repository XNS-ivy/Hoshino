import React from "react"
import { Activity, Bot, CheckCircle2, Gauge, MessageSquare, Terminal, Users } from "lucide-react"
import type { AnalyticsOverview } from "../../types"
import { CATEGORY_COLORS, PLATFORM_COLORS, formatCompact, formatMs } from "./analyticsHelpers"

interface AnalyticsOverviewTabProps {
	overview: AnalyticsOverview | null
	loading: boolean
}

export const AnalyticsOverviewTab: React.FC<AnalyticsOverviewTabProps> = ({
	overview,
	loading,
}) => {
	if (loading && !overview) {
		return (
			<div style={{ padding: "60px 20px", textAlign: "center", color: "var(--text-muted)" }}>
				Loading Hoshino Analytics overview...
			</div>
		)
	}

	if (!overview) {
		return (
			<div style={{ padding: "60px 20px", textAlign: "center", color: "var(--text-muted)" }}>
				No analytics data available yet. Trigger a Test Event or use the bot to start collecting telemetry.
			</div>
		)
	}

	const maxEvents = Math.max(1, ...overview.timeSeries.map((pt) => pt.events))
	const maxUsers = Math.max(1, ...overview.timeSeries.map((pt) => pt.activeUsers))

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* Primary KPI Grid */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
					gap: "12px",
				}}
			>
				<div className="glass-card" style={{ padding: "14px 16px" }}>
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Active Users (30m)</span>
						<span
							style={{
								width: "8px",
								height: "8px",
								borderRadius: "50%",
								background: "#10b981",
								boxShadow: "0 0 10px #10b981",
							}}
						/>
					</div>
					<div style={{ fontSize: "1.65rem", fontWeight: 700, color: "#34d399" }}>
						{formatCompact(overview.realtimeActiveUsers30m)}
					</div>
					<div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "4px" }}>
						DAU {overview.dau} • WAU {overview.wau} • MAU {overview.mau}
					</div>
				</div>

				<div className="glass-card" style={{ padding: "14px 16px" }}>
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Total Events</span>
						<Activity size={15} color="#00f2fe" />
					</div>
					<div style={{ fontSize: "1.65rem", fontWeight: 700, color: "#00f2fe" }}>
						{formatCompact(overview.totalEvents)}
					</div>
					<div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "4px" }}>
						Range: {overview.range.toUpperCase()}
					</div>
				</div>

				<div className="glass-card" style={{ padding: "14px 16px" }}>
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Active Users ({overview.range})</span>
						<Users size={15} color="#c084fc" />
					</div>
					<div style={{ fontSize: "1.65rem", fontWeight: 700, color: "#c084fc" }}>
						{formatCompact(overview.activeUsersInRange)}
					</div>
					<div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "4px" }}>
						New {overview.newUsersInRange} • Returning {overview.returningUsersInRange}
					</div>
				</div>

				<div className="glass-card" style={{ padding: "14px 16px" }}>
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Commands Executed</span>
						<Terminal size={15} color="#38bdf8" />
					</div>
					<div style={{ fontSize: "1.65rem", fontWeight: 700, color: "#38bdf8" }}>
						{formatCompact(overview.totalCommands)}
					</div>
					<div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "4px", display: "flex", alignItems: "center", gap: "4px" }}>
						<CheckCircle2 size={12} color="#34d399" />
						{overview.commandSuccessRate}% success rate
					</div>
				</div>

				<div className="glass-card" style={{ padding: "14px 16px" }}>
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Avg Cmd Latency</span>
						<Gauge size={15} color="#fbbf24" />
					</div>
					<div style={{ fontSize: "1.65rem", fontWeight: 700, color: "#fbbf24" }}>
						{formatMs(overview.avgCommandLatencyMs)}
					</div>
					<div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "4px" }}>
						Stickiness: {overview.stickinessPercent}% DAU/MAU
					</div>
				</div>

				<div className="glass-card" style={{ padding: "14px 16px" }}>
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>WhatsApp Messages</span>
						<MessageSquare size={15} color="#25d366" />
					</div>
					<div style={{ fontSize: "1.65rem", fontWeight: 700, color: "#25d366" }}>
						{formatCompact(overview.messagesReceived + overview.messagesSent)}
					</div>
					<div style={{ fontSize: "0.72rem", color: "var(--text-dim)", marginTop: "4px" }}>
						In {formatCompact(overview.messagesReceived)} • Out {formatCompact(overview.messagesSent)}
					</div>
				</div>
			</div>

			{/* Time-Series Event & Active User Trend */}
			<div className="glass-card" style={{ padding: "18px 20px" }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", flexWrap: "wrap", gap: "8px" }}>
					<div>
						<h4 style={{ fontSize: "0.95rem", fontWeight: 600 }}>
							Activity & Engagement Trend ({overview.range === "24h" ? "Hourly UTC" : "Daily UTC"})
						</h4>
						<p style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>
							Total events (bars) with active users (purple dot markers) across the selected time window
						</p>
					</div>
					<div style={{ display: "flex", gap: "14px", fontSize: "0.74rem", color: "var(--text-muted)" }}>
						<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
							<span style={{ width: "10px", height: "10px", borderRadius: "2px", background: "linear-gradient(180deg, #00f2fe, #4facfe)" }} />
							Events (max {maxEvents})
						</span>
						<span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
							<span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#c084fc" }} />
							Active Users (max {maxUsers})
						</span>
					</div>
				</div>

				<div
					style={{
						display: "flex",
						alignItems: "flex-end",
						gap: overview.timeSeries.length > 35 ? "2px" : "4px",
						height: "155px",
						padding: "10px 4px 22px",
						position: "relative",
						borderBottom: "1px solid var(--border-color)",
					}}
				>
					{overview.timeSeries.map((pt, idx) => {
						const barHeightPct = Math.max(3, Math.round((pt.events / maxEvents) * 100))
						const userHeightPct = Math.round((pt.activeUsers / maxUsers) * 92)
						const showLabel =
							overview.timeSeries.length <= 14 ||
							idx === 0 ||
							idx === overview.timeSeries.length - 1 ||
							idx % Math.ceil(overview.timeSeries.length / 8) === 0

						return (
							<div
								key={`${pt.label}-${idx}`}
								title={`${pt.label} | Events: ${pt.events} | Commands: ${pt.commands} | Active Users: ${pt.activeUsers}`}
								style={{
									flex: 1,
									height: "100%",
									display: "flex",
									flexDirection: "column",
									justifyContent: "flex-end",
									alignItems: "center",
									position: "relative",
								}}
							>
								{pt.activeUsers > 0 && (
									<span
										style={{
											position: "absolute",
											bottom: `${userHeightPct}%`,
											width: "6px",
											height: "6px",
											borderRadius: "50%",
											background: "#c084fc",
											boxShadow: "0 0 6px rgba(192, 132, 252, 0.9)",
											zIndex: 2,
										}}
									/>
								)}
								<div
									style={{
										width: "100%",
										maxWidth: "24px",
										height: `${barHeightPct}%`,
										borderRadius: "4px 4px 1px 1px",
										background:
											pt.events > 0
												? "linear-gradient(180deg, rgba(0, 242, 254, 0.85) 0%, rgba(79, 172, 254, 0.35) 100%)"
												: "rgba(255, 255, 255, 0.05)",
										transition: "height 0.25s ease",
									}}
								/>
								{showLabel && (
									<span
										style={{
											position: "absolute",
											bottom: "-20px",
											fontSize: "0.66rem",
											fontFamily: "var(--font-mono)",
											color: "var(--text-dim)",
											whiteSpace: "nowrap",
										}}
									>
										{pt.label}
									</span>
								)}
							</div>
						)
					})}
				</div>
			</div>

			{/* Platform + Category + Multi-Agent Breakdown */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
					gap: "14px",
				}}
			>
				{/* Platform Breakdown */}
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "12px" }}>
						Events by Platform
					</h4>
					{overview.byPlatform.length === 0 ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No events recorded yet.</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
							{overview.byPlatform.map((item) => {
								const color = PLATFORM_COLORS[item.platform] || "#38bdf8"
								return (
									<div key={item.platform}>
										<div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "4px" }}>
											<span style={{ textTransform: "capitalize", fontWeight: 500, color }}>{item.platform}</span>
											<span style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
												{item.count.toLocaleString()} ({item.sharePercent}%)
											</span>
										</div>
										<div style={{ height: "6px", borderRadius: "999px", background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
											<div style={{ width: `${Math.max(2, item.sharePercent)}%`, height: "100%", background: color, borderRadius: "999px" }} />
										</div>
									</div>
								)
							})}
						</div>
					)}
				</div>

				{/* Category Breakdown */}
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "12px" }}>
						Events by Category
					</h4>
					{overview.byCategory.length === 0 ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No categories recorded yet.</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
							{overview.byCategory.map((item) => {
								const color = CATEGORY_COLORS[item.category] || "#00f2fe"
								return (
									<div key={item.category}>
										<div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.8rem", marginBottom: "4px" }}>
											<span style={{ textTransform: "capitalize", fontWeight: 500, color }}>{item.category}</span>
											<span style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
												{item.count.toLocaleString()} ({item.sharePercent}%)
											</span>
										</div>
										<div style={{ height: "6px", borderRadius: "999px", background: "rgba(255,255,255,0.06)", overflow: "hidden" }}>
											<div style={{ width: `${Math.max(2, item.sharePercent)}%`, height: "100%", background: color, borderRadius: "999px" }} />
										</div>
									</div>
								)
							})}
						</div>
					)}
				</div>

				{/* Multi-Agent Activity Comparison */}
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "12px", display: "flex", alignItems: "center", gap: "6px" }}>
						<Bot size={15} color="#00f2fe" />
						Activity by Agent
					</h4>
					{overview.byAgent.length === 0 ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No agent activity recorded yet.</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
							{overview.byAgent.map((ag) => (
								<div
									key={ag.agentId}
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										padding: "8px 10px",
										borderRadius: "8px",
										background: "rgba(255,255,255,0.03)",
										border: "1px solid var(--border-color)",
										fontSize: "0.78rem",
									}}
								>
									<div>
										<div style={{ fontWeight: 600, fontFamily: "var(--font-mono)" }}>{ag.agentId}</div>
										<div style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>
											{ag.activeUsers} users • {ag.messages} msgs • {ag.commands} cmds
										</div>
									</div>
									<span style={{ fontWeight: 700, color: "#00f2fe", fontFamily: "var(--font-mono)" }}>
										{formatCompact(ag.events)}
									</span>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	)
}
