import type React from "react"
import type { SharpButtonSize, SharpButtonVariant } from "./uiTypes"

interface SharpButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: SharpButtonVariant
	size?: SharpButtonSize
	iconOnly?: boolean
	fullWidth?: boolean
}

/** Skewed parallelogram action button wrapped so keyboard focus outlines stay unclipped. */
export const SharpButton: React.FC<SharpButtonProps> = ({
	variant = "primary",
	size = "md",
	iconOnly = false,
	fullWidth = false,
	className = "",
	type = "button",
	children,
	...rest
}) => {
	const classes = [
		"sharp-btn",
		`sharp-btn--${variant}`,
		size === "sm" ? "sharp-btn--sm" : "",
		iconOnly ? "sharp-btn--icon" : "",
		fullWidth ? "sharp-btn--full" : "",
		className,
	]
		.filter(Boolean)
		.join(" ")

	return (
		<span
			className={
				fullWidth ? "sharp-focus-wrap sharp-focus-wrap--full" : "sharp-focus-wrap"
			}
		>
			<button type={type} className={classes} {...rest}>
				{children}
			</button>
		</span>
	)
}
