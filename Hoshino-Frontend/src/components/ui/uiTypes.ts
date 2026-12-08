import type React from "react"

export type SharpButtonVariant = "primary" | "secondary" | "surface" | "danger"
export type SharpButtonSize = "md" | "sm"

export interface SharpTabOption<T extends string = string> {
	id: T
	label: string
	icon?: React.ReactNode
	badge?: string | number
}

export type SemanticStatus =
	| "connected"
	| "connecting"
	| "qr_code"
	| "pairing_code"
	| "disconnected"
	| "online"
	| "offline"

export function getStatusPillClassName(status: SemanticStatus): string {
	switch (status) {
		case "connected":
		case "online":
			return "status-pill status-pill--connected"
		case "connecting":
			return "status-pill status-pill--connecting"
		case "qr_code":
		case "pairing_code":
			return "status-pill status-pill--auth"
		case "disconnected":
		case "offline":
		default:
			return "status-pill status-pill--disconnected"
	}
}

export function getStatusDotClassName(status: SemanticStatus): string {
	if (status === "online") return "status-dot connected"
	if (status === "offline") return "status-dot disconnected"
	return `status-dot ${status}`
}
