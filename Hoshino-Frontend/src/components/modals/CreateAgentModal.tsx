import type React from "react"
import { useState } from "react"
import { AlertCircle, Info, PlusCircle } from "lucide-react"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"

interface CreateAgentModalProps {
	isOpen: boolean
	onClose: () => void
	onSubmit: (name: string, phoneNumber?: string) => Promise<void>
}

/** Modal form to provision a new multi-tenant WhatsApp bot instance. */
export const CreateAgentModal: React.FC<CreateAgentModalProps> = ({
	isOpen,
	onClose,
	onSubmit,
}) => {
	const [name, setName] = useState("")
	const [phoneNumber, setPhoneNumber] = useState("")
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [error, setError] = useState<string | null>(null)

	if (!isOpen) return null

	const handleSafeClose = () => {
		if (!isSubmitting) onClose()
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!name.trim()) {
			setError("Agent Name is required")
			return
		}
		setIsSubmitting(true)
		setError(null)
		try {
			await onSubmit(name.trim(), phoneNumber.trim() || undefined)
			setName("")
			setPhoneNumber("")
			onClose()
		} catch (err) {
			setError(String(err))
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<ModalShell
			title="Create New Agent"
			eyebrow="SEC-14 // LIFECYCLE"
			subtitle="Provision an isolated WhatsApp worker with dedicated PostgreSQL auth schema"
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
						disabled={isSubmitting}
					>
						Cancel
					</SharpButton>
					<SharpButton
						type="submit"
						form="create-agent-form"
						variant="primary"
						disabled={isSubmitting}
					>
						<PlusCircle size={15} />
						{isSubmitting ? "Creating..." : "Create Agent"}
					</SharpButton>
				</div>
			}
		>
			<form
				id="create-agent-form"
				onSubmit={handleSubmit}
				style={{ display: "flex", flexDirection: "column", gap: "16px" }}
			>
				{error && (
					<div className="modal-alert modal-alert--error">
						<AlertCircle size={16} style={{ flexShrink: 0, marginTop: "2px" }} />
						<span>{error}</span>
					</div>
				)}

				<div className="modal-field">
					<label htmlFor="create-agent-name" className="modal-field__label">
						Agent Display Name *
					</label>
					<input
						id="create-agent-name"
						type="text"
						className="sharp-input"
						placeholder="e.g. Hoshino Main Bot"
						value={name}
						onChange={(e) => setName(e.target.value)}
						autoFocus
					/>
				</div>

				<div className="modal-field">
					<label htmlFor="create-agent-phone" className="modal-field__label">
						Phone Number for Pairing Code (Optional)
					</label>
					<input
						id="create-agent-phone"
						type="text"
						className="sharp-input"
						style={{ fontFamily: "var(--font-mono)" }}
						placeholder="e.g. 6281234567890"
						value={phoneNumber}
						onChange={(e) => setPhoneNumber(e.target.value)}
					/>
					<div className="modal-alert modal-alert--info" style={{ marginTop: "4px" }}>
						<Info size={15} style={{ flexShrink: 0, marginTop: "2px" }} />
						<span>
							Provide a phone number in international format (no <code>+</code>) to
							generate an 8-digit pairing code instead of scanning a QR code.
						</span>
					</div>
				</div>
			</form>
		</ModalShell>
	)
}
