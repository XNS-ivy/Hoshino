import type React from "react"
import { ArrowLeft, Bot } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { BlueprintBackground } from "../components/ui/BlueprintBackground"
import { EyebrowTag } from "../components/ui/EyebrowTag"
import { HoshinoMark } from "../components/ui/HoshinoMark"
import { SharpButton } from "../components/ui/SharpButton"
import { SharpTag } from "../components/ui/SharpTag"
import { SiteFooter } from "../components/ui/SiteFooter"
import { ThemeToggle } from "../components/ui/ThemeToggle"

/** Sharp 404 exception screen (`*`) matching Page 2 (`11403`). */
export const NotFoundPage: React.FC = () => {
	const navigate = useNavigate()

	return (
		<div className="hoshino-page">
			<BlueprintBackground coordinateLabel="SEC-07 // ROUTE-404" />

			<div className="hoshino-shell">
				<header className="hoshino-navbar">
					<HoshinoMark tag="SYSTEM" onClick={() => navigate("/")} />
					<div style={{ display: "flex", alignItems: "center", gap: "8px", flexShrink: 0 }}>
						<SharpTag>404 // ROUTE ERROR</SharpTag>
						<ThemeToggle />
					</div>
				</header>

				<main
					className="hoshino-main"
					style={{
						alignItems: "center",
						justifyContent: "center",
					}}
				>
					<div
						style={{
							width: "100%",
							maxWidth: "620px",
							display: "flex",
							flexDirection: "column",
							gap: "16px",
						}}
					>
						<EyebrowTag index="404" label="ROUTE EXCEPTION" showSlashTrio />

						<section
							className="sharp-card"
							style={{
								padding: "28px 32px",
								display: "flex",
								flexDirection: "column",
								alignItems: "flex-start",
								gap: "20px",
							}}
						>
							<span
								className="sharp-blade sharp-blade--wide"
								aria-hidden="true"
							/>

							<div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
								<div
									style={{
										width: "64px",
										height: "56px",
										display: "flex",
										alignItems: "center",
										justifyContent: "center",
										background: "var(--color-bg-card-hover)",
										border: "1px solid var(--color-border-glow)",
										borderRadius: "var(--radius-callout-chip)",
									}}
								>
									<Bot size={28} color="var(--color-primary-pink)" />
								</div>
								<div>
									<h1 style={{ fontSize: "28px", fontWeight: 700, lineHeight: 1.15 }}>
										404 - Page Not Found
									</h1>
									<p className="mono" style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
										ENDPOINT // UNRESOLVED CLIENT ROUTE
									</p>
								</div>
							</div>

							<p style={{ fontSize: "15px", color: "var(--color-text-muted)" }}>
								The requested page does not exist or has been moved.
							</p>

							<span
								className="sharp-blade sharp-blade--lavender"
								style={{ width: "120px" }}
								aria-hidden="true"
							/>

							<SharpButton
								variant="primary"
								onClick={() => navigate("/console")}
							>
								<ArrowLeft size={16} />
								<span>Return to Dashboard</span>
							</SharpButton>
						</section>
					</div>
				</main>

				<SiteFooter />
			</div>
		</div>
	)
}
