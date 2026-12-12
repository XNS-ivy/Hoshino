import type React from "react"
import { CheckSquare, ShieldCheck, Sparkles, X } from "lucide-react"
import type { ChatUnreadSummaryResult } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { SharpTag } from "../ui/SharpTag"

interface ChatUnreadSummaryCardProps {
	loading: boolean
	error: string | null
	summary: ChatUnreadSummaryResult | null
	onDismiss: () => void
	onRetry: () => void
}

/** Inline privacy-first local LLM digest card displayed above ChatMessageList without external upload. */
export const ChatUnreadSummaryCard: React.FC<ChatUnreadSummaryCardProps> = ({
	loading,
	error,
	summary,
	onDismiss,
	onRetry,
}) => {
	if (!loading && !error && !summary) return null

	return (
		<div
			className="sharp-subcard"
			style={{
				margin: "10px 14px 4px",
				padding: "12px 14px",
				borderColor: error
					? "rgba(255, 71, 87, 0.45)"
					: "rgba(255, 133, 184, 0.4)",
				background: "var(--color-surface-inset)",
				display: "flex",
				flexDirection: "column",
				gap: "8px",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "8px",
					flexWrap: "wrap",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
					<Sparkles size={14} color="var(--color-primary-pink)" />
					<span
						style={{
							fontFamily: "var(--font-mono)",
							fontSize: "11px",
							fontWeight: 700,
							letterSpacing: "0.06em",
							color: "var(--color-primary-pink)",
						}}
					>
						LOCAL AI SUMMARY
					</span>
					{summary && (
						<>
							<SharpTag tone="lavender">{summary.model}</SharpTag>
							<SharpTag tone="default">
								{summary.analyzedCount} msgs · {summary.durationMs}ms
							</SharpTag>
						</>
					)}
				</div>

				<button
					type="button"
					onClick={onDismiss}
					title="Close summary"
					style={{
						background: "transparent",
						border: "none",
						color: "var(--color-text-dim)",
						cursor: "pointer",
						padding: "2px 4px",
						display: "inline-flex",
						alignItems: "center",
					}}
				>
					<X size={14} />
				</button>
			</div>

			{loading && (
				<div
					style={{
						fontSize: "12.5px",
						color: "var(--color-text-muted)",
						fontFamily: "var(--font-mono)",
					}}
				>
					Generating private on-device digest via loopback LLM...
				</div>
			)}

			{!loading && error && (
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "10px",
						flexWrap: "wrap",
					}}
				>
					<span style={{ fontSize: "12.5px", color: "var(--color-status-red)" }}>
						{error}
					</span>
					<SharpButton variant="surface" size="sm" onClick={onRetry}>
						Retry
					</SharpButton>
				</div>
			)}

			{!loading && summary && (
				<>
					<div
						style={{
							fontSize: "13px",
							lineHeight: 1.5,
							color: "var(--color-text-main)",
						}}
					>
						{summary.summary}
					</div>

					{summary.keyTopics.length > 0 && (
						<div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
							{summary.keyTopics.map((topic) => (
								<SharpTag key={topic} tone="pink">
									{topic}
								</SharpTag>
							))}
						</div>
					)}

					{summary.actionItems.length > 0 && (
						<div
							style={{
								display: "flex",
								flexDirection: "column",
								gap: "4px",
								paddingTop: "2px",
							}}
						>
							{summary.actionItems.map((item) => (
								<div
									key={item}
									style={{
										display: "flex",
										alignItems: "center",
										gap: "6px",
										fontSize: "12px",
										color: "var(--color-text-muted)",
									}}
								>
									<CheckSquare size={12} color="var(--color-status-green)" />
									<span>{item}</span>
								</div>
							))}
						</div>
					)}

					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "6px",
							fontSize: "11px",
							fontFamily: "var(--font-mono)",
							color: "var(--color-text-dim)",
						}}
					>
						<ShieldCheck size={12} color="var(--color-status-green)" />
						<span>{summary.privacyNotice}</span>
					</div>
				</>
			)}
		</div>
	)
}
