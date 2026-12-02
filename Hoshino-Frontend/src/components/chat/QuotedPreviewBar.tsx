import React from "react"
import { Pencil, Reply, X } from "lucide-react"

export interface QuotedTarget {
	id: string
	senderName: string
	text: string
}

export interface EditingTarget {
	id: string
	text: string
}

interface QuotedPreviewBarProps {
	quotedTarget: QuotedTarget | null
	editingTarget?: EditingTarget | null
	onCancelReply: () => void
	onCancelEdit?: () => void
}

export const QuotedPreviewBar: React.FC<QuotedPreviewBarProps> = ({
	quotedTarget,
	editingTarget,
	onCancelReply,
	onCancelEdit,
}) => {
	if (!quotedTarget && !editingTarget) return null

	const isEditing = Boolean(editingTarget)
	const accentColor = isEditing ? "#f59e0b" : "var(--primary-cyan)"
	const bgColor = isEditing ? "rgba(245, 158, 11, 0.1)" : "rgba(0, 242, 254, 0.08)"

	return (
		<div
			style={{
				padding: "8px 14px",
				background: bgColor,
				borderLeft: `4px solid ${accentColor}`,
				borderTop: "1px solid var(--border-color)",
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				fontSize: "0.82rem",
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: "8px", overflow: "hidden" }}>
				{isEditing ? (
					<Pencil size={16} color={accentColor} />
				) : (
					<Reply size={16} color={accentColor} />
				)}
				<div style={{ overflow: "hidden" }}>
					<span style={{ fontWeight: 600, color: accentColor, display: "block" }}>
						{isEditing
							? "Editing message"
							: `Replying to ${quotedTarget?.senderName || "User"}`}
					</span>
					<span
						style={{
							color: "var(--text-muted)",
							whiteSpace: "nowrap",
							overflow: "hidden",
							textOverflow: "ellipsis",
							display: "block",
						}}
					>
						{isEditing ? editingTarget?.text : quotedTarget?.text}
					</span>
				</div>
			</div>

			<button
				type="button"
				onClick={isEditing ? onCancelEdit : onCancelReply}
				style={{
					background: "none",
					border: "none",
					color: "var(--text-muted)",
					cursor: "pointer",
					padding: "4px",
				}}
				title={isEditing ? "Cancel editing" : "Cancel reply"}
			>
				<X size={16} />
			</button>
		</div>
	)
}
