import type React from "react"
import { QRCodeSVG } from "qrcode.react"

interface QRCodeGuideProps {
	qrCode: string
}

/** Scannable QR canvas framed on a high-contrast surface for Dark/Light theme reliability. */
export const QRCodeGuide: React.FC<QRCodeGuideProps> = ({ qrCode }) => {
	return (
		<div
			style={{
				display: "flex",
				flexDirection: "column",
				alignItems: "center",
				gap: "16px",
			}}
		>
			<div className="qr-frame-box">
				<QRCodeSVG value={qrCode} size={220} />
			</div>

			<div className="modal-guide-steps">
				<strong style={{ color: "var(--color-text-main)" }}>
					Scan QR Code to Authenticate:
				</strong>
				<ol>
					<li>Open WhatsApp on your phone.</li>
					<li>
						Tap <strong>Menu</strong> (⋮) or <strong>Settings</strong> and
						select <strong>Linked Devices</strong>.
					</li>
					<li>
						Tap <strong>Link a Device</strong> and point your camera here.
					</li>
				</ol>
			</div>
		</div>
	)
}
