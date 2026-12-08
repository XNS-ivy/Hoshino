import type React from "react"
import {
	ChevronDown,
	ChevronUp,
	Clock,
	FileText,
	Save,
	Trash2,
} from "lucide-react"
import type { DatabaseStats } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { SharpTag } from "../ui/SharpTag"

interface DatabaseRetentionPanelProps {
	stats: DatabaseStats | null
	actionLoading: string | null
	autoPrune: boolean
	onToggleAutoPrune: () => void
	retentionDays: number
	onChangeRetentionDays: (days: number) => void
	maxPerChat: number
	onChangeMaxPerChat: (count: number) => void
	autoCleanLogs: boolean
	onToggleAutoCleanLogs: () => void
	logRetentionDays: number
	onChangeLogRetentionDays: (days: number) => void
	autoPruneAnalytics: boolean
	onToggleAutoPruneAnalytics: () => void
	analyticsRetentionDays: number
	onChangeAnalyticsRetentionDays: (days: number) => void
	showLogFiles: boolean
	onToggleShowLogFiles: () => void
	onSaveSettings: () => void
	onPruneMessages: (days: number) => void
	onFlushLogs: (days?: number, flushAll?: boolean) => void
}

/** Retention policy cards for PostgreSQL messages, file logs, analytics pruning, and live log inspection. */
export const DatabaseRetentionPanel: React.FC<DatabaseRetentionPanelProps> = ({
	stats,
	actionLoading,
	autoPrune,
	onToggleAutoPrune,
	retentionDays,
	onChangeRetentionDays,
	maxPerChat,
	onChangeMaxPerChat,
	autoCleanLogs,
	onToggleAutoCleanLogs,
	logRetentionDays,
	onChangeLogRetentionDays,
	autoPruneAnalytics,
	onToggleAutoPruneAnalytics,
	analyticsRetentionDays,
	onChangeAnalyticsRetentionDays,
	showLogFiles,
	onToggleShowLogFiles,
	onSaveSettings,
	onPruneMessages,
	onFlushLogs,
}) => {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* Automated Message Retention Policy */}
			<div
				className="sharp-card"
				style={{
					padding: "18px 20px",
					display: "flex",
					flexDirection: "column",
					gap: "16px",
				}}
			>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						flexWrap: "wrap",
						gap: "10px",
					}}
				>
					<div>
						<h4
							style={{
								margin: 0,
								fontSize: "15px",
								fontWeight: 700,
								color: "var(--color-text-main)",
								display: "flex",
								alignItems: "center",
								gap: "8px",
							}}
						>
							<Clock size={16} color="var(--color-status-amber)" />
							Automated Message Retention Policy
						</h4>
						<p
							style={{
								margin: "4px 0 0",
								fontSize: "12.5px",
								color: "var(--color-text-muted)",
							}}
						>
							Background worker automatically prunes expired messages every 6
							hours
						</p>
					</div>

					<SharpButton
						variant="primary"
						size="sm"
						onClick={onSaveSettings}
						disabled={actionLoading !== null}
					>
						<Save size={14} />
						{actionLoading === "settings" ? "Saving..." : "Save Settings"}
					</SharpButton>
				</div>

				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
						gap: "14px",
					}}
				>
					<div className="modal-field">
						<span className="modal-field__label">Auto-Prune Status</span>
						<button
							type="button"
							onClick={onToggleAutoPrune}
							className={`tactical-switch ${autoPrune ? "tactical-switch--on" : "tactical-switch--off"}`}
							style={{
								width: "100%",
								padding: "9px 12px",
								justifyContent: "space-between",
								fontSize: "12px",
							}}
						>
							<span>{autoPrune ? "Enabled (Active)" : "Disabled (Off)"}</span>
							<span style={{ opacity: 0.8 }}>Toggle</span>
						</button>
					</div>

					<div className="modal-field">
						<label htmlFor="db-retention-days" className="modal-field__label">
							Message Retention Days
						</label>
						<select
							id="db-retention-days"
							value={retentionDays}
							onChange={(e) => onChangeRetentionDays(Number(e.target.value))}
							className="sharp-select"
							style={{ width: "100%" }}
						>
							<option value={3}>3 Days (Maximum compactness)</option>
							<option value={7}>7 Days (Recommended for bots)</option>
							<option value={14}>14 Days (2 Weeks)</option>
							<option value={30}>30 Days (1 Month)</option>
							<option value={60}>60 Days (2 Months)</option>
							<option value={90}>90 Days (3 Months)</option>
						</select>
					</div>

					<div className="modal-field">
						<label htmlFor="db-max-per-chat" className="modal-field__label">
							Max History Per Chat
						</label>
						<select
							id="db-max-per-chat"
							value={maxPerChat}
							onChange={(e) => onChangeMaxPerChat(Number(e.target.value))}
							className="sharp-select"
							style={{ width: "100%" }}
						>
							<option value={100}>Last 100 messages</option>
							<option value={300}>Last 300 messages</option>
							<option value={500}>Last 500 messages (Balanced)</option>
							<option value={1000}>Last 1,000 messages</option>
							<option value={0}>Unlimited</option>
						</select>
					</div>
				</div>

				<div
					style={{
						borderTop: "1px dashed var(--color-border-subtle)",
						paddingTop: "12px",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						flexWrap: "wrap",
						gap: "10px",
					}}
				>
					<div style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
						Last auto-pruned:{" "}
						<strong style={{ color: "var(--color-text-main)" }}>
							{stats?.settings?.lastPrunedAt
								? new Date(stats.settings.lastPrunedAt).toLocaleString()
								: "Never"}
						</strong>
					</div>

					<SharpButton
						variant="surface"
						size="sm"
						onClick={() => onPruneMessages(retentionDays)}
						disabled={actionLoading !== null}
						style={{
							color: "var(--color-status-amber)",
							borderColor: "var(--color-status-amber-border)",
						}}
					>
						<Trash2 size={13} />
						Prune Messages &gt; {retentionDays} Days Now
					</SharpButton>
				</div>
			</div>

			{/* System Execution Logs & Auto-Flush Policy */}
			<div
				className="sharp-card"
				style={{
					padding: "18px 20px",
					display: "flex",
					flexDirection: "column",
					gap: "16px",
				}}
			>
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						flexWrap: "wrap",
						gap: "10px",
					}}
				>
					<div>
						<h4
							style={{
								margin: 0,
								fontSize: "15px",
								fontWeight: 700,
								color: "var(--color-text-main)",
								display: "flex",
								alignItems: "center",
								gap: "8px",
							}}
						>
							<FileText size={16} color="var(--color-accent-lavender)" />
							System Execution Logs &amp; Auto-Flush Policy
						</h4>
						<p
							style={{
								margin: "4px 0 0",
								fontSize: "12.5px",
								color: "var(--color-text-muted)",
							}}
						>
							Rotate and automatically prune daily log files (./logs/*.log) and
							analytics events
						</p>
					</div>

					<SharpButton
						variant="surface"
						size="sm"
						onClick={onSaveSettings}
						disabled={actionLoading !== null}
						style={{
							borderColor: "var(--color-accent-lavender)",
							color: "var(--color-accent-lavender)",
						}}
					>
						<Save size={14} />
						{actionLoading === "settings" ? "Saving..." : "Save Policy"}
					</SharpButton>
				</div>

				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
						gap: "14px",
					}}
				>
					<div className="modal-field">
						<span className="modal-field__label">Auto Log Cleanup Status</span>
						<button
							type="button"
							onClick={onToggleAutoCleanLogs}
							className={`tactical-switch ${autoCleanLogs ? "tactical-switch--on" : "tactical-switch--off"}`}
							style={{
								width: "100%",
								padding: "9px 12px",
								justifyContent: "space-between",
								fontSize: "12px",
							}}
						>
							<span>
								{autoCleanLogs ? "Enabled (Active)" : "Disabled (Off)"}
							</span>
							<span style={{ opacity: 0.8 }}>Toggle</span>
						</button>
					</div>

					<div className="modal-field">
						<label htmlFor="db-log-retention" className="modal-field__label">
							Log Retention Days
						</label>
						<select
							id="db-log-retention"
							value={logRetentionDays}
							onChange={(e) => onChangeLogRetentionDays(Number(e.target.value))}
							className="sharp-select"
							style={{ width: "100%" }}
						>
							<option value={1}>1 Day (Keep today&apos;s log only)</option>
							<option value={3}>3 Days (Compact)</option>
							<option value={7}>7 Days (Recommended)</option>
							<option value={14}>14 Days (2 Weeks)</option>
							<option value={30}>30 Days (1 Month)</option>
						</select>
					</div>

					<div className="modal-field">
						<span className="modal-field__label">
							Auto Analytics Event Pruning
						</span>
						<button
							type="button"
							onClick={onToggleAutoPruneAnalytics}
							className={`tactical-switch ${autoPruneAnalytics ? "tactical-switch--on" : "tactical-switch--off"}`}
							style={{
								width: "100%",
								padding: "9px 12px",
								justifyContent: "space-between",
								fontSize: "12px",
							}}
						>
							<span>
								{autoPruneAnalytics ? "Enabled (Active)" : "Disabled (Keep All)"}
							</span>
							<span style={{ opacity: 0.8 }}>Toggle</span>
						</button>
					</div>

					<div className="modal-field">
						<label
							htmlFor="db-analytics-retention"
							className="modal-field__label"
						>
							Analytics Event Retention
						</label>
						<select
							id="db-analytics-retention"
							value={analyticsRetentionDays}
							onChange={(e) =>
								onChangeAnalyticsRetentionDays(Number(e.target.value))
							}
							className="sharp-select"
							style={{ width: "100%" }}
						>
							<option value={7}>7 Days</option>
							<option value={14}>14 Days</option>
							<option value={30}>30 Days (Recommended)</option>
							<option value={60}>60 Days</option>
							<option value={90}>90 Days</option>
						</select>
					</div>
				</div>

				<div
					style={{
						borderTop: "1px dashed var(--color-border-subtle)",
						paddingTop: "12px",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						flexWrap: "wrap",
						gap: "10px",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
						<SharpButton
							variant="surface"
							size="sm"
							onClick={onToggleShowLogFiles}
						>
							{showLogFiles ? (
								<ChevronUp size={14} />
							) : (
								<ChevronDown size={14} />
							)}
							{showLogFiles
								? "Hide Files"
								: `View ${stats?.logsStats?.files?.length || 0} Log File(s)`}
						</SharpButton>
						<span style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
							Total Size:{" "}
							<strong style={{ color: "var(--color-text-main)" }}>
								{stats?.logsStats?.totalSize || "0 B"}
							</strong>
						</span>
					</div>

					<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
						<SharpButton
							variant="surface"
							size="sm"
							onClick={() => onFlushLogs(logRetentionDays, false)}
							disabled={actionLoading !== null}
							style={{
								color: "var(--color-status-amber)",
								borderColor: "var(--color-status-amber-border)",
							}}
						>
							<Trash2 size={13} />
							{actionLoading === "pruneLogs"
								? "Pruning..."
								: `Prune Logs > ${logRetentionDays}d`}
						</SharpButton>

						<SharpButton
							variant="danger"
							size="sm"
							onClick={() => onFlushLogs(undefined, true)}
							disabled={actionLoading !== null}
						>
							<Trash2 size={13} />
							{actionLoading === "flushAllLogs"
								? "Flushing..."
								: "Flush All Logs"}
						</SharpButton>
					</div>
				</div>

				{showLogFiles && (
					<div
						className="sharp-codebox"
						style={{ maxHeight: "200px", padding: "6px" }}
					>
						{stats?.logsStats?.files && stats.logsStats.files.length > 0 ? (
							stats.logsStats.files.map((file) => (
								<div
									key={file.filePath}
									style={{
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										padding: "7px 10px",
										borderBottom: "1px solid var(--color-border-subtle)",
										fontSize: "12px",
										gap: "12px",
										flexWrap: "wrap",
									}}
								>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "8px",
										}}
									>
										<FileText
											size={14}
											color={
												file.isCurrent
													? "var(--color-status-green)"
													: "var(--color-text-dim)"
											}
										/>
										<span
											style={{
												color: file.isCurrent
													? "var(--color-status-green)"
													: "var(--color-text-main)",
												fontWeight: file.isCurrent ? 700 : 500,
											}}
										>
											{file.filename}
										</span>
										{file.isCurrent && (
											<SharpTag tone="pink">Active Stream</SharpTag>
										)}
									</div>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "14px",
										}}
									>
										<span
											style={{
												color: "var(--color-text-dim)",
												fontSize: "11px",
											}}
										>
											{file.modifiedAt}
										</span>
										<span
											style={{
												color: "var(--color-primary-pink)",
												fontWeight: 700,
											}}
										>
											{file.size}
										</span>
									</div>
								</div>
							))
						) : (
							<div
								style={{
									padding: "14px",
									textAlign: "center",
									color: "var(--color-text-dim)",
								}}
							>
								No log files found in directory
							</div>
						)}
					</div>
				)}
			</div>
		</div>
	)
}
