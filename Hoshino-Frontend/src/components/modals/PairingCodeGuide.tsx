import type React from "react"
import { useState } from "react"
import { Check, Copy } from "lucide-react"
import { SharpButton } from "../ui/SharpButton"

interface PairingCodeGuideProps {
	pairingCode: string
}

/** Step-by-step WhatsApp Linked Devices guide displaying a copyable 8-character pairing code. */
export const PairingCodeGuide: React.FC<PairingCodeGuideProps> = ({
	pairingCode,
}) => {
	const [copied, setCopied] = useState(false)

	const handleCopy = () => {
		navigator.clipboard.writeText(pairingCode)
		setCopied(true)
		window.setTimeout(() => setCopied(false), 2000)
	}

	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: "16px",
			}}
		>
			<p
				style={{
					fontSize: "13px",
					color: "var(--color-text-muted)",
					textAlign: "center",
				}}
			>
				Enter this pairing code directly on your WhatsApp mobile app:
			</p>

			<div className="pairing-code-box">{pairingCode}</div>

			<SharpButton variant="surface" size="sm" onClick={handleCopy}>
				{copied ? (
					<Check size={14} color="var(--color-status-green)" />
				) : (
					<Copy size={14} />
				)}
				{copied ? "Copied to clipboard" : "Copy Pairing Code"}
			</SharpButton>

			<div className="modal-guide-steps">
				<strong style={{ color: "var(--color-text-main)" }}>
					How to link using Pairing Code:
				</strong>
				<ol>
					<li>Open WhatsApp on your primary mobile device.</li>
					<li>
						Go to <strong>Settings → Linked Devices</strong>.
					</li>
					<li>
						Tap <strong>Link a Device</strong>.
					</li>
					<li>
						Tap <strong>&quot;Link with phone number instead&quot;</strong> at
						the bottom.
					</li>
					<li>Enter the code shown above.</li>
				</ol>
			</div>
		</div>
	)
}
