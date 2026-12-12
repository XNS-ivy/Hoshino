import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
	AlertCircle,
	Archive,
	ArchiveRestore,
	ArrowLeft,
	BellOff,
	Bot,
	Mail,
	MailOpen,
	Pin,
	PinOff,
	Sparkles,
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
	resolveBackendWsUrl,
	sendAgentMessage,
	summarizeAgentChat,
} from "../services/api"
import type {
	Agent,
	ChatMessage,
	ChatModifyPayload,
	ChatSummary,
	ChatUnreadSummaryResult,
	SendMessagePayload,
	WSEvent,
} from "../types"
import { ChatInputFooter } from "./chat/ChatInputFooter"
import { ChatMessageList } from "./chat/ChatMessageList"
import { ChatSidebar } from "./chat/ChatSidebar"
import { ChatUnreadSummaryCard } from "./chat/ChatUnreadSummaryCard"
import { getContentText } from "./chat/chatHelpers"
import type { EditingTarget, QuotedTarget } from "./chat/QuotedPreviewBar"
import { ModalShell } from "./ui/ModalShell"
import { SharpButton } from "./ui/SharpButton"
import { StatusPill } from "./ui/StatusPill"

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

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

/** Real-time split-pane WhatsApp console modal with WebSocket message streaming and composer actions. */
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
	const [consoleError, setConsoleError] = useState<string | null>(null)
	const [unreadSummary, setUnreadSummary] =
		useState<ChatUnreadSummaryResult | null>(null)
	const [isSummarizing, setIsSummarizing] = useState(false)
	const [summaryError, setSummaryError] = useState<string | null>(null)
	const [nowMs, setNowMs] = useState(() => Date.now())

	const refreshChats = useCallback(async () => {
		try {
			const data = await fetchAgentChats(agent.agentId)
			setChats(sortChatsList(data))
		} catch (err) {
			console.error("Failed to fetch chats:", err)
		} finally {
			setIsLoadingChats(false)
		}
	}, [agent.agentId])

	useEffect(() => {
		let cancelled = false
		async function loadInitialChats() {
			try {
				const data = await fetchAgentChats(agent.agentId)
				if (!cancelled) setChats(sortChatsList(data))
			} catch (err) {
				console.error("Failed to fetch chats:", err)
			} finally {
				if (!cancelled) setIsLoadingChats(false)
			}
		}
		void loadInitialChats()
		return () => {
			cancelled = true
		}
	}, [agent.agentId])

	useEffect(() => {
		activeJidRef.current = activeJid
		if (!activeJid) return
		let cancelled = false
		async function loadThread(jid: string) {
			try {
				const data = await fetchChatMessages(agent.agentId, jid)
				if (!cancelled) setMessages(data)
			} catch (err) {
				console.error("Failed to fetch messages:", err)
			} finally {
				if (!cancelled) setIsLoadingMessages(false)
			}
		}
		void loadThread(activeJid)
		return () => {
			cancelled = true
		}
	}, [activeJid, agent.agentId])

	useEffect(() => {
		const wsUrl = resolveBackendWsUrl(`/api/agents/${agent.agentId}/ws`)
		const ws = new WebSocket(wsUrl)

		ws.onmessage = (event) => {
			try {
				const data: WSEvent = JSON.parse(event.data)
				if (data.type === "message_new") {
					const newMsg = data.payload as ChatMessage
					void refreshChats()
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
	}, [agent.agentId, refreshChats])

	const handleSelectChat = (jid: string) => {
		setQuotedTarget(null)
		setEditingTarget(null)
		setConsoleError(null)
		setUnreadSummary(null)
		setSummaryError(null)
		setIsLoadingMessages(true)
		setActiveJid(jid)
	}

	const handleSummarizeChat = async () => {
		if (!activeJid || isSummarizing) return
		setIsSummarizing(true)
		setSummaryError(null)
		try {
			const digest = await summarizeAgentChat(agent.agentId, activeJid)
			setUnreadSummary(digest)
		} catch (err) {
			setSummaryError(err instanceof Error ? err.message : String(err))
		} finally {
			setIsSummarizing(false)
		}
	}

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
		setConsoleError(null)
		try {
			const updated = await performMessageAction(agent.agentId, msgId, {
				action: "edit",
				jid: activeJid,
				text: newText,
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
			setEditingTarget(null)
		} catch (err) {
			setConsoleError(`Failed to edit message: ${err}`)
		} finally {
			setIsSending(false)
		}
	}

	const handleReactTo = async (msg: ChatMessage, emoji: string) => {
		setConsoleError(null)
		try {
			const updated = await performMessageAction(agent.agentId, msg.id, {
				action: "react",
				jid: msg.jid,
				emoji,
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
		} catch (err) {
			setConsoleError(`Failed to react to message: ${err}`)
		}
	}

	const handleDeleteMessage = async (msg: ChatMessage) => {
		if (!window.confirm("Delete this message for everyone on WhatsApp?")) return
		setConsoleError(null)
		try {
			const updated = await performMessageAction(agent.agentId, msg.id, {
				action: "delete",
				jid: msg.jid,
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
		} catch (err) {
			setConsoleError(`Failed to delete message: ${err}`)
		}
	}

	const handleTogglePinMessage = async (msg: ChatMessage, pin: boolean) => {
		setConsoleError(null)
		try {
			const updated = await performMessageAction(agent.agentId, msg.id, {
				action: pin ? "pin" : "unpin",
				jid: msg.jid,
				duration: "7d",
			})
			setMessages((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
		} catch (err) {
			setConsoleError(`Failed to ${pin ? "pin" : "unpin"} message: ${err}`)
		}
	}

	const handleSendMessage = async (
		payload: Omit<SendMessagePayload, "recipient">,
	) => {
		if (!activeJid) return
		setIsSending(true)
		setConsoleError(null)
		try {
			await sendAgentMessage(agent.agentId, {
				...payload,
				recipient: activeJid,
			})
			await refreshChats()
		} catch (err) {
			setConsoleError(`Failed to send message: ${err}`)
		} finally {
			setIsSending(false)
		}
	}

	const handleChatModify = async (payload: ChatModifyPayload) => {
		if (!activeJid || isMutatingChat) return
		setIsMutatingChat(true)
		setConsoleError(null)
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
			setConsoleError(`Chat modification failed: ${err}`)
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
		<ModalShell
			title={`Live Chat Console: ${agent.name}`}
			eyebrow="SEC-09 // CHAT CONSOLE"
			subtitle="Real-time WhatsApp message inspector & multi-format composer"
			size="full"
			flushBody
			onClose={onClose}
			headerExtra={<StatusPill status="online" label="WebSocket Connected" />}
		>
			{consoleError && (
				<div className="modal-inline-status">
					<div
						className="modal-alert modal-alert--error"
						style={{ justifyContent: "space-between", alignItems: "center" }}
					>
						<span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
							<AlertCircle size={15} /> {consoleError}
						</span>
						<button
							type="button"
							onClick={() => setConsoleError(null)}
							style={{
								background: "none",
								border: "none",
								color: "inherit",
								cursor: "pointer",
								padding: "2px",
							}}
							aria-label="Dismiss error"
						>
							<X size={14} />
						</button>
					</div>
				</div>
			)}

			<div className="chat-split-shell" data-has-active={Boolean(activeJid)}>
				<ChatSidebar
					chats={chats}
					activeJid={activeJid}
					isLoading={isLoadingChats}
					onSelectChat={handleSelectChat}
				/>

				<div className="chat-thread-pane">
					{activeJid ? (
						<>
							<div className="chat-thread-header">
								<div
									style={{
										display: "flex",
										alignItems: "center",
										gap: "10px",
										minWidth: 0,
									}}
								>
									<SharpButton
										variant="surface"
										size="sm"
										iconOnly
										className="chat-mobile-back"
										onClick={() => setActiveJid(null)}
										title="Back to conversations"
										aria-label="Back to conversations"
									>
										<ArrowLeft size={15} />
									</SharpButton>

									<div className="chat-item__avatar">
										<img
											src={`${API_BASE_URL}/api/agents/${agent.agentId}/avatar?jid=${encodeURIComponent(activeJid)}`}
											alt="Chat avatar"
											style={{
												width: "100%",
												height: "100%",
												objectFit: "cover",
											}}
											onError={(e) => {
												e.currentTarget.style.display = "none"
												const sibling = e.currentTarget
													.nextElementSibling as HTMLElement
												if (sibling) sibling.style.display = "flex"
											}}
										/>
										<span style={{ display: "none" }}>
											<User size={16} />
										</span>
									</div>

									<div style={{ minWidth: 0 }}>
										<span
											style={{
												fontWeight: 700,
												fontSize: "14.5px",
												display: "block",
												color: "var(--color-text-main)",
											}}
										>
											{activeChat?.name || activeJid}
										</span>
										{activeChat?.name && (
											<span
												style={{
													fontFamily: "var(--font-mono)",
													fontSize: "11.5px",
													color: "var(--color-text-dim)",
												}}
											>
												{activeJid}
											</span>
										)}
									</div>
								</div>

								<div
									style={{
										display: "flex",
										alignItems: "center",
										gap: "6px",
										flexWrap: "wrap",
									}}
								>
									<SharpButton
										variant="surface"
										size="sm"
										disabled={isSummarizing}
										onClick={() => void handleSummarizeChat()}
										style={{
											borderColor: "var(--color-primary-pink)",
											color: "var(--color-primary-pink)",
										}}
										title="Summarize unread & recent messages locally via on-device LLM"
									>
										<Sparkles size={13} />
										{isSummarizing ? "Summarizing..." : "Summarize"}
									</SharpButton>

									<SharpButton
										variant="surface"
										size="sm"
										disabled={isMutatingChat}
										onClick={() =>
											handleChatModify({ pin: !activeChat?.isPinned })
										}
										style={
											activeChat?.isPinned
												? {
														borderColor: "var(--color-primary-pink)",
														color: "var(--color-primary-pink)",
													}
												: undefined
										}
										title={activeChat?.isPinned ? "Unpin chat" : "Pin chat"}
									>
										{activeChat?.isPinned ? (
											<PinOff size={13} />
										) : (
											<Pin size={13} />
										)}
										{activeChat?.isPinned ? "Unpin" : "Pin"}
									</SharpButton>

									<SharpButton
										variant="surface"
										size="sm"
										disabled={isMutatingChat}
										onClick={() =>
											handleChatModify({ archive: !activeChat?.isArchived })
										}
										style={
											activeChat?.isArchived
												? {
														borderColor: "var(--color-status-amber)",
														color: "var(--color-status-amber)",
													}
												: undefined
										}
										title={
											activeChat?.isArchived
												? "Unarchive chat"
												: "Archive chat"
										}
									>
										{activeChat?.isArchived ? (
											<ArchiveRestore size={13} />
										) : (
											<Archive size={13} />
										)}
										{activeChat?.isArchived ? "Unarchive" : "Archive"}
									</SharpButton>

									{isActiveMuted ? (
										<SharpButton
											variant="surface"
											size="sm"
											disabled={isMutatingChat}
											onClick={() => handleChatModify({ muteDurationMs: null })}
											style={{
												borderColor: "var(--color-status-green)",
												color: "var(--color-status-green)",
											}}
											title="Unmute chat"
										>
											<Volume2 size={13} /> Unmute
										</SharpButton>
									) : (
										<>
											<SharpButton
												variant="surface"
												size="sm"
												disabled={isMutatingChat}
												onClick={() =>
													handleChatModify({ muteDurationMs: EIGHT_HOURS_MS })
												}
												title="Mute chat for 8 hours"
											>
												<BellOff size={13} /> Mute 8h
											</SharpButton>
											<SharpButton
												variant="surface"
												size="sm"
												disabled={isMutatingChat}
												onClick={() =>
													handleChatModify({ muteDurationMs: SEVEN_DAYS_MS })
												}
												title="Mute chat for 7 days"
											>
												<BellOff size={13} /> 7d
											</SharpButton>
										</>
									)}

									<SharpButton
										variant="surface"
										size="sm"
										disabled={isMutatingChat}
										onClick={() =>
											handleChatModify({
												markRead: (activeChat?.unreadCount || 0) > 0,
											})
										}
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
									</SharpButton>
								</div>
							</div>

							<ChatUnreadSummaryCard
								loading={isSummarizing}
								error={summaryError}
								summary={unreadSummary}
								onDismiss={() => {
									setUnreadSummary(null)
									setSummaryError(null)
								}}
								onRetry={() => void handleSummarizeChat()}
							/>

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
						<div
							style={{
								flex: 1,
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								justifyContent: "center",
								color: "var(--color-text-muted)",
								padding: "24px",
								textAlign: "center",
								gap: "10px",
							}}
						>
							<Bot size={44} style={{ opacity: 0.35 }} />
							<p style={{ maxWidth: "420px", fontSize: "13.5px" }}>
								Select a conversation on the left or enter a new phone number to
								start messaging.
							</p>
						</div>
					)}
				</div>
			</div>
		</ModalShell>
	)
}
