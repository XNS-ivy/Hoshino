import type React from "react"
import { CheckCircle2, Loader2 } from "lucide-react"
import type { Agent } from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import { StatusPill } from "../ui/StatusPill"
import { PairingCodeGuide } from "./PairingCodeGuide"
import { QRCodeGuide } from "./QRCodeGuide"

interface AuthModalProps {
	agent: Agent | null
	onClose: () => void
}

/** WhatsApp device linking modal presenting QR scan, 8-digit pairing code, or active session state. */
export const AuthModal: React.FC<AuthModalProps> = ({ agent, onClose }) => {
	if (!agent) return null

	return (
		<ModalShell
			title={`Connect Agent: ${agent.name}`}
			eyebrow="SEC-14 // LIFECYCLE"
			subtitle="WhatsApp Web / Multi-Device Socket Linking"
			size="sm"
			onClose={onClose}
			headerExtra={<StatusPill status={agent.status} />}
			footer={
				<div
					style={{
						width: "100%",
						display: "flex",
						justifyContent: "flex-end",
					}}
				>
					<SharpButton variant="surface" size="sm" onClick={onClose}>
						Close
					</SharpButton>
				</div>
			}
		>
			{agent.status === "pairing_code" && agent.pairingCode ? (
				<PairingCodeGuide pairingCode={agent.pairingCode} />
			) : agent.status === "qr_code" && agent.qrCode ? (
				<QRCodeGuide qrCode={agent.qrCode} />
			) : agent.status === "connected" ? (
				<div
					className="modal-alert modal-alert--green"
					style={{
						flexDirection: "column",
						alignItems: "center",
						textAlign: "center",
						padding: "24px 18px",
					}}
				>
					<CheckCircle2 size={36} />
					<div>
						<div style={{ fontWeight: 700, fontSize: "15px" }}>
							Session Connected &amp; Ready
						</div>
						<p style={{ marginTop: "6px", opacity: 0.9 }}>
							WhatsApp Web authentication is verified and listening for incoming
							events.
						</p>
					</div>
				</div>
			) : (
				<div
					className="sharp-subcard"
					style={{
						padding: "32px 20px",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: "12px",
						textAlign: "center",
					}}
				>
					<Loader2
						size={28}
						className="spin"
						color="var(--color-primary-pink)"
					/>
					<div
						style={{
							fontWeight: 600,
							fontSize: "14px",
							color: "var(--color-text-main)",
						}}
					>
						Preparing Baileys Socket...
					</div>
					<p style={{ fontSize: "12.5px", color: "var(--color-text-muted)" }}>
						Waiting for QR payload or pairing code assignment from backend
						worker.
					</p>
				</div>
			)}
		</ModalShell>
	)
}
