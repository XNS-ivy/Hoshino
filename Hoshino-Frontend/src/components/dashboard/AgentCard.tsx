import type React from "react"
import {
	Activity,
	ArrowRightLeft,
	ChevronRight,
	Key,
	MessageSquare,
	QrCode,
	RefreshCw,
	Settings,
	Smartphone,
	Trash2,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import type { Agent } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { StatusPill } from "../ui/StatusPill"

interface AgentCardProps {
	agent: Agent
	onSelect: (agent: Agent) => void
	onOpenChat: (agent: Agent) => void
	onOpenSettings: (agent: Agent) => void
	onOpenMigrate: (agent: Agent) => void
	onReconnect: (agentId: string, phoneNumber?: string) => void
	onDeleteConfirm: (agent: Agent) => void
}

/** Individual WhatsApp agent session card aligned to Page 2 (`10934`). */
export const AgentCard: React.FC<AgentCardProps> = ({
	agent,
	onSelect,
	onOpenChat,
	onOpenSettings,
	onOpenMigrate,
	onReconnect,
	onDeleteConfirm,
}) => {
	const navigate = useNavigate()
	const needsAuth =
		agent.status === "pairing_code" || agent.status === "qr_code"

	return (
		<article
			className="sharp-card"
			style={{
				padding: "24px",
				display: "flex",
				flexDirection: "column",
				justifyContent: "space-between",
				gap: "20px",
			}}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
				{/* Card Header (clickable to open Agent Detail) */}
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "flex-start",
						gap: "12px",
					}}
				>
					<button
						type="button"
						onClick={() => navigate(`/console/agents/${agent.agentId}`)}
						style={{
							background: "none",
							border: "none",
							padding: 0,
							textAlign: "left",
							cursor: "pointer",
							display: "flex",
							flexDirection: "column",
							gap: "4px",
							minWidth: 0,
						}}
						title="Open agent detail overview"
					>
						<span
							style={{
								display: "inline-flex",
								alignItems: "center",
								gap: "6px",
								fontSize: "16px",
								fontWeight: 600,
								color: "var(--color-text-main)",
							}}
						>
							<span
								style={{
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap",
								}}
							>
								{agent.name}
							</span>
							<ChevronRight
								size={15}
								color="var(--color-primary-pink)"
								aria-hidden="true"
							/>
						</span>
						<span
							className="mono"
							style={{ fontSize: "12px", color: "var(--color-text-dim)" }}
						>
							{agent.agentId}
						</span>
					</button>

					<StatusPill status={agent.status} />
				</div>

				{/* Card Metadata */}
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "8px",
						fontSize: "14px",
						color: "var(--color-text-muted)",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
						<Smartphone size={14} color="var(--color-primary-pink)" />
						<span className="mono" style={{ fontSize: "13px" }}>
							{agent.phoneNumber || "No phone number attached"}
						</span>
					</div>

					<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
						<Activity size={14} color="var(--color-text-dim)" />
						<span style={{ fontSize: "13px", color: "var(--color-text-dim)" }}>
							Updated{" "}
							{agent.updatedAt
								? new Date(agent.updatedAt).toLocaleTimeString()
								: "Just now"}
						</span>
					</div>
				</div>
			</div>

			{/* Action Block & Footer Bar */}
			<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
				{agent.status === "connected" && (
					<SharpButton
						variant="primary"
						fullWidth
						onClick={() => onOpenChat(agent)}
					>
						<MessageSquare size={15} />
						<span>Open Chat</span>
					</SharpButton>
				)}

				{needsAuth && (
					<SharpButton
						variant="primary"
						fullWidth
						onClick={() => onSelect(agent)}
					>
						{agent.status === "pairing_code" ? (
							<Key size={15} />
						) : (
							<QrCode size={15} />
						)}
						<span>View Login Code</span>
					</SharpButton>
				)}

				{!needsAuth && agent.status !== "connected" && (
					<SharpButton
						variant="secondary"
						fullWidth
						onClick={() => onReconnect(agent.agentId, agent.phoneNumber)}
					>
						<RefreshCw size={15} />
						<span>Reconnect</span>
					</SharpButton>
				)}

				<div
					style={{
						borderTop: "1px solid var(--color-border-subtle)",
						paddingTop: "14px",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "8px",
						flexWrap: "wrap",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
						<SharpButton
							variant="surface"
							size="sm"
							onClick={() => onOpenSettings(agent)}
						>
							<Settings size={13} />
							<span>Settings</span>
						</SharpButton>

						<SharpButton
							variant="surface"
							size="sm"
							onClick={() => onOpenMigrate(agent)}
							title="Transfer database from this agent to another agent"
						>
							<ArrowRightLeft size={13} color="var(--color-primary-pink)" />
							<span>Migrate</span>
						</SharpButton>

						{agent.status === "connected" && (
							<SharpButton
								variant="surface"
								size="sm"
								onClick={() => onReconnect(agent.agentId, agent.phoneNumber)}
								title="Reconnect WhatsApp socket"
							>
								<RefreshCw size={13} />
								<span>Sync</span>
							</SharpButton>
						)}
					</div>

					<SharpButton
						variant="danger"
						size="sm"
						iconOnly
						onClick={() => onDeleteConfirm(agent)}
						aria-label={`Delete ${agent.name}`}
						title="Delete agent"
					>
						<Trash2 size={14} />
					</SharpButton>
				</div>
			</div>
		</article>
	)
}
