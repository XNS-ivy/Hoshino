import type React from "react"
import { useState } from "react"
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
import {
	getContentText,
	getMediaField,
	getPollOptions,
	getQuotedObj,
	groupReactions,
	parseContentObject,
	QUICK_REACTIONS,
} from "./chatHelpers"

interface ChatMessageBubbleProps {
	msg: ChatMessage
	onReplyTo: (msg: ChatMessage) => void
	onReactTo?: (msg: ChatMessage, emoji: string) => void
	onStartEdit?: (msg: ChatMessage) => void
	onDeleteMessage?: (msg: ChatMessage) => void
	onTogglePin?: (msg: ChatMessage, pin: boolean) => void
}

/** Single WhatsApp message bubble with hover actions, quoted previews, media & reactions. */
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
	const pollOptions =
		msg.messageType === "poll" ? getPollOptions(msg.content) : []
	const isEdited = Boolean(contentObj.edited)
	const isDeleted = Boolean(contentObj.deleted)
	const isPinned = Boolean(contentObj.isPinned)
	const isPtt = Boolean(contentObj.ptt)
	const reactionSummary = groupReactions(contentObj)
	const mediaUrl = getMessageMediaUrl(msg.agentId, msg.id, msg.jid)

	const scrollToQuoted = (quotedId: string) => {
		const el = document.getElementById(`msg-${quotedId}`)
		if (!el) return
		el.scrollIntoView({ behavior: "smooth", block: "center" })
		el.classList.add("chat-bubble--quoted-flash")
		window.setTimeout(() => {
			el.classList.remove("chat-bubble--quoted-flash")
		}, 1200)
	}

	const bubbleToneClass = isDeleted
		? "chat-bubble--deleted"
		: msg.fromMe
			? "chat-bubble--me"
			: "chat-bubble--peer"

	return (
		<div
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => {
				setIsHovered(false)
				setShowReactBar(false)
			}}
			className={`chat-bubble-row ${msg.fromMe ? "chat-bubble-row--me" : "chat-bubble-row--peer"}`}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					gap: "8px",
					flexDirection: msg.fromMe ? "row" : "row-reverse",
				}}
			>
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
							aria-label="React with emoji"
							className="chat-action-btn"
							style={{ color: "var(--color-status-amber)" }}
						>
							<Smile size={13} />
						</button>
					)}

					<button
						type="button"
						onClick={() => onReplyTo(msg)}
						title="Reply to message"
						aria-label="Reply to message"
						className="chat-action-btn"
						style={{ color: "var(--color-primary-pink)" }}
					>
						<Reply size={13} />
					</button>

					{onTogglePin && !isDeleted && (
						<button
							type="button"
							onClick={() => onTogglePin(msg, !isPinned)}
							title={isPinned ? "Unpin message" : "Pin message"}
							aria-label={isPinned ? "Unpin message" : "Pin message"}
							className="chat-action-btn"
							style={{
								color: isPinned
									? "var(--color-status-amber)"
									: "var(--color-text-dim)",
							}}
						>
							{isPinned ? <PinOff size={13} /> : <Pin size={13} />}
						</button>
					)}

					{onStartEdit &&
						msg.fromMe &&
						msg.messageType === "text" &&
						!isDeleted && (
							<button
								type="button"
								onClick={() => onStartEdit(msg)}
								title="Edit message"
								aria-label="Edit message"
								className="chat-action-btn"
								style={{ color: "var(--color-accent-lavender)" }}
							>
								<Pencil size={12} />
							</button>
						)}

					{onDeleteMessage && msg.fromMe && !isDeleted && (
						<button
							type="button"
							onClick={() => onDeleteMessage(msg)}
							title="Delete for everyone"
							aria-label="Delete for everyone"
							className="chat-action-btn"
							style={{ color: "var(--color-status-red)" }}
						>
							<Trash2 size={12} />
						</button>
					)}

					{showReactBar && onReactTo && (
						<div
							className="chat-emoji-popover"
							style={msg.fromMe ? { right: 0 } : { left: 0 }}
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
									color: "var(--color-text-dim)",
									fontFamily: "var(--font-mono)",
									fontSize: "11px",
									padding: "0 4px",
								}}
							>
								Clear
							</button>
						</div>
					)}
				</div>

				<div id={`msg-${msg.id}`} className={`chat-bubble ${bubbleToneClass}`}>
					{!msg.fromMe && (
						<span
							style={{
								fontSize: "11.5px",
								fontWeight: 700,
								display: "block",
								marginBottom: "4px",
								color: msg.jid.endsWith("@g.us")
									? "var(--color-primary-pink)"
									: "var(--color-text-main)",
								opacity: 0.9,
							}}
						>
							{msg.pushName ||
								(msg.sender ? `+${msg.sender.split("@")[0]}` : "User")}
						</span>
					)}

					{isPinned && !isDeleted && (
						<div
							style={{
								display: "flex",
								alignItems: "center",
								gap: "4px",
								fontSize: "11px",
								fontFamily: "var(--font-mono)",
								fontWeight: 700,
								opacity: 0.85,
								marginBottom: "4px",
							}}
						>
							<Pin size={11} /> Pinned in chat
						</div>
					)}

					{quotedObj && !isDeleted && (
						<div
							onClick={() => quotedObj.id && scrollToQuoted(quotedObj.id)}
							className={`chat-quoted-box ${msg.fromMe ? "chat-quoted-box--me" : "chat-quoted-box--peer"}`}
						>
							<span
								style={{
									fontWeight: 600,
									display: "block",
									fontSize: "11px",
									opacity: 0.85,
								}}
							>
								{quotedObj.participant
									? quotedObj.participant.split("@")[0]
									: "Quoted Message"}
							</span>
							<span style={{ fontStyle: "italic", opacity: 0.9 }}>
								{quotedObj.text || "Message"}
							</span>
						</div>
					)}

					{isDeleted ? (
						<p style={{ fontSize: "13.5px", fontStyle: "italic", margin: 0 }}>
							This message was deleted
						</p>
					) : (
						<>
							{msg.messageType === "text" && (
								<p
									style={{
										fontSize: "14px",
										lineHeight: "1.45",
										margin: 0,
										wordBreak: "break-word",
										whiteSpace: "pre-wrap",
									}}
								>
									{getContentText(msg.content)}
								</p>
							)}

							{msg.messageType === "image" && (
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "6px",
									}}
								>
									{!mediaLoadError ? (
										<img
											src={mediaUrl}
											alt="Attachment"
											onError={() => setMediaLoadError(true)}
											style={{
												maxWidth: "260px",
												maxHeight: "260px",
												borderRadius: "var(--radius-callout-chip)",
												objectFit: "cover",
												display: "block",
											}}
										/>
									) : (
										<div
											style={{
												display: "flex",
												alignItems: "center",
												gap: "6px",
											}}
										>
											<ImageIcon size={20} />
											<span style={{ fontSize: "13px", fontWeight: 600 }}>
												Photo
											</span>
										</div>
									)}
									{getContentText(msg.content) && (
										<p style={{ fontSize: "13.5px", margin: 0 }}>
											{getContentText(msg.content)}
										</p>
									)}
								</div>
							)}

							{msg.messageType === "video" && (
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "6px",
									}}
								>
									{!mediaLoadError ? (
										<video
											src={mediaUrl}
											controls
											onError={() => setMediaLoadError(true)}
											style={{
												maxWidth: "260px",
												maxHeight: "240px",
												borderRadius: "var(--radius-callout-chip)",
												display: "block",
											}}
										/>
									) : (
										<div
											style={{
												display: "flex",
												alignItems: "center",
												gap: "6px",
											}}
										>
											<Video size={20} />
											<span style={{ fontSize: "13px", fontWeight: 600 }}>
												Video
											</span>
										</div>
									)}
									{getContentText(msg.content) && (
										<p style={{ fontSize: "13.5px", margin: 0 }}>
											{getContentText(msg.content)}
										</p>
									)}
								</div>
							)}

							{msg.messageType === "audio" && (
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "6px",
										minWidth: "220px",
									}}
								>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "6px",
										}}
									>
										{isPtt ? <Mic size={16} /> : <Music size={16} />}
										<span style={{ fontSize: "12.5px", fontWeight: 600 }}>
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
											borderRadius: "var(--radius-callout-chip)",
										}}
										onError={(e) => {
											e.currentTarget.style.display = "none"
											const parent = e.currentTarget.parentElement
											if (parent) {
												const fallback = parent.querySelector(
													".sticker-fallback",
												) as HTMLElement
												if (fallback) fallback.style.display = "flex"
											}
										}}
									/>
									<div
										className="sticker-fallback"
										style={{
											display: "none",
											alignItems: "center",
											gap: "8px",
										}}
									>
										<Smile
											size={22}
											color={
												msg.fromMe
													? "var(--color-on-accent)"
													: "var(--color-status-amber)"
											}
										/>
										<span style={{ fontSize: "13px", fontWeight: 600 }}>
											Sticker
										</span>
									</div>
								</div>
							)}

							{msg.messageType === "document" && (
								<div
									style={{
										display: "flex",
										alignItems: "center",
										gap: "8px",
									}}
								>
									<FileText size={22} />
									<div>
										<span
											style={{
												fontSize: "13.5px",
												fontWeight: 600,
												display: "block",
											}}
										>
											{getMediaField(msg.content, "fileName") || "Document"}
										</span>
										{getContentText(msg.content) && (
											<span style={{ fontSize: "12px", opacity: 0.8 }}>
												{getContentText(msg.content)}
											</span>
										)}
									</div>
								</div>
							)}

							{msg.messageType === "location" && (
								<div>
									<MapPin size={18} style={{ marginBottom: "4px" }} />
									<p style={{ fontSize: "13.5px", margin: 0 }}>
										Location: {getMediaField(msg.content, "degreesLatitude")},{" "}
										{getMediaField(msg.content, "degreesLongitude")}
									</p>
								</div>
							)}

							{msg.messageType === "contact" && (
								<div>
									<User size={18} style={{ marginBottom: "4px" }} />
									<p style={{ fontSize: "13.5px", margin: 0 }}>
										Contact: {getMediaField(msg.content, "displayName")}
									</p>
								</div>
							)}

							{msg.messageType === "poll" && (
								<div>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "6px",
											marginBottom: "6px",
										}}
									>
										<BarChart2 size={18} />
										<span style={{ fontSize: "14px", fontWeight: 700 }}>
											{getMediaField(msg.content, "name") ||
												getContentText(msg.content) ||
												"Poll"}
										</span>
									</div>
									{pollOptions.length > 0 && (
										<div
											style={{
												display: "flex",
												flexDirection: "column",
												gap: "4px",
												marginTop: "4px",
											}}
										>
											{pollOptions.map((opt, idx) => (
												<div
													key={`${msg.id}-opt-${idx}`}
													style={{
														fontSize: "12.5px",
														padding: "4px 8px",
														borderRadius: "var(--radius-callout-chip)",
														background: msg.fromMe
															? "rgba(0, 0, 0, 0.14)"
															: "var(--color-surface-inset)",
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
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "6px",
											marginBottom: "4px",
										}}
									>
										<Calendar size={18} />
										<span style={{ fontSize: "14px", fontWeight: 700 }}>
											{getMediaField(msg.content, "name") ||
												getContentText(msg.content) ||
												"Event"}
										</span>
									</div>
									{getMediaField(msg.content, "description") && (
										<p style={{ fontSize: "12.5px", opacity: 0.85, margin: 0 }}>
											{getMediaField(msg.content, "description")}
										</p>
									)}
								</div>
							)}

							{msg.messageType === "reaction" && (
								<p style={{ fontSize: "13.5px", margin: 0 }}>
									Reaction: {getContentText(msg.content) || "👍"}
								</p>
							)}

							{msg.messageType === "other" && (
								<p
									style={{
										fontSize: "13.5px",
										fontStyle: "italic",
										opacity: 0.85,
										margin: 0,
									}}
								>
									{getContentText(msg.content) || "System or unsupported message"}
								</p>
							)}
						</>
					)}

					<span
						style={{
							fontSize: "11px",
							fontFamily: "var(--font-mono)",
							opacity: 0.72,
							display: "block",
							textAlign: "right",
							marginTop: "6px",
						}}
					>
						{isEdited && !isDeleted ? "Edited · " : ""}
						{new Date(msg.timestamp).toLocaleTimeString([], {
							hour: "2-digit",
							minute: "2-digit",
						})}
					</span>
				</div>
			</div>

			{reactionSummary.length > 0 && !isDeleted && (
				<div
					style={{
						display: "flex",
						gap: "4px",
						flexWrap: "wrap",
						padding: "0 4px",
					}}
				>
					{reactionSummary.map((r) => (
						<button
							key={`${msg.id}-react-${r.emoji}`}
							type="button"
							onClick={() => onReactTo?.(msg, r.emoji)}
							className="chat-reaction-pill"
							style={{ cursor: onReactTo ? "pointer" : "default" }}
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
