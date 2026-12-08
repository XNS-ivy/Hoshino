import type React from "react"
import { AlertCircle, CheckCircle2 } from "lucide-react"

interface ToastBannerProps {
	type: "success" | "error"
	message: string
}

/** Fixed floating feedback banner rendered in sharp surface style. */
export const ToastBanner: React.FC<ToastBannerProps> = ({ type, message }) => {
	return (
		<div
			role="status"
			aria-live="polite"
			className={`toast-banner ${type === "error" ? "toast-banner--error" : ""}`}
		>
			{type === "error" ? (
				<AlertCircle size={16} />
			) : (
				<CheckCircle2 size={16} color="var(--color-status-green)" />
			)}
			<span>{message}</span>
		</div>
	)
}
