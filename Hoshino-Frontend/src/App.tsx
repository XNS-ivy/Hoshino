import { useEffect } from "react"
import {
	BrowserRouter,
	Navigate,
	Route,
	Routes,
	useLocation,
	useParams,
} from "react-router-dom"
import { AgentDetailPage } from "./pages/AgentDetailPage"
import { AgentListPage } from "./pages/AgentListPage"
import { AnalyticsPage } from "./pages/AnalyticsPage"
import { LandingPage } from "./pages/LandingPage"
import { NotFoundPage } from "./pages/NotFoundPage"
import { trackPageView } from "./services/analyticsTracker"
import { useGlobalThemeShortcut } from "./theme/useTheme"

function RouteAnalyticsTracker() {
	const location = useLocation()
	useEffect(() => {
		trackPageView(location.pathname, document.title)
	}, [location.pathname])
	return null
}

function LegacyAgentRedirect() {
	const { agentId } = useParams<{ agentId: string }>()
	return (
		<Navigate
			to={agentId ? `/console/agents/${agentId}` : "/console"}
			replace
		/>
	)
}

export function App() {
	useGlobalThemeShortcut()

	return (
		<BrowserRouter>
			<RouteAnalyticsTracker />
			<Routes>
				<Route path="/" element={<LandingPage />} />
				<Route path="/console" element={<AgentListPage />} />
				<Route path="/console/agents/:agentId" element={<AgentDetailPage />} />
				<Route path="/agents/:agentId" element={<LegacyAgentRedirect />} />
				<Route path="/analytics" element={<AnalyticsPage />} />
				<Route path="*" element={<NotFoundPage />} />
			</Routes>
		</BrowserRouter>
	)
}
