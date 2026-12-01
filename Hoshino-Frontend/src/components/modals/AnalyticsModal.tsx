import React from "react"
import { useNavigate } from "react-router-dom"
import { AnalyticsDashboard } from "../analytics/AnalyticsDashboard"

interface AnalyticsModalProps {
	onClose: () => void
	onRealtimeCountChanged?: (activeUsers30m: number) => void
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({
	onClose,
	onRealtimeCountChanged,
}) => {
	const navigate = useNavigate()

	return (
		<div
			onClick={(e) => {
				if (e.target === e.currentTarget) onClose()
			}}
			style={{
				position: "fixed",
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				background: "rgba(0, 0, 0, 0.8)",
				backdropFilter: "blur(8px)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				zIndex: 120,
				padding: "20px",
			}}
		>
			<div
				className="glass-panel"
				style={{
					width: "100%",
					maxWidth: "1260px",
					height: "92vh",
					display: "flex",
					flexDirection: "column",
					padding: "24px",
					background: "var(--bg-card)",
					overflow: "hidden",
				}}
			>
				<AnalyticsDashboard
					mode="modal"
					onClose={onClose}
					onExpandFullPage={() => {
						onClose()
						navigate("/analytics")
					}}
					onRealtimeCountChanged={onRealtimeCountChanged}
				/>
			</div>
		</div>
	)
}
