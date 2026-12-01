import React from "react"
import { useNavigate } from "react-router-dom"
import { AnalyticsDashboard } from "../components/analytics/AnalyticsDashboard"

export const AnalyticsPage: React.FC = () => {
	const navigate = useNavigate()

	return (
		<div
			style={{
				maxWidth: "1360px",
				margin: "20px auto",
				padding: "0 20px 40px",
				minHeight: "calc(100vh - 40px)",
			}}
		>
			<div
				className="glass-panel"
				style={{
					padding: "24px",
					minHeight: "calc(100vh - 60px)",
					display: "flex",
					flexDirection: "column",
				}}
			>
				<AnalyticsDashboard mode="page" onBackToHome={() => navigate("/")} />
			</div>
		</div>
	)
}
