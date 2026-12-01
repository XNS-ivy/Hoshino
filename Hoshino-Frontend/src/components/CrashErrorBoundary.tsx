import React from "react"
import { AlertTriangle, RefreshCw } from "lucide-react"
import { reportFrontendCrash } from "../services/crashReporter"

interface CrashErrorBoundaryProps {
	children: React.ReactNode
}

interface CrashErrorBoundaryState {
	hasError: boolean
	errorMessage: string
}

export class CrashErrorBoundary extends React.Component<
	CrashErrorBoundaryProps,
	CrashErrorBoundaryState
> {
	constructor(props: CrashErrorBoundaryProps) {
		super(props)
		this.state = { hasError: false, errorMessage: "" }
	}

	static getDerivedStateFromError(error: Error): CrashErrorBoundaryState {
		return {
			hasError: true,
			errorMessage: error.message || "Unexpected rendering crash",
		}
	}

	override componentDidCatch(error: Error, info: React.ErrorInfo): void {
		void reportFrontendCrash({
			errorName: error.name || "ReactRenderError",
			message: error.message || "React component tree crashed",
			stack: error.stack,
			source: "ReactErrorBoundary",
			severity: "fatal",
			metadata: {
				componentStack: info.componentStack?.slice(0, 4000),
			},
		})
	}

	override render(): React.ReactNode {
		if (this.state.hasError) {
			return (
				<div
					style={{
						minHeight: "100vh",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						padding: "24px",
					}}
				>
					<div
						className="glass-panel"
						style={{
							maxWidth: "480px",
							width: "100%",
							padding: "32px",
							textAlign: "center",
						}}
					>
						<AlertTriangle
							size={44}
							color="#f87171"
							style={{ marginBottom: "14px" }}
						/>
						<h2 style={{ fontSize: "1.25rem", marginBottom: "8px" }}>
							Something went wrong
						</h2>
						<p
							style={{
								fontSize: "0.86rem",
								color: "var(--text-muted)",
								marginBottom: "16px",
							}}
						>
							This error has been automatically captured by{" "}
							<strong>Hoshino Crashlytics</strong>.
						</p>
						<div
							style={{
								background: "rgba(239, 68, 68, 0.08)",
								border: "1px solid rgba(239, 68, 68, 0.3)",
								borderRadius: "8px",
								padding: "10px 12px",
								fontSize: "0.8rem",
								fontFamily: "var(--font-mono)",
								color: "#fca5a5",
								marginBottom: "20px",
								wordBreak: "break-word",
							}}
						>
							{this.state.errorMessage}
						</div>
						<button
							type="button"
							className="gradient-btn"
							onClick={() => window.location.reload()}
							style={{ width: "100%", justifyContent: "center" }}
						>
							<RefreshCw size={15} />
							Reload Console
						</button>
					</div>
				</div>
			)
		}

		return this.props.children
	}
}
