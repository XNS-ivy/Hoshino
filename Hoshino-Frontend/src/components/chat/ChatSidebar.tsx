import React, { useMemo, useState } from "react"
import { Archive, MessageSquare, Plus } from "lucide-react"
import type { ChatSummary } from "../../types"
import { ChatItem } from "./ChatItem"

interface ChatSidebarProps {
	chats: ChatSummary[]
	activeJid: string | null
	isLoading: boolean
	onSelectChat: (jid: string) => void
}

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
		<div
			style={{
				width: "320px",
				borderRight: "1px solid var(--border-color)",
				display: "flex",
				flexDirection: "column",
				background: "rgba(0, 0, 0, 0.2)",
			}}
		>
			<div
				style={{
					padding: "14px 16px",
					borderBottom: "1px solid var(--border-color)",
					display: "flex",
					flexDirection: "column",
					gap: "10px",
				}}
			>
				<div style={{ display: "flex", gap: "8px" }}>
					<input
						type="text"
						placeholder="New Phone Number (628...)"
						value={newJidInput}
						onChange={(e) => setNewJidInput(e.target.value)}
						onKeyDown={(e) => {
							if (e.key === "Enter") {
								e.preventDefault()
								handleStartNewChat()
							}
						}}
						style={{
							flex: 1,
							padding: "8px 12px",
							background: "rgba(0, 0, 0, 0.4)",
							border: "1px solid var(--border-color)",
							borderRadius: "8px",
							color: "var(--text-main)",
							fontSize: "0.85rem",
							outline: "none",
						}}
					/>
					<button
						type="button"
						onClick={handleStartNewChat}
						className="gradient-btn"
						style={{ padding: "8px 12px" }}
						title="Start New Chat"
					>
						<Plus size={16} />
					</button>
				</div>

				{/* Active vs Archived Filter Bar */}
				<div style={{ display: "flex", gap: "6px" }}>
					<button
						type="button"
						onClick={() => setViewFilter("active")}
						style={{
							flex: 1,
							padding: "5px 8px",
							fontSize: "0.75rem",
							borderRadius: "6px",
							cursor: "pointer",
							border: "1px solid var(--border-color)",
							background:
								viewFilter === "active"
									? "rgba(0, 242, 254, 0.14)"
									: "rgba(255, 255, 255, 0.03)",
							color:
								viewFilter === "active"
									? "var(--primary-cyan)"
									: "var(--text-muted)",
							fontWeight: viewFilter === "active" ? 600 : 400,
						}}
					>
						Inbox ({activeChats.length})
					</button>
					<button
						type="button"
						onClick={() => setViewFilter("archived")}
						style={{
							flex: 1,
							padding: "5px 8px",
							fontSize: "0.75rem",
							borderRadius: "6px",
							cursor: "pointer",
							border: "1px solid var(--border-color)",
							background:
								viewFilter === "archived"
									? "rgba(245, 158, 11, 0.16)"
									: "rgba(255, 255, 255, 0.03)",
							color:
								viewFilter === "archived" ? "#f59e0b" : "var(--text-muted)",
							fontWeight: viewFilter === "archived" ? 600 : 400,
							display: "flex",
							alignItems: "center",
							justifyContent: "center",
							gap: "5px",
						}}
					>
						<Archive size={12} /> Archived ({archivedChats.length})
					</button>
				</div>
			</div>

			{/* Chats Items List */}
			<div style={{ flex: 1, overflowY: "auto", padding: "8px" }}>
				{isLoading && (
					<p style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem", padding: "20px" }}>
						Loading messages...
					</p>
				)}

				{!isLoading && visibleChats.length === 0 && (
					<div style={{ textAlign: "center", color: "var(--text-muted)", fontSize: "0.85rem", padding: "40px 16px" }}>
						<MessageSquare size={32} style={{ opacity: 0.3, marginBottom: "8px" }} />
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
		</div>
	)
}
