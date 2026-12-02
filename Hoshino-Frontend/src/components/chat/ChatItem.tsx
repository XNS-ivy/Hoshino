import React from "react"
import { Archive, BellOff, Pin, User } from "lucide-react"
import { API_BASE_URL } from "../../services/api"
import type { ChatSummary } from "../../types"

interface ChatItemProps {
	chat: ChatSummary
	isActive: boolean
	nowMs: number
	onSelect: (jid: string) => void
}

export const ChatItem: React.FC<ChatItemProps> = ({
	chat,
	isActive,
	nowMs,
	onSelect,
}) => {
	const isMuted = Boolean(
		chat.muteUntil && (chat.muteUntil < 0 || chat.muteUntil > nowMs),
	)

	return (
		<div
			onClick={() => onSelect(chat.jid)}
			style={{
				padding: "12px",
				borderRadius: "10px",
				marginBottom: "4px",
				cursor: "pointer",
				background: isActive ? "rgba(0, 242, 254, 0.12)" : "transparent",
				border: isActive
					? "1px solid rgba(0, 242, 254, 0.3)"
					: "1px solid transparent",
				display: "flex",
				alignItems: "center",
				gap: "12px",
			}}
		>
			<div
				style={{
					width: "38px",
					height: "38px",
					borderRadius: "50%",
					background: "rgba(255, 255, 255, 0.1)",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					fontWeight: 600,
					fontSize: "0.9rem",
					overflow: "hidden",
					flexShrink: 0,
				}}
			>
				<img
					src={`${API_BASE_URL}/api/agents/${chat.agentId}/avatar?jid=${encodeURIComponent(chat.jid)}`}
					alt="Avatar"
					style={{ width: "100%", height: "100%", objectFit: "cover" }}
					onError={(e) => {
						e.currentTarget.style.display = "none"
						const sibling = e.currentTarget.nextElementSibling as HTMLElement
						if (sibling) sibling.style.display = "flex"
					}}
				/>
				<span style={{ display: "none" }}>
					{chat.name ? chat.name[0]?.toUpperCase() : <User size={18} />}
				</span>
			</div>

			<div style={{ flex: 1, overflow: "hidden" }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px" }}>
					<span style={{ fontWeight: 600, fontSize: "0.88rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
						{chat.name || chat.jid.split("@")[0]}
					</span>

					<div style={{ display: "flex", alignItems: "center", gap: "5px", flexShrink: 0 }}>
						{chat.isPinned && (
							<span title="Pinned chat" style={{ color: "var(--primary-cyan)", display: "flex" }}>
								<Pin size={12} />
							</span>
						)}
						{isMuted && (
							<span title="Muted chat" style={{ color: "var(--text-muted)", display: "flex" }}>
								<BellOff size={12} />
							</span>
						)}
						{chat.isArchived && (
							<span title="Archived" style={{ color: "#f59e0b", display: "flex" }}>
								<Archive size={12} />
							</span>
						)}
						{chat.unreadCount > 0 && (
							<span style={{ background: "var(--primary-cyan)", color: "#000", fontWeight: 700, fontSize: "0.7rem", padding: "2px 6px", borderRadius: "10px" }}>
								{chat.unreadCount}
							</span>
						)}
					</div>
				</div>
				<span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
					{chat.jid}
				</span>
			</div>
		</div>
	)
}
