import React, { useEffect, useState } from "react"
import {
	AlertTriangle,
	ArrowRight,
	ArrowRightLeft,
	CheckCircle2,
	Database,
	Gamepad2,
	Info,
	MessageSquare,
	RefreshCw,
	Settings,
	ShieldAlert,
	Trash2,
	X,
} from "lucide-react"
import { fetchMigrationPreview, migrateAgentDatabase } from "../../services/api"
import type {
	Agent,
	MigrateAgentResult,
	MigrationCategories,
	MigrationConflictMode,
	MigrationPreview,
	MigrationTransferMode,
} from "../../types"

interface MigrateAgentModalProps {
	isOpen: boolean
	agents: Agent[]
	initialSourceAgentId?: string | null
	onClose: () => void
	onMigrated: () => Promise<void> | void
}

const TABLE_LABELS: Record<string, string> = {
	agent_config: "Agent Behavior Config",
	agent_bluearchive_settings: "Blue Archive Rules",
	agent_owners: "Owners",
	agent_blacklists: "Blacklists",
	agent_autodeletes: "Auto-Delete Rules",
	agent_group_settings: "Group Settings",
	agent_command_toggles: "Command Toggles",
	agent_group_commands: "Per-Group Commands",
	sensei_profiles: "Sensei Profiles",
	sensei_students: "Sensei Students",
	sensei_inventory: "Sensei Inventory",
	sensei_raid_records: "Raid Records",
	sensei_bonds: "MomoTalk Bonds",
	chats: "Chats",
	messages: "Messages",
}

export const MigrateAgentModal: React.FC<MigrateAgentModalProps> = ({
	isOpen,
	agents,
	initialSourceAgentId,
	onClose,
	onMigrated,
}) => {
	const [sourceAgentId, setSourceAgentId] = useState(() =>
		initialSourceAgentId && agents.some((a) => a.agentId === initialSourceAgentId)
			? initialSourceAgentId
			: (agents.find((a) => a.status === "disconnected")?.agentId ??
				agents[0]?.agentId ??
				""),
	)
	const [targetAgentId, setTargetAgentId] = useState(() => {
		const initialSrc =
			initialSourceAgentId && agents.some((a) => a.agentId === initialSourceAgentId)
				? initialSourceAgentId
				: (agents.find((a) => a.status === "disconnected")?.agentId ??
					agents[0]?.agentId ??
					"")
		return (
			agents.find((a) => a.agentId !== initialSrc && a.status === "connected")
				?.agentId ??
			agents.find((a) => a.agentId !== initialSrc)?.agentId ??
			""
		)
	})
	const [categories, setCategories] = useState<MigrationCategories>({
		settings: true,
		blueArchive: true,
		chats: true,
	})
	const [conflictMode, setConflictMode] =
		useState<MigrationConflictMode>("overwrite")
	const [transferMode, setTransferMode] =
		useState<MigrationTransferMode>("copy")
	const [deleteSourceAgent, setDeleteSourceAgent] = useState(false)

	const [preview, setPreview] = useState<MigrationPreview | null>(null)
	const [previewLoading, setPreviewLoading] = useState(false)
	const [previewError, setPreviewError] = useState<string | null>(null)

	const [isMigrating, setIsMigrating] = useState(false)
	const [result, setResult] = useState<MigrateAgentResult | null>(null)
	const [error, setError] = useState<string | null>(null)

	const hasValidPair =
		isOpen &&
		Boolean(sourceAgentId) &&
		Boolean(targetAgentId) &&
		sourceAgentId !== targetAgentId

	// Fetch live side-by-side preview whenever source & target are valid
	useEffect(() => {
		if (!hasValidPair) return

		let cancelled = false
		const loadPreview = async () => {
			setPreviewLoading(true)
			setPreviewError(null)
			try {
				const data = await fetchMigrationPreview(sourceAgentId, targetAgentId)
				if (!cancelled) setPreview(data)
			} catch (err) {
				if (!cancelled) {
					setPreview(null)
					setPreviewError(err instanceof Error ? err.message : String(err))
				}
			} finally {
				if (!cancelled) setPreviewLoading(false)
			}
		}

		void loadPreview()
		return () => {
			cancelled = true
		}
	}, [hasValidPair, sourceAgentId, targetAgentId])

	const activePreview = hasValidPair ? preview : null
	const activePreviewError = hasValidPair ? previewError : null

	if (!isOpen) return null

	const hasEnoughAgents = agents.length >= 2
	const anyCategorySelected =
		categories.settings || categories.blueArchive || categories.chats
	const canSubmit =
		hasEnoughAgents &&
		Boolean(sourceAgentId) &&
		Boolean(targetAgentId) &&
		sourceAgentId !== targetAgentId &&
		anyCategorySelected &&
		!isMigrating

	const sourceAgentObj = agents.find((a) => a.agentId === sourceAgentId)
	const targetAgentObj = agents.find((a) => a.agentId === targetAgentId)

	const handleSourceChange = (nextSource: string) => {
		setSourceAgentId(nextSource)
		setResult(null)
		setError(null)
		if (nextSource === targetAgentId) {
			const fallbackTarget =
				agents.find((a) => a.agentId !== nextSource)?.agentId ?? ""
			setTargetAgentId(fallbackTarget)
		}
	}

	const handleTargetChange = (nextTarget: string) => {
		setTargetAgentId(nextTarget)
		setResult(null)
		setError(null)
	}

	const handleMigrate = async () => {
		if (!canSubmit) return

		const selectedList = [
			categories.settings ? "Settings & Permissions" : null,
			categories.blueArchive ? "Blue Archive / Sensei Data" : null,
			categories.chats ? "Chats & Messages" : null,
		]
			.filter(Boolean)
			.join(", ")

		const confirmLines = [
			`Transfer database from "${sourceAgentObj?.name || sourceAgentId}" to "${targetAgentObj?.name || targetAgentId}"?`,
			`• Categories: ${selectedList}`,
			`• Conflict Mode: ${conflictMode === "overwrite" ? "Overwrite Target" : "Merge (Keep Target)"}`,
			`• Transfer Mode: ${transferMode === "move" ? "Move (Clear Source)" : "Copy (Keep Source)"}`,
		]
		if (deleteSourceAgent) {
			confirmLines.push(
				`• WARNING: Source agent "${sourceAgentObj?.name || sourceAgentId}" will be PERMANENTLY DELETED after migration!`,
			)
		}

		if (!confirm(confirmLines.join("\n"))) return

		setIsMigrating(true)
		setError(null)
		setResult(null)

		try {
			const res = await migrateAgentDatabase({
				sourceAgentId,
				targetAgentId,
				categories,
				conflictMode,
				transferMode,
				deleteSourceAgent,
			})
			setResult(res)
			await onMigrated()

			// Refresh preview if source agent still exists
			if (!res.deletedSourceAgent) {
				try {
					const refreshed = await fetchMigrationPreview(
						sourceAgentId,
						targetAgentId,
					)
					setPreview(refreshed)
				} catch {
					// Ignore preview refresh errors after success
				}
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err))
		} finally {
			setIsMigrating(false)
		}
	}

	return (
		<div
			onClick={(e) => {
				if (e.target === e.currentTarget && !isMigrating) onClose()
			}}
			style={{
				position: "fixed",
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				background: "rgba(0, 0, 0, 0.78)",
				backdropFilter: "blur(8px)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				zIndex: 120,
				padding: "20px",
			}}
		>
			<div
				className="glass-panel"
				style={{
					width: "100%",
					maxWidth: "740px",
					maxHeight: "90vh",
					overflowY: "auto",
					padding: "28px",
					background: "var(--bg-card)",
				}}
			>
				{/* Header */}
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						marginBottom: "18px",
						borderBottom: "1px solid var(--border-color)",
						paddingBottom: "16px",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
						<div
							style={{
								width: "40px",
								height: "40px",
								borderRadius: "10px",
								background: "rgba(0, 242, 254, 0.12)",
								border: "1px solid rgba(0, 242, 254, 0.3)",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<ArrowRightLeft size={20} color="#00f2fe" />
						</div>
						<div>
							<h3 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
								Migrate Agent Database
							</h3>
							<p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
								Transfer settings, Blue Archive progress & chat history from a dead socket to another agent
							</p>
						</div>
					</div>

					<button
						type="button"
						onClick={onClose}
						disabled={isMigrating}
						style={{
							background: "none",
							border: "none",
							color: "var(--text-muted)",
							cursor: isMigrating ? "not-allowed" : "pointer",
						}}
					>
						<X size={20} />
					</button>
				</div>

				{/* Need >= 2 agents warning */}
				{!hasEnoughAgents ? (
					<div
						style={{
							padding: "24px",
							borderRadius: "12px",
							background: "rgba(245, 158, 11, 0.08)",
							border: "1px solid rgba(245, 158, 11, 0.3)",
							textAlign: "center",
						}}
					>
						<AlertTriangle
							size={36}
							color="#f59e0b"
							style={{ marginBottom: "10px" }}
						/>
						<h4 style={{ marginBottom: "6px", color: "#fbbf24" }}>
							At Least 2 Agents Required
						</h4>
						<p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
							Create and connect a replacement WhatsApp agent first, then open Migrate to transfer data from the old agent.
						</p>
					</div>
				) : (
					<>
						{/* Auth Credentials Safety Info */}
						<div
							style={{
								display: "flex",
								gap: "10px",
								alignItems: "flex-start",
								padding: "12px 14px",
								borderRadius: "10px",
								background: "rgba(56, 189, 248, 0.08)",
								border: "1px solid rgba(56, 189, 248, 0.25)",
								marginBottom: "18px",
								fontSize: "0.82rem",
								color: "var(--text-muted)",
							}}
						>
							<Info
								size={16}
								color="#38bdf8"
								style={{ flexShrink: 0, marginTop: "2px" }}
							/>
							<span>
								WhatsApp session credentials (<code>auth.credentials</code> &{" "}
								<code>auth.keys</code>) are <strong>never</strong> copied. The target agent keeps its own active WhatsApp connection and master owner identity.
							</span>
						</div>

						{/* Agent Selectors */}
						<div
							style={{
								display: "grid",
								gridTemplateColumns: "1fr auto 1fr",
								gap: "12px",
								alignItems: "end",
								marginBottom: "18px",
							}}
						>
							<div>
								<label
									style={{
										display: "block",
										fontSize: "0.8rem",
										fontWeight: 600,
										color: "var(--text-muted)",
										marginBottom: "6px",
									}}
								>
									Source Agent (Old / Dead)
								</label>
								<select
									value={sourceAgentId}
									onChange={(e) => handleSourceChange(e.target.value)}
									disabled={isMigrating}
									style={{
										width: "100%",
										padding: "10px 12px",
										borderRadius: "10px",
										background: "rgba(15, 23, 42, 0.85)",
										border: "1px solid var(--border-color)",
										color: "var(--text-main)",
										fontSize: "0.88rem",
									}}
								>
									{agents.map((a) => (
										<option key={a.agentId} value={a.agentId}>
											{a.name} ({a.status.replace("_", " ")})
										</option>
									))}
								</select>
							</div>

							<div
								style={{
									paddingBottom: "10px",
									color: "#00f2fe",
									display: "flex",
									justifyContent: "center",
								}}
							>
								<ArrowRight size={20} />
							</div>

							<div>
								<label
									style={{
										display: "block",
										fontSize: "0.8rem",
										fontWeight: 600,
										color: "var(--text-muted)",
										marginBottom: "6px",
									}}
								>
									Target Agent (Destination)
								</label>
								<select
									value={targetAgentId}
									onChange={(e) => handleTargetChange(e.target.value)}
									disabled={isMigrating}
									style={{
										width: "100%",
										padding: "10px 12px",
										borderRadius: "10px",
										background: "rgba(15, 23, 42, 0.85)",
										border: "1px solid var(--border-color)",
										color: "var(--text-main)",
										fontSize: "0.88rem",
									}}
								>
									{agents
										.filter((a) => a.agentId !== sourceAgentId)
										.map((a) => (
											<option key={a.agentId} value={a.agentId}>
												{a.name} ({a.status.replace("_", " ")})
											</option>
										))}
								</select>
							</div>
						</div>

						{/* Data Categories & Side-by-Side Preview */}
						<div
							style={{
								background: "rgba(255, 255, 255, 0.025)",
								border: "1px solid var(--border-color)",
								borderRadius: "12px",
								padding: "16px",
								marginBottom: "18px",
							}}
						>
							<div
								style={{
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									marginBottom: "12px",
								}}
							>
								<span
									style={{
										fontSize: "0.86rem",
										fontWeight: 600,
										display: "flex",
										alignItems: "center",
										gap: "6px",
									}}
								>
									<Database size={15} color="#00f2fe" />
									Data Categories to Transfer
								</span>
								{previewLoading && (
									<span
										style={{
											fontSize: "0.78rem",
											color: "var(--text-muted)",
											display: "flex",
											alignItems: "center",
											gap: "6px",
										}}
									>
										<RefreshCw size={12} className="spin" />
										Loading counts...
									</span>
								)}
							</div>

							{activePreviewError && (
								<div
									style={{
										color: "#f87171",
										fontSize: "0.8rem",
										marginBottom: "10px",
									}}
								>
									{activePreviewError}
								</div>
							)}

							<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
								{/* Category 1: Settings & Permissions */}
								<label
									style={{
										display: "flex",
										alignItems: "flex-start",
										justifyContent: "space-between",
										gap: "12px",
										padding: "12px",
										borderRadius: "10px",
										background: categories.settings
											? "rgba(0, 242, 254, 0.06)"
											: "rgba(255, 255, 255, 0.02)",
										border: categories.settings
											? "1px solid rgba(0, 242, 254, 0.3)"
											: "1px solid var(--border-color)",
										cursor: "pointer",
									}}
								>
									<div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
										<input
											type="checkbox"
											checked={categories.settings}
											onChange={(e) =>
												setCategories((prev) => ({
													...prev,
													settings: e.target.checked,
												}))
											}
											disabled={isMigrating}
											style={{ marginTop: "3px" }}
										/>
										<div>
											<div
												style={{
													fontSize: "0.88rem",
													fontWeight: 600,
													display: "flex",
													alignItems: "center",
													gap: "6px",
												}}
											>
												<Settings size={14} color="#00f2fe" />
												Settings & Permissions
											</div>
											<div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "2px" }}>
												Prefix & behavior, Owners, Blacklist, Auto-Delete, Group Settings, Command Toggles, Blue Archive Rules
											</div>
										</div>
									</div>
									{activePreview && (
										<div style={{ textAlign: "right", fontSize: "0.76rem", whiteSpace: "nowrap" }}>
											<div style={{ color: "#00f2fe", fontWeight: 600 }}>
												Src: {activePreview.sourceAgent.counts.settings.total}
											</div>
											<div style={{ color: "var(--text-dim)" }}>
												Dst: {activePreview.targetAgent.counts.settings.total}
											</div>
										</div>
									)}
								</label>

								{/* Category 2: Blue Archive / Sensei Data */}
								<label
									style={{
										display: "flex",
										alignItems: "flex-start",
										justifyContent: "space-between",
										gap: "12px",
										padding: "12px",
										borderRadius: "10px",
										background: categories.blueArchive
											? "rgba(0, 242, 254, 0.06)"
											: "rgba(255, 255, 255, 0.02)",
										border: categories.blueArchive
											? "1px solid rgba(0, 242, 254, 0.3)"
											: "1px solid var(--border-color)",
										cursor: "pointer",
									}}
								>
									<div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
										<input
											type="checkbox"
											checked={categories.blueArchive}
											onChange={(e) =>
												setCategories((prev) => ({
													...prev,
													blueArchive: e.target.checked,
												}))
											}
											disabled={isMigrating}
											style={{ marginTop: "3px" }}
										/>
										<div>
											<div
												style={{
													fontSize: "0.88rem",
													fontWeight: 600,
													display: "flex",
													alignItems: "center",
													gap: "6px",
												}}
											>
												<Gamepad2 size={14} color="#a78bfa" />
												Blue Archive & Sensei Progress
											</div>
											<div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "2px" }}>
												Sensei Profiles (Pyroxenes/Credits/Squad), Students, Inventory, Raid Records, MomoTalk Bonds
											</div>
											{activePreview && (
												<div style={{ fontSize: "0.73rem", color: "var(--text-dim)", marginTop: "4px" }}>
													{activePreview.sourceAgent.counts.blueArchive.profiles} profiles •{" "}
													{activePreview.sourceAgent.counts.blueArchive.students} students •{" "}
													{activePreview.sourceAgent.counts.blueArchive.inventory} items •{" "}
													{activePreview.sourceAgent.counts.blueArchive.raidRecords} raids •{" "}
													{activePreview.sourceAgent.counts.blueArchive.bonds} bonds
												</div>
											)}
										</div>
									</div>
									{activePreview && (
										<div style={{ textAlign: "right", fontSize: "0.76rem", whiteSpace: "nowrap" }}>
											<div style={{ color: "#a78bfa", fontWeight: 600 }}>
												Src: {activePreview.sourceAgent.counts.blueArchive.total}
											</div>
											<div style={{ color: "var(--text-dim)" }}>
												Dst: {activePreview.targetAgent.counts.blueArchive.total}
											</div>
										</div>
									)}
								</label>

								{/* Category 3: Chats & Messages */}
								<label
									style={{
										display: "flex",
										alignItems: "flex-start",
										justifyContent: "space-between",
										gap: "12px",
										padding: "12px",
										borderRadius: "10px",
										background: categories.chats
											? "rgba(0, 242, 254, 0.06)"
											: "rgba(255, 255, 255, 0.02)",
										border: categories.chats
											? "1px solid rgba(0, 242, 254, 0.3)"
											: "1px solid var(--border-color)",
										cursor: "pointer",
									}}
								>
									<div style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
										<input
											type="checkbox"
											checked={categories.chats}
											onChange={(e) =>
												setCategories((prev) => ({
													...prev,
													chats: e.target.checked,
												}))
											}
											disabled={isMigrating}
											style={{ marginTop: "3px" }}
										/>
										<div>
											<div
												style={{
													fontSize: "0.88rem",
													fontWeight: 600,
													display: "flex",
													alignItems: "center",
													gap: "6px",
												}}
											>
												<MessageSquare size={14} color="#34d399" />
												Chats & Message History
											</div>
											<div style={{ fontSize: "0.76rem", color: "var(--text-muted)", marginTop: "2px" }}>
												Chat metadata and stored conversation logs
											</div>
											{activePreview && (
												<div style={{ fontSize: "0.73rem", color: "var(--text-dim)", marginTop: "4px" }}>
													{activePreview.sourceAgent.counts.chats.chats} chats •{" "}
													{activePreview.sourceAgent.counts.chats.messages} messages
												</div>
											)}
										</div>
									</div>
									{activePreview && (
										<div style={{ textAlign: "right", fontSize: "0.76rem", whiteSpace: "nowrap" }}>
											<div style={{ color: "#34d399", fontWeight: 600 }}>
												Src: {activePreview.sourceAgent.counts.chats.total}
											</div>
											<div style={{ color: "var(--text-dim)" }}>
												Dst: {activePreview.targetAgent.counts.chats.total}
											</div>
										</div>
									)}
								</label>
							</div>
						</div>

						{/* Conflict & Transfer Mode */}
						<div
							style={{
								display: "grid",
								gridTemplateColumns: "1fr 1fr",
								gap: "12px",
								marginBottom: "16px",
							}}
						>
							<div
								style={{
									padding: "14px",
									borderRadius: "10px",
									background: "rgba(255, 255, 255, 0.025)",
									border: "1px solid var(--border-color)",
								}}
							>
								<div style={{ fontSize: "0.82rem", fontWeight: 600, marginBottom: "8px" }}>
									Conflict Strategy
								</div>
								<div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.8rem" }}>
									<label style={{ display: "flex", gap: "8px", alignItems: "flex-start", cursor: "pointer" }}>
										<input
											type="radio"
											name="conflictMode"
											checked={conflictMode === "overwrite"}
											onChange={() => setConflictMode("overwrite")}
											disabled={isMigrating}
											style={{ marginTop: "3px" }}
										/>
										<span>
											<strong>Overwrite Target</strong>
											<span style={{ display: "block", color: "var(--text-dim)", fontSize: "0.74rem" }}>
												Replace target data in selected categories (best for fresh replacement agent)
											</span>
										</span>
									</label>
									<label style={{ display: "flex", gap: "8px", alignItems: "flex-start", cursor: "pointer" }}>
										<input
											type="radio"
											name="conflictMode"
											checked={conflictMode === "merge"}
											onChange={() => setConflictMode("merge")}
											disabled={isMigrating}
											style={{ marginTop: "3px" }}
										/>
										<span>
											<strong>Merge (Keep Target)</strong>
											<span style={{ display: "block", color: "var(--text-dim)", fontSize: "0.74rem" }}>
												Preserve existing target rows, only insert missing records
											</span>
										</span>
									</label>
								</div>
							</div>

							<div
								style={{
									padding: "14px",
									borderRadius: "10px",
									background: "rgba(255, 255, 255, 0.025)",
									border: "1px solid var(--border-color)",
								}}
							>
								<div style={{ fontSize: "0.82rem", fontWeight: 600, marginBottom: "8px" }}>
									Transfer Mode
								</div>
								<div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "0.8rem" }}>
									<label style={{ display: "flex", gap: "8px", alignItems: "flex-start", cursor: "pointer" }}>
										<input
											type="radio"
											name="transferMode"
											checked={transferMode === "copy"}
											onChange={() => setTransferMode("copy")}
											disabled={isMigrating}
											style={{ marginTop: "3px" }}
										/>
										<span>
											<strong>Copy (Keep Source)</strong>
											<span style={{ display: "block", color: "var(--text-dim)", fontSize: "0.74rem" }}>
												Safely duplicate records while keeping source data as backup
											</span>
										</span>
									</label>
									<label style={{ display: "flex", gap: "8px", alignItems: "flex-start", cursor: "pointer" }}>
										<input
											type="radio"
											name="transferMode"
											checked={transferMode === "move"}
											onChange={() => setTransferMode("move")}
											disabled={isMigrating}
											style={{ marginTop: "3px" }}
										/>
										<span>
											<strong>Move (Clear Source)</strong>
											<span style={{ display: "block", color: "var(--text-dim)", fontSize: "0.74rem" }}>
												Atomically transfer and remove migrated records from source
											</span>
										</span>
									</label>
								</div>
							</div>
						</div>

						{/* Optional Delete Source Agent */}
						<label
							style={{
								display: "flex",
								alignItems: "flex-start",
								gap: "10px",
								padding: "12px 14px",
								borderRadius: "10px",
								background: deleteSourceAgent
									? "rgba(239, 68, 68, 0.1)"
									: "rgba(255, 255, 255, 0.02)",
								border: deleteSourceAgent
									? "1px solid rgba(239, 68, 68, 0.4)"
									: "1px solid var(--border-color)",
								marginBottom: "18px",
								cursor: "pointer",
								fontSize: "0.82rem",
							}}
						>
							<input
								type="checkbox"
								checked={deleteSourceAgent}
								onChange={(e) => setDeleteSourceAgent(e.target.checked)}
								disabled={isMigrating}
								style={{ marginTop: "3px" }}
							/>
							<div>
								<div
									style={{
										fontWeight: 600,
										color: deleteSourceAgent ? "#f87171" : "var(--text-main)",
										display: "flex",
										alignItems: "center",
										gap: "6px",
									}}
								>
									<Trash2 size={14} />
									Delete source agent after migration completes
								</div>
								<div style={{ fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "2px" }}>
									Useful when retiring a permanently dead/banned socket. Stops the source socket and removes its old auth session & agent record after transfer succeeds.
								</div>
							</div>
						</label>

						{/* Error Banner */}
						{error && (
							<div
								style={{
									display: "flex",
									alignItems: "center",
									gap: "10px",
									padding: "12px 14px",
									borderRadius: "10px",
									background: "rgba(239, 68, 68, 0.12)",
									border: "1px solid rgba(239, 68, 68, 0.4)",
									color: "#fca5a5",
									fontSize: "0.84rem",
									marginBottom: "16px",
								}}
							>
								<ShieldAlert size={18} style={{ flexShrink: 0 }} />
								<span>{error}</span>
							</div>
						)}

						{/* Success Result Breakdown */}
						{result && (
							<div
								style={{
									padding: "14px 16px",
									borderRadius: "10px",
									background: "rgba(16, 185, 129, 0.1)",
									border: "1px solid rgba(16, 185, 129, 0.35)",
									marginBottom: "16px",
								}}
							>
								<div
									style={{
										display: "flex",
										alignItems: "center",
										gap: "8px",
										color: "#34d399",
										fontWeight: 600,
										fontSize: "0.9rem",
										marginBottom: "8px",
									}}
								>
									<CheckCircle2 size={18} />
									Migration Completed ({result.totalRowsMigrated} records in{" "}
									{result.durationMs}ms)
								</div>
								<div
									style={{
										display: "grid",
										gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))",
										gap: "6px",
										fontSize: "0.76rem",
										color: "var(--text-muted)",
									}}
								>
									{Object.entries(result.migratedCounts).map(([table, count]) => (
										<div
											key={table}
											style={{
												display: "flex",
												justifyContent: "space-between",
												padding: "4px 8px",
												borderRadius: "6px",
												background: "rgba(0, 0, 0, 0.25)",
											}}
										>
											<span>{TABLE_LABELS[table] || table}</span>
											<strong style={{ color: "#e2e8f0" }}>{count}</strong>
										</div>
									))}
								</div>
								{result.deletedSourceAgent && (
									<div
										style={{
											marginTop: "8px",
											fontSize: "0.78rem",
											color: "#fbbf24",
										}}
									>
										Source agent <code>{result.sourceAgentId}</code> has been permanently deleted.
									</div>
								)}
							</div>
						)}

						{/* Footer Buttons */}
						<div
							style={{
								display: "flex",
								justifyContent: "flex-end",
								gap: "10px",
								borderTop: "1px solid var(--border-color)",
								paddingTop: "16px",
							}}
						>
							<button
								type="button"
								onClick={onClose}
								disabled={isMigrating}
								className="secondary-btn"
							>
								Close
							</button>
							<button
								type="button"
								onClick={handleMigrate}
								disabled={!canSubmit}
								className="gradient-btn"
								style={{
									opacity: canSubmit ? 1 : 0.5,
									cursor: canSubmit ? "pointer" : "not-allowed",
								}}
							>
								{isMigrating ? (
									<>
										<RefreshCw size={15} className="spin" />
										Migrating...
									</>
								) : (
									<>
										<ArrowRightLeft size={15} />
										Start Migration
									</>
								)}
							</button>
						</div>
					</>
				)}
			</div>
		</div>
	)
}
