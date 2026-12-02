import React, { useState } from "react"
import {
	BarChart2,
	Calendar,
	FileText,
	Image as ImageIcon,
	MapPin,
	Mic,
	Music,
	Pencil,
	Pin,
	PinOff,
	Reply,
	Smile,
	Trash2,
	User,
	Video,
} from "lucide-react"
import { getMessageMediaUrl } from "../../services/api"
import type { ChatMessage } from "../../types"

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"]

const parseContentObject = (content: unknown): Record<string, unknown> => {
	if (!content) return {}
	if (typeof content === "string") {
		try {
			const parsed = JSON.parse(content)
			return parsed && typeof parsed === "object"
				? (parsed as Record<string, unknown>)
				: {}
		} catch {
			return {}
		}
	}
	if (typeof content === "object" && content !== null) {
		return content as Record<string, unknown>
	}
	return {}
}

const getContentText = (content: unknown): string => {
	if (!content) return ""
	if (typeof content === "string") {
		const parsed = parseContentObject(content)
		if (Object.keys(parsed).length > 0) {
			return String(parsed.text || parsed.caption || parsed.name || "")
		}
		return content
	}
	const obj = parseContentObject(content)
	return String(obj.text || obj.caption || obj.name || "")
}

const getMediaField = (content: unknown, field: string): string => {
	const obj = parseContentObject(content)
	return String(obj[field] || "")
}

const getPollOptions = (content: unknown): string[] => {
	const obj = parseContentObject(content)
	if (!Array.isArray(obj.options)) return []
	return obj.options.map((item) => String(item || "")).filter(Boolean)
}

const getQuotedObj = (
	content: unknown,
): { id?: string; text?: string; participant?: string } | null => {
	const obj = parseContentObject(content)
	if (obj.quoted && typeof obj.quoted === "object") {
		return obj.quoted as { id?: string; text?: string; participant?: string }
	}
	return null
}

const groupReactions = (
	contentObj: Record<string, unknown>,
): Array<{ emoji: string; count: number }> => {
	const raw = contentObj.reactions
	if (!raw || typeof raw !== "object" || Array.isArray(raw)) return []
	const counts = new Map<string, number>()
	for (const val of Object.values(raw as Record<string, unknown>)) {
		if (typeof val === "string" && val) {
			counts.set(val, (counts.get(val) || 0) + 1)
		}
	}
	return Array.from(counts.entries()).map(([emoji, count]) => ({ emoji, count }))
}

interface ChatMessageBubbleProps {
	msg: ChatMessage
	onReplyTo: (msg: ChatMessage) => void
	onReactTo?: (msg: ChatMessage, emoji: string) => void
	onStartEdit?: (msg: ChatMessage) => void
	onDeleteMessage?: (msg: ChatMessage) => void
	onTogglePin?: (msg: ChatMessage, pin: boolean) => void
}

const actionBtnStyle: React.CSSProperties = {
	background: "rgba(15, 23, 42, 0.9)",
	border: "1px solid var(--border-color)",
	borderRadius: "50%",
	width: "26px",
	height: "26px",
	display: "flex",
	alignItems: "center",
	justifyContent: "center",
	cursor: "pointer",
	flexShrink: 0,
	boxShadow: "0 2px 8px rgba(0, 0, 0, 0.4)",
}

export const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({
	msg,
	onReplyTo,
	onReactTo,
	onStartEdit,
	onDeleteMessage,
	onTogglePin,
}) => {
	const [isHovered, setIsHovered] = useState(false)
	const [showReactBar, setShowReactBar] = useState(false)
	const [mediaLoadError, setMediaLoadError] = useState(false)

	const quotedObj = getQuotedObj(msg.content)
	const contentObj = parseContentObject(msg.content)
	const pollOptions = msg.messageType === "poll" ? getPollOptions(msg.content) : []
	const isEdited = Boolean(contentObj.edited)
	const isDeleted = Boolean(contentObj.deleted)
	const isPinned = Boolean(contentObj.isPinned)
	const isPtt = Boolean(contentObj.ptt)
	const reactionSummary = groupReactions(contentObj)
	const mediaUrl = getMessageMediaUrl(msg.agentId, msg.id, msg.jid)

	const scrollToQuoted = (quotedId: string) => {
		const el = document.getElementById(`msg-${quotedId}`)
		if (el) {
			el.scrollIntoView({ behavior: "smooth", block: "center" })
			el.style.transition = "background 0.3s ease"
			const origBg = el.style.background
			el.style.background = "rgba(0, 242, 254, 0.3)"
			setTimeout(() => {
				el.style.background = origBg
			}, 1200)
		}
	}

	return (
		<div
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => {
				setIsHovered(false)
				setShowReactBar(false)
			}}
			style={{
				alignSelf: msg.fromMe ? "flex-end" : "flex-start",
				maxWidth: "78%",
				display: "flex",
				flexDirection: "column",
				alignItems: msg.fromMe ? "flex-end" : "flex-start",
				gap: "4px",
			}}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "8px",
					flexDirection: msg.fromMe ? "row" : "row-reverse",
				}}
			>
				{/* Hover Action Toolbar */}
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: "4px",
						opacity: isHovered || showReactBar ? 1 : 0,
						pointerEvents: isHovered || showReactBar ? "auto" : "none",
						transition: "opacity 0.15s ease",
						position: "relative",
					}}
				>
					{onReactTo && !isDeleted && (
						<button
							type="button"
							onClick={() => setShowReactBar((prev) => !prev)}
							title="React with emoji"
							style={{ ...actionBtnStyle, color: "#fbbf24" }}
						>
							<Smile size={13} />
						</button>
					)}

					<button
						type="button"
						onClick={() => onReplyTo(msg)}
						title="Reply to message"
						style={{ ...actionBtnStyle, color: "#38bdf8" }}
					>
						<Reply size={13} />
					</button>

					{onTogglePin && !isDeleted && (
						<button
							type="button"
							onClick={() => onTogglePin(msg, !isPinned)}
							title={isPinned ? "Unpin message" : "Pin message"}
							style={{ ...actionBtnStyle, color: isPinned ? "#f59e0b" : "#94a3b8" }}
						>
							{isPinned ? <PinOff size={13} /> : <Pin size={13} />}
						</button>
					)}

					{onStartEdit && msg.fromMe && msg.messageType === "text" && !isDeleted && (
						<button
							type="button"
							onClick={() => onStartEdit(msg)}
							title="Edit message"
							style={{ ...actionBtnStyle, color: "#a78bfa" }}
						>
							<Pencil size={12} />
						</button>
					)}

					{onDeleteMessage && msg.fromMe && !isDeleted && (
						<button
							type="button"
							onClick={() => onDeleteMessage(msg)}
							title="Delete for everyone"
							style={{ ...actionBtnStyle, color: "#f87171" }}
						>
							<Trash2 size={12} />
						</button>
					)}

					{/* Floating Quick Emoji Bar */}
					{showReactBar && onReactTo && (
						<div
							style={{
								position: "absolute",
								bottom: "32px",
								...(msg.fromMe ? { right: 0 } : { left: 0 }),
								display: "flex",
								gap: "4px",
								padding: "5px 8px",
								borderRadius: "999px",
								background: "rgba(15, 20, 32, 0.96)",
								border: "1px solid var(--border-color)",
								boxShadow: "0 6px 20px rgba(0, 0, 0, 0.55)",
								zIndex: 20,
							}}
						>
							{QUICK_REACTIONS.map((emoji) => (
								<button
									key={emoji}
									type="button"
									onClick={() => {
										onReactTo(msg, emoji)
										setShowReactBar(false)
									}}
									style={{
										background: "none",
										border: "none",
										cursor: "pointer",
										fontSize: "0.95rem",
										padding: "2px 4px",
									}}
								>
									{emoji}
								</button>
							))}
							<button
								type="button"
								onClick={() => {
									onReactTo(msg, "")
									setShowReactBar(false)
								}}
								title="Remove my reaction"
								style={{
									background: "none",
									border: "none",
									cursor: "pointer",
									color: "var(--text-muted)",
									fontSize: "0.7rem",
									padding: "0 4px",
								}}
							>
								Clear
							</button>
						</div>
					)}
				</div>

				{/* Main Message Bubble */}
				<div
					id={`msg-${msg.id}`}
					style={{
						padding: "12px 16px",
						borderRadius: msg.fromMe ? "16px 16px 4px 16px" : "16px 16px 16px 4px",
						background: isDeleted
							? "rgba(255, 255, 255, 0.04)"
							: msg.fromMe
								? "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)"
								: "rgba(255, 255, 255, 0.08)",
						color: isDeleted
							? "var(--text-muted)"
							: msg.fromMe
								? "#040914"
								: "var(--text-main)",
						border:
							isDeleted || !msg.fromMe
								? "1px solid var(--border-color)"
								: "none",
						boxShadow:
							!isDeleted && msg.fromMe
								? "0 4px 15px rgba(0, 242, 254, 0.2)"
								: "none",
						transition: "background 0.2s ease",
					}}
				>
					{!msg.fromMe && (
						<span style={{ fontSize: "0.72rem", fontWeight: 700, display: "block", marginBottom: "4px", color: msg.jid.endsWith("@g.us") ? "var(--primary-cyan)" : "inherit", opacity: 0.9 }}>
							{msg.pushName || (msg.sender ? `+${msg.sender.split("@")[0]}` : "User")}
						</span>
					)}

					{isPinned && !isDeleted && (
						<div style={{ display: "flex", alignItems: "center", gap: "4px", fontSize: "0.68rem", fontWeight: 700, opacity: 0.78, marginBottom: "4px" }}>
							<Pin size={11} /> Pinned in chat
						</div>
					)}

					{/* Quoted Message Render Box */}
					{quotedObj && !isDeleted && (
						<div
							onClick={() => quotedObj.id && scrollToQuoted(quotedObj.id)}
							style={{
								background: msg.fromMe ? "rgba(0, 0, 0, 0.15)" : "rgba(0, 242, 254, 0.1)",
								borderLeft: "3px solid " + (msg.fromMe ? "#040914" : "var(--primary-cyan)"),
								borderRadius: "6px",
								padding: "6px 10px",
								marginBottom: "8px",
								cursor: "pointer",
								fontSize: "0.78rem",
							}}
						>
							<span style={{ fontWeight: 600, display: "block", fontSize: "0.72rem", opacity: 0.85 }}>
								{quotedObj.participant ? quotedObj.participant.split("@")[0] : "Quoted Message"}
							</span>
							<span style={{ fontStyle: "italic", opacity: 0.9 }}>
								{quotedObj.text || "Message"}
							</span>
						</div>
					)}

					{/* Revoked / Deleted Placeholder */}
					{isDeleted ? (
						<p style={{ fontSize: "0.85rem", fontStyle: "italic", margin: 0 }}>
							This message was deleted
						</p>
					) : (
						<>
							{msg.messageType === "text" && (
								<p style={{ fontSize: "0.9rem", lineHeight: "1.4", margin: 0, wordBreak: "break-word", whiteSpace: "pre-wrap" }}>
									{getContentText(msg.content)}
								</p>
							)}

							{msg.messageType === "image" && (
								<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
									{!mediaLoadError ? (
										<img
											src={mediaUrl}
											alt="Attachment"
											onError={() => setMediaLoadError(true)}
											style={{
												maxWidth: "260px",
												maxHeight: "260px",
												borderRadius: "10px",
												objectFit: "cover",
												display: "block",
											}}
										/>
									) : (
										<div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
											<ImageIcon size={20} />
											<span style={{ fontSize: "0.84rem", fontWeight: 600 }}>Photo</span>
										</div>
									)}
									{getContentText(msg.content) && (
										<p style={{ fontSize: "0.85rem", margin: 0 }}>
											{getContentText(msg.content)}
										</p>
									)}
								</div>
							)}

							{msg.messageType === "video" && (
								<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
									{!mediaLoadError ? (
										<video
											src={mediaUrl}
											controls
											onError={() => setMediaLoadError(true)}
											style={{
												maxWidth: "260px",
												maxHeight: "240px",
												borderRadius: "10px",
												display: "block",
											}}
										/>
									) : (
										<div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
											<Video size={20} />
											<span style={{ fontSize: "0.84rem", fontWeight: 600 }}>Video</span>
										</div>
									)}
									{getContentText(msg.content) && (
										<p style={{ fontSize: "0.85rem", margin: 0 }}>
											{getContentText(msg.content)}
										</p>
									)}
								</div>
							)}

							{msg.messageType === "audio" && (
								<div style={{ display: "flex", flexDirection: "column", gap: "6px", minWidth: "220px" }}>
									<div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
										{isPtt ? <Mic size={16} /> : <Music size={16} />}
										<span style={{ fontSize: "0.8rem", fontWeight: 600 }}>
											{isPtt ? "Voice Note" : "Audio Track"}
										</span>
									</div>
									{!mediaLoadError && (
										<audio
											controls
											src={mediaUrl}
											onError={() => setMediaLoadError(true)}
											style={{ width: "230px", height: "34px" }}
										/>
									)}
								</div>
							)}

							{msg.messageType === "sticker" && (
								<div style={{ padding: "4px" }}>
									<img
										src={(msg.content?.mediaData as string) || mediaUrl}
										alt="Sticker"
										style={{
											width: "140px",
											height: "140px",
											objectFit: "contain",
											display: "block",
											borderRadius: "8px",
										}}
										onError={(e) => {
											e.currentTarget.style.display = "none"
											const parent = e.currentTarget.parentElement
											if (parent) {
												const fallback = parent.querySelector(".sticker-fallback") as HTMLElement
												if (fallback) fallback.style.display = "flex"
											}
										}}
									/>
									<div className="sticker-fallback" style={{ display: "none", alignItems: "center", gap: "8px" }}>
										<Smile size={24} color={msg.fromMe ? "#040914" : "#f59e0b"} />
										<span style={{ fontSize: "0.85rem", fontWeight: 600 }}>Sticker</span>
									</div>
								</div>
							)}

							{msg.messageType === "document" && (
								<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
									<FileText size={22} />
									<div>
										<span style={{ fontSize: "0.85rem", fontWeight: 600, display: "block" }}>
											{getMediaField(msg.content, "fileName") || "Document"}
										</span>
										{getContentText(msg.content) && (
											<span style={{ fontSize: "0.75rem", opacity: 0.8 }}>
												{getContentText(msg.content)}
											</span>
										)}
									</div>
								</div>
							)}

							{msg.messageType === "location" && (
								<div>
									<MapPin size={20} style={{ marginBottom: "4px" }} />
									<p style={{ fontSize: "0.85rem", margin: 0 }}>
										Location: {getMediaField(msg.content, "degreesLatitude")},{" "}
										{getMediaField(msg.content, "degreesLongitude")}
									</p>
								</div>
							)}

							{msg.messageType === "contact" && (
								<div>
									<User size={20} style={{ marginBottom: "4px" }} />
									<p style={{ fontSize: "0.85rem", margin: 0 }}>
										Contact: {getMediaField(msg.content, "displayName")}
									</p>
								</div>
							)}

							{msg.messageType === "poll" && (
								<div>
									<div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "6px" }}>
										<BarChart2 size={18} />
										<span style={{ fontSize: "0.9rem", fontWeight: 700 }}>
											{getMediaField(msg.content, "name") || getContentText(msg.content) || "Poll"}
										</span>
									</div>
									{pollOptions.length > 0 && (
										<div style={{ display: "flex", flexDirection: "column", gap: "4px", marginTop: "4px" }}>
											{pollOptions.map((opt, idx) => (
												<div
													key={`${msg.id}-opt-${idx}`}
													style={{
														fontSize: "0.8rem",
														padding: "4px 8px",
														borderRadius: "6px",
														background: msg.fromMe ? "rgba(0, 0, 0, 0.12)" : "rgba(255, 255, 255, 0.06)",
													}}
												>
													• {opt}
												</div>
											))}
										</div>
									)}
								</div>
							)}

							{msg.messageType === "event" && (
								<div>
									<div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
										<Calendar size={18} />
										<span style={{ fontSize: "0.9rem", fontWeight: 700 }}>
											{getMediaField(msg.content, "name") || getContentText(msg.content) || "Event"}
										</span>
									</div>
									{getMediaField(msg.content, "description") && (
										<p style={{ fontSize: "0.8rem", opacity: 0.85, margin: 0 }}>
											{getMediaField(msg.content, "description")}
										</p>
									)}
								</div>
							)}

							{msg.messageType === "reaction" && (
								<p style={{ fontSize: "0.85rem", margin: 0 }}>
									Reaction: {getContentText(msg.content) || "👍"}
								</p>
							)}

							{msg.messageType === "other" && (
								<p style={{ fontSize: "0.85rem", fontStyle: "italic", opacity: 0.85, margin: 0 }}>
									{getContentText(msg.content) || "System or unsupported message"}
								</p>
							)}
						</>
					)}

					<span style={{ fontSize: "0.68rem", opacity: 0.65, display: "block", textAlign: "right", marginTop: "6px" }}>
						{isEdited && !isDeleted ? "Edited · " : ""}
						{new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
					</span>
				</div>
			</div>

			{/* Attached Reaction Summary Pills */}
			{reactionSummary.length > 0 && !isDeleted && (
				<div style={{ display: "flex", gap: "4px", flexWrap: "wrap", padding: "0 4px" }}>
					{reactionSummary.map((r) => (
						<button
							key={`${msg.id}-react-${r.emoji}`}
							type="button"
							onClick={() => onReactTo?.(msg, r.emoji)}
							style={{
								background: "rgba(15, 20, 32, 0.9)",
								border: "1px solid var(--border-color)",
								borderRadius: "999px",
								padding: "2px 8px",
								fontSize: "0.75rem",
								color: "var(--text-main)",
								cursor: onReactTo ? "pointer" : "default",
								display: "flex",
								alignItems: "center",
								gap: "4px",
							}}
						>
							<span>{r.emoji}</span>
							{r.count > 1 && <span style={{ opacity: 0.75 }}>{r.count}</span>}
						</button>
					))}
				</div>
			)}
		</div>
	)
}
