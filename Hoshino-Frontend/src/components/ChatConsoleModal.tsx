import React, { useCallback, useEffect, useRef, useState } from "react"
import {
	Archive,
	ArchiveRestore,
	BellOff,
	Bot,
	Mail,
	MailOpen,
	Pin,
	PinOff,
	User,
	Volume2,
	X,
} from "lucide-react"
import {
	API_BASE_URL,
	fetchAgentChats,
	fetchChatMessages,
	modifyAgentChat,
	performMessageAction,
	sendAgentMessage,
} from "../services/api"
import type {
	Agent,
	ChatMessage,
	ChatModifyPayload,
	ChatSummary,
	SendMessagePayload,
	WSEvent,
} from "../types"
import { ChatInputFooter } from "./chat/ChatInputFooter"
import { ChatMessageList } from "./chat/ChatMessageList"
import { ChatSidebar } from "./chat/ChatSidebar"
import type { EditingTarget, QuotedTarget } from "./chat/QuotedPreviewBar"

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

const getContentText = (content: unknown): string => {
	if (!content) return ""
	if (typeof content === "string") {
		try {
			const parsed = JSON.parse(content)
			return String(parsed.text || parsed.caption || parsed.name || content)
		} catch {
			return content
		}
	}
	if (typeof content === "object" && content !== null) {
		const obj = content as Record<string, unknown>
		return String(obj.text || obj.caption || obj.name || "")
	}
	return String(content)
}

function sortChatsList(list: ChatSummary[]): ChatSummary[] {
	return [...list].sort((a, b) => {
		const pinDiff = Number(Boolean(b.isPinned)) - Number(Boolean(a.isPinned))
		if (pinDiff !== 0) return pinDiff
		return (
			new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
		)
	})
}

interface ChatConsoleModalProps {
	agent: Agent
	onClose: () => void
}

const headerActionBtnStyle: React.CSSProperties = {
	padding: "6px 10px",
	borderRadius: "7px",
	border: "1px solid var(--border-color)",
	background: "rgba(255, 255, 255, 0.05)",
	color: "var(--text-main)",
	fontSize: "0.75rem",
	cursor: "pointer",
	display: "flex",
	alignItems: "center",
	gap: "5px",
}

export const ChatConsoleModal: React.FC<ChatConsoleModalProps> = ({
	agent,
	onClose,
}) => {
	const [chats, setChats] = useState<ChatSummary[]>([])
	const [activeJid, setActiveJid] = useState<string | null>(null)
	const activeJidRef = useRef<string | null>(null)
	const [messages, setMessages] = useState<ChatMessage[]>([])
	const [isLoadingChats, setIsLoadingChats] = useState(true)
	const [isLoadingMessages, setIsLoadingMessages] = useState(false)
	const [isSending, setIsSending] = useState(false)
	const [isMutatingChat, setIsMutatingChat] = useState(false)
	const [quotedTarget, setQuotedTarget] = useState<QuotedTarget | null>(null)
	const [editingTarget, setEditingTarget] = useState<EditingTarget | null>(null)
	const [nowMs, setNowMs] = useState(() => Date.now())

	const fetchChats = useCallback(async () => {
		try {
			const data = await fetchAgentChats(agent.agentId)
			setChats(sortChatsList(data))
		} catch (err) {
			console.error("Failed to fetch chats:", err)
		} finally {
			setIsLoadingChats(false)
		}
	}, [agent.agentId])

	const fetchMessages = useCallback(
		async (jid: string) => {
			setIsLoadingMessages(true)
			try {
				const data = await fetchChatMessages(agent.agentId, jid)
				setMessages(data)
			} catch (err) {
				console.error("Failed to fetch messages:", err)
			} finally {
				setIsLoadingMessages(false)
			}
		},
		[agent.agentId],
	)

	useEffect(() => {
		fetchChats()
	}, [fetchChats])

	useEffect(() => {
		activeJidRef.current = activeJid
		if (activeJid) void fetchMessages(activeJid)
	}, [activeJid, fetchMessages])

	// WebSocket Realtime Handler
	useEffect(() => {
		const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:"
		const wsHost = window.location.hostname || "localhost"
		const wsUrl = `${wsProtocol}//${wsHost}:3040/api/agents/${agent.agentId}/ws`
		const ws = new WebSocket(wsUrl)

		ws.onmessage = (event) => {
			try {
				const data: WSEvent = JSON.parse(event.data)
				if (data.type === "message_new") {
					const newMsg = data.payload as ChatMessage
					fetchChats()
					if (activeJidRef.current && newMsg.jid === activeJidRef.current) {
						setMessages((prev) => {
							if (prev.some((m) => m.id === newMsg.id)) {
								return prev.map((m) => (m.id === newMsg.id ? newMsg : m))
							}
							return [...prev, newMsg]
						})
					}
				} else if (data.type === "message_update") {
					const updatedMsg = data.payload as ChatMessage
					if (activeJidRef.current && updatedMsg.jid === activeJidRef.current) {
						setMessages((prev) =>
							prev.map((m) => (m.id === updatedMsg.id ? updatedMsg : m)),
						)
					}
				} else if (data.type === "chat_update") {
					const updatedChat = data.payload as ChatSummary
					setNowMs(Date.now())
					setChats((prev) => {
						const exists = prev.some((c) => c.jid === updatedChat.jid)
						const next = exists
							? prev.map((c) => (c.jid === updatedChat.jid ? updatedChat : c))
							: [updatedChat, ...prev]
						return sortChatsList(next)
					})
				}
			} catch (e) {
				console.error("Error parsing WS event:", e)
			}
		}

		return () => ws.close()
	}, [agent.agentId, fetchChats])

	const handleReplyToMessage = (msg: ChatMessage) => {
		setEditingTarget(null)
		const textSnippet =
			getContentText(msg.content) || msg.messageType.toUpperCase()
		const senderName = msg.fromMe
			? "You"
			: msg.pushName || (msg.sender ? msg.sender.split("@")[0] : "User")

		setQuotedTarget({
			id: msg.id,
			senderName,
			text: textSnippet,
		})
	}

	const handleStartEdit = (msg: ChatMessage) => {
		setQuotedTarget(null)
		setEditingTarget({
			id: msg.id,
			text: getContentText(msg.content),
		})
	}

	const handleEditMessage = async (msgId: string, newText: string) => {
		if (!activeJid) return
		setIsSending(true)
		try {
			const updated = await performMessageAction(agent.agentId, msgId, {
				action: "edit",
				jid: activeJid,
				text: newText,
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
			setEditingTarget(null)
		} catch (err) {
			alert(`Failed to edit message: ${err}`)
		} finally {
			setIsSending(false)
		}
	}

	const handleReactTo = async (msg: ChatMessage, emoji: string) => {
		try {
			const updated = await performMessageAction(agent.agentId, msg.id, {
				action: "react",
				jid: msg.jid,
				emoji,
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
		} catch (err) {
			alert(`Failed to react to message: ${err}`)
		}
	}

	const handleDeleteMessage = async (msg: ChatMessage) => {
		if (!window.confirm("Delete this message for everyone on WhatsApp?")) return
		try {
			const updated = await performMessageAction(agent.agentId, msg.id, {
				action: "delete",
				jid: msg.jid,
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
		} catch (err) {
			alert(`Failed to delete message: ${err}`)
		}
	}

	const handleTogglePinMessage = async (msg: ChatMessage, pin: boolean) => {
		try {
			const updated = await performMessageAction(agent.agentId, msg.id, {
				action: pin ? "pin" : "unpin",
				jid: msg.jid,
				duration: "7d",
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
		} catch (err) {
			alert(`Failed to ${pin ? "pin" : "unpin"} message: ${err}`)
		}
	}

	const handleSendMessage = async (
		payload: Omit<SendMessagePayload, "recipient">,
	) => {
		if (!activeJid) return
		setIsSending(true)
		try {
			await sendAgentMessage(agent.agentId, {
				...payload,
				recipient: activeJid,
			})
			await fetchChats()
		} catch (err) {
			alert(`Failed to send message: ${err}`)
		} finally {
			setIsSending(false)
		}
	}

	const handleChatModify = async (payload: ChatModifyPayload) => {
		if (!activeJid || isMutatingChat) return
		setIsMutatingChat(true)
		try {
			const updatedChat = await modifyAgentChat(
				agent.agentId,
				activeJid,
				payload,
			)
			setNowMs(Date.now())
			setChats((prev) =>
				sortChatsList(
					prev.map((c) => (c.jid === updatedChat.jid ? updatedChat : c)),
				),
			)
		} catch (err) {
			alert(`Chat modification failed: ${err}`)
		} finally {
			setIsMutatingChat(false)
		}
	}

	const activeChat = chats.find((c) => c.jid === activeJid)
	const isActiveMuted = Boolean(
		activeChat?.muteUntil &&
			(activeChat.muteUntil < 0 || activeChat.muteUntil > nowMs),
	)

	return (
		<div
			style={{
				position: "fixed",
				top: 0,
				left: 0,
				right: 0,
				bottom: 0,
				background: "rgba(0, 0, 0, 0.82)",
				backdropFilter: "blur(10px)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				zIndex: 120,
				padding: "20px",
			}}
		>
			<div
				className="glass-panel"
				style={{
					width: "100%",
					maxWidth: "1120px",
					height: "88vh",
					display: "flex",
					flexDirection: "column",
					background: "var(--bg-card)",
					overflow: "hidden",
				}}
			>
				{/* Modal Header */}
				<div
					style={{
						padding: "16px 24px",
						borderBottom: "1px solid var(--border-color)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
						<div
							style={{
								width: "36px",
								height: "36px",
								borderRadius: "10px",
								background: "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<Bot size={20} color="#040914" />
						</div>
						<div>
							<h3 style={{ fontSize: "1.1rem", fontWeight: 600 }}>
								Live Chat Console: {agent.name}
							</h3>
							<span style={{ fontSize: "0.78rem", color: "var(--status-green)", display: "flex", alignItems: "center", gap: "6px" }}>
								<span className="status-dot connected" /> Real-time WebSocket Connected
							</span>
						</div>
					</div>

					<button
						type="button"
						onClick={onClose}
						style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
					>
						<X size={22} />
					</button>
				</div>

				{/* Body */}
				<div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
					<ChatSidebar
						chats={chats}
						activeJid={activeJid}
						isLoading={isLoadingChats}
						onSelectChat={(jid) => {
							setQuotedTarget(null)
							setEditingTarget(null)
							setActiveJid(jid)
						}}
					/>

					{/* Right Panel: Message History & Composer */}
					<div style={{ flex: 1, display: "flex", flexDirection: "column", background: "rgba(0, 0, 0, 0.1)" }}>
						{activeJid ? (
							<>
								{/* Chat Header + WhatsApp Chat Modify Actions */}
								<div
									style={{
										padding: "12px 20px",
										borderBottom: "1px solid var(--border-color)",
										background: "rgba(0, 0, 0, 0.22)",
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: "12px",
										flexWrap: "wrap",
									}}
								>
									<div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
										<div
											style={{
												width: "34px",
												height: "34px",
												borderRadius: "50%",
												background: "rgba(255, 255, 255, 0.1)",
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												overflow: "hidden",
											}}
										>
											<img
												src={`${API_BASE_URL}/api/agents/${agent.agentId}/avatar?jid=${encodeURIComponent(activeJid)}`}
												alt="Chat avatar"
												style={{ width: "100%", height: "100%", objectFit: "cover" }}
												onError={(e) => {
													e.currentTarget.style.display = "none"
													const sibling = e.currentTarget.nextElementSibling as HTMLElement
													if (sibling) sibling.style.display = "flex"
												}}
											/>
											<span style={{ display: "none" }}>
												<User size={16} />
											</span>
										</div>
										<div>
											<span style={{ fontWeight: 600, fontSize: "0.95rem", display: "block" }}>
												{activeChat?.name || activeJid}
											</span>
											{activeChat?.name && (
												<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
													{activeJid}
												</span>
											)}
										</div>
									</div>

									{/* WhatsApp chatModify Actions */}
									<div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
										<button
											type="button"
											disabled={isMutatingChat}
											onClick={() =>
												handleChatModify({ pin: !activeChat?.isPinned })
											}
											style={{
												...headerActionBtnStyle,
												color: activeChat?.isPinned ? "var(--primary-cyan)" : "var(--text-main)",
											}}
											title={activeChat?.isPinned ? "Unpin chat" : "Pin chat"}
										>
											{activeChat?.isPinned ? <PinOff size={13} /> : <Pin size={13} />}
											{activeChat?.isPinned ? "Unpin" : "Pin"}
										</button>

										<button
											type="button"
											disabled={isMutatingChat}
											onClick={() =>
												handleChatModify({ archive: !activeChat?.isArchived })
											}
											style={{
												...headerActionBtnStyle,
												color: activeChat?.isArchived ? "#f59e0b" : "var(--text-main)",
											}}
											title={activeChat?.isArchived ? "Unarchive chat" : "Archive chat"}
										>
											{activeChat?.isArchived ? (
												<ArchiveRestore size={13} />
											) : (
												<Archive size={13} />
											)}
											{activeChat?.isArchived ? "Unarchive" : "Archive"}
										</button>

										{isActiveMuted ? (
											<button
												type="button"
												disabled={isMutatingChat}
												onClick={() => handleChatModify({ muteDurationMs: null })}
												style={{ ...headerActionBtnStyle, color: "#34d399" }}
												title="Unmute chat"
											>
												<Volume2 size={13} /> Unmute
											</button>
										) : (
											<>
												<button
													type="button"
													disabled={isMutatingChat}
													onClick={() =>
														handleChatModify({ muteDurationMs: EIGHT_HOURS_MS })
													}
													style={headerActionBtnStyle}
													title="Mute chat for 8 hours"
												>
													<BellOff size={13} /> Mute 8h
												</button>
												<button
													type="button"
													disabled={isMutatingChat}
													onClick={() =>
														handleChatModify({ muteDurationMs: SEVEN_DAYS_MS })
													}
													style={headerActionBtnStyle}
													title="Mute chat for 7 days"
												>
													<BellOff size={13} /> 7d
												</button>
											</>
										)}

										<button
											type="button"
											disabled={isMutatingChat}
											onClick={() =>
												handleChatModify({
													markRead: (activeChat?.unreadCount || 0) > 0,
												})
											}
											style={headerActionBtnStyle}
											title={
												(activeChat?.unreadCount || 0) > 0
													? "Mark WhatsApp chat read"
													: "Mark WhatsApp chat unread"
											}
										>
											{(activeChat?.unreadCount || 0) > 0 ? (
												<>
													<MailOpen size={13} /> Read
												</>
											) : (
												<>
													<Mail size={13} /> Unread
												</>
											)}
										</button>
									</div>
								</div>

								<ChatMessageList
									messages={messages}
									isLoading={isLoadingMessages}
									onReplyTo={handleReplyToMessage}
									onReactTo={handleReactTo}
									onStartEdit={handleStartEdit}
									onDeleteMessage={handleDeleteMessage}
									onTogglePin={handleTogglePinMessage}
								/>

								<ChatInputFooter
									key={editingTarget ? `edit-${editingTarget.id}` : "composer"}
									isSending={isSending}
									quotedTarget={quotedTarget}
									editingTarget={editingTarget}
									onCancelReply={() => setQuotedTarget(null)}
									onCancelEdit={() => setEditingTarget(null)}
									onSendMessage={handleSendMessage}
									onEditMessage={handleEditMessage}
								/>
							</>
						) : (
							<div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
								<Bot size={48} style={{ opacity: 0.3, marginBottom: "12px" }} />
								<p>Select a conversation on the left or type a new phone number to start messaging.</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}
