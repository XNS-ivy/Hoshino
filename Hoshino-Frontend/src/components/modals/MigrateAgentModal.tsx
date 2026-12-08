import type React from "react"
import { useEffect, useState } from "react"
import {
	AlertTriangle,
	ArrowRight,
	ArrowRightLeft,
	Info,
	RefreshCw,
	Trash2,
} from "lucide-react"
import {
	fetchMigrationPreview,
	migrateAgentDatabase,
} from "../../services/api"
import type {
	Agent,
	MigrateAgentResult,
	MigrationCategories,
	MigrationConflictMode,
	MigrationPreview,
	MigrationTransferMode,
} from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import { MigrationSummaryCard } from "./MigrationSummaryCard"

interface MigrateAgentModalProps {
	isOpen: boolean
	agents: Agent[]
	initialSourceAgentId?: string | null
	onClose: () => void
	onMigrated: () => Promise<void> | void
}

/** Modal to safely copy or move settings, Blue Archive data, and chat logs between agents. */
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
			initialSourceAgentId &&
			agents.some((a) => a.agentId === initialSourceAgentId)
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

	const [previewState, setPreviewState] = useState<{
		key: string
		data: MigrationPreview | null
		error: string | null
	}>({ key: "", data: null, error: null })

	const [isMigrating, setIsMigrating] = useState(false)
	const [result, setResult] = useState<MigrateAgentResult | null>(null)
	const [error, setError] = useState<string | null>(null)

	const hasValidPair =
		isOpen &&
		Boolean(sourceAgentId) &&
		Boolean(targetAgentId) &&
		sourceAgentId !== targetAgentId
	const pairKey = `${sourceAgentId}=>${targetAgentId}`

	useEffect(() => {
		if (!hasValidPair) return

		let cancelled = false
		fetchMigrationPreview(sourceAgentId, targetAgentId)
			.then((data) => {
				if (!cancelled) {
					setPreviewState({ key: pairKey, data, error: null })
				}
			})
			.catch((err) => {
				if (!cancelled) {
					setPreviewState({
						key: pairKey,
						data: null,
						error: err instanceof Error ? err.message : String(err),
					})
				}
			})

		return () => {
			cancelled = true
		}
	}, [hasValidPair, pairKey, sourceAgentId, targetAgentId])

	const previewLoading = hasValidPair && previewState.key !== pairKey
	const activePreview =
		hasValidPair && previewState.key === pairKey ? previewState.data : null
	const activePreviewError =
		hasValidPair && previewState.key === pairKey ? previewState.error : null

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

	const handleSafeClose = () => {
		if (!isMigrating) onClose()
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

		if (!window.confirm(confirmLines.join("\n"))) return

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

			if (!res.deletedSourceAgent) {
				try {
					const refreshed = await fetchMigrationPreview(
						sourceAgentId,
						targetAgentId,
					)
					setPreviewState({ key: pairKey, data: refreshed, error: null })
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
		<ModalShell
			title="Migrate Agent Database"
			eyebrow="SEC-14 // MIGRATION"
			subtitle="Transfer settings, Blue Archive progress & chat history between agents"
			size="md"
			onClose={handleSafeClose}
			footer={
				<div
					style={{
						width: "100%",
						display: "flex",
						justifyContent: "flex-end",
						gap: "10px",
					}}
				>
					<SharpButton
						variant="surface"
						onClick={handleSafeClose}
						disabled={isMigrating}
					>
						Close
					</SharpButton>
					{hasEnoughAgents && (
						<SharpButton
							variant="primary"
							onClick={() => void handleMigrate()}
							disabled={!canSubmit}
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
						</SharpButton>
					)}
				</div>
			}
		>
			{!hasEnoughAgents ? (
				<div
					className="modal-alert modal-alert--amber"
					style={{
						flexDirection: "column",
						alignItems: "center",
						textAlign: "center",
						padding: "24px 18px",
					}}
				>
					<AlertTriangle size={34} />
					<div>
						<h4 style={{ marginBottom: "6px", fontWeight: 700 }}>
							At Least 2 Agents Required
						</h4>
						<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
							Create and connect a replacement WhatsApp agent first, then open
							Migrate to transfer data from the old agent.
						</p>
					</div>
				</div>
			) : (
				<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
					<div className="modal-alert modal-alert--info">
						<Info
							size={16}
							color="var(--color-primary-pink)"
							style={{ flexShrink: 0, marginTop: "2px" }}
						/>
						<span>
							WhatsApp session credentials (
							<code style={{ fontFamily: "var(--font-mono)" }}>
								auth.credentials
							</code>{" "}
							&amp;{" "}
							<code style={{ fontFamily: "var(--font-mono)" }}>auth.keys</code>
							) are <strong>never</strong> copied. The target agent keeps its
							own active WhatsApp connection and master owner identity.
						</span>
					</div>

					<div className="migrate-pair-grid">
						<div className="modal-field">
							<label htmlFor="migrate-source" className="modal-field__label">
								Source Agent (Old / Dead)
							</label>
							<select
								id="migrate-source"
								value={sourceAgentId}
								onChange={(e) => handleSourceChange(e.target.value)}
								disabled={isMigrating}
								className="sharp-select"
								style={{ width: "100%" }}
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
								paddingBottom: "8px",
								color: "var(--color-primary-pink)",
								display: "flex",
								justifyContent: "center",
							}}
							aria-hidden="true"
						>
							<ArrowRight size={20} />
						</div>

						<div className="modal-field">
							<label htmlFor="migrate-target" className="modal-field__label">
								Target Agent (Destination)
							</label>
							<select
								id="migrate-target"
								value={targetAgentId}
								onChange={(e) => handleTargetChange(e.target.value)}
								disabled={isMigrating}
								className="sharp-select"
								style={{ width: "100%" }}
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

					<MigrationSummaryCard
						categories={categories}
						onChangeCategories={setCategories}
						isMigrating={isMigrating}
						previewLoading={previewLoading}
						activePreview={activePreview}
						activePreviewError={activePreviewError}
						error={error}
						result={result}
					/>

					<div className="modal-form-grid-2">
						<div className="sharp-card" style={{ padding: "14px" }}>
							<div
								style={{
									fontSize: "13px",
									fontWeight: 700,
									marginBottom: "8px",
									color: "var(--color-text-main)",
								}}
							>
								Conflict Strategy
							</div>
							<div
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "8px",
									fontSize: "12.5px",
								}}
							>
								<label
									style={{
										display: "flex",
										gap: "8px",
										alignItems: "flex-start",
										cursor: "pointer",
									}}
								>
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
										<span
											style={{
												display: "block",
												color: "var(--color-text-dim)",
												fontSize: "11.5px",
											}}
										>
											Replace target data in selected categories (best for fresh
											replacement agent)
										</span>
									</span>
								</label>
								<label
									style={{
										display: "flex",
										gap: "8px",
										alignItems: "flex-start",
										cursor: "pointer",
									}}
								>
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
										<span
											style={{
												display: "block",
												color: "var(--color-text-dim)",
												fontSize: "11.5px",
											}}
										>
											Preserve existing target rows, only insert missing records
										</span>
									</span>
								</label>
							</div>
						</div>

						<div className="sharp-card" style={{ padding: "14px" }}>
							<div
								style={{
									fontSize: "13px",
									fontWeight: 700,
									marginBottom: "8px",
									color: "var(--color-text-main)",
								}}
							>
								Transfer Mode
							</div>
							<div
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "8px",
									fontSize: "12.5px",
								}}
							>
								<label
									style={{
										display: "flex",
										gap: "8px",
										alignItems: "flex-start",
										cursor: "pointer",
									}}
								>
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
										<span
											style={{
												display: "block",
												color: "var(--color-text-dim)",
												fontSize: "11.5px",
											}}
										>
											Safely duplicate records while keeping source data as
											backup
										</span>
									</span>
								</label>
								<label
									style={{
										display: "flex",
										gap: "8px",
										alignItems: "flex-start",
										cursor: "pointer",
									}}
								>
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
										<span
											style={{
												display: "block",
												color: "var(--color-text-dim)",
												fontSize: "11.5px",
											}}
										>
											Atomically transfer and remove migrated records from
											source
										</span>
									</span>
								</label>
							</div>
						</div>
					</div>

					<label
						className="modal-check-row"
						style={{
							alignItems: "flex-start",
							justifyContent: "flex-start",
							padding: "12px 14px",
							borderColor: deleteSourceAgent
								? "var(--color-status-red-border)"
								: undefined,
							background: deleteSourceAgent
								? "var(--color-status-red-bg)"
								: undefined,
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
									fontWeight: 700,
									color: deleteSourceAgent
										? "var(--color-status-red)"
										: "var(--color-text-main)",
									display: "flex",
									alignItems: "center",
									gap: "6px",
								}}
							>
								<Trash2 size={14} />
								Delete source agent after migration completes
							</div>
							<div
								style={{
									fontSize: "12px",
									color: "var(--color-text-muted)",
									marginTop: "2px",
								}}
							>
								Useful when retiring a permanently dead/banned socket. Stops the
								source socket and removes its old auth session &amp; agent
								record after transfer succeeds.
							</div>
						</div>
					</label>
				</div>
			)}
		</ModalShell>
	)
}
