import type React from "react"
import { useEffect, useRef } from "react"
import type { ChatMessage } from "../../types"
import { ChatMessageBubble } from "./ChatMessageBubble"

interface ChatMessageListProps {
	messages: ChatMessage[]
	isLoading: boolean
	onReplyTo: (msg: ChatMessage) => void
	onReactTo?: (msg: ChatMessage, emoji: string) => void
	onStartEdit?: (msg: ChatMessage) => void
	onDeleteMessage?: (msg: ChatMessage) => void
	onTogglePin?: (msg: ChatMessage, pin: boolean) => void
}

/** Scrollable timeline of conversation messages with smooth bottom auto-scroll. */
export const ChatMessageList: React.FC<ChatMessageListProps> = ({
	messages,
	isLoading,
	onReplyTo,
	onReactTo,
	onStartEdit,
	onDeleteMessage,
	onTogglePin,
}) => {
	const messagesEndRef = useRef<HTMLDivElement>(null)
	const count = messages.length

	useEffect(() => {
		if (count > 0) {
			messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
		}
	}, [count])

	if (isLoading) {
		return (
			<p
				style={{
					textAlign: "center",
					color: "var(--color-text-muted)",
					fontSize: "13px",
					padding: "24px",
				}}
			>
				Loading chat history...
			</p>
		)
	}

	if (messages.length === 0) {
		return (
			<p
				style={{
					textAlign: "center",
					color: "var(--color-text-muted)",
					fontSize: "13px",
					padding: "24px",
				}}
			>
				No message history in this chat.
			</p>
		)
	}

	return (
		<div className="chat-messages-scroll">
			{messages.map((msg) => (
				<ChatMessageBubble
					key={msg.id}
					msg={msg}
					onReplyTo={onReplyTo}
					onReactTo={onReactTo}
					onStartEdit={onStartEdit}
					onDeleteMessage={onDeleteMessage}
					onTogglePin={onTogglePin}
				/>
			))}
			<div ref={messagesEndRef} />
		</div>
	)
}
