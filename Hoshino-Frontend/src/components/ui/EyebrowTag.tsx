import type React from "react"

interface EyebrowTagProps {
	index: string
	label: string
	showSlashTrio?: boolean
}

/** Skewed mono index + context banner (`01 | MULTI-TENANT WA ENGINE // ...`). */
export const EyebrowTag: React.FC<EyebrowTagProps> = ({
	index,
	label,
	showSlashTrio = false,
}) => {
	return (
		<div
			style={{
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: "12px",
				width: "100%",
				flexWrap: "wrap",
			}}
		>
			<div className="eyebrow-tag">
				<span className="eyebrow-tag__num">{index}</span>
				<span className="eyebrow-tag__copy">{label}</span>
			</div>
			{showSlashTrio && (
				<div className="slash-trio" aria-hidden="true">
					<span />
					<span />
					<span />
				</div>
			)}
		</div>
	)
}
