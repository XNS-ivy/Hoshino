import type React from "react"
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

/** Active reply or edit banner anchored above the chat composer input. */
export const QuotedPreviewBar: React.FC<QuotedPreviewBarProps> = ({
	quotedTarget,
	editingTarget,
	onCancelReply,
	onCancelEdit,
}) => {
	if (!quotedTarget && !editingTarget) return null

	const isEditing = Boolean(editingTarget)
	const accentColor = isEditing
		? "var(--color-status-amber)"
		: "var(--color-primary-pink)"

	return (
		<div
			className={`chat-quoted-banner ${isEditing ? "chat-quoted-banner--edit" : "chat-quoted-banner--reply"}`}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "8px",
					minWidth: 0,
				}}
			>
				{isEditing ? (
					<Pencil size={15} color={accentColor} style={{ flexShrink: 0 }} />
				) : (
					<Reply size={15} color={accentColor} style={{ flexShrink: 0 }} />
				)}
				<div style={{ minWidth: 0 }}>
					<span
						style={{
							fontWeight: 700,
							color: accentColor,
							display: "block",
							fontSize: "12px",
						}}
					>
						{isEditing
							? "Editing message"
							: `Replying to ${quotedTarget?.senderName || "User"}`}
					</span>
					<span
						style={{
							color: "var(--color-text-muted)",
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
				className="chat-action-btn"
				title={isEditing ? "Cancel editing" : "Cancel reply"}
				aria-label={isEditing ? "Cancel editing" : "Cancel reply"}
			>
				<X size={14} />
			</button>
		</div>
	)
}
