import type React from "react"
import { useState } from "react"
import { ArrowRight, Search } from "lucide-react"
import { SharpButton } from "../ui/SharpButton"
import type { CommandToggleItem } from "./settingsTypes"

export type { CommandToggleItem }

interface CommandTogglesTabProps {
	commands: CommandToggleItem[]
	onToggleCommand: (
		name: string,
		status: "enabled" | "disabled",
	) => Promise<void>
	onNavigateToGroups?: () => void
}

/** Global per-command status switchboard with instant substring search and group settings link. */
export const CommandTogglesTab: React.FC<CommandTogglesTabProps> = ({
	commands,
	onToggleCommand,
	onNavigateToGroups,
}) => {
	const [cmdSearch, setCmdSearch] = useState("")

	const filteredCommands = commands.filter(
		(c) =>
			c.name.toLowerCase().includes(cmdSearch.toLowerCase()) ||
			c.category.toLowerCase().includes(cmdSearch.toLowerCase()) ||
			c.description?.toLowerCase().includes(cmdSearch.toLowerCase()),
	)

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			<div
				className="modal-alert modal-alert--info"
				style={{ justifyContent: "space-between", alignItems: "center" }}
			>
				<div style={{ flex: "1 1 200px", minWidth: 0 }}>
					<strong style={{ color: "var(--color-primary-pink)" }}>
						Global Scope:
					</strong>{" "}
					Toggles here apply to all chats across this agent instance. To
					configure permissions for individual WhatsApp groups, use the{" "}
					<strong>Groups</strong> tab.
				</div>
				{onNavigateToGroups && (
					<SharpButton variant="surface" size="sm" onClick={onNavigateToGroups}>
						Go to Groups <ArrowRight size={13} />
					</SharpButton>
				)}
			</div>

			<div style={{ position: "relative" }}>
				<Search
					size={15}
					color="var(--color-text-dim)"
					style={{
						position: "absolute",
						left: "12px",
						top: "50%",
						transform: "translateY(-50%)",
						pointerEvents: "none",
					}}
				/>
				<input
					id="cmd-search-input"
					name="commandSearch"
					type="text"
					className="sharp-input"
					style={{ paddingLeft: "34px" }}
					value={cmdSearch}
					onChange={(e) => setCmdSearch(e.target.value)}
					placeholder="Search commands by name or category..."
				/>
			</div>

			<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
				{filteredCommands.length === 0 ? (
					<p
						className="sharp-subcard"
						style={{
							fontSize: "13px",
							color: "var(--color-text-muted)",
							textAlign: "center",
							padding: "24px",
						}}
					>
						No commands match your search query.
					</p>
				) : (
					filteredCommands.map((cmd) => {
						const isEnabled = cmd.status === "enabled"
						const nextStatus = isEnabled ? "disabled" : "enabled"
						return (
							<div key={cmd.name} className="settings-item-row">
								<div style={{ flex: "1 1 200px", minWidth: 0 }}>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "8px",
											flexWrap: "wrap",
										}}
									>
										<span
											style={{
												fontFamily: "var(--font-mono)",
												fontSize: "13.5px",
												fontWeight: 700,
												color: "var(--color-primary-pink)",
											}}
										>
											.{cmd.name}
										</span>
										{cmd.aliases.length > 0 && (
											<span
												style={{
													fontFamily: "var(--font-mono)",
													fontSize: "11.5px",
													color: "var(--color-text-dim)",
												}}
											>
												({cmd.aliases.map((a) => `.${a}`).join(", ")})
											</span>
										)}
										<span
											className="settings-badge settings-badge--lavender"
											style={{ textTransform: "uppercase" }}
										>
											{cmd.category}
										</span>
										{cmd.needAdminRegisterThisCommand && (
											<span className="settings-badge settings-badge--amber">
												Group Reg Required
											</span>
										)}
									</div>
									{cmd.description && (
										<p
											style={{
												fontSize: "12.5px",
												color: "var(--color-text-muted)",
												marginTop: "4px",
											}}
										>
											{cmd.description}
										</p>
									)}
								</div>

								<button
									type="button"
									onClick={() => void onToggleCommand(cmd.name, nextStatus)}
									className={`tactical-switch ${isEnabled ? "tactical-switch--on" : "tactical-switch--off"}`}
								>
									{isEnabled ? "ACTIVE" : "DISABLED"}
								</button>
							</div>
						)
					})
				)}
			</div>
		</div>
	)
}
