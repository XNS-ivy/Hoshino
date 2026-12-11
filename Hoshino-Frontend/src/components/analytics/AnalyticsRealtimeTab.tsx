import type React from "react"
import { useState } from "react"
import { Activity, Pause, Play, Radio } from "lucide-react"
import type { AnalyticsLiveEvent, AnalyticsRealtime } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { SharpTag } from "../ui/SharpTag"
import {
	CATEGORY_COLORS,
	PLATFORM_COLORS,
	formatMs,
	formatRelativeTime,
	shortenJid,
} from "./analyticsHelpers"

interface AnalyticsRealtimeTabProps {
	realtime: AnalyticsRealtime | null
	autoRefresh: boolean
	onToggleAutoRefresh: () => void
}

/** Realtime 30-minute pulse, per-minute bar chart & live DebugView stream (`12521`). */
export const AnalyticsRealtimeTab: React.FC<AnalyticsRealtimeTabProps> = ({
	realtime,
	autoRefresh,
	onToggleAutoRefresh,
}) => {
	const [selectedEvent, setSelectedEvent] = useState<AnalyticsLiveEvent | null>(null)

	if (!realtime) {
		return (
			<div
				className="sharp-card"
				style={{ padding: "56px 20px", textAlign: "center", color: "var(--color-text-muted)" }}
			>
				Connecting to Hoshino Realtime Telemetry...
			</div>
		)
	}

	const maxMinEvents = Math.max(1, ...realtime.perMinuteTrend.map((m) => m.events))
	const inspected = selectedEvent ?? realtime.liveFeed[0] ?? null

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* Top Realtime Hero & 30m Per-Minute Chart */}
			<div className="analytics-split-wide">
				<div
					className="sharp-card"
					style={{
						padding: "18px 20px",
						borderColor: "var(--color-border-glow)",
						display: "flex",
						flexDirection: "column",
						justifyContent: "space-between",
						gap: "12px",
					}}
				>
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						<span className="sharp-blade" style={{ width: "48px" }} aria-hidden="true" />
						<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
							<span
								className="mono"
								style={{
									fontSize: "12px",
									fontWeight: 700,
									color: "var(--color-primary-pink)",
									display: "inline-flex",
									alignItems: "center",
									gap: "6px",
								}}
							>
								<Radio size={14} />
								<span>USERS IN LAST 30 MINUTES</span>
							</span>
							<SharpButton
								variant="surface"
								size="sm"
								onClick={onToggleAutoRefresh}
							>
								{autoRefresh ? <Pause size={12} /> : <Play size={12} />}
								<span>{autoRefresh ? "Live (5s)" : "Paused"}</span>
							</SharpButton>
						</div>
					</div>

					<div>
						<div style={{ fontSize: "44px", fontWeight: 700, lineHeight: 1.05, color: "var(--color-text-main)" }}>
							{realtime.activeUsers30m}
						</div>
						<div style={{ fontSize: "13px", color: "var(--color-text-muted)", marginTop: "6px" }}>
							<strong style={{ color: "var(--color-status-green)" }}>
								{realtime.events30m.toLocaleString()}
							</strong>{" "}
							events ·{" "}
							<strong style={{ color: "var(--color-primary-pink)" }}>
								{realtime.eventsPerMinute}
							</strong>{" "}
							events/min
						</div>
					</div>

					<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
						{realtime.activeByPlatform.map((p) => {
							const color = PLATFORM_COLORS[p.platform] ?? "var(--color-primary-pink)"
							return (
								<SharpTag key={p.platform}>
									<span className="mono" style={{ color }}>
										{p.platform}: {p.count}
									</span>
								</SharpTag>
							)
						})}
					</div>
				</div>

				{/* 30-Minute Per-Minute Pulse Bar Chart */}
				<div
					className="sharp-card"
					style={{
						padding: "18px 20px",
						display: "flex",
						flexDirection: "column",
						justifyContent: "space-between",
						gap: "12px",
					}}
				>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
						<div>
							<h3 style={{ fontSize: "15px", fontWeight: 600 }}>
								Events Per Minute (Last 30 Minutes)
							</h3>
							<p style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
								Minute-by-minute telemetry pulse across active sources
							</p>
						</div>
						<span className="mono" style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
							Peak: {maxMinEvents}/min
						</span>
					</div>

					<div
						className="sharp-subcard"
						style={{
							display: "flex",
							alignItems: "flex-end",
							gap: "4px",
							height: "130px",
							padding: "10px 8px 22px",
							position: "relative",
						}}
					>
						{realtime.perMinuteTrend.map((m, idx) => {
							const pct = Math.max(4, Math.round((m.events / maxMinEvents) * 100))
							const showLbl =
								idx === 0 || idx === 14 || idx === realtime.perMinuteTrend.length - 1
							return (
								<div
									key={`${m.minute}-${idx}`}
									title={`${m.minute} UTC — ${m.events} events (${m.users} users)`}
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
									<div
										style={{
											width: "100%",
											height: `${pct}%`,
											borderRadius: "var(--radius-button)",
											background:
												m.events > 0
													? "linear-gradient(180deg, var(--color-primary-pink) 0%, var(--color-status-green) 100%)"
													: "var(--color-border-subtle)",
										}}
									/>
									{showLbl && (
										<span
											className="mono"
											style={{
												position: "absolute",
												bottom: "-19px",
												fontSize: "10.5px",
												color: "var(--color-text-dim)",
											}}
										>
											{m.minute}
										</span>
									)}
								</div>
							)
						})}
					</div>
				</div>
			</div>

			{/* DebugView Live Stream + Event Payload Inspector */}
			<div className="analytics-split-wide" style={{ minHeight: "340px" }}>
				<div
					className="sharp-card"
					style={{ padding: "16px 18px", display: "flex", flexDirection: "column", maxHeight: "440px" }}
				>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", gap: "8px", flexWrap: "wrap" }}>
						<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px", minWidth: 0 }}>
							<Activity size={15} color="var(--color-status-green)" style={{ flexShrink: 0 }} />
							<span>DebugView Live Event Stream</span>
						</h3>
						<span className="mono" style={{ fontSize: "12px", color: "var(--color-text-dim)", flexShrink: 0 }}>
							{realtime.liveFeed.length} events
						</span>
					</div>

					<div style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
						{realtime.liveFeed.length === 0 ? (
							<div style={{ padding: "40px 12px", textAlign: "center", color: "var(--color-text-muted)", fontSize: "13px" }}>
								No live events yet. Click <strong>Test Event</strong> above to verify ingestion.
							</div>
						) : (
							realtime.liveFeed.map((ev) => {
								const isSelected = inspected?.id === ev.id
								const catColor = CATEGORY_COLORS[ev.category] ?? "var(--color-primary-pink)"
								const platColor = PLATFORM_COLORS[ev.platform] ?? "var(--color-text-muted)"
								return (
									<button
										key={ev.id}
										type="button"
										onClick={() => setSelectedEvent(ev)}
										className={`sharp-row-btn ${isSelected ? "sharp-row-btn--active" : ""}`}
									>
										<div style={{ minWidth: 0, flex: 1 }}>
											<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
												<span className="mono" style={{ fontWeight: 600, fontSize: "13px", color: catColor, overflowWrap: "anywhere" }}>
													{ev.eventName}
												</span>
												<SharpTag>
													<span className="mono" style={{ color: platColor }}>
														{ev.platform}
													</span>
												</SharpTag>
												{ev.agentId && (
													<span className="mono" style={{ fontSize: "11px", color: "var(--color-text-dim)" }}>
														[{ev.agentId}]
													</span>
												)}
											</div>
											<div
												style={{
													fontSize: "12px",
													color: "var(--color-text-dim)",
													marginTop: "3px",
													overflow: "hidden",
													textOverflow: "ellipsis",
													whiteSpace: "nowrap",
												}}
											>
												User: {shortenJid(ev.userId)}
												{ev.durationMs !== null ? ` · ${formatMs(ev.durationMs)}` : ""}
												{ev.value !== null ? ` · val=${ev.value}` : ""}
											</div>
										</div>
										<span className="mono" style={{ fontSize: "11.5px", color: "var(--color-text-dim)", whiteSpace: "nowrap", flexShrink: 0 }}>
											{formatRelativeTime(ev.occurredAt)}
										</span>
									</button>
								)
							})
						)}
					</div>
				</div>

				{/* Right Panel: Selected Event Inspector + Top 30m Events */}
				<div style={{ display: "flex", flexDirection: "column", gap: "12px", minWidth: 0 }}>
					<div className="sharp-card" style={{ padding: "16px 18px", flex: 1 }}>
						<h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: "10px" }}>
							Event Payload Inspector
						</h3>
						{!inspected ? (
							<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
								Select an event from the stream to inspect parameters.
							</p>
						) : (
							<div style={{ display: "flex", flexDirection: "column", gap: "10px", minWidth: 0 }}>
								<div className="analytics-form-grid-2">
									<div className="sharp-subcard">
										<div style={{ color: "var(--color-text-dim)", fontSize: "11px" }}>Event</div>
										<div className="mono" style={{ color: "var(--color-primary-pink)", fontWeight: 600, fontSize: "13px", overflowWrap: "anywhere" }}>
											{inspected.eventName}
										</div>
									</div>
									<div className="sharp-subcard">
										<div style={{ color: "var(--color-text-dim)", fontSize: "11px" }}>App / Platform</div>
										<div className="mono" style={{ fontSize: "12.5px", overflowWrap: "anywhere" }}>
											{inspected.appId} ({inspected.platform})
										</div>
									</div>
								</div>
								<div>
									<div style={{ color: "var(--color-text-dim)", fontSize: "11.5px", marginBottom: "4px" }}>
										Parameters (JSON)
									</div>
									<pre className="sharp-codebox" style={{ maxHeight: "155px" }}>
										{JSON.stringify(inspected.params || {}, null, 2)}
									</pre>
								</div>
							</div>
						)}
					</div>

					<div className="sharp-card" style={{ padding: "14px 16px" }}>
						<h3 style={{ fontSize: "14px", fontWeight: 600, marginBottom: "8px" }}>
							Top Events (Last 30m)
						</h3>
						{realtime.topEvents30m.length === 0 ? (
							<p style={{ fontSize: "12.5px", color: "var(--color-text-muted)" }}>
								No events in the last 30 minutes.
							</p>
						) : (
							<div style={{ display: "flex", flexDirection: "column", gap: "6px", maxHeight: "145px", overflowY: "auto" }}>
								{realtime.topEvents30m.map((ev) => (
									<div
										key={ev.eventName}
										className="sharp-subcard"
										style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", fontSize: "12.5px" }}
									>
										<span
											className="mono"
											style={{
												color: CATEGORY_COLORS[ev.category] ?? "var(--color-primary-pink)",
												minWidth: 0,
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap",
											}}
										>
											{ev.eventName}
										</span>
										<span className="mono" style={{ color: "var(--color-text-muted)", flexShrink: 0 }}>
											{ev.count} ({ev.uniqueUsers}u)
										</span>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}
