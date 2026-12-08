import type React from "react"
import { ArrowRightLeft, Bot, Plus } from "lucide-react"
import type { Agent } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { AgentCard } from "./AgentCard"

interface AgentGridProps {
	agents: Agent[]
	isLoading: boolean
	onSelect: (agent: Agent) => void
	onOpenChat: (agent: Agent) => void
	onOpenSettings: (agent: Agent) => void
	onOpenMigrate: (agent?: Agent) => void
	onReconnect: (agentId: string, phoneNumber?: string) => void
	onDeleteConfirm: (agent: Agent) => void
	onOpenCreateModal: () => void
}

/** Responsive 3-column grid listing multi-tenant WhatsApp sessions. */
export const AgentGrid: React.FC<AgentGridProps> = ({
	agents,
	isLoading,
	onSelect,
	onOpenChat,
	onOpenSettings,
	onOpenMigrate,
	onReconnect,
	onDeleteConfirm,
	onOpenCreateModal,
}) => {
	return (
		<section aria-label="WhatsApp Agent List">
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: "16px",
					flexWrap: "wrap",
					gap: "12px",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
					<span className="sharp-blade" style={{ width: "28px" }} aria-hidden="true" />
					<h2 style={{ fontSize: "18px", fontWeight: 600 }}>
						WhatsApp Agent Sessions
					</h2>
				</div>

				<div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
					{agents.length >= 2 && (
						<SharpButton
							variant="surface"
							size="sm"
							onClick={() => onOpenMigrate()}
						>
							<ArrowRightLeft size={14} color="var(--color-primary-pink)" />
							<span>Migrate Agent Data</span>
						</SharpButton>
					)}
					<span
						className="mono"
						style={{ fontSize: "12px", color: "var(--color-text-dim)" }}
					>
						POLLING // 3s
					</span>
				</div>
			</div>

			{!isLoading && agents.length === 0 && (
				<div
					className="sharp-panel"
					style={{
						padding: "56px 24px",
						textAlign: "center",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: "14px",
					}}
				>
					<Bot size={44} color="var(--color-primary-pink)" />
					<h3 style={{ fontSize: "18px", color: "var(--color-text-main)" }}>
						No Agents Available
					</h3>
					<p style={{ fontSize: "14px", color: "var(--color-text-muted)", maxWidth: "400px" }}>
						Create a new WhatsApp instance to start pairing, chat routing, and command execution.
					</p>
					<SharpButton variant="primary" onClick={onOpenCreateModal}>
						<Plus size={16} />
						<span>Create First Agent</span>
					</SharpButton>
				</div>
			)}

			<div className="agent-grid-3">
				{agents.map((agent) => (
					<AgentCard
						key={agent.agentId}
						agent={agent}
						onSelect={onSelect}
						onOpenChat={onOpenChat}
						onOpenSettings={onOpenSettings}
						onOpenMigrate={(a) => onOpenMigrate(a)}
						onReconnect={onReconnect}
						onDeleteConfirm={onDeleteConfirm}
					/>
				))}
			</div>
		</section>
	)
}
