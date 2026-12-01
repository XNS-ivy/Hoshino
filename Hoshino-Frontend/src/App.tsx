import { useEffect } from "react"
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom"
import { AgentDetailPage } from "./pages/AgentDetailPage"
import { AgentListPage } from "./pages/AgentListPage"
import { AnalyticsPage } from "./pages/AnalyticsPage"
import { NotFoundPage } from "./pages/NotFoundPage"
import { trackPageView } from "./services/analyticsTracker"

function RouteAnalyticsTracker() {
	const location = useLocation()
	useEffect(() => {
		trackPageView(location.pathname, document.title)
	}, [location.pathname])
	return null
}

export function App() {
	return (
		<BrowserRouter>
			<RouteAnalyticsTracker />
			<Routes>
				<Route path="/" element={<AgentListPage />} />
				<Route path="/agents/:agentId" element={<AgentDetailPage />} />
				<Route path="/analytics" element={<AnalyticsPage />} />
				<Route path="*" element={<NotFoundPage />} />
			</Routes>
		</BrowserRouter>
	)
}
