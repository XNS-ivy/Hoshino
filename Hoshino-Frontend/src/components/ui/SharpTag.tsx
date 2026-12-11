import type React from "react"

interface SharpTagProps {
	tone?: "default" | "pink" | "lavender"
	wrap?: boolean
	children: React.ReactNode
}

/** Slanted metadata chip aligned to the Sharp Parallelogram System. */
export const SharpTag: React.FC<SharpTagProps> = ({
	tone = "default",
	wrap = false,
	children,
}) => {
	const modifier = tone === "default" ? "" : ` sharp-tag--${tone}`
	const wrapClass = wrap ? " sharp-tag--wrap" : ""
	return <span className={`sharp-tag${modifier}${wrapClass}`}>{children}</span>
}
