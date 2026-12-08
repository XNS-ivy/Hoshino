import type React from "react"
import { useNavigate } from "react-router-dom"
import { AnalyticsDashboard } from "../components/analytics/AnalyticsDashboard"
import { BlueprintBackground } from "../components/ui/BlueprintBackground"
import { SiteFooter } from "../components/ui/SiteFooter"

/** Full-page Analytics route (`/analytics`) hosted inside the sharp Hoshino shell. */
export const AnalyticsPage: React.FC = () => {
	const navigate = useNavigate()

	return (
		<div className="hoshino-page">
			<BlueprintBackground coordinateLabel="SEC-07 // ANALYTICS-ENGINE" />

			<div className="hoshino-shell">
				<main className="hoshino-main">
					<div
						className="sharp-panel"
						style={{
							padding: "24px",
							flex: "1 0 auto",
							display: "flex",
							flexDirection: "column",
						}}
					>
						<AnalyticsDashboard
							mode="page"
							onBackToHome={() => navigate("/console")}
						/>
					</div>
				</main>

				<SiteFooter />
			</div>
		</div>
	)
}
