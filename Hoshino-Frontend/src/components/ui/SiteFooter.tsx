import type React from "react"
import { BarChart3, Bot, Shield, Terminal } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { SharpButton } from "./SharpButton"

interface SiteFooterProps {
	onOpenCrashlytics?: () => void
}

/** Consistent Hoshino footer featuring the sharp system tag and quick action parallelograms. */
export const SiteFooter: React.FC<SiteFooterProps> = ({ onOpenCrashlytics }) => {
	const navigate = useNavigate()

	return (
		<footer className="sharp-footer">
			<div>
				<div className="sharp-footer__eyebrow">
					FOOTER // HOSHINO SHARP PARALLELOGRAM SYSTEM
				</div>
				<div className="sharp-footer__copy">
					XNS-IVY · © 2026 Hoshino Multi-Tenant Platform. Sakura Pink Sharp Theme.
				</div>
			</div>

			<div className="sharp-footer__actions">
				<SharpButton
					variant="surface"
					size="sm"
					iconOnly
					onClick={() => navigate("/console")}
					title="Open Agents Console"
					aria-label="Open Agents Console"
				>
					<Terminal size={15} color="var(--color-primary-pink)" />
				</SharpButton>
				<SharpButton
					variant="surface"
					size="sm"
					iconOnly
					onClick={() => navigate("/analytics")}
					title="Open Analytics"
					aria-label="Open Analytics"
				>
					<BarChart3 size={15} color="var(--color-primary-pink)" />
				</SharpButton>
				<SharpButton
					variant="surface"
					size="sm"
					iconOnly
					onClick={() => navigate("/")}
					title="Landing Showcase"
					aria-label="Landing Showcase"
				>
					<Bot size={15} color="var(--color-primary-pink)" />
				</SharpButton>
				<SharpButton
					variant="surface"
					size="sm"
					iconOnly
					onClick={onOpenCrashlytics ?? (() => navigate("/console"))}
					title={onOpenCrashlytics ? "Open Crashlytics" : "Console Overview"}
					aria-label={onOpenCrashlytics ? "Open Crashlytics" : "Console Overview"}
				>
					<Shield size={15} color="var(--color-accent-lavender)" />
				</SharpButton>
			</div>
		</footer>
	)
}
