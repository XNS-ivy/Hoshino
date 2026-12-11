import type React from "react"
import { AlertTriangle, RotateCcw, Zap } from "lucide-react"
import type { GroupCommandItem } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { CATEGORY_BADGE_CLASS } from "./inGroupCommandHelpers"

interface InGroupCommandRowProps {
	cmd: GroupCommandItem
	isToggling: boolean
	onToggle: (
		commandName: string,
		currentStatus: "enabled" | "disabled",
	) => void
	onReset: (commandName: string) => void
}

/** Single command override row with metadata badges, default reset action, and tactical ENABLED/DISABLED switch. */
export const InGroupCommandRow: React.FC<InGroupCommandRowProps> = ({
	cmd,
	isToggling,
	onToggle,
	onReset,
}) => {
	const isEnabled = cmd.status === "enabled"
	const badgeClass = CATEGORY_BADGE_CLASS[cmd.category] || ""

	return (
		<div className="settings-item-row">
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
							fontSize: "14px",
							fontWeight: 700,
							color: "var(--color-primary-pink)",
							fontFamily: "var(--font-mono)",
						}}
					>
						.{cmd.name}
					</span>

					{cmd.aliases.length > 0 && (
						<span
							style={{
								fontSize: "11.5px",
								color: "var(--color-text-dim)",
								fontFamily: "var(--font-mono)",
							}}
						>
							({cmd.aliases.map((a) => `.${a}`).join(", ")})
						</span>
					)}

					<span
						className={`settings-badge ${badgeClass}`}
						style={{ textTransform: "uppercase" }}
					>
						{cmd.category}
					</span>

					{cmd.needAdminRegisterThisCommand && (
						<span className="settings-badge settings-badge--amber">
							<Zap size={10} />
							Registration Required
						</span>
					)}

					{cmd.isCustomized && (
						<span className="settings-badge settings-badge--pink">
							Group Override
						</span>
					)}

					{cmd.globalStatus === "disabled" && (
						<span
							className="settings-badge settings-badge--red"
							title="Disabled at the agent level; this command will not run globally until enabled."
						>
							<AlertTriangle size={10} />
							Globally Disabled
						</span>
					)}
				</div>

				{cmd.description && (
					<p
						style={{
							fontSize: "12.5px",
							color: "var(--color-text-muted)",
							marginTop: "5px",
							lineHeight: 1.4,
						}}
					>
						{cmd.description}
					</p>
				)}
			</div>

			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "10px",
					flexShrink: 0,
				}}
			>
				{cmd.isCustomized && (
					<SharpButton
						variant="surface"
						size="sm"
						disabled={isToggling}
						onClick={() => onReset(cmd.name)}
						title="Reset override back to default policy"
					>
						<RotateCcw size={12} />
						Reset
					</SharpButton>
				)}

				<button
					type="button"
					disabled={isToggling}
					onClick={() => onToggle(cmd.name, cmd.status)}
					className={`tactical-switch ${isEnabled ? "tactical-switch--on" : "tactical-switch--off"}`}
					style={{
						minWidth: "92px",
						opacity: isToggling ? 0.6 : 1,
						cursor: isToggling ? "not-allowed" : "pointer",
					}}
				>
					{isEnabled ? "ENABLED" : "DISABLED"}
				</button>
			</div>
		</div>
	)
}
