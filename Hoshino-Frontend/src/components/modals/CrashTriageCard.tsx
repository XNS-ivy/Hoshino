import type React from "react"
import { Cpu, ShieldCheck, Wrench, X } from "lucide-react"
import type { CrashTriageResult } from "../../types"
import { SharpTag } from "../ui/SharpTag"

interface CrashTriageCardProps {
	loading: boolean
	error: string | null
	triage: CrashTriageResult | null
	onDismiss: () => void
}

/** Inline on-device Crashlytics AI triage panel shown inside CrashlyticsIssueDetail. */
export const CrashTriageCard: React.FC<CrashTriageCardProps> = ({
	loading,
	error,
	triage,
	onDismiss,
}) => {
	if (!loading && !error && !triage) return null

	return (
		<div
			className="sharp-subcard"
			style={{
				padding: "12px 14px",
				borderColor: error
					? "rgba(255, 71, 87, 0.45)"
					: "rgba(181, 157, 255, 0.45)",
				background: "var(--color-surface-inset)",
				display: "flex",
				flexDirection: "column",
				gap: "10px",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "8px",
					flexWrap: "wrap",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
					<Cpu size={14} color="var(--color-accent-lavender)" />
					<span
						style={{
							fontFamily: "var(--font-mono)",
							fontSize: "11px",
							fontWeight: 700,
							letterSpacing: "0.06em",
							color: "var(--color-accent-lavender)",
						}}
					>
						LOCAL AI TRIAGE
					</span>
					{triage && (
						<>
							<SharpTag
								tone={
									triage.confidence === "high"
										? "pink"
										: triage.confidence === "low"
											? "default"
											: "lavender"
								}
							>
								<span
									style={{
										color:
											triage.confidence === "high"
												? "var(--color-status-green)"
												: triage.confidence === "low"
													? "var(--color-status-amber)"
													: "var(--color-accent-lavender)",
									}}
								>
									CONFIDENCE: {triage.confidence.toUpperCase()}
								</span>
							</SharpTag>
							<SharpTag tone="default">
								{triage.model} · {triage.durationMs}ms
							</SharpTag>
						</>
					)}
				</div>

				<button
					type="button"
					onClick={onDismiss}
					title="Dismiss AI triage"
					style={{
						background: "transparent",
						border: "none",
						color: "var(--color-text-dim)",
						cursor: "pointer",
						padding: "2px 4px",
						display: "inline-flex",
						alignItems: "center",
					}}
				>
					<X size={14} />
				</button>
			</div>

			{loading && (
				<div
					style={{
						fontSize: "12.5px",
						fontFamily: "var(--font-mono)",
						color: "var(--color-text-muted)",
					}}
				>
					Analyzing stack frames &amp; breadcrumbs locally...
				</div>
			)}

			{!loading && error && (
				<div style={{ fontSize: "12.5px", color: "var(--color-status-red)" }}>
					{error}
				</div>
			)}

			{!loading && triage && (
				<>
					<div style={{ fontSize: "13px", lineHeight: 1.5, color: "var(--color-text-main)" }}>
						{triage.rootCause}
					</div>

					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
							gap: "8px",
						}}
					>
						<div className="sharp-subcard" style={{ padding: "8px 10px" }}>
							<div
								style={{
									fontSize: "10.5px",
									fontFamily: "var(--font-mono)",
									color: "var(--color-text-dim)",
									marginBottom: "2px",
								}}
							>
								IMPACTED MODULE
							</div>
							<div
								style={{
									fontSize: "12px",
									fontFamily: "var(--font-mono)",
									color: "var(--color-primary-pink)",
									wordBreak: "break-word",
								}}
							>
								{triage.impactedModule}
							</div>
						</div>

						<div className="sharp-subcard" style={{ padding: "8px 10px" }}>
							<div
								style={{
									fontSize: "10.5px",
									fontFamily: "var(--font-mono)",
									color: "var(--color-text-dim)",
									marginBottom: "2px",
								}}
							>
								ASSESSMENT
							</div>
							<div style={{ fontSize: "12px", color: "var(--color-text-main)" }}>
								{triage.severityAssessment}
							</div>
						</div>
					</div>

					<div
						style={{
							display: "flex",
							alignItems: "flex-start",
							gap: "8px",
							fontSize: "12.5px",
							color: "var(--color-text-muted)",
						}}
					>
						<Wrench
							size={13}
							color="var(--color-status-amber)"
							style={{ flexShrink: 0, marginTop: "3px" }}
						/>
						<span>{triage.suggestedFix}</span>
					</div>

					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "6px",
							fontSize: "11px",
							fontFamily: "var(--font-mono)",
							color: "var(--color-text-dim)",
						}}
					>
						<ShieldCheck size={12} color="var(--color-status-green)" />
						<span>{triage.privacyNotice}</span>
					</div>
				</>
			)}
		</div>
	)
}
