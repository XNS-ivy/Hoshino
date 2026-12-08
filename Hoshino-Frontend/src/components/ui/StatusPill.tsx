import type React from "react"
import {
	getStatusDotClassName,
	getStatusPillClassName,
	type SemanticStatus,
} from "./uiTypes"

interface StatusPillProps {
	status: SemanticStatus
	label?: string
}

/** Semantic status pill with pulsing connected indicator dot. */
export const StatusPill: React.FC<StatusPillProps> = ({ status, label }) => {
	const text = label ?? status.replace("_", " ")
	return (
		<span className={getStatusPillClassName(status)}>
			<span className={getStatusDotClassName(status)} aria-hidden="true" />
			<span>{text}</span>
		</span>
	)
}
