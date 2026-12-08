import type React from "react"
import {
	CheckCircle2,
	Database,
	Gamepad2,
	MessageSquare,
	RefreshCw,
	Settings,
	ShieldAlert,
} from "lucide-react"
import type {
	MigrateAgentResult,
	MigrationCategories,
	MigrationPreview,
} from "../../types"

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

interface MigrationSummaryCardProps {
	categories: MigrationCategories
	onChangeCategories: (updater: (prev: MigrationCategories) => MigrationCategories) => void
	isMigrating: boolean
	previewLoading: boolean
	activePreview: MigrationPreview | null
	activePreviewError: string | null
	error: string | null
	result: MigrateAgentResult | null
}

/** Category checklist with live source/target row counts plus execution error and summary breakdown. */
export const MigrationSummaryCard: React.FC<MigrationSummaryCardProps> = ({
	categories,
	onChangeCategories,
	isMigrating,
	previewLoading,
	activePreview,
	activePreviewError,
	error,
	result,
}) => {
	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
			<div
				className="sharp-card"
				style={{
					padding: "16px",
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
						gap: "8px",
					}}
				>
					<span
						style={{
							fontSize: "13.5px",
							fontWeight: 700,
							color: "var(--color-text-main)",
							display: "flex",
							alignItems: "center",
							gap: "6px",
						}}
					>
						<Database size={15} color="var(--color-primary-pink)" />
						Data Categories to Transfer
					</span>
					{previewLoading && (
						<span
							style={{
								fontSize: "12px",
								color: "var(--color-text-muted)",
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
					<div className="modal-alert modal-alert--error">
						{activePreviewError}
					</div>
				)}

				<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
					<label
						className="modal-check-row"
						style={{
							alignItems: "flex-start",
							padding: "11px 12px",
							borderColor: categories.settings
								? "var(--color-primary-pink)"
								: undefined,
							background: categories.settings
								? "rgba(255, 111, 165, 0.08)"
								: undefined,
						}}
					>
						<div
							style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}
						>
							<input
								type="checkbox"
								checked={categories.settings}
								onChange={(e) =>
									onChangeCategories((prev) => ({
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
										fontSize: "13.5px",
										fontWeight: 700,
										color: "var(--color-text-main)",
										display: "flex",
										alignItems: "center",
										gap: "6px",
									}}
								>
									<Settings size={14} color="var(--color-primary-pink)" />
									Settings &amp; Permissions
								</div>
								<div
									style={{
										fontSize: "12px",
										color: "var(--color-text-muted)",
										marginTop: "2px",
									}}
								>
									Prefix &amp; behavior, Owners, Blacklist, Auto-Delete, Group
									Settings, Command Toggles, Blue Archive Rules
								</div>
							</div>
						</div>
						{activePreview && (
							<div
								style={{
									textAlign: "right",
									fontFamily: "var(--font-mono)",
									fontSize: "11.5px",
									whiteSpace: "nowrap",
								}}
							>
								<div
									style={{ color: "var(--color-primary-pink)", fontWeight: 700 }}
								>
									Src: {activePreview.sourceAgent.counts.settings.total}
								</div>
								<div style={{ color: "var(--color-text-dim)" }}>
									Dst: {activePreview.targetAgent.counts.settings.total}
								</div>
							</div>
						)}
					</label>

					<label
						className="modal-check-row"
						style={{
							alignItems: "flex-start",
							padding: "11px 12px",
							borderColor: categories.blueArchive
								? "var(--color-primary-pink)"
								: undefined,
							background: categories.blueArchive
								? "rgba(255, 111, 165, 0.08)"
								: undefined,
						}}
					>
						<div
							style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}
						>
							<input
								type="checkbox"
								checked={categories.blueArchive}
								onChange={(e) =>
									onChangeCategories((prev) => ({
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
										fontSize: "13.5px",
										fontWeight: 700,
										color: "var(--color-text-main)",
										display: "flex",
										alignItems: "center",
										gap: "6px",
									}}
								>
									<Gamepad2 size={14} color="var(--color-accent-lavender)" />
									Blue Archive &amp; Sensei Progress
								</div>
								<div
									style={{
										fontSize: "12px",
										color: "var(--color-text-muted)",
										marginTop: "2px",
									}}
								>
									Sensei Profiles (Pyroxenes/Credits/Squad), Students, Inventory,
									Raid Records, MomoTalk Bonds
								</div>
								{activePreview && (
									<div
										style={{
											fontSize: "11px",
											color: "var(--color-text-dim)",
											marginTop: "4px",
											fontFamily: "var(--font-mono)",
										}}
									>
										{activePreview.sourceAgent.counts.blueArchive.profiles}{" "}
										profiles •{" "}
										{activePreview.sourceAgent.counts.blueArchive.students}{" "}
										students •{" "}
										{activePreview.sourceAgent.counts.blueArchive.inventory}{" "}
										items •{" "}
										{activePreview.sourceAgent.counts.blueArchive.raidRecords}{" "}
										raids • {activePreview.sourceAgent.counts.blueArchive.bonds}{" "}
										bonds
									</div>
								)}
							</div>
						</div>
						{activePreview && (
							<div
								style={{
									textAlign: "right",
									fontFamily: "var(--font-mono)",
									fontSize: "11.5px",
									whiteSpace: "nowrap",
								}}
							>
								<div
									style={{
										color: "var(--color-accent-lavender)",
										fontWeight: 700,
									}}
								>
									Src: {activePreview.sourceAgent.counts.blueArchive.total}
								</div>
								<div style={{ color: "var(--color-text-dim)" }}>
									Dst: {activePreview.targetAgent.counts.blueArchive.total}
								</div>
							</div>
						)}
					</label>

					<label
						className="modal-check-row"
						style={{
							alignItems: "flex-start",
							padding: "11px 12px",
							borderColor: categories.chats
								? "var(--color-primary-pink)"
								: undefined,
							background: categories.chats
								? "rgba(255, 111, 165, 0.08)"
								: undefined,
						}}
					>
						<div
							style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}
						>
							<input
								type="checkbox"
								checked={categories.chats}
								onChange={(e) =>
									onChangeCategories((prev) => ({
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
										fontSize: "13.5px",
										fontWeight: 700,
										color: "var(--color-text-main)",
										display: "flex",
										alignItems: "center",
										gap: "6px",
									}}
								>
									<MessageSquare size={14} color="var(--color-status-green)" />
									Chats &amp; Message History
								</div>
								<div
									style={{
										fontSize: "12px",
										color: "var(--color-text-muted)",
										marginTop: "2px",
									}}
								>
									Chat metadata and stored conversation logs
								</div>
								{activePreview && (
									<div
										style={{
											fontSize: "11px",
											color: "var(--color-text-dim)",
											marginTop: "4px",
											fontFamily: "var(--font-mono)",
										}}
									>
										{activePreview.sourceAgent.counts.chats.chats} chats •{" "}
										{activePreview.sourceAgent.counts.chats.messages} messages
									</div>
								)}
							</div>
						</div>
						{activePreview && (
							<div
								style={{
									textAlign: "right",
									fontFamily: "var(--font-mono)",
									fontSize: "11.5px",
									whiteSpace: "nowrap",
								}}
							>
								<div
									style={{
										color: "var(--color-status-green)",
										fontWeight: 700,
									}}
								>
									Src: {activePreview.sourceAgent.counts.chats.total}
								</div>
								<div style={{ color: "var(--color-text-dim)" }}>
									Dst: {activePreview.targetAgent.counts.chats.total}
								</div>
							</div>
						)}
					</label>
				</div>
			</div>

			{error && (
				<div className="modal-alert modal-alert--error">
					<ShieldAlert size={17} style={{ flexShrink: 0, marginTop: "2px" }} />
					<span>{error}</span>
				</div>
			)}

			{result && (
				<div
					className="modal-alert modal-alert--green"
					style={{ flexDirection: "column", alignItems: "stretch" }}
				>
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontWeight: 700,
							fontSize: "14px",
						}}
					>
						<CheckCircle2 size={17} />
						Migration Completed ({result.totalRowsMigrated} records in{" "}
						{result.durationMs}ms)
					</div>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))",
							gap: "6px",
							fontSize: "12px",
							color: "var(--color-text-muted)",
						}}
					>
						{Object.entries(result.migratedCounts).map(([table, count]) => (
							<div
								key={table}
								className="sharp-subcard"
								style={{
									display: "flex",
									justifyContent: "space-between",
									padding: "5px 8px",
								}}
							>
								<span>{TABLE_LABELS[table] || table}</span>
								<strong
									style={{
										fontFamily: "var(--font-mono)",
										color: "var(--color-text-main)",
									}}
								>
									{count}
								</strong>
							</div>
						))}
					</div>
					{result.deletedSourceAgent && (
						<div
							style={{
								fontSize: "12.5px",
								color: "var(--color-status-amber)",
							}}
						>
							Source agent{" "}
							<code style={{ fontFamily: "var(--font-mono)" }}>
								{result.sourceAgentId}
							</code>{" "}
							has been permanently deleted.
						</div>
					)}
				</div>
			)}
		</div>
	)
}
