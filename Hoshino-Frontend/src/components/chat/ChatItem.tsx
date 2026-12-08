import type React from "react"
import { Archive, BellOff, Pin, User } from "lucide-react"
import { API_BASE_URL } from "../../services/api"
import type { ChatSummary } from "../../types"

interface ChatItemProps {
	chat: ChatSummary
	isActive: boolean
	nowMs: number
	onSelect: (jid: string) => void
}

/** Single conversation list item showing avatar, pin/mute/archive status, and unread count. */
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
		<button
			type="button"
			onClick={() => onSelect(chat.jid)}
			className={`chat-item ${isActive ? "chat-item--active" : ""}`}
			style={{ width: "100%", textAlign: "left" }}
		>
			<div className="chat-item__avatar">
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
					{chat.name ? chat.name[0]?.toUpperCase() : <User size={17} />}
				</span>
			</div>

			<div style={{ flex: 1, minWidth: 0 }}>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: "6px",
					}}
				>
					<span
						style={{
							fontWeight: 600,
							fontSize: "13px",
							color: "var(--color-text-main)",
							whiteSpace: "nowrap",
							overflow: "hidden",
							textOverflow: "ellipsis",
						}}
					>
						{chat.name || chat.jid.split("@")[0]}
					</span>

					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "5px",
							flexShrink: 0,
						}}
					>
						{chat.isPinned && (
							<span
								title="Pinned chat"
								style={{ color: "var(--color-primary-pink)", display: "flex" }}
							>
								<Pin size={12} />
							</span>
						)}
						{isMuted && (
							<span
								title="Muted chat"
								style={{ color: "var(--color-text-dim)", display: "flex" }}
							>
								<BellOff size={12} />
							</span>
						)}
						{chat.isArchived && (
							<span
								title="Archived"
								style={{ color: "var(--color-status-amber)", display: "flex" }}
							>
								<Archive size={12} />
							</span>
						)}
						{chat.unreadCount > 0 && (
							<span className="chat-item__badge">{chat.unreadCount}</span>
						)}
					</div>
				</div>
				<span
					style={{
						fontSize: "11.5px",
						fontFamily: "var(--font-mono)",
						color: "var(--color-text-dim)",
						display: "block",
						whiteSpace: "nowrap",
						overflow: "hidden",
						textOverflow: "ellipsis",
					}}
				>
					{chat.jid}
				</span>
			</div>
		</button>
	)
}
