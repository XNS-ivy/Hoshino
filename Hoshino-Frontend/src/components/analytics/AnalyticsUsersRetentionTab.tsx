import React from "react"
import { Flame, Gamepad2, Sparkles, Trophy, Users } from "lucide-react"
import type { AnalyticsBlueArchiveStats, AnalyticsUsersRetention } from "../../types"
import { SharpTag } from "../ui/SharpTag"
import {
	DAY_LABELS,
	PLATFORM_COLORS,
	formatCompact,
	formatRelativeTime,
	getCohortCellColor,
	getHeatmapCellColor,
	shortenJid,
} from "./analyticsHelpers"

interface AnalyticsUsersRetentionTabProps {
	users: AnalyticsUsersRetention | null
	blueArchive: AnalyticsBlueArchiveStats | null
}

/** User engagement KPIs, 7×24 activity heatmap, cohorts & Blue Archive telemetry (`11951`). */
export const AnalyticsUsersRetentionTab: React.FC<
	AnalyticsUsersRetentionTabProps
> = ({ users, blueArchive }) => {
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
				<div className="analytics-kpi-grid">
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>DAU (24h)</div>
						<div style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-primary-pink)" }}>
							{users.dau}
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>WAU (7d)</div>
						<div style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-primary-rose)" }}>
							{users.wau}
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>MAU (30d)</div>
						<div style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-accent-lavender)" }}>
							{users.mau}
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Stickiness</div>
						<div style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-status-green)" }}>
							{users.stickinessPercent}%
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>New / Ret</div>
						<div style={{ fontSize: "21px", fontWeight: 700 }}>
							<span style={{ color: "var(--color-status-amber)" }}>{users.newUsersInRange}</span>
							<span style={{ color: "var(--color-text-dim)", fontSize: "15px" }}> / </span>
							<span style={{ color: "var(--color-status-green)" }}>{users.returningUsersInRange}</span>
						</div>
					</div>
					<div className="sharp-card" style={{ padding: "12px 14px" }}>
						<div style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>Known Profiles</div>
						<div style={{ fontSize: "24px", fontWeight: 700, color: "var(--color-text-main)" }}>
							{formatCompact(users.totalKnownUsers)}
						</div>
					</div>
				</div>
			)}

			{/* 7x24 Activity Heatmap + 7-Day Cohort Retention */}
			<div className="analytics-split-wide">
				<div className="sharp-card" style={{ padding: "16px 18px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px", flexWrap: "wrap", gap: "8px" }}>
						<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
							<Flame size={15} color="var(--color-primary-pink)" />
							<span>Activity Heatmap (Day × Hour UTC)</span>
						</h3>
						<span className="mono" style={{ fontSize: "11.5px", color: "var(--color-text-dim)" }}>
							Peak: {maxHeat}/hr
						</span>
					</div>

					<div className="sharp-table-wrap">
						<div
							style={{
								display: "grid",
								gridTemplateColumns: "36px repeat(24, minmax(14px, 1fr))",
								gap: "3px",
								alignItems: "center",
								minWidth: "430px",
							}}
						>
							<div />
							{Array.from({ length: 24 }, (_, h) => (
								<div
									key={`hdr-${h}`}
									className="mono"
									style={{
										fontSize: "10px",
										color: "var(--color-text-dim)",
										textAlign: "center",
									}}
								>
									{h % 3 === 0 ? String(h).padStart(2, "0") : ""}
								</div>
							))}

							{DAY_LABELS.map((dayLabel, dow) => (
								<React.Fragment key={dayLabel}>
									<div style={{ fontSize: "11.5px", color: "var(--color-text-muted)", fontWeight: 500 }}>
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
													borderRadius: "var(--radius-button)",
													background: getHeatmapCellColor(ratio),
													border: "1px solid var(--color-border-subtle)",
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
				<div className="sharp-card" style={{ padding: "16px 18px" }}>
					<h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: "10px" }}>
						Cohort Retention (Last 7 Days)
					</h3>
					{!users || users.cohortRetention.length === 0 ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							Not enough multi-day user cohort data yet.
						</p>
					) : (
						<div className="sharp-table-wrap">
							<table className="sharp-table">
								<thead>
									<tr>
										<th>Cohort</th>
										<th style={{ textAlign: "right" }}>Users</th>
										<th style={{ textAlign: "center" }}>Day 1</th>
										<th style={{ textAlign: "center" }}>Day 3</th>
										<th style={{ textAlign: "center" }}>Day 7</th>
									</tr>
								</thead>
								<tbody>
									{users.cohortRetention.map((c) => (
										<tr key={c.cohortDate}>
											<td className="mono">{c.cohortDate}</td>
											<td className="mono" style={{ textAlign: "right", fontWeight: 600 }}>
												{c.cohortSize}
											</td>
											<td style={{ padding: "4px" }}>
												<div
													className="mono"
													style={{
														textAlign: "center",
														padding: "4px",
														borderRadius: "var(--radius-callout-chip)",
														background: getCohortCellColor(c.d1Rate),
													}}
												>
													{c.d1Rate}%
												</div>
											</td>
											<td style={{ padding: "4px" }}>
												<div
													className="mono"
													style={{
														textAlign: "center",
														padding: "4px",
														borderRadius: "var(--radius-callout-chip)",
														background: getCohortCellColor(c.d3Rate),
													}}
												>
													{c.d3Rate}%
												</div>
											</td>
											<td style={{ padding: "4px" }}>
												<div
													className="mono"
													style={{
														textAlign: "center",
														padding: "4px",
														borderRadius: "var(--radius-callout-chip)",
														background: getCohortCellColor(c.d7Rate),
													}}
												>
													{c.d7Rate}%
												</div>
											</td>
										</tr>
									))}
								</tbody>
							</table>
						</div>
					)}
				</div>
			</div>

			{/* Blue Archive Game Economy Telemetry */}
			<div className="sharp-card" style={{ padding: "16px 18px" }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px", flexWrap: "wrap", gap: "8px" }}>
					<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
						<Gamepad2 size={16} color="var(--color-primary-pink)" />
						<span>Blue Archive Economy Telemetry</span>
					</h3>
					{blueArchive && (
						<span style={{ fontSize: "12.5px", color: "var(--color-text-muted)", display: "inline-flex", alignItems: "center", gap: "6px" }}>
							<Sparkles size={13} color="var(--color-status-amber)" />
							<span>
								{blueArchive.activeSenseis} active Senseis ·{" "}
								{blueArchive.totalGameEvents.toLocaleString()} game events
							</span>
						</span>
					)}
				</div>

				{blueArchive && (
					<div
						className="analytics-ba-grid"
						style={{ marginBottom: blueArchive.topSenseis.length > 0 ? "14px" : "0" }}
					>
						{[
							{ label: "Gacha Pulls", val: blueArchive.gachaPulls, color: "var(--color-primary-pink)" },
							{ label: "Pyroxenes Spent", val: blueArchive.pyroxenesSpent, color: "var(--color-accent-lavender)" },
							{ label: "Daily Claims", val: blueArchive.dailyClaims, color: "var(--color-status-green)" },
							{ label: "Raid Battles", val: blueArchive.raidBattles, color: "var(--color-status-amber)" },
							{ label: "PvP Duels", val: blueArchive.pvpDuels, color: "var(--color-status-red)" },
							{ label: "Upgrades", val: blueArchive.studentUpgrades, color: "var(--color-accent-lavender)" },
							{ label: "MomoTalk Bonds", val: blueArchive.momotalkBonds, color: "var(--color-primary-rose)" },
							{ label: "Sparks / Eleph", val: `${blueArchive.sparkRedeems} / ${blueArchive.elephClaims}`, color: "var(--color-status-amber)" },
						].map((m) => (
							<div key={m.label} className="sharp-subcard">
								<div style={{ fontSize: "11.5px", color: "var(--color-text-dim)" }}>{m.label}</div>
								<div
									className="mono"
									style={{ fontSize: "18px", fontWeight: 700, color: m.color, marginTop: "3px" }}
								>
									{typeof m.val === "number" ? formatCompact(m.val) : m.val}
								</div>
							</div>
						))}
					</div>
				)}

				{blueArchive && blueArchive.topSenseis.length > 0 && (
					<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
						{blueArchive.topSenseis.slice(0, 6).map((s, idx) => (
							<SharpTag key={s.userId}>
								<Trophy size={12} color="var(--color-status-amber)" />
								<span>
									<strong>#{idx + 1}</strong> {s.displayName || shortenJid(s.userId)}
								</span>
								<span className="mono" style={{ color: "var(--color-text-dim)" }}>
									{s.pulls}p · {s.raids}r · {s.duels}d
								</span>
							</SharpTag>
						))}
					</div>
				)}
			</div>

			{/* Power Users & Most Active Groups */}
			<div className="analytics-split-even">
				<div className="sharp-card" style={{ padding: "16px 18px" }}>
					<h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: "10px", display: "flex", alignItems: "center", gap: "8px" }}>
						<Users size={15} color="var(--color-primary-pink)" />
						<span>Top Active Users</span>
					</h3>
					{!users || users.topUsers.length === 0 ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							No user activity recorded yet.
						</p>
					) : (
						<div style={{ maxHeight: "250px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
							{users.topUsers.map((u, idx) => (
								<div key={`${u.platform}-${u.userId}`} className="sharp-row-btn" style={{ cursor: "default" }}>
									<div style={{ flex: 1, minWidth: 0 }}>
										<div style={{ fontWeight: 600, fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											<span className="mono" style={{ color: "var(--color-text-dim)", marginRight: "6px" }}>
												#{idx + 1}
											</span>
											{u.displayName || shortenJid(u.userId)}
										</div>
										<div className="mono" style={{ fontSize: "11px", color: "var(--color-text-dim)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											<span style={{ color: PLATFORM_COLORS[u.platform] ?? "var(--color-primary-pink)" }}>
												{u.platform}
											</span>{" "}
											· {shortenJid(u.userId)} · {formatRelativeTime(u.lastSeenAt)}
										</div>
									</div>
									<div className="mono" style={{ textAlign: "right", fontSize: "12px", flexShrink: 0, whiteSpace: "nowrap" }}>
										<div style={{ fontWeight: 700, color: "var(--color-primary-pink)" }}>
											{u.events} ev
										</div>
										<div style={{ fontSize: "11px", color: "var(--color-text-dim)" }}>
											{u.commands} cmds
										</div>
									</div>
								</div>
							))}
						</div>
					)}
				</div>

				<div className="sharp-card" style={{ padding: "16px 18px" }}>
					<h3 style={{ fontSize: "15px", fontWeight: 600, marginBottom: "10px" }}>
						Most Active WhatsApp Groups
					</h3>
					{!users || users.topGroups.length === 0 ? (
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							No group activity recorded yet.
						</p>
					) : (
						<div style={{ maxHeight: "250px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
							{users.topGroups.map((g, idx) => (
								<div key={g.chatJid} className="sharp-row-btn" style={{ cursor: "default" }}>
									<div style={{ flex: 1, minWidth: 0 }}>
										<div style={{ fontWeight: 600, fontSize: "13px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											<span className="mono" style={{ color: "var(--color-text-dim)", marginRight: "6px" }}>
												#{idx + 1}
											</span>
											{g.groupName || shortenJid(g.chatJid)}
										</div>
										<div className="mono" style={{ fontSize: "11px", color: "var(--color-text-dim)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
											{g.activeUsers} active users {g.agentId ? `· [${g.agentId}]` : ""}
										</div>
									</div>
									<div className="mono" style={{ textAlign: "right", fontSize: "12px", flexShrink: 0, whiteSpace: "nowrap" }}>
										<div style={{ fontWeight: 700, color: "var(--color-status-green)" }}>
											{g.messages} msgs
										</div>
										<div style={{ fontSize: "11px", color: "var(--color-accent-lavender)" }}>
											{g.commands} cmds
										</div>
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
