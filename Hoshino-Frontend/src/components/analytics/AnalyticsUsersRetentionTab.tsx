import React from "react"
import { Flame, Gamepad2, Sparkles, Trophy, Users } from "lucide-react"
import type { AnalyticsBlueArchiveStats, AnalyticsUsersRetention } from "../../types"
import {
	DAY_LABELS,
	PLATFORM_COLORS,
	formatCompact,
	formatRelativeTime,
	shortenJid,
} from "./analyticsHelpers"

interface AnalyticsUsersRetentionTabProps {
	users: AnalyticsUsersRetention | null
	blueArchive: AnalyticsBlueArchiveStats | null
}

function heatColor(ratio: number): string {
	if (ratio <= 0) return "rgba(255, 255, 255, 0.04)"
	if (ratio < 0.25) return "rgba(0, 242, 254, 0.18)"
	if (ratio < 0.5) return "rgba(0, 242, 254, 0.38)"
	if (ratio < 0.75) return "rgba(79, 172, 254, 0.65)"
	return "rgba(0, 242, 254, 0.92)"
}

function cohortColor(rate: number): string {
	if (rate <= 0) return "rgba(255, 255, 255, 0.03)"
	if (rate < 20) return "rgba(56, 189, 248, 0.16)"
	if (rate < 45) return "rgba(56, 189, 248, 0.34)"
	if (rate < 70) return "rgba(16, 185, 129, 0.42)"
	return "rgba(16, 185, 129, 0.65)"
}

export const AnalyticsUsersRetentionTab: React.FC<AnalyticsUsersRetentionTabProps> = ({
	users,
	blueArchive,
}) => {
	const heatmapLookup = new Map<string, number>()
	let maxHeat = 1
	for (const cell of users?.activityHeatmap || []) {
		heatmapLookup.set(`${cell.dayOfWeek}-${cell.hour}`, cell.count)
		if (cell.count > maxHeat) maxHeat = cell.count
	}

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* Engagement KPIs */}
			{users && (
				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
						gap: "12px",
					}}
				>
					<div className="glass-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>DAU (24h)</div>
						<div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#00f2fe" }}>{users.dau}</div>
					</div>
					<div className="glass-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>WAU (7d)</div>
						<div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#38bdf8" }}>{users.wau}</div>
					</div>
					<div className="glass-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>MAU (30d)</div>
						<div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#c084fc" }}>{users.mau}</div>
					</div>
					<div className="glass-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Stickiness (DAU/MAU)</div>
						<div style={{ fontSize: "1.5rem", fontWeight: 700, color: "#34d399" }}>{users.stickinessPercent}%</div>
					</div>
					<div className="glass-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>New / Returning</div>
						<div style={{ fontSize: "1.3rem", fontWeight: 700 }}>
							<span style={{ color: "#fbbf24" }}>{users.newUsersInRange}</span>
							<span style={{ color: "var(--text-dim)", fontSize: "0.95rem" }}> / </span>
							<span style={{ color: "#34d399" }}>{users.returningUsersInRange}</span>
						</div>
					</div>
					<div className="glass-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Known Profiles</div>
						<div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--text-main)" }}>
							{formatCompact(users.totalKnownUsers)}
						</div>
					</div>
				</div>
			)}

			{/* 7x24 Activity Heatmap + 7-Day Cohort Retention */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "minmax(380px, 1.45fr) minmax(290px, 1fr)",
					gap: "14px",
				}}
			>
				{/* 7x24 Activity Heatmap */}
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
						<h4 style={{ fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
							<Flame size={15} color="#fb923c" />
							Activity Heatmap (Day × Hour UTC)
						</h4>
						<span style={{ fontSize: "0.7rem", color: "var(--text-dim)" }}>Peak: {maxHeat} events/hr</span>
					</div>

					<div style={{ overflowX: "auto" }}>
						<div style={{ display: "grid", gridTemplateColumns: "36px repeat(24, minmax(14px, 1fr))", gap: "3px", alignItems: "center" }}>
							<div />
							{Array.from({ length: 24 }, (_, h) => (
								<div
									key={`hdr-${h}`}
									style={{
										fontSize: "0.6rem",
										fontFamily: "var(--font-mono)",
										color: "var(--text-dim)",
										textAlign: "center",
									}}
								>
									{h % 3 === 0 ? String(h).padStart(2, "0") : ""}
								</div>
							))}

							{DAY_LABELS.map((dayLabel, dow) => (
								<React.Fragment key={dayLabel}>
									<div style={{ fontSize: "0.7rem", color: "var(--text-muted)", fontWeight: 500 }}>
										{dayLabel}
									</div>
									{Array.from({ length: 24 }, (_, h) => {
										const count = heatmapLookup.get(`${dow}-${h}`) || 0
										const ratio = count / maxHeat
										return (
											<div
												key={`${dow}-${h}`}
												title={`${dayLabel} ${String(h).padStart(2, "0")}:00 UTC — ${count} events`}
												style={{
													height: "18px",
													borderRadius: "3px",
													background: heatColor(ratio),
													border: "1px solid rgba(255,255,255,0.04)",
												}}
											/>
										)
									})}
								</React.Fragment>
							))}
						</div>
					</div>
				</div>

				{/* 7-Day Cohort Retention */}
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "10px" }}>
						Cohort Retention (Last 7 Days)
					</h4>
					{!users || users.cohortRetention.length === 0 ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
							Not enough multi-day user cohort data yet.
						</p>
					) : (
						<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.75rem" }}>
							<thead>
								<tr style={{ color: "var(--text-dim)", borderBottom: "1px solid var(--border-color)" }}>
									<th style={{ padding: "5px 6px", textAlign: "left" }}>Cohort</th>
									<th style={{ padding: "5px 6px", textAlign: "right" }}>Users</th>
									<th style={{ padding: "5px 6px", textAlign: "center" }}>Day 1</th>
									<th style={{ padding: "5px 6px", textAlign: "center" }}>Day 3</th>
									<th style={{ padding: "5px 6px", textAlign: "center" }}>Day 7</th>
								</tr>
							</thead>
							<tbody>
								{users.cohortRetention.map((c) => (
									<tr key={c.cohortDate} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
										<td style={{ padding: "6px", fontFamily: "var(--font-mono)" }}>{c.cohortDate}</td>
										<td style={{ padding: "6px", textAlign: "right", fontFamily: "var(--font-mono)", fontWeight: 600 }}>
											{c.cohortSize}
										</td>
										<td style={{ padding: "4px" }}>
											<div style={{ textAlign: "center", padding: "3px 4px", borderRadius: "4px", background: cohortColor(c.d1Rate), fontFamily: "var(--font-mono)" }}>
												{c.d1Rate}%
											</div>
										</td>
										<td style={{ padding: "4px" }}>
											<div style={{ textAlign: "center", padding: "3px 4px", borderRadius: "4px", background: cohortColor(c.d3Rate), fontFamily: "var(--font-mono)" }}>
												{c.d3Rate}%
											</div>
										</td>
										<td style={{ padding: "4px" }}>
											<div style={{ textAlign: "center", padding: "3px 4px", borderRadius: "4px", background: cohortColor(c.d7Rate), fontFamily: "var(--font-mono)" }}>
												{c.d7Rate}%
											</div>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					)}
				</div>
			</div>

			{/* Blue Archive Game Economy Telemetry */}
			<div className="glass-card" style={{ padding: "16px 18px" }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
					<h4 style={{ fontSize: "0.92rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
						<Gamepad2 size={16} color="#f472b6" />
						Blue Archive Economy Telemetry
					</h4>
					{blueArchive && (
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "5px" }}>
							<Sparkles size={13} color="#fbbf24" />
							{blueArchive.activeSenseis} active Senseis • {blueArchive.totalGameEvents.toLocaleString()} game events
						</span>
					)}
				</div>

				{blueArchive && (
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
							gap: "8px",
							marginBottom: blueArchive.topSenseis.length > 0 ? "14px" : "0",
						}}
					>
						{[
							{ label: "Gacha Pulls", val: blueArchive.gachaPulls, color: "#f472b6" },
							{ label: "Pyroxenes Spent", val: blueArchive.pyroxenesSpent, color: "#38bdf8" },
							{ label: "Daily Claims", val: blueArchive.dailyClaims, color: "#34d399" },
							{ label: "Raid Battles", val: blueArchive.raidBattles, color: "#fb923c" },
							{ label: "PvP Duels", val: blueArchive.pvpDuels, color: "#ef4444" },
							{ label: "Upgrades", val: blueArchive.studentUpgrades, color: "#a78bfa" },
							{ label: "MomoTalk Bonds", val: blueArchive.momotalkBonds, color: "#f472b6" },
							{ label: "Sparks / Eleph", val: `${blueArchive.sparkRedeems} / ${blueArchive.elephClaims}`, color: "#fbbf24" },
						].map((m) => (
							<div
								key={m.label}
								style={{
									padding: "9px 11px",
									borderRadius: "8px",
									background: "rgba(255,255,255,0.03)",
									border: "1px solid var(--border-color)",
								}}
							>
								<div style={{ fontSize: "0.69rem", color: "var(--text-dim)" }}>{m.label}</div>
								<div style={{ fontSize: "1.1rem", fontWeight: 700, fontFamily: "var(--font-mono)", color: m.color, marginTop: "2px" }}>
									{typeof m.val === "number" ? formatCompact(m.val) : m.val}
								</div>
							</div>
						))}
					</div>
				)}

				{blueArchive && blueArchive.topSenseis.length > 0 && (
					<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
						{blueArchive.topSenseis.slice(0, 6).map((s, idx) => (
							<div
								key={s.userId}
								style={{
									padding: "6px 10px",
									borderRadius: "8px",
									background: "rgba(244, 114, 182, 0.08)",
									border: "1px solid rgba(244, 114, 182, 0.25)",
									fontSize: "0.74rem",
									display: "flex",
									alignItems: "center",
									gap: "8px",
								}}
							>
								<Trophy size={12} color="#fbbf24" />
								<span>
									<strong>#{idx + 1}</strong> {s.displayName || shortenJid(s.userId)}
								</span>
								<span style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
									{s.pulls}p • {s.raids}r • {s.duels}d
								</span>
							</div>
						))}
					</div>
				)}
			</div>

			{/* Power Users & Most Active Groups */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
					gap: "14px",
				}}
			>
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "10px", display: "flex", alignItems: "center", gap: "6px" }}>
						<Users size={15} color="#00f2fe" />
						Top Active Users
					</h4>
					{!users || users.topUsers.length === 0 ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No user activity recorded yet.</p>
					) : (
						<div style={{ maxHeight: "250px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
							{users.topUsers.map((u, idx) => (
								<div
									key={`${u.platform}-${u.userId}`}
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										padding: "7px 10px",
										borderRadius: "8px",
										background: "rgba(255,255,255,0.025)",
										border: "1px solid var(--border-color)",
										fontSize: "0.77rem",
									}}
								>
									<div style={{ minWidth: 0 }}>
										<div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											<span style={{ color: "var(--text-dim)", marginRight: "6px" }}>#{idx + 1}</span>
											{u.displayName || shortenJid(u.userId)}
										</div>
										<div style={{ fontSize: "0.69rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
											<span style={{ color: PLATFORM_COLORS[u.platform] || "#38bdf8" }}>{u.platform}</span> •{" "}
											{shortenJid(u.userId)} • {formatRelativeTime(u.lastSeenAt)}
										</div>
									</div>
									<div style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
										<div style={{ fontWeight: 700, color: "#00f2fe" }}>{u.events} ev</div>
										<div style={{ fontSize: "0.68rem", color: "var(--text-dim)" }}>{u.commands} cmds</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>

				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, marginBottom: "10px" }}>
						Most Active WhatsApp Groups
					</h4>
					{!users || users.topGroups.length === 0 ? (
						<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>No group activity recorded yet.</p>
					) : (
						<div style={{ maxHeight: "250px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
							{users.topGroups.map((g, idx) => (
								<div
									key={g.chatJid}
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										padding: "7px 10px",
										borderRadius: "8px",
										background: "rgba(255,255,255,0.025)",
										border: "1px solid var(--border-color)",
										fontSize: "0.77rem",
									}}
								>
									<div style={{ minWidth: 0 }}>
										<div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											<span style={{ color: "var(--text-dim)", marginRight: "6px" }}>#{idx + 1}</span>
											{g.groupName || shortenJid(g.chatJid)}
										</div>
										<div style={{ fontSize: "0.69rem", color: "var(--text-dim)", fontFamily: "var(--font-mono)" }}>
											{g.activeUsers} active users {g.agentId ? `• [${g.agentId}]` : ""}
										</div>
									</div>
									<div style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>
										<div style={{ fontWeight: 700, color: "#34d399" }}>{g.messages} msgs</div>
										<div style={{ fontSize: "0.68rem", color: "#38bdf8" }}>{g.commands} cmds</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	)
}
