import type React from "react"
import { useMemo, useState } from "react"
import { Archive, MessageSquare, Plus } from "lucide-react"
import type { ChatSummary } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { ChatItem } from "./ChatItem"

interface ChatSidebarProps {
	chats: ChatSummary[]
	activeJid: string | null
	isLoading: boolean
	onSelectChat: (jid: string) => void
}

/** Left conversation list panel with JID quick-dial and inbox/archive filter. */
export const ChatSidebar: React.FC<ChatSidebarProps> = ({
	chats,
	activeJid,
	isLoading,
	onSelectChat,
}) => {
	const [newJidInput, setNewJidInput] = useState("")
	const [viewFilter, setViewFilter] = useState<"active" | "archived">("active")
	const [nowMs] = useState(() => Date.now())

	const activeChats = useMemo(
		() => chats.filter((c) => !c.isArchived),
		[chats],
	)
	const archivedChats = useMemo(
		() => chats.filter((c) => Boolean(c.isArchived)),
		[chats],
	)
	const visibleChats = viewFilter === "archived" ? archivedChats : activeChats

	const handleStartNewChat = () => {
		if (!newJidInput.trim()) return
		let formatted = newJidInput.trim()
		if (!formatted.includes("@")) {
			formatted = `${formatted.replace(/[^0-9]/g, "")}@s.whatsapp.net`
		}
		onSelectChat(formatted)
		setNewJidInput("")
	}

	return (
		<aside className="chat-sidebar" aria-label="Conversations">
			<div className="chat-sidebar__head">
				<div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
					<input
						id="chat-new-phone-input"
						name="newChatPhone"
						type="text"
						className="sharp-input"
						placeholder="New phone number (628...)"
						value={newJidInput}
						onChange={(e) => setNewJidInput(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault()
								handleStartNewChat()
							}
						}}
						aria-label="Start conversation with phone number or JID"
					/>
					<SharpButton
						variant="primary"
						size="sm"
						iconOnly
						onClick={handleStartNewChat}
						title="Start New Chat"
						aria-label="Start New Chat"
					>
						<Plus size={16} />
					</SharpButton>
				</div>

				<div className="chat-filter-row">
					<button
						type="button"
						onClick={() => setViewFilter("active")}
						className={`chat-filter-btn ${viewFilter === "active" ? "chat-filter-btn--active" : ""}`}
					>
						Inbox ({activeChats.length})
					</button>
					<button
						type="button"
						onClick={() => setViewFilter("archived")}
						className={`chat-filter-btn ${viewFilter === "archived" ? "chat-filter-btn--archived" : ""}`}
					>
						<Archive size={12} /> Archived ({archivedChats.length})
					</button>
				</div>
			</div>

			<div className="chat-sidebar__list">
				{isLoading && (
					<p
						style={{
							textAlign: "center",
							color: "var(--color-text-muted)",
							fontSize: "13px",
							padding: "20px",
						}}
					>
						Loading messages...
					</p>
				)}

				{!isLoading && visibleChats.length === 0 && (
					<div
						style={{
							textAlign: "center",
							color: "var(--color-text-muted)",
							fontSize: "13px",
							padding: "36px 16px",
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: "8px",
						}}
					>
						<MessageSquare size={28} style={{ opacity: 0.35 }} />
						<p>
							{viewFilter === "archived"
								? "No archived conversations."
								: "No active chat conversations yet."}
						</p>
					</div>
				)}

				{visibleChats.map((chat) => (
					<ChatItem
						key={chat.jid}
						chat={chat}
						isActive={activeJid === chat.jid}
						nowMs={nowMs}
						onSelect={onSelectChat}
					/>
				))}
			</div>
		</aside>
	)
}
