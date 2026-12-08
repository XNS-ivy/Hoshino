import type React from "react"
import { useCallback, useEffect, useState } from "react"
import {
	AlertTriangle,
	Check,
	Database,
	FileText,
	HardDrive,
	Layers,
	MessageSquare,
	RefreshCw,
	ShieldAlert,
	Trash2,
	Zap,
} from "lucide-react"
import {
	cleanDatabaseMessages,
	fetchDatabaseStats,
	flushLogs,
	runDatabaseVacuum,
	updateDatabaseSettings,
} from "../../services/api"
import type { DatabaseStats } from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import { DatabaseRetentionPanel } from "./DatabaseRetentionPanel"

interface DatabaseModalProps {
	isOpen: boolean
	onClose: () => void
}

/** PostgreSQL storage diagnostics, retention policy editor, log rotation, and VACUUM reclamation modal. */
export const DatabaseModal: React.FC<DatabaseModalProps> = ({
	isOpen,
	onClose,
}) => {
	const [stats, setStats] = useState<DatabaseStats | null>(null)
	const [loading, setLoading] = useState(false)
	const [actionLoading, setActionLoading] = useState<string | null>(null)
	const [toast, setToast] = useState<{
		type: "success" | "error"
		message: string
	} | null>(null)

	const [autoPrune, setAutoPrune] = useState(true)
	const [retentionDays, setRetentionDays] = useState(7)
	const [maxPerChat, setMaxPerChat] = useState(500)
	const [cleanMediaBloat, setCleanMediaBloat] = useState(true)
	const [autoCleanLogs, setAutoCleanLogs] = useState(true)
	const [logRetentionDays, setLogRetentionDays] = useState(7)
	const [autoPruneAnalytics, setAutoPruneAnalytics] = useState(true)
	const [analyticsRetentionDays, setAnalyticsRetentionDays] = useState(30)
	const [showLogFiles, setShowLogFiles] = useState(false)

	const showToast = useCallback((type: "success" | "error", message: string) => {
		setToast({ type, message })
		window.setTimeout(() => setToast(null), 4000)
	}, [])

	const applyStats = useCallback((data: DatabaseStats) => {
		setStats(data)
		if (!data.settings) return
		setAutoPrune(data.settings.autoPruneEnabled)
		setRetentionDays(data.settings.retentionDays)
		setMaxPerChat(data.settings.maxMessagesPerChat)
		setCleanMediaBloat(data.settings.cleanMediaBloat)
		if (data.settings.autoCleanLogsEnabled !== undefined) {
			setAutoCleanLogs(data.settings.autoCleanLogsEnabled)
		}
		if (data.settings.logRetentionDays !== undefined) {
			setLogRetentionDays(data.settings.logRetentionDays)
		}
		if (data.settings.autoPruneAnalyticsEnabled !== undefined) {
			setAutoPruneAnalytics(data.settings.autoPruneAnalyticsEnabled)
		}
		if (data.settings.analyticsRetentionDays !== undefined) {
			setAnalyticsRetentionDays(data.settings.analyticsRetentionDays)
		}
	}, [])

	const loadStats = useCallback(async () => {
		try {
			setLoading(true)
			const data = await fetchDatabaseStats()
			applyStats(data)
		} catch (err) {
			showToast("error", `Failed to load database stats: ${err}`)
		} finally {
			setLoading(false)
		}
	}, [applyStats, showToast])

	useEffect(() => {
		if (!isOpen) return
		let cancelled = false
		fetchDatabaseStats()
			.then((data) => {
				if (!cancelled) applyStats(data)
			})
			.catch((err) => {
				if (!cancelled) {
					showToast("error", `Failed to load database stats: ${err}`)
				}
			})
		return () => {
			cancelled = true
		}
	}, [isOpen, applyStats, showToast])

	if (!isOpen) return null

	const handleSaveSettings = async () => {
		try {
			setActionLoading("settings")
			const updated = await updateDatabaseSettings({
				autoPruneEnabled: autoPrune,
				retentionDays,
				maxMessagesPerChat: maxPerChat,
				cleanMediaBloat,
				autoCleanLogsEnabled: autoCleanLogs,
				logRetentionDays,
				autoPruneAnalyticsEnabled: autoPruneAnalytics,
				analyticsRetentionDays,
			})
			if (stats) {
				setStats({ ...stats, settings: updated })
			}
			showToast(
				"success",
				"Storage and log retention policy saved successfully!",
			)
		} catch (err) {
			showToast("error", `Failed to save settings: ${err}`)
		} finally {
			setActionLoading(null)
		}
	}

	const handlePruneMessages = async (days: number) => {
		if (
			!window.confirm(
				`Are you sure you want to prune messages older than ${days} days?`,
			)
		) {
			return
		}
		try {
			setActionLoading("prune")
			const res = await cleanDatabaseMessages({
				retentionDays: days,
				maxMessagesPerChat: maxPerChat,
				purgeMediaOnly: false,
			})
			showToast(
				"success",
				`Pruned ${res.deletedMessages} messages & ${res.strippedMedia} media payloads!`,
			)
			await loadStats()
		} catch (err) {
			showToast("error", `Prune failed: ${err}`)
		} finally {
			setActionLoading(null)
		}
	}

	const handlePurgeMediaBloat = async () => {
		if (
			!window.confirm(
				"This will strip all heavy base64 sticker/image payloads from stored messages. Chat text and message metadata will remain 100% intact. Continue?",
			)
		) {
			return
		}
		try {
			setActionLoading("purgeMedia")
			const res = await cleanDatabaseMessages({ purgeMediaOnly: true })
			showToast(
				"success",
				`Stripped ${res.strippedMedia} base64 media payloads from database!`,
			)
			await loadStats()
		} catch (err) {
			showToast("error", `Media purge failed: ${err}`)
		} finally {
			setActionLoading(null)
		}
	}

	const handleVacuumFull = async () => {
		if (
			!window.confirm(
				"Execute VACUUM FULL on public.messages? This physically reclaims disk space back to the OS and rebuilds indexes. It may take several seconds.",
			)
		) {
			return
		}
		try {
			setActionLoading("vacuum")
			const res = await runDatabaseVacuum("messages")
			showToast(
				"success",
				res.message || "VACUUM FULL completed successfully!",
			)
			await loadStats()
		} catch (err) {
			showToast("error", `VACUUM FULL failed: ${err}`)
		} finally {
			setActionLoading(null)
		}
	}

	const handleFlushLogs = async (days?: number, flushAll?: boolean) => {
		const message = flushAll
			? "Are you sure you want to flush all system log files? Active today's log will be reset to 0 bytes and historical logs will be completely unlinked."
			: `Are you sure you want to prune system log files older than ${days ?? logRetentionDays} days?`

		if (!window.confirm(message)) {
			return
		}

		try {
			setActionLoading(flushAll ? "flushAllLogs" : "pruneLogs")
			const res = await flushLogs({
				retentionDays: days,
				flushAll,
			})
			showToast(
				"success",
				`Log cleanup complete: pruned ${res.deletedFiles} file(s), freed ${res.freedSize}!`,
			)
			await loadStats()
		} catch (err) {
			showToast("error", `Failed to flush logs: ${err}`)
		} finally {
			setActionLoading(null)
		}
	}

	const isSizeHigh = (stats?.totalSizeBytes || 0) > 1024 * 1024 * 1024

	return (
		<ModalShell
			title="Database Management & Storage Health"
			eyebrow="SEC-12 // POSTGRESQL"
			subtitle="PostgreSQL auto-cleanup, message pruning, and physical disk space reclamation"
			size="lg"
			onClose={onClose}
			headerExtra={
				<SharpButton
					variant="surface"
					size="sm"
					onClick={() => void loadStats()}
					disabled={loading}
				>
					<RefreshCw size={14} className={loading ? "spin" : ""} />
					Refresh
				</SharpButton>
			}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
				{toast && (
					<div
						className={`modal-alert ${toast.type === "success" ? "modal-alert--green" : "modal-alert--error"}`}
					>
						{toast.type === "success" ? (
							<Check size={16} />
						) : (
							<AlertTriangle size={16} />
						)}
						<span>{toast.message}</span>
					</div>
				)}

				<div className="modal-kpi-grid">
					<div
						className="sharp-card"
						style={{
							padding: "14px 16px",
							borderColor: isSizeHigh
								? "var(--color-status-amber-border)"
								: undefined,
						}}
					>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								marginBottom: "6px",
							}}
						>
							<span className="modal-field__label">TOTAL DISK SIZE</span>
							<HardDrive
								size={15}
								color={
									isSizeHigh
										? "var(--color-status-amber)"
										: "var(--color-primary-pink)"
								}
							/>
						</div>
						<div
							style={{
								fontSize: "21px",
								fontWeight: 800,
								color: isSizeHigh
									? "var(--color-status-amber)"
									: "var(--color-text-main)",
								fontFamily: "var(--font-mono)",
							}}
						>
							{stats?.totalSize || "..."}
						</div>
						<div
							style={{
								fontSize: "11.5px",
								color: "var(--color-text-dim)",
								marginTop: "4px",
							}}
						>
							Database:{" "}
							<strong style={{ color: "var(--color-text-main)" }}>
								{stats?.databaseName || "hoshino"}
							</strong>
						</div>
					</div>

					<div className="sharp-card" style={{ padding: "14px 16px" }}>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								marginBottom: "6px",
							}}
						>
							<span className="modal-field__label">MESSAGES STORED</span>
							<MessageSquare size={15} color="var(--color-accent-lavender)" />
						</div>
						<div
							style={{
								fontSize: "21px",
								fontWeight: 800,
								color: "var(--color-text-main)",
								fontFamily: "var(--font-mono)",
							}}
						>
							{stats ? stats.messagesCount.toLocaleString() : "..."}
						</div>
						<div
							style={{
								fontSize: "11.5px",
								color: "var(--color-text-dim)",
								marginTop: "4px",
							}}
						>
							Across {stats?.chatsCount || 0} chats
						</div>
					</div>

					<div
						className="sharp-card"
						style={{
							padding: "14px 16px",
							borderColor:
								stats && stats.mediaBloatCount > 0
									? "var(--color-status-red-border)"
									: undefined,
							background:
								stats && stats.mediaBloatCount > 0
									? "var(--color-status-red-bg)"
									: undefined,
						}}
					>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								marginBottom: "6px",
							}}
						>
							<span
								className="modal-field__label"
								style={{
									color:
										stats && stats.mediaBloatCount > 0
											? "var(--color-status-red)"
											: undefined,
								}}
							>
								BASE64 MEDIA BLOAT
							</span>
							<ShieldAlert
								size={15}
								color={
									stats && stats.mediaBloatCount > 0
										? "var(--color-status-red)"
										: "var(--color-text-dim)"
								}
							/>
						</div>
						<div
							style={{
								fontSize: "21px",
								fontWeight: 800,
								color:
									stats && stats.mediaBloatCount > 0
										? "var(--color-status-red)"
										: "var(--color-text-main)",
								fontFamily: "var(--font-mono)",
							}}
						>
							{stats ? stats.mediaBloatCount.toLocaleString() : "..."}
						</div>
						<div
							style={{
								fontSize: "11.5px",
								color: "var(--color-text-dim)",
								marginTop: "4px",
							}}
						>
							{stats && stats.mediaBloatCount > 0
								? "Heavy sticker/photo blobs"
								: "0 bloat payloads detected"}
						</div>
					</div>

					<div className="sharp-card" style={{ padding: "14px 16px" }}>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								marginBottom: "6px",
							}}
						>
							<span className="modal-field__label">SIGNAL AUTH KEYS</span>
							<Layers size={15} color="var(--color-status-green)" />
						</div>
						<div
							style={{
								fontSize: "21px",
								fontWeight: 800,
								color: "var(--color-text-main)",
								fontFamily: "var(--font-mono)",
							}}
						>
							{stats ? stats.authKeysCount.toLocaleString() : "..."}
						</div>
						<div
							style={{
								fontSize: "11.5px",
								color: "var(--color-text-dim)",
								marginTop: "4px",
							}}
						>
							Baileys E2EE pre-keys &amp; sessions
						</div>
					</div>

					<div className="sharp-card" style={{ padding: "14px 16px" }}>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								marginBottom: "6px",
							}}
						>
							<span className="modal-field__label">SYSTEM LOGS</span>
							<FileText size={15} color="var(--color-accent-lavender)" />
						</div>
						<div
							style={{
								fontSize: "21px",
								fontWeight: 800,
								color: "var(--color-text-main)",
								fontFamily: "var(--font-mono)",
							}}
						>
							{stats?.logsStats?.totalSize || "0 B"}
						</div>
						<div
							style={{
								fontSize: "11.5px",
								color: "var(--color-text-dim)",
								marginTop: "4px",
							}}
						>
							{stats?.logsStats?.totalFiles || 0} file(s) across ./logs
						</div>
					</div>
				</div>

				{/* One-Click Disk Space Reclamation */}
				<div
					className="sharp-card"
					style={{
						padding: "16px 20px",
						borderColor: "var(--color-border-glow)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						flexWrap: "wrap",
						gap: "12px",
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
							<Zap size={17} color="var(--color-primary-pink)" />
							One-Click Disk Space Reclamation
						</h4>
						<p
							style={{
								margin: "4px 0 0",
								fontSize: "12.5px",
								color: "var(--color-text-muted)",
							}}
						>
							Instantly purge heavy media payloads and reclaim storage back to
							the host OS
						</p>
					</div>

					<div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
						<SharpButton
							variant={
								stats && stats.mediaBloatCount > 0 ? "danger" : "surface"
							}
							size="sm"
							onClick={() => void handlePurgeMediaBloat()}
							disabled={actionLoading !== null}
						>
							<Trash2 size={14} />
							{actionLoading === "purgeMedia"
								? "Purging..."
								: "Purge Base64 Media"}
						</SharpButton>

						<SharpButton
							variant="primary"
							size="sm"
							onClick={() => void handleVacuumFull()}
							disabled={actionLoading !== null}
						>
							<HardDrive size={14} />
							{actionLoading === "vacuum"
								? "Running VACUUM..."
								: "Reclaim Disk Space (VACUUM)"}
						</SharpButton>
					</div>
				</div>

				<DatabaseRetentionPanel
					stats={stats}
					actionLoading={actionLoading}
					autoPrune={autoPrune}
					onToggleAutoPrune={() => setAutoPrune((prev) => !prev)}
					retentionDays={retentionDays}
					onChangeRetentionDays={setRetentionDays}
					maxPerChat={maxPerChat}
					onChangeMaxPerChat={setMaxPerChat}
					autoCleanLogs={autoCleanLogs}
					onToggleAutoCleanLogs={() => setAutoCleanLogs((prev) => !prev)}
					logRetentionDays={logRetentionDays}
					onChangeLogRetentionDays={setLogRetentionDays}
					autoPruneAnalytics={autoPruneAnalytics}
					onToggleAutoPruneAnalytics={() =>
						setAutoPruneAnalytics((prev) => !prev)
					}
					analyticsRetentionDays={analyticsRetentionDays}
					onChangeAnalyticsRetentionDays={setAnalyticsRetentionDays}
					showLogFiles={showLogFiles}
					onToggleShowLogFiles={() => setShowLogFiles((prev) => !prev)}
					onSaveSettings={() => void handleSaveSettings()}
					onPruneMessages={(days) => void handlePruneMessages(days)}
					onFlushLogs={(days, all) => void handleFlushLogs(days, all)}
				/>

				{/* Table Storage Breakdown */}
				<div>
					<h4
						style={{
							margin: "0 0 10px",
							fontSize: "14px",
							fontWeight: 700,
							color: "var(--color-text-main)",
							display: "flex",
							alignItems: "center",
							gap: "8px",
						}}
					>
						<Database size={15} color="var(--color-primary-pink)" />
						PostgreSQL Table Storage Breakdown
					</h4>

					<div
						className="sharp-card sharp-table-wrap"
						style={{ maxHeight: "280px" }}
					>
						<table className="sharp-table">
							<thead>
								<tr>
									<th>Table Name</th>
									<th>Total Size</th>
									<th>Data Size</th>
									<th>Index Size</th>
									<th style={{ textAlign: "right" }}>Rows (Est.)</th>
								</tr>
							</thead>
							<tbody>
								{stats?.tables.map((t) => (
									<tr key={`${t.tableSchema}.${t.tableName}`}>
										<td
											style={{
												fontFamily: "var(--font-mono)",
												fontWeight: 600,
												color: "var(--color-text-main)",
											}}
										>
											<span
												style={{
													color: "var(--color-text-dim)",
													fontSize: "11px",
												}}
											>
												{t.tableSchema}.
											</span>
											{t.tableName}
										</td>
										<td
											style={{
												fontFamily: "var(--font-mono)",
												fontWeight: 700,
												color: "var(--color-primary-pink)",
											}}
										>
											{t.totalSize}
										</td>
										<td
											style={{
												fontFamily: "var(--font-mono)",
												color: "var(--color-text-muted)",
											}}
										>
											{t.tableSize}
										</td>
										<td
											style={{
												fontFamily: "var(--font-mono)",
												color: "var(--color-text-dim)",
											}}
										>
											{t.indexSize}
										</td>
										<td
											style={{
												fontFamily: "var(--font-mono)",
												textAlign: "right",
												color: "var(--color-text-main)",
											}}
										>
											{t.rowCount.toLocaleString()}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</ModalShell>
	)
}
