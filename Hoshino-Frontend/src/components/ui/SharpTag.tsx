import type React from "react"

interface SharpTagProps {
	tone?: "default" | "pink" | "lavender"
	children: React.ReactNode
}

/** Slanted metadata chip aligned to the Sharp Parallelogram System. */
export const SharpTag: React.FC<SharpTagProps> = ({
	tone = "default",
	children,
}) => {
	const modifier = tone === "default" ? "" : ` sharp-tag--${tone}`
	return <span className={`sharp-tag${modifier}`}>{children}</span>
}
