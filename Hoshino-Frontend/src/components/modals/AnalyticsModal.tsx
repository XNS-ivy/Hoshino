import type React from "react"
import { Maximize2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { AnalyticsDashboard } from "../analytics/AnalyticsDashboard"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"

interface AnalyticsModalProps {
	onClose: () => void
	onRealtimeCountChanged?: (activeUsers30m: number) => void
}

/** Modal host for `AnalyticsDashboard` with a full-page `/analytics` expand button. */
export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({
	onClose,
	onRealtimeCountChanged,
}) => {
	const navigate = useNavigate()

	return (
		<ModalShell
			title="Hoshino Analytics"
			subtitle="WhatsApp Bot, Command Latency, Blue Archive Economy & Measurement Protocol"
			eyebrow="SEC-07 // TELEMETRY"
			size="full"
			onClose={onClose}
			headerExtra={
				<SharpButton
					variant="surface"
					size="sm"
					onClick={() => {
						onClose()
						navigate("/analytics")
					}}
					title="Open full page /analytics"
				>
					<Maximize2 size={14} color="var(--color-primary-pink)" />
					<span>Full Page</span>
				</SharpButton>
			}
		>
			<AnalyticsDashboard
				mode="modal"
				onClose={onClose}
				onRealtimeCountChanged={onRealtimeCountChanged}
			/>
		</ModalShell>
	)
}
