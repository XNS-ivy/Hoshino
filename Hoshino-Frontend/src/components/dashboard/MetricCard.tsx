import type React from "react"

interface MetricCardProps {
	title: string
	value: number
	icon: React.ReactNode
	accentTone?: "pink" | "green" | "lavender" | "red"
}

/** Dashboard KPI summary card with diagonal accent blade at base (`10917`). */
export const MetricCard: React.FC<MetricCardProps> = ({
	title,
	value,
	icon,
	accentTone = "pink",
}) => {
	const bladeClass =
		accentTone === "pink" ? "sharp-blade" : `sharp-blade sharp-blade--${accentTone}`

	const valueColor =
		accentTone === "green"
			? "var(--color-status-green)"
			: accentTone === "red"
				? "var(--color-status-red)"
				: accentTone === "lavender"
					? "var(--color-accent-lavender)"
					: "var(--color-text-main)"

	return (
		<div
			className="sharp-card"
			style={{
				padding: "16px 20px",
				display: "flex",
				flexDirection: "column",
				justifyContent: "space-between",
				gap: "8px",
			}}
		>
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					color: "var(--color-text-muted)",
				}}
			>
				<span style={{ fontSize: "14px", fontWeight: 500 }}>{title}</span>
				<span style={{ color: valueColor }}>{icon}</span>
			</div>

			<div
				style={{
					fontSize: "34px",
					fontWeight: 700,
					lineHeight: 1.15,
					color: "var(--color-text-main)",
				}}
			>
				{value}
			</div>

			<span className={bladeClass} aria-hidden="true" />
		</div>
	)
}
