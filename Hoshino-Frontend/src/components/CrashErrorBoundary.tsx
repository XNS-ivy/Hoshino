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

/** Top-level React error boundary wired into Hoshino Crashlytics reporting. */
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
					className="hoshino-page"
					style={{
						alignItems: "center",
						justifyContent: "center",
						padding: "24px",
					}}
				>
					<div
						className="sharp-panel"
						style={{
							maxWidth: "520px",
							width: "100%",
							padding: "32px",
							textAlign: "left",
							display: "flex",
							flexDirection: "column",
							gap: "16px",
						}}
					>
						<span className="sharp-blade sharp-blade--red" aria-hidden="true" />
						<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
							<AlertTriangle size={28} color="var(--color-status-red)" />
							<div>
								<h2 style={{ fontSize: "20px", fontWeight: 700 }}>
									Something went wrong
								</h2>
								<p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
									This error has been automatically captured by{" "}
									<strong>Hoshino Crashlytics</strong>.
								</p>
							</div>
						</div>

						<div
							className="mono"
							style={{
								background: "var(--color-status-red-bg)",
								border: "1px solid var(--color-status-red-border)",
								borderRadius: "var(--radius-callout-chip)",
								padding: "12px 14px",
								fontSize: "12px",
								color: "var(--color-status-red)",
								wordBreak: "break-word",
							}}
						>
							{this.state.errorMessage}
						</div>

						<button
							type="button"
							className="sharp-btn sharp-btn--primary sharp-btn--full"
							onClick={() => window.location.reload()}
						>
							<RefreshCw size={15} />
							<span>Reload Console</span>
						</button>
					</div>
				</div>
			)
		}

		return this.props.children
	}
}
