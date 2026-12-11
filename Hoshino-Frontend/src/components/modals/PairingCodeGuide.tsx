import type React from "react"
import { useEffect, useRef, useState } from "react"
import { AlertTriangle, Check, Copy } from "lucide-react"
import { copyTextToClipboard } from "../../utils/clipboard"
import { SharpButton } from "../ui/SharpButton"

interface PairingCodeGuideProps {
	pairingCode: string
}

/** Step-by-step WhatsApp Linked Devices guide displaying a copyable 8-character pairing code. */
export const PairingCodeGuide: React.FC<PairingCodeGuideProps> = ({
	pairingCode,
}) => {
	const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">(
		"idle",
	)
	const resetTimerRef = useRef<number | null>(null)

	useEffect(() => {
		return () => {
			if (resetTimerRef.current !== null) {
				window.clearTimeout(resetTimerRef.current)
			}
		}
	}, [])

	const handleCopy = async () => {
		if (resetTimerRef.current !== null) {
			window.clearTimeout(resetTimerRef.current)
		}
		const ok = await copyTextToClipboard(pairingCode)
		setCopyState(ok ? "copied" : "failed")
		resetTimerRef.current = window.setTimeout(
			() => {
				setCopyState("idle")
				resetTimerRef.current = null
			},
			ok ? 2000 : 3500,
		)
	}

	const copied = copyState === "copied"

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

			<SharpButton variant="surface" size="sm" onClick={() => void handleCopy()}>
				{copied ? (
					<Check size={14} color="var(--color-status-green)" />
				) : (
					<Copy size={14} />
				)}
				{copied ? "Copied to clipboard" : "Copy Pairing Code"}
			</SharpButton>

			{copyState === "failed" && (
				<div
					className="modal-alert modal-alert--amber"
					role="status"
					style={{ width: "100%", fontSize: "12px" }}
				>
					<AlertTriangle size={15} style={{ flexShrink: 0, marginTop: "1px" }} />
					<span>
						Clipboard access is blocked on this browser context. Select and copy
						the pairing code above manually.
					</span>
				</div>
			)}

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
