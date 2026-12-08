import type React from "react"
import { ChevronsRight, Sparkles } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { HeroShowcase } from "../components/landing/HeroShowcase"
import { LandingNavbar } from "../components/landing/LandingNavbar"
import { BlueprintBackground } from "../components/ui/BlueprintBackground"
import { EyebrowTag } from "../components/ui/EyebrowTag"
import { SharpButton } from "../components/ui/SharpButton"
import { SiteFooter } from "../components/ui/SiteFooter"

/** Landing showcase page (`/`) built from Page 1 of `designs/webui.figcraft`. */
export const LandingPage: React.FC = () => {
	const navigate = useNavigate()

	return (
		<div className="hoshino-page">
			<BlueprintBackground
				coordinateLabel="SEC-07 // KIVOTOS-BLUEPRINT"
				showTargetReticle
			/>

			<div className="hoshino-shell">
				<LandingNavbar />

				<main className="hoshino-main" style={{ justifyContent: "center" }}>
					<section className="hero-split">
						<div className="hero-left">
							<EyebrowTag
								index="01"
								label="MULTI-TENANT WA ENGINE  //  BAILEYS v7 + SENSEI RPG"
							/>

							<h1 className="hero-headline">
								We Invite You To
								<br />
								Come And Witness
							</h1>

							<p className="hero-subtitle">
								Orchestrate isolated WhatsApp sessions, 93 modular commands, and
								Abydos Sensei RPG progression inside one tactical console.
							</p>

							<div className="hero-cta-row">
								<SharpButton
									variant="primary"
									onClick={() => navigate("/console")}
								>
									<span>Get Started</span>
									<ChevronsRight size={16} />
								</SharpButton>

								<SharpButton
									variant="secondary"
									onClick={() => navigate("/analytics")}
								>
									<Sparkles size={15} />
									<span>Live Demo</span>
								</SharpButton>
							</div>

							<div className="hero-kpi-row">
								<div>
									<div className="hero-kpi-val">93+</div>
									<div className="hero-kpi-label">Active Commands</div>
									<span className="sharp-blade" aria-hidden="true" />
								</div>
								<div>
									<div className="hero-kpi-val">145</div>
									<div className="hero-kpi-label">Kivotos Students</div>
									<span
										className="sharp-blade sharp-blade--lavender"
										aria-hidden="true"
									/>
								</div>
							</div>
						</div>

						<HeroShowcase />
					</section>
				</main>

				<SiteFooter />
			</div>
		</div>
	)
}
