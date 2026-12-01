import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import { App } from "./App"
import { CrashErrorBoundary } from "./components/CrashErrorBoundary"
import { installGlobalAnalyticsHandlers } from "./services/analyticsTracker"
import { installGlobalCrashHandlers } from "./services/crashReporter"
import "./index.css"

installGlobalCrashHandlers()
installGlobalAnalyticsHandlers()

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<CrashErrorBoundary>
			<App />
		</CrashErrorBoundary>
	</StrictMode>,
)
