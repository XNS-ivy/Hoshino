import React, { useEffect, useRef, useState } from "react"
import {
	BarChart2,
	FileText,
	Image as ImageIcon,
	Link2,
	MapPin,
	Mic,
	Music,
	Plus,
	Send,
	Smile,
	Square,
	Trash2,
	Upload,
	User,
	Video,
	X,
} from "lucide-react"
import type { ComposerMessageType, SendMessagePayload } from "../../types"
import {
	type EditingTarget,
	QuotedPreviewBar,
	type QuotedTarget,
} from "./QuotedPreviewBar"

interface ChatInputFooterProps {
	isSending: boolean
	quotedTarget: QuotedTarget | null
	editingTarget?: EditingTarget | null
	onCancelReply: () => void
	onCancelEdit?: () => void
	onSendMessage: (payload: Omit<SendMessagePayload, "recipient">) => Promise<void>
	onEditMessage?: (msgId: string, newText: string) => Promise<void>
}

interface AttachedFileState {
	name: string
	sizeBytes: number
	mimetype: string
	dataUrl: string
}

const MODE_ITEMS: Array<{
	mode: ComposerMessageType
	label: string
	icon: React.ReactNode
}> = [
	{ mode: "text", label: "Text", icon: null },
	{ mode: "image", label: "Image", icon: <ImageIcon size={12} /> },
	{ mode: "video", label: "Video", icon: <Video size={12} /> },
	{ mode: "document", label: "Document", icon: <FileText size={12} /> },
	{ mode: "sticker", label: "Sticker", icon: <Smile size={12} /> },
	{ mode: "audio", label: "Voice / Audio", icon: <Music size={12} /> },
	{ mode: "poll", label: "Poll", icon: <BarChart2 size={12} /> },
	{ mode: "location", label: "Location", icon: <MapPin size={12} /> },
	{ mode: "contact", label: "Contact", icon: <User size={12} /> },
]

const ACCEPT_BY_MODE: Partial<Record<ComposerMessageType, string>> = {
	image: "image/*",
	video: "video/*,image/gif,.gif",
	document: "*/*",
	sticker: "image/*,video/*,.gif,.webp",
	audio: "audio/*,.ogg,.opus,.mp3,.wav,.m4a,.webm",
}

const compactFieldStyle: React.CSSProperties = {
	padding: "8px 12px",
	background: "rgba(0, 0, 0, 0.35)",
	border: "1px solid var(--border-color)",
	borderRadius: "8px",
	color: "var(--text-main)",
	fontSize: "0.84rem",
	outline: "none",
}

function formatDuration(sec: number): string {
	const mins = Math.floor(sec / 60)
	const rem = sec % 60
	return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`
}

export const ChatInputFooter: React.FC<ChatInputFooterProps> = ({
	isSending,
	quotedTarget,
	editingTarget,
	onCancelReply,
	onCancelEdit,
	onSendMessage,
	onEditMessage,
}) => {
	const [sendMode, setSendMode] = useState<ComposerMessageType>("text")
	const [inputText, setInputText] = useState(editingTarget?.text ?? "")
	const [mediaInputSource, setMediaInputSource] = useState<"upload" | "url">("upload")
	const [mediaUrl, setMediaUrl] = useState("")
	const [fileName, setFileName] = useState("")
	const [attachedFile, setAttachedFile] = useState<AttachedFileState | null>(null)
	const [gifPlayback, setGifPlayback] = useState(false)
	const [pttVoiceNote, setPttVoiceNote] = useState(true)
	const [stickerPack, setStickerPack] = useState("")
	const [stickerAuthor, setStickerAuthor] = useState("")

	const [locLat, setLocLat] = useState("")
	const [locLng, setLocLng] = useState("")
	const [locName, setLocName] = useState("")

	const [contactName, setContactName] = useState("")
	const [contactPhone, setContactPhone] = useState("")

	const [pollQuestion, setPollQuestion] = useState("")
	const [pollOptions, setPollOptions] = useState<string[]>(["", ""])
	const [pollMultiSelect, setPollMultiSelect] = useState(false)

	const [isRecording, setIsRecording] = useState(false)
	const [recordSeconds, setRecordSeconds] = useState(0)

	const fileInputRef = useRef<HTMLInputElement>(null)
	const mediaRecorderRef = useRef<MediaRecorder | null>(null)
	const mediaStreamRef = useRef<MediaStream | null>(null)
	const recordTimerRef = useRef<number | null>(null)

	useEffect(() => {
		return () => {
			if (recordTimerRef.current !== null) {
				window.clearInterval(recordTimerRef.current)
			}
			if (mediaStreamRef.current) {
				for (const track of mediaStreamRef.current.getTracks()) {
					track.stop()
				}
			}
		}
	}, [])

	const stopRecordingCleanup = () => {
		if (recordTimerRef.current !== null) {
			window.clearInterval(recordTimerRef.current)
			recordTimerRef.current = null
		}
		if (mediaStreamRef.current) {
			for (const track of mediaStreamRef.current.getTracks()) {
				track.stop()
			}
			mediaStreamRef.current = null
		}
		mediaRecorderRef.current = null
		setIsRecording(false)
	}

	const startMicRecording = async () => {
		if (isRecording) return
		if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
			alert("Microphone recording is not supported in this browser context. You can upload an audio file instead.")
			return
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
			mediaStreamRef.current = stream
			const preferredMime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
				? "audio/webm;codecs=opus"
				: MediaRecorder.isTypeSupported("audio/ogg;codecs=opus")
					? "audio/ogg;codecs=opus"
					: ""
			const recorder = preferredMime
				? new MediaRecorder(stream, { mimeType: preferredMime })
				: new MediaRecorder(stream)
			const chunks: Blob[] = []

			recorder.ondataavailable = (ev) => {
				if (ev.data.size > 0) chunks.push(ev.data)
			}
			recorder.onstop = () => {
				const finalMime = recorder.mimeType || "audio/webm"
				const blob = new Blob(chunks, { type: finalMime })
				const reader = new FileReader()
				reader.onload = () => {
					if (typeof reader.result === "string") {
						setAttachedFile({
							name: `voice-note-${Date.now()}.${finalMime.includes("ogg") ? "ogg" : "webm"}`,
							sizeBytes: blob.size,
							mimetype: finalMime,
							dataUrl: reader.result,
						})
						setMediaInputSource("upload")
					}
				}
				reader.readAsDataURL(blob)
				stopRecordingCleanup()
			}

			mediaRecorderRef.current = recorder
			setRecordSeconds(0)
			setIsRecording(true)
			recorder.start()
			recordTimerRef.current = window.setInterval(() => {
				setRecordSeconds((prev) => prev + 1)
			}, 1000)
		} catch (err) {
			stopRecordingCleanup()
			alert(`Unable to access microphone: ${err}`)
		}
	}

	const stopMicRecording = () => {
		if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
			mediaRecorderRef.current.stop()
		} else {
			stopRecordingCleanup()
		}
	}

	const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return
		if (file.size > 24 * 1024 * 1024) {
			alert("File size exceeds 24 MB Web Console upload limit.")
			return
		}
		const reader = new FileReader()
		reader.onload = () => {
			if (typeof reader.result === "string") {
				setAttachedFile({
					name: file.name,
					sizeBytes: file.size,
					mimetype: file.type || "application/octet-stream",
					dataUrl: reader.result,
				})
				if (!fileName) setFileName(file.name)
			}
		}
		reader.readAsDataURL(file)
		e.target.value = ""
	}

	const clearMediaAttachment = () => {
		setAttachedFile(null)
		setMediaUrl("")
		setFileName("")
	}

	const resetComposerInputs = () => {
		setInputText("")
		setMediaUrl("")
		setFileName("")
		setAttachedFile(null)
		setGifPlayback(false)
		setLocLat("")
		setLocLng("")
		setLocName("")
		setContactName("")
		setContactPhone("")
		setPollQuestion("")
		setPollOptions(["", ""])
		setPollMultiSelect(false)
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()

		if (editingTarget) {
			if (!inputText.trim() || !onEditMessage) return
			await onEditMessage(editingTarget.id, inputText.trim())
			setInputText("")
			return
		}

		const payload: Omit<SendMessagePayload, "recipient"> = {
			type: sendMode,
			...(quotedTarget?.id ? { quotedMsgId: quotedTarget.id } : {}),
		}

		const isMediaMode =
			sendMode === "image" ||
			sendMode === "video" ||
			sendMode === "document" ||
			sendMode === "sticker" ||
			sendMode === "audio"

		if (sendMode === "text") {
			if (!inputText.trim()) return
			payload.text = inputText.trim()
		} else if (isMediaMode) {
			const hasBase64 = Boolean(attachedFile?.dataUrl)
			const hasUrl = Boolean(mediaUrl.trim())
			if (mediaInputSource === "upload" && !hasBase64) {
				if (!hasUrl) {
					alert("Please pick a file or switch to External URL.")
					return
				}
			}
			if (mediaInputSource === "url" && !hasUrl) {
				alert("Please enter a valid http(s) media URL.")
				return
			}
			if (hasBase64 && (mediaInputSource === "upload" || !hasUrl)) {
				payload.mediaBase64 = attachedFile!.dataUrl
				payload.mimetype = attachedFile!.mimetype
				payload.fileName = fileName.trim() || attachedFile!.name
			} else {
				payload.mediaUrl = mediaUrl.trim()
				if (fileName.trim()) payload.fileName = fileName.trim()
			}
			if (inputText.trim()) payload.text = inputText.trim()
			if (sendMode === "video" && gifPlayback) payload.gifPlayback = true
			if (sendMode === "audio") payload.ptt = pttVoiceNote
			if (sendMode === "sticker") {
				if (stickerPack.trim()) payload.packname = stickerPack.trim()
				if (stickerAuthor.trim()) payload.publisher = stickerAuthor.trim()
			}
		} else if (sendMode === "location") {
			if (!locLat || !locLng) return
			payload.location = {
				degreesLatitude: Number.parseFloat(locLat),
				degreesLongitude: Number.parseFloat(locLng),
				name: locName.trim() || undefined,
			}
		} else if (sendMode === "contact") {
			if (!contactName.trim() || !contactPhone.trim()) return
			payload.contact = {
				displayName: contactName.trim(),
				phoneNumber: contactPhone.trim(),
			}
		} else if (sendMode === "poll") {
			const cleanOptions = pollOptions.map((o) => o.trim()).filter(Boolean)
			if (!pollQuestion.trim() || cleanOptions.length < 2) {
				alert("Please enter a poll question and at least 2 options.")
				return
			}
			payload.poll = {
				name: pollQuestion.trim(),
				options: cleanOptions,
				selectableCount: pollMultiSelect ? 0 : 1,
			}
		}

		await onSendMessage(payload)
		resetComposerInputs()
		onCancelReply()
	}

	const isMediaMode =
		sendMode === "image" ||
		sendMode === "video" ||
		sendMode === "document" ||
		sendMode === "sticker" ||
		sendMode === "audio"

	return (
		<div style={{ display: "flex", flexDirection: "column" }}>
			<QuotedPreviewBar
				quotedTarget={quotedTarget}
				editingTarget={editingTarget}
				onCancelReply={onCancelReply}
				onCancelEdit={() => {
					setInputText("")
					onCancelEdit?.()
				}}
			/>

			<form
				onSubmit={handleSubmit}
				style={{
					padding: "12px 20px",
					borderTop: "1px solid var(--border-color)",
					background: "rgba(0, 0, 0, 0.28)",
					display: "flex",
					flexDirection: "column",
					gap: "10px",
				}}
			>
				{/* Mode Selector Pills (Hidden while actively editing a text message) */}
				{!editingTarget && (
					<div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
						{MODE_ITEMS.map((item) => {
							const active = sendMode === item.mode
							return (
								<button
									key={item.mode}
									type="button"
									onClick={() => {
										setSendMode(item.mode)
										setAttachedFile(null)
										setMediaUrl("")
									}}
									style={{
										fontSize: "0.73rem",
										padding: "4px 10px",
										borderRadius: "6px",
										cursor: "pointer",
										border: "1px solid var(--border-color)",
										background: active
											? "var(--primary-cyan)"
											: "rgba(255, 255, 255, 0.05)",
										color: active ? "#040914" : "var(--text-muted)",
										fontWeight: active ? 700 : 400,
										display: "flex",
										alignItems: "center",
										gap: "5px",
									}}
								>
									{item.icon} {item.label}
								</button>
							)
						})}
					</div>
				)}

				{/* Media Upload / URL Source Panel */}
				{!editingTarget && isMediaMode && (
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "8px",
							padding: "10px 12px",
							borderRadius: "10px",
							background: "rgba(255, 255, 255, 0.03)",
							border: "1px solid var(--border-color)",
						}}
					>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								flexWrap: "wrap",
								gap: "8px",
							}}
						>
							<div style={{ display: "flex", gap: "6px" }}>
								<button
									type="button"
									onClick={() => setMediaInputSource("upload")}
									style={{
										fontSize: "0.72rem",
										padding: "4px 9px",
										borderRadius: "6px",
										cursor: "pointer",
										border: "1px solid var(--border-color)",
										background:
											mediaInputSource === "upload"
												? "rgba(0, 242, 254, 0.16)"
												: "transparent",
										color:
											mediaInputSource === "upload"
												? "var(--primary-cyan)"
												: "var(--text-muted)",
										display: "flex",
										alignItems: "center",
										gap: "5px",
									}}
								>
									<Upload size={12} /> Local File
								</button>
								<button
									type="button"
									onClick={() => setMediaInputSource("url")}
									style={{
										fontSize: "0.72rem",
										padding: "4px 9px",
										borderRadius: "6px",
										cursor: "pointer",
										border: "1px solid var(--border-color)",
										background:
											mediaInputSource === "url"
												? "rgba(0, 242, 254, 0.16)"
												: "transparent",
										color:
											mediaInputSource === "url"
												? "var(--primary-cyan)"
												: "var(--text-muted)",
										display: "flex",
										alignItems: "center",
										gap: "5px",
									}}
								>
									<Link2 size={12} /> External URL
								</button>
							</div>

							<div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
								{sendMode === "video" && (
									<label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.76rem", color: "var(--text-muted)", cursor: "pointer" }}>
										<input
											type="checkbox"
											checked={gifPlayback}
											onChange={(e) => setGifPlayback(e.target.checked)}
										/>
										Loop as GIF
									</label>
								)}
								{sendMode === "audio" && (
									<label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.76rem", color: "var(--text-muted)", cursor: "pointer" }}>
										<input
											type="checkbox"
											checked={pttVoiceNote}
											onChange={(e) => setPttVoiceNote(e.target.checked)}
										/>
										Voice Note (Ogg/Opus PTT)
									</label>
								)}
							</div>
						</div>

						{mediaInputSource === "upload" ? (
							<div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
								<input
									ref={fileInputRef}
									type="file"
									accept={ACCEPT_BY_MODE[sendMode] || "*/*"}
									onChange={handleFilePicked}
									style={{ display: "none" }}
								/>
								<button
									type="button"
									className="secondary-btn"
									onClick={() => fileInputRef.current?.click()}
									style={{ padding: "7px 12px", fontSize: "0.78rem", display: "flex", alignItems: "center", gap: "6px" }}
								>
									<Upload size={14} /> Choose File
								</button>

								{sendMode === "audio" && (
									<button
										type="button"
										onClick={isRecording ? stopMicRecording : startMicRecording}
										style={{
											padding: "7px 12px",
											fontSize: "0.78rem",
											borderRadius: "8px",
											cursor: "pointer",
											border: "1px solid var(--border-color)",
											background: isRecording
												? "rgba(239, 68, 68, 0.25)"
												: "rgba(16, 185, 129, 0.16)",
											color: isRecording ? "#f87171" : "#34d399",
											display: "flex",
											alignItems: "center",
											gap: "6px",
											fontWeight: 600,
										}}
									>
										{isRecording ? (
											<>
												<Square size={13} /> Stop ({formatDuration(recordSeconds)})
											</>
										) : (
											<>
												<Mic size={14} /> Record Voice Note
											</>
										)}
									</button>
								)}

								{attachedFile ? (
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "8px",
											padding: "5px 10px",
											borderRadius: "6px",
											background: "rgba(0, 242, 254, 0.1)",
											border: "1px solid rgba(0, 242, 254, 0.25)",
											fontSize: "0.76rem",
											color: "var(--text-main)",
										}}
									>
										<span>
											{attachedFile.name} ({(attachedFile.sizeBytes / 1024).toFixed(1)} KB)
										</span>
										<button
											type="button"
											onClick={clearMediaAttachment}
											style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 0 }}
											title="Clear attachment"
										>
											<X size={13} />
										</button>
									</div>
								) : (
									<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
										{sendMode === "sticker"
											? "Pick image, GIF, or short video to convert to WebP sticker"
											: sendMode === "audio"
												? "Pick audio or record via microphone (auto-converts to Opus PTT)"
												: "Max file size 24 MB"}
									</span>
								)}
							</div>
						) : (
							<input
								type="text"
								placeholder="Direct http(s):// media URL..."
								value={mediaUrl}
								onChange={(e) => setMediaUrl(e.target.value)}
								style={{ ...compactFieldStyle, width: "100%" }}
							/>
						)}

						{sendMode === "audio" && attachedFile && (
							<audio controls src={attachedFile.dataUrl} style={{ height: "34px", width: "100%" }} />
						)}

						{sendMode === "document" && (
							<input
								type="text"
								placeholder="Document File Name (e.g. report.pdf)"
								value={fileName}
								onChange={(e) => setFileName(e.target.value)}
								style={{ ...compactFieldStyle, width: "100%" }}
							/>
						)}

						{sendMode === "sticker" && (
							<div style={{ display: "flex", gap: "8px" }}>
								<input
									type="text"
									placeholder="Pack Name (optional, default Hoshino Bot)"
									value={stickerPack}
									onChange={(e) => setStickerPack(e.target.value)}
									style={{ ...compactFieldStyle, flex: 1 }}
								/>
								<input
									type="text"
									placeholder="Author / Publisher (optional)"
									value={stickerAuthor}
									onChange={(e) => setStickerAuthor(e.target.value)}
									style={{ ...compactFieldStyle, flex: 1 }}
								/>
							</div>
						)}
					</div>
				)}

				{/* Poll Builder */}
				{!editingTarget && sendMode === "poll" && (
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "8px",
							padding: "10px 12px",
							borderRadius: "10px",
							background: "rgba(255, 255, 255, 0.03)",
							border: "1px solid var(--border-color)",
						}}
					>
						<input
							type="text"
							placeholder="Poll Question..."
							value={pollQuestion}
							onChange={(e) => setPollQuestion(e.target.value)}
							style={{ ...compactFieldStyle, width: "100%" }}
						/>
						<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
							{pollOptions.map((opt, idx) => (
								<div key={`poll-opt-input-${idx}`} style={{ display: "flex", gap: "6px" }}>
									<input
										type="text"
										placeholder={`Option ${idx + 1}`}
										value={opt}
										onChange={(e) => {
											const next = [...pollOptions]
											next[idx] = e.target.value
											setPollOptions(next)
										}}
										style={{ ...compactFieldStyle, flex: 1 }}
									/>
									{pollOptions.length > 2 && (
										<button
											type="button"
											onClick={() =>
												setPollOptions((prev) => prev.filter((_, i) => i !== idx))
											}
											style={{
												background: "rgba(239, 68, 68, 0.14)",
												border: "1px solid rgba(239, 68, 68, 0.3)",
												borderRadius: "6px",
												color: "#f87171",
												cursor: "pointer",
												padding: "0 8px",
											}}
											title="Remove option"
										>
											<Trash2 size={14} />
										</button>
									)}
								</div>
							))}
						</div>
						<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
							<label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.76rem", color: "var(--text-muted)", cursor: "pointer" }}>
								<input
									type="checkbox"
									checked={pollMultiSelect}
									onChange={(e) => setPollMultiSelect(e.target.checked)}
								/>
								Allow multiple answers
							</label>
							{pollOptions.length < 12 && (
								<button
									type="button"
									className="secondary-btn"
									onClick={() => setPollOptions((prev) => [...prev, ""])}
									style={{ padding: "5px 10px", fontSize: "0.75rem", display: "flex", alignItems: "center", gap: "4px" }}
								>
									<Plus size={12} /> Add Option
								</button>
							)}
						</div>
					</div>
				)}

				{/* Location Inputs */}
				{!editingTarget && sendMode === "location" && (
					<div style={{ display: "flex", gap: "8px" }}>
						<input
							type="number"
							step="any"
							placeholder="Latitude (e.g. -6.2088)"
							value={locLat}
							onChange={(e) => setLocLat(e.target.value)}
							style={{ ...compactFieldStyle, flex: 1 }}
						/>
						<input
							type="number"
							step="any"
							placeholder="Longitude (e.g. 106.8456)"
							value={locLng}
							onChange={(e) => setLocLng(e.target.value)}
							style={{ ...compactFieldStyle, flex: 1 }}
						/>
						<input
							type="text"
							placeholder="Location Name"
							value={locName}
							onChange={(e) => setLocName(e.target.value)}
							style={{ ...compactFieldStyle, flex: 1 }}
						/>
					</div>
				)}

				{/* Contact Inputs */}
				{!editingTarget && sendMode === "contact" && (
					<div style={{ display: "flex", gap: "8px" }}>
						<input
							type="text"
							placeholder="Display Name (e.g. Hoshino Bot)"
							value={contactName}
							onChange={(e) => setContactName(e.target.value)}
							style={{ ...compactFieldStyle, flex: 1 }}
						/>
						<input
							type="text"
							placeholder="Phone Number (62812...)"
							value={contactPhone}
							onChange={(e) => setContactPhone(e.target.value)}
							style={{ ...compactFieldStyle, flex: 1 }}
						/>
					</div>
				)}

				{/* Main Text / Caption Row & Send Button */}
				<div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
					{(sendMode === "text" ||
						sendMode === "image" ||
						sendMode === "video" ||
						sendMode === "document" ||
						Boolean(editingTarget)) && (
						<input
							type="text"
							placeholder={
								editingTarget
									? "Update message text..."
									: sendMode === "text"
										? "Type a message..."
										: "Optional caption..."
							}
							value={inputText}
							onChange={(e) => setInputText(e.target.value)}
							style={{
								flex: 1,
								padding: "11px 16px",
								background: "rgba(0, 0, 0, 0.35)",
								border: editingTarget
									? "1px solid rgba(245, 158, 11, 0.5)"
									: "1px solid var(--border-color)",
								borderRadius: "10px",
								color: "var(--text-main)",
								fontSize: "0.9rem",
								outline: "none",
							}}
						/>
					)}
					{!editingTarget &&
						sendMode !== "text" &&
						sendMode !== "image" &&
						sendMode !== "video" &&
						sendMode !== "document" && (
							<span style={{ flex: 1, fontSize: "0.8rem", color: "var(--text-muted)" }}>
								Ready to send{" "}
								<strong style={{ color: "var(--text-main)" }}>{sendMode}</strong> message
							</span>
						)}
					<button
						type="submit"
						disabled={isSending || isRecording}
						className="gradient-btn"
						style={{
							padding: "0 20px",
							height: "42px",
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontWeight: 600,
						}}
					>
						<Send size={16} />{" "}
						{isSending ? "Sending..." : editingTarget ? "Save Edit" : "Send"}
					</button>
				</div>
			</form>
		</div>
	)
}
