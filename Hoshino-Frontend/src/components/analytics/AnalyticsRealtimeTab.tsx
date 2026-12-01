import React, { useState } from "react"
import { Activity, Pause, Play, Radio } from "lucide-react"
import type { AnalyticsLiveEvent, AnalyticsRealtime } from "../../types"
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

export const AnalyticsRealtimeTab: React.FC<AnalyticsRealtimeTabProps> = ({
	realtime,
	autoRefresh,
	onToggleAutoRefresh,
}) => {
	const [selectedEvent, setSelectedEvent] = useState<AnalyticsLiveEvent | null>(null)

	if (!realtime) {
		return (
			<div style={{ padding: "60px 20px", textAlign: "center", color: "var(--text-muted)" }}>
				Connecting to Hoshino Realtime Telemetry...
			</div>
		)
	}

	const maxMinEvents = Math.max(1, ...realtime.perMinuteTrend.map((m) => m.events))
	const inspected = selectedEvent ?? realtime.liveFeed[0] ?? null

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* Top Firebase-Style Realtime Pulse Hero */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "minmax(250px, 1fr) minmax(360px, 2.2fr)",
					gap: "14px",
				}}
			>
				{/* Users in Last 30 Minutes Card */}
				<div
					className="glass-card"
					style={{
						padding: "18px 20px",
						background:
							"linear-gradient(145deg, rgba(0, 242, 254, 0.09) 0%, rgba(15, 20, 32, 0.92) 70%)",
						borderColor: "rgba(0, 242, 254, 0.25)",
						display: "flex",
						flexDirection: "column",
						justifyContent: "space-between",
						gap: "12px",
					}}
				>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
						<span style={{ fontSize: "0.78rem", fontWeight: 600, color: "#00f2fe", display: "flex", alignItems: "center", gap: "6px" }}>
							<Radio size={14} />
							USERS IN LAST 30 MINUTES
						</span>
						<button
							type="button"
							onClick={onToggleAutoRefresh}
							className="secondary-btn"
							style={{ padding: "4px 8px", fontSize: "0.72rem" }}
						>
							{autoRefresh ? <Pause size={12} /> : <Play size={12} />}
							{autoRefresh ? "Live (5s)" : "Paused"}
						</button>
					</div>

					<div>
						<div style={{ fontSize: "2.8rem", fontWeight: 700, lineHeight: 1.05, color: "#f8fafc" }}>
							{realtime.activeUsers30m}
						</div>
						<div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "6px" }}>
							<strong style={{ color: "#34d399" }}>{realtime.events30m.toLocaleString()}</strong> events •{" "}
							<strong style={{ color: "#38bdf8" }}>{realtime.eventsPerMinute}</strong> events/min
						</div>
					</div>

					<div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
						{realtime.activeByPlatform.map((p) => {
							const color = PLATFORM_COLORS[p.platform] || "#38bdf8"
							return (
								<span
									key={p.platform}
									style={{
										fontSize: "0.72rem",
										padding: "3px 8px",
										borderRadius: "999px",
										background: "rgba(255,255,255,0.05)",
										border: `1px solid ${color}55`,
										color,
										fontFamily: "var(--font-mono)",
									}}
								>
									{p.platform}: {p.count}
								</span>
							)
						})}
					</div>
				</div>

				{/* 30-Minute Per-Minute Pulse Bar Chart */}
				<div className="glass-card" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
						<div>
							<h4 style={{ fontSize: "0.92rem", fontWeight: 600 }}>Events Per Minute (Last 30 Minutes)</h4>
							<p style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
								Real-time minute-by-minute ingestion pulse across all sources
							</p>
						</div>
						<span style={{ fontSize: "0.72rem", fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
							Peak: {maxMinEvents}/min
						</span>
					</div>

					<div
						style={{
							display: "flex",
							alignItems: "flex-end",
							gap: "3px",
							height: "120px",
							paddingBottom: "18px",
							position: "relative",
						}}
					>
						{realtime.perMinuteTrend.map((m, idx) => {
							const pct = Math.max(4, Math.round((m.events / maxMinEvents) * 100))
							const showLbl = idx === 0 || idx === 14 || idx === realtime.perMinuteTrend.length - 1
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
											borderRadius: "3px 3px 1px 1px",
											background:
												m.events > 0
													? "linear-gradient(180deg, #34d399 0%, #00f2fe 100%)"
													: "rgba(255, 255, 255, 0.06)",
										}}
									/>
									{showLbl && (
										<span
											style={{
												position: "absolute",
												bottom: "-16px",
												fontSize: "0.64rem",
												fontFamily: "var(--font-mono)",
												color: "var(--text-dim)",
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

			{/* Top Events (30m) + Live DebugView Split */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "minmax(340px, 1.35fr) minmax(300px, 1fr)",
					gap: "14px",
					minHeight: "340px",
				}}
			>
				{/* Live DebugView Stream */}
				<div className="glass-card" style={{ padding: "16px", display: "flex", flexDirection: "column", maxHeight: "430px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
						<h4 style={{ fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
							<Activity size={15} color="#34d399" />
							DebugView Live Event Stream
						</h4>
						<span style={{ fontSize: "0.72rem", color: "var(--text-dim)" }}>
							Latest {realtime.liveFeed.length} events
						</span>
					</div>

					<div style={{ overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px", paddingRight: "4px" }}>
						{realtime.liveFeed.length === 0 ? (
							<div style={{ padding: "40px 12px", textAlign: "center", color: "var(--text-muted)", fontSize: "0.82rem" }}>
								No live events yet. Click <strong>Test Event</strong> above to verify ingestion.
							</div>
						) : (
							realtime.liveFeed.map((ev) => {
								const isSelected = inspected?.id === ev.id
								const catColor = CATEGORY_COLORS[ev.category] || "#00f2fe"
								const platColor = PLATFORM_COLORS[ev.platform] || "#94a3b8"
								return (
									<button
										key={ev.id}
										type="button"
										onClick={() => setSelectedEvent(ev)}
										style={{
											textAlign: "left",
											padding: "8px 10px",
											borderRadius: "8px",
											cursor: "pointer",
											background: isSelected
												? "rgba(0, 242, 254, 0.1)"
												: "rgba(255, 255, 255, 0.025)",
											border: isSelected
												? "1px solid rgba(0, 242, 254, 0.45)"
												: "1px solid var(--border-color)",
											color: "var(--text-main)",
											display: "flex",
											justifyContent: "space-between",
											alignItems: "center",
											gap: "8px",
										}}
									>
										<div style={{ minWidth: 0 }}>
											<div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
												<span style={{ fontWeight: 600, fontFamily: "var(--font-mono)", fontSize: "0.8rem", color: catColor }}>
													{ev.eventName}
												</span>
												<span
													style={{
														fontSize: "0.66rem",
														padding: "1px 6px",
														borderRadius: "999px",
														background: `${platColor}1c`,
														color: platColor,
														border: `1px solid ${platColor}44`,
													}}
												>
													{ev.platform}
												</span>
												{ev.agentId && (
													<span style={{ fontSize: "0.68rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
														[{ev.agentId}]
													</span>
												)}
											</div>
											<div style={{ fontSize: "0.71rem", color: "var(--text-dim)", marginTop: "2px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
												User: {shortenJid(ev.userId)}
												{ev.durationMs !== null ? ` • ${formatMs(ev.durationMs)}` : ""}
												{ev.value !== null ? ` • val=${ev.value}` : ""}
											</div>
										</div>
										<span style={{ fontSize: "0.7rem", color: "var(--text-dim)", whiteSpace: "nowrap", fontFamily: "var(--font-mono)" }}>
											{formatRelativeTime(ev.occurredAt)}
										</span>
									</button>
								)
							})
						)}
					</div>
				</div>

				{/* Right Panel: Selected Event Inspector + Top 30m Events */}
				<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
					<div className="glass-card" style={{ padding: "16px", flex: 1 }}>
						<h4 style={{ fontSize: "0.88rem", fontWeight: 600, marginBottom: "10px" }}>
							Event Payload Inspector
						</h4>
						{!inspected ? (
							<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Select an event from the stream to inspect parameters.</p>
						) : (
							<div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.76rem" }}>
								<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
									<div style={{ padding: "6px 8px", borderRadius: "6px", background: "rgba(255,255,255,0.03)" }}>
										<div style={{ color: "var(--text-dim)", fontSize: "0.68rem" }}>Event</div>
										<div style={{ fontFamily: "var(--font-mono)", color: "#00f2fe", fontWeight: 600 }}>{inspected.eventName}</div>
									</div>
									<div style={{ padding: "6px 8px", borderRadius: "6px", background: "rgba(255,255,255,0.03)" }}>
										<div style={{ color: "var(--text-dim)", fontSize: "0.68rem" }}>App / Platform</div>
										<div style={{ fontFamily: "var(--font-mono)" }}>{inspected.appId} ({inspected.platform})</div>
									</div>
								</div>
								<div>
									<div style={{ color: "var(--text-dim)", fontSize: "0.7rem", marginBottom: "4px" }}>Parameters (JSON)</div>
									<pre
										style={{
											background: "rgba(4, 9, 20, 0.8)",
											border: "1px solid var(--border-color)",
											borderRadius: "8px",
											padding: "10px",
											fontFamily: "var(--font-mono)",
											fontSize: "0.72rem",
											color: "#e2e8f0",
											maxHeight: "155px",
											overflow: "auto",
											whiteSpace: "pre-wrap",
											wordBreak: "break-word",
										}}
									>
										{JSON.stringify(inspected.params || {}, null, 2)}
									</pre>
								</div>
							</div>
						)}
					</div>

					<div className="glass-card" style={{ padding: "14px 16px" }}>
						<h4 style={{ fontSize: "0.85rem", fontWeight: 600, marginBottom: "8px" }}>
							Top Events (Last 30m)
						</h4>
						{realtime.topEvents30m.length === 0 ? (
							<p style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>No events in the last 30 minutes.</p>
						) : (
							<div style={{ display: "flex", flexDirection: "column", gap: "5px", maxHeight: "145px", overflowY: "auto" }}>
								{realtime.topEvents30m.map((ev) => (
									<div
										key={ev.eventName}
										style={{
											display: "flex",
											justifyContent: "space-between",
											fontSize: "0.76rem",
											padding: "4px 6px",
											borderRadius: "6px",
											background: "rgba(255,255,255,0.02)",
										}}
									>
										<span style={{ fontFamily: "var(--font-mono)", color: CATEGORY_COLORS[ev.category] || "#00f2fe" }}>
											{ev.eventName}
										</span>
										<span style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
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
