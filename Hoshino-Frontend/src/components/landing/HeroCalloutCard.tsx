import type React from "react"
import { Star } from "lucide-react"

interface HeroCalloutCardProps {
	label: string
	value: React.ReactNode
	positionClass: string
	tone?: "pink" | "lavender"
	showStar?: boolean
}

/** Floating slanted callout card layered over the Landing hero showcase. */
export const HeroCalloutCard: React.FC<HeroCalloutCardProps> = ({
	label,
	value,
	positionClass,
	tone = "pink",
	showStar = false,
}) => {
	return (
		<div className={`hero-callout ${positionClass}`}>
			<div
				className={`hero-callout__ribbon ${tone === "lavender" ? "hero-callout__ribbon--lavender" : ""}`}
			>
				{showStar && <Star size={11} fill="currentColor" strokeWidth={0} />}
				<span>{label}</span>
			</div>
			<div className="hero-callout__body">{value}</div>
		</div>
	)
}
