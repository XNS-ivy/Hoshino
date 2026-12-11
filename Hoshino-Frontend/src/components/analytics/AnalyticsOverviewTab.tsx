import type React from "react"
import {
	Activity,
	Bot,
	CheckCircle2,
	Gauge,
	MessageSquare,
	Terminal,
	Users,
} from "lucide-react"
import type { AnalyticsOverview } from "../../types"
import {
	CATEGORY_COLORS,
	PLATFORM_COLORS,
	formatCompact,
	formatMs,
} from "./analyticsHelpers"

interface AnalyticsOverviewTabProps {
	overview: AnalyticsOverview | null
	loading: boolean
}

/** Primary overview tab matching Page 3 (`11603` KPI row, `11634` trend, `11683` breakdowns). */
export const AnalyticsOverviewTab: React.FC<AnalyticsOverviewTabProps> = ({
	overview,
	loading,
}) => {
	if (loading && !overview) {
		return (
			<div
				className="sharp-card"
				style={{ padding: "56px 20px", textAlign: "center", color: "var(--color-text-muted)" }}
			>
				Loading Hoshino Analytics overview...
			</div>
		)
	}

	if (!overview) {
		return (
			<div
				className="sharp-card"
				style={{ padding: "56px 20px", textAlign: "center", color: "var(--color-text-muted)" }}
			>
				No analytics data available yet. Trigger a Test Event or use the bot to start collecting telemetry.
			</div>
		)
	}

	const maxEvents = Math.max(1, ...overview.timeSeries.map((pt) => pt.events))
	const maxUsers = Math.max(1, ...overview.timeSeries.map((pt) => pt.activeUsers))

	const kpiCards = [
		{
			label: "Active Users (30m)",
			value: formatCompact(overview.realtimeActiveUsers30m),
			valueColor: "var(--color-status-green)",
			sub: `DAU ${overview.dau} · WAU ${overview.wau} · MAU ${overview.mau}`,
			subColor: "var(--color-text-dim)",
			bladeClass: "sharp-blade sharp-blade--green",
			icon: <span className="status-dot connected" aria-hidden="true" />,
		},
		{
			label: "Total Events",
			value: formatCompact(overview.totalEvents),
			valueColor: "var(--color-primary-pink)",
			sub: `Range: ${overview.range.toUpperCase()} UTC`,
			subColor: "var(--color-text-dim)",
			bladeClass: "sharp-blade",
			icon: <Activity size={14} color="var(--color-primary-pink)" />,
		},
		{
			label: `Active Users (${overview.range})`,
			value: formatCompact(overview.activeUsersInRange),
			valueColor: "var(--color-accent-lavender)",
			sub: `New ${overview.newUsersInRange} · Ret ${overview.returningUsersInRange}`,
			subColor: "var(--color-text-dim)",
			bladeClass: "sharp-blade sharp-blade--lavender",
			icon: <Users size={14} color="var(--color-accent-lavender)" />,
		},
		{
			label: "Commands Executed",
			value: formatCompact(overview.totalCommands),
			valueColor: "var(--color-text-main)",
			sub: (
				<span style={{ display: "inline-flex", alignItems: "center", gap: "4px", color: "var(--color-status-green)" }}>
					<CheckCircle2 size={12} />
					<span>{overview.commandSuccessRate}% success rate</span>
				</span>
			),
			subColor: "var(--color-status-green)",
			bladeClass: "sharp-blade",
			icon: <Terminal size={14} color="var(--color-primary-pink)" />,
		},
		{
			label: "Avg Cmd Latency",
			value: formatMs(overview.avgCommandLatencyMs),
			valueColor: "var(--color-status-amber)",
			sub: `Stickiness: ${overview.stickinessPercent}% DAU/MAU`,
			subColor: "var(--color-text-dim)",
			bladeClass: "sharp-blade",
			icon: <Gauge size={14} color="var(--color-status-amber)" />,
		},
		{
			label: "WhatsApp Messages",
			value: formatCompact(overview.messagesReceived + overview.messagesSent),
			valueColor: "var(--color-status-green)",
			sub: `In ${formatCompact(overview.messagesReceived)} · Out ${formatCompact(overview.messagesSent)}`,
			subColor: "var(--color-text-dim)",
			bladeClass: "sharp-blade sharp-blade--green",
			icon: <MessageSquare size={14} color="var(--color-status-green)" />,
		},
	]

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* 6-Tile KPI Summary Row */}
			<div className="analytics-kpi-grid">
				{kpiCards.map((card) => (
					<div
						key={card.label}
						className="sharp-card"
						style={{
							padding: "14px 16px",
							display: "flex",
							flexDirection: "column",
							justifyContent: "space-between",
							gap: "8px",
						}}
					>
						<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
							<span style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
								{card.label}
							</span>
							{card.icon}
						</div>
						<div
							style={{
								fontSize: "28px",
								fontWeight: 700,
								lineHeight: 1.15,
								color: card.valueColor,
							}}
						>
							{card.value}
						</div>
						<div
							style={{
								fontSize: "12px",
								color: card.subColor,
								lineHeight: 1.35,
							}}
						>
							{card.sub}
						</div>
						<span
							className={card.bladeClass}
							style={{ width: "44px" }}
							aria-hidden="true"
						/>
					</div>
				))}
			</div>

			{/* Activity & Engagement Trend */}
			<div
				className="sharp-card"
				style={{
					padding: "16px 20px",
					display: "flex",
					flexDirection: "column",
					gap: "12px",
				}}
			>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						flexWrap: "wrap",
						gap: "8px",
					}}
				>
					<div>
						<h3 style={{ fontSize: "15px", fontWeight: 600 }}>
							Activity & Engagement Trend ({overview.range === "24h" ? "Hourly UTC" : "Daily UTC"})
						</h3>
						<p style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
							Total events (Sakura bars) with active users (Lavender markers) across window
						</p>
					</div>
					<div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "var(--color-text-muted)" }}>
						<span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
							<span
								style={{
									width: "10px",
									height: "10px",
									background: "linear-gradient(180deg, var(--color-primary-pink), var(--color-primary-rose))",
									borderRadius: "var(--radius-button)",
								}}
							/>
							Events (max {maxEvents})
						</span>
						<span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
							<span
								style={{
									width: "8px",
									height: "8px",
									borderRadius: "50%",
									background: "var(--color-accent-lavender)",
								}}
							/>
							Active Users (max {maxUsers})
						</span>
					</div>
				</div>

				<div
					className="sharp-subcard"
					style={{
						display: "flex",
						alignItems: "flex-end",
						gap: overview.timeSeries.length > 35 ? "2px" : "6px",
						height: "164px",
						padding: "14px 10px 26px",
						position: "relative",
					}}
				>
					{overview.timeSeries.map((pt, idx) => {
						const barHeightPct = Math.max(4, Math.round((pt.events / maxEvents) * 100))
						const userHeightPct = Math.round((pt.activeUsers / maxUsers) * 90)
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
											width: "7px",
											height: "7px",
											borderRadius: "50%",
											background: "var(--color-accent-lavender)",
											boxShadow: "0 0 8px var(--color-accent-lavender)",
											zIndex: 2,
										}}
									/>
								)}
								<div
									style={{
										width: "100%",
										maxWidth: "28px",
										height: `${barHeightPct}%`,
										borderRadius: "var(--radius-button)",
										background:
											pt.events > 0
												? "linear-gradient(180deg, var(--color-primary-pink) 0%, var(--color-primary-rose) 100%)"
												: "var(--color-border-subtle)",
										transition: "height 0.25s ease",
									}}
								/>
								{showLabel && (
									<span
										className="mono analytics-trend-label"
										style={{
											position: "absolute",
											bottom: "-21px",
											fontSize: "11px",
											color: "var(--color-text-dim)",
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

			{/* Platforms + Categories + Multi-Agent Breakdown */}
			<div className="analytics-breakdown-grid">
				<div className="sharp-card" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
					<span className="sharp-blade" style={{ width: "40px" }} aria-hidden="true" />
					<h3 style={{ fontSize: "16px", fontWeight: 600 }}>Platforms</h3>
					{overview.byPlatform.length === 0 ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							No events recorded yet.
						</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
							{overview.byPlatform.map((item) => {
								const color = PLATFORM_COLORS[item.platform] ?? "var(--color-primary-pink)"
								return (
									<div key={item.platform}>
										<div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "5px" }}>
											<span style={{ textTransform: "capitalize", fontWeight: 600, color }}>
												{item.platform}
											</span>
											<span className="mono" style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
												{item.count.toLocaleString()} ({item.sharePercent}%)
											</span>
										</div>
										<div className="sharp-progress-track">
											<div
												className="sharp-progress-fill"
												style={{
													width: `${Math.max(3, item.sharePercent)}%`,
													background: color,
												}}
											/>
										</div>
									</div>
								)
							})}
						</div>
					)}
				</div>

				<div className="sharp-card" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
					<span className="sharp-blade sharp-blade--lavender" style={{ width: "40px" }} aria-hidden="true" />
					<h3 style={{ fontSize: "16px", fontWeight: 600 }}>Event Categories</h3>
					{overview.byCategory.length === 0 ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							No categories recorded yet.
						</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
							{overview.byCategory.map((item) => {
								const color = CATEGORY_COLORS[item.category] ?? "var(--color-accent-lavender)"
								return (
									<div key={item.category}>
										<div style={{ display: "flex", justifyContent: "space-between", fontSize: "13px", marginBottom: "5px" }}>
											<span style={{ textTransform: "capitalize", fontWeight: 600, color }}>
												{item.category}
											</span>
											<span className="mono" style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
												{item.count.toLocaleString()} ({item.sharePercent}%)
											</span>
										</div>
										<div className="sharp-progress-track">
											<div
												className="sharp-progress-fill"
												style={{
													width: `${Math.max(3, item.sharePercent)}%`,
													background: color,
												}}
											/>
										</div>
									</div>
								)
							})}
						</div>
					)}
				</div>

				<div className="sharp-card" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
					<span className="sharp-blade sharp-blade--green" style={{ width: "40px" }} aria-hidden="true" />
					<h3 style={{ fontSize: "16px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
						<Bot size={16} color="var(--color-status-green)" />
						<span>Multi-Agent Telemetry</span>
					</h3>
					{overview.byAgent.length === 0 ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							No agent activity recorded yet.
						</p>
					) : (
						<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
							{overview.byAgent.map((ag) => (
								<div
									key={ag.agentId}
									className="sharp-subcard"
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										gap: "10px",
									}}
								>
									<div style={{ minWidth: 0 }}>
										<div className="mono" style={{ fontWeight: 600, fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis" }}>
											{ag.agentId}
										</div>
										<div style={{ fontSize: "11.5px", color: "var(--color-text-dim)" }}>
											{ag.activeUsers} users · {ag.messages} msgs · {ag.commands} cmds
										</div>
									</div>
									<span
										className="mono"
										style={{ fontWeight: 700, fontSize: "13px", color: "var(--color-primary-pink)", flexShrink: 0 }}
									>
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
