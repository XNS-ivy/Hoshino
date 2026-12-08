import type React from "react"

interface BlueprintBackgroundProps {
	coordinateLabel?: string
	showTargetReticle?: boolean
}

/** Non-interactive Kivotos blueprint hairlines, crosshair matrix, and corner reticles. */
export const BlueprintBackground: React.FC<BlueprintBackgroundProps> = ({
	coordinateLabel = "SEC-07 // KIVOTOS-BLUEPRINT",
	showTargetReticle = false,
}) => {
	return (
		<div className="blueprint-vfx" aria-hidden="true">
			<svg
				className="blueprint-vfx__svg"
				viewBox="0 0 1440 900"
				preserveAspectRatio="xMidYMid slice"
				fill="none"
			>
				{/* Blueprint Hairline Axes */}
				<g stroke="var(--color-border-subtle)" strokeWidth="1">
					<line x1="88" y1="0" x2="88" y2="900" />
					<line x1="1352" y1="0" x2="1352" y2="900" />
					<line x1="0" y1="96" x2="1440" y2="96" />
					<line x1="0" y1="804" x2="1440" y2="804" />
				</g>

				{/* Subtle Crosshair Matrix */}
				<g stroke="var(--color-text-dim)" strokeWidth="1" opacity="0.3">
					<path d="M240 160v16M232 168h16" />
					<path d="M720 140v16M712 148h16" />
					<path d="M1200 160v16M1192 168h16" />
					<path d="M240 730v16M232 738h16" />
					<path d="M1200 730v16M1192 738h16" />
				</g>

				{/* Diagonal Accent Wireframe */}
				<g stroke="var(--color-accent-lavender)" strokeWidth="1" opacity="0.16">
					<line x1="920" y1="120" x2="1300" y2="600" />
					<line x1="980" y1="100" x2="1360" y2="580" />
				</g>

				{/* Optional Landing Tactical Target Reticle */}
				{showTargetReticle && (
					<g stroke="var(--color-primary-pink)" strokeWidth="1" opacity="0.2">
						<circle cx="1050" cy="430" r="290" strokeDasharray="8 6" />
						<circle cx="1050" cy="430" r="210" />
						<line x1="740" y1="430" x2="1360" y2="430" />
						<line x1="1050" y1="120" x2="1050" y2="740" />
					</g>
				)}

				{/* Corner Reticle Brackets */}
				<g stroke="var(--color-primary-pink)" strokeWidth="1.5" opacity="0.45">
					<path d="M36 52V24h28" />
					<path d="M1404 52V24h-28" />
					<path d="M36 848v28h28" />
					<path d="M1404 848v28h-28" />
				</g>
			</svg>
			<span className="blueprint-vfx__coord">{coordinateLabel}</span>
		</div>
	)
}
