import type React from "react"
import { useState } from "react"
import { AlertTriangle, Trash2 } from "lucide-react"
import type { Agent } from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"

interface DeleteAgentModalProps {
	agent: Agent | null
	onClose: () => void
	onConfirmDelete: () => Promise<void>
}

/** Confirmation modal guarding permanent deletion of an agent session and auth credentials. */
export const DeleteAgentModal: React.FC<DeleteAgentModalProps> = ({
	agent,
	onClose,
	onConfirmDelete,
}) => {
	const [isDeleting, setIsDeleting] = useState(false)

	if (!agent) return null

	const handleSafeClose = () => {
		if (!isDeleting) onClose()
	}

	const handleDelete = async () => {
		setIsDeleting(true)
		try {
			await onConfirmDelete()
		} finally {
			setIsDeleting(false)
		}
	}

	return (
		<ModalShell
			title="Delete Agent?"
			eyebrow="SEC-14 // LIFECYCLE"
			subtitle="Permanent session teardown and credential cleanup"
			size="sm"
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
						disabled={isDeleting}
					>
						Cancel
					</SharpButton>
					<SharpButton
						variant="danger"
						onClick={handleDelete}
						disabled={isDeleting}
					>
						<Trash2 size={15} />
						{isDeleting ? "Deleting..." : "Confirm Delete"}
					</SharpButton>
				</div>
			}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
				<div className="modal-alert modal-alert--error">
					<AlertTriangle size={18} style={{ flexShrink: 0, marginTop: "2px" }} />
					<div>
						Are you sure you want to delete agent{" "}
						<strong style={{ color: "var(--color-text-main)" }}>
							{agent.name}
						</strong>{" "}
						(
						<code style={{ fontFamily: "var(--font-mono)" }}>
							{agent.agentId}
						</code>
						)?
					</div>
				</div>

				<p
					style={{
						fontSize: "13px",
						color: "var(--color-text-muted)",
						lineHeight: 1.55,
					}}
				>
					This action removes the agent configuration, Baileys session keys, and
					associated PostgreSQL agent data. Active WhatsApp links will disconnect
					immediately.
				</p>
			</div>
		</ModalShell>
	)
}
