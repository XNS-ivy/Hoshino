import type React from "react"
import { useEffect, useRef, useState } from "react"
import {
	AlertCircle,
	BarChart2,
	FileText,
	Image as ImageIcon,
	MapPin,
	Music,
	Plus,
	Send,
	Smile,
	Trash2,
	User,
	Video,
	X,
} from "lucide-react"
import type { ComposerMessageType, SendMessagePayload } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import {
	type AttachedFileState,
	ChatAttachmentPanel,
} from "./ChatAttachmentPanel"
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
	onSendMessage: (
		payload: Omit<SendMessagePayload, "recipient">,
	) => Promise<void>
	onEditMessage?: (msgId: string, newText: string) => Promise<void>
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

/** Bottom multi-mode composer supporting text, media upload/URL, voice note PTT, poll, location & contact. */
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
	const [composerError, setComposerError] = useState<string | null>(null)
	const [mediaInputSource, setMediaInputSource] = useState<"upload" | "url">(
		"upload",
	)
	const [mediaUrl, setMediaUrl] = useState("")
	const [fileName, setFileName] = useState("")
	const [attachedFile, setAttachedFile] = useState<AttachedFileState | null>(
		null,
	)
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
		setComposerError(null)
		if (
			!navigator.mediaDevices?.getUserMedia ||
			typeof MediaRecorder === "undefined"
		) {
			setComposerError(
				"Microphone recording is not supported in this browser context. You can upload an audio file instead.",
			)
			return
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
			mediaStreamRef.current = stream
			const preferredMime = MediaRecorder.isTypeSupported(
				"audio/webm;codecs=opus",
			)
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
			setComposerError(`Unable to access microphone: ${err}`)
		}
	}

	const stopMicRecording = () => {
		if (
			mediaRecorderRef.current &&
			mediaRecorderRef.current.state !== "inactive"
		) {
			mediaRecorderRef.current.stop()
		} else {
			stopRecordingCleanup()
		}
	}

	const handleFilePicked = (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		if (!file) return
		setComposerError(null)
		if (file.size > 24 * 1024 * 1024) {
			setComposerError("File size exceeds 24 MB Web Console upload limit.")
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
		setComposerError(null)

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
			if (mediaInputSource === "upload" && !hasBase64 && !hasUrl) {
				setComposerError("Please pick a file or switch to External URL.")
				return
			}
			if (mediaInputSource === "url" && !hasUrl) {
				setComposerError("Please enter a valid http(s) media URL.")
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
				setComposerError(
					"Please enter a poll question and at least 2 options.",
				)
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

			<form onSubmit={handleSubmit} className="chat-composer">
				{composerError && (
					<div
						className="modal-alert modal-alert--error"
						style={{ justifyContent: "space-between", alignItems: "center" }}
					>
						<span style={{ display: "flex", alignItems: "center", gap: "8px" }}>
							<AlertCircle size={15} /> {composerError}
						</span>
						<button
							type="button"
							onClick={() => setComposerError(null)}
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
				)}

				{!editingTarget && (
					<div className="chat-mode-strip">
						{MODE_ITEMS.map((item) => (
							<button
								key={item.mode}
								type="button"
								onClick={() => {
									setComposerError(null)
									setSendMode(item.mode)
									setAttachedFile(null)
									setMediaUrl("")
								}}
								className={`chat-mode-pill ${sendMode === item.mode ? "chat-mode-pill--active" : ""}`}
							>
								{item.icon} {item.label}
							</button>
						))}
					</div>
				)}

				{!editingTarget && isMediaMode && (
					<ChatAttachmentPanel
						sendMode={sendMode}
						mediaInputSource={mediaInputSource}
						onChangeMediaInputSource={setMediaInputSource}
						mediaUrl={mediaUrl}
						onChangeMediaUrl={setMediaUrl}
						fileName={fileName}
						onChangeFileName={setFileName}
						attachedFile={attachedFile}
						onClearAttachment={clearMediaAttachment}
						fileInputRef={fileInputRef}
						onFilePicked={handleFilePicked}
						gifPlayback={gifPlayback}
						onToggleGifPlayback={setGifPlayback}
						pttVoiceNote={pttVoiceNote}
						onTogglePttVoiceNote={setPttVoiceNote}
						stickerPack={stickerPack}
						onChangeStickerPack={setStickerPack}
						stickerAuthor={stickerAuthor}
						onChangeStickerAuthor={setStickerAuthor}
						isRecording={isRecording}
						recordSeconds={recordSeconds}
						onStartMicRecording={() => void startMicRecording()}
						onStopMicRecording={stopMicRecording}
					/>
				)}

				{!editingTarget && sendMode === "poll" && (
					<div className="chat-subpanel">
						<input
							type="text"
							className="sharp-input"
							placeholder="Poll Question..."
							value={pollQuestion}
							onChange={(e) => setPollQuestion(e.target.value)}
						/>
						<div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
							{pollOptions.map((opt, idx) => (
								<div
									key={`poll-opt-input-${idx}`}
									style={{ display: "flex", gap: "6px" }}
								>
									<input
										type="text"
										className="sharp-input"
										placeholder={`Option ${idx + 1}`}
										value={opt}
										onChange={(e) => {
											const next = [...pollOptions]
											next[idx] = e.target.value
											setPollOptions(next)
										}}
									/>
									{pollOptions.length > 2 && (
										<SharpButton
											variant="danger"
											size="sm"
											iconOnly
											onClick={() =>
												setPollOptions((prev) =>
													prev.filter((_, i) => i !== idx),
												)
											}
											title="Remove option"
										>
											<Trash2 size={14} />
										</SharpButton>
									)}
								</div>
							))}
						</div>
						<div
							style={{
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
							}}
						>
							<label
								style={{
									display: "flex",
									alignItems: "center",
									gap: "6px",
									fontSize: "12px",
									color: "var(--color-text-muted)",
									cursor: "pointer",
								}}
							>
								<input
									type="checkbox"
									checked={pollMultiSelect}
									onChange={(e) => setPollMultiSelect(e.target.checked)}
								/>
								Allow multiple answers
							</label>
							{pollOptions.length < 12 && (
								<SharpButton
									variant="surface"
									size="sm"
									onClick={() => setPollOptions((prev) => [...prev, ""])}
								>
									<Plus size={12} /> Add Option
								</SharpButton>
							)}
						</div>
					</div>
				)}

				{!editingTarget && sendMode === "location" && (
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
							gap: "8px",
						}}
					>
						<input
							type="number"
							step="any"
							className="sharp-input"
							placeholder="Latitude (e.g. -6.2088)"
							value={locLat}
							onChange={(e) => setLocLat(e.target.value)}
						/>
						<input
							type="number"
							step="any"
							className="sharp-input"
							placeholder="Longitude (e.g. 106.8456)"
							value={locLng}
							onChange={(e) => setLocLng(e.target.value)}
						/>
						<input
							type="text"
							className="sharp-input"
							placeholder="Location Name"
							value={locName}
							onChange={(e) => setLocName(e.target.value)}
						/>
					</div>
				)}

				{!editingTarget && sendMode === "contact" && (
					<div className="modal-form-grid-2">
						<input
							type="text"
							className="sharp-input"
							placeholder="Display Name (e.g. Hoshino Bot)"
							value={contactName}
							onChange={(e) => setContactName(e.target.value)}
						/>
						<input
							type="text"
							className="sharp-input"
							placeholder="Phone Number (62812...)"
							value={contactPhone}
							onChange={(e) => setContactPhone(e.target.value)}
						/>
					</div>
				)}

				<div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
					{sendMode === "text" ||
					sendMode === "image" ||
					sendMode === "video" ||
					sendMode === "document" ||
					Boolean(editingTarget) ? (
						<input
							type="text"
							className="sharp-input"
							style={{
								padding: "10px 14px",
								fontSize: "14px",
								borderColor: editingTarget
									? "var(--color-status-amber)"
									: undefined,
							}}
							placeholder={
								editingTarget
									? "Update message text..."
									: sendMode === "text"
										? "Type a message..."
										: "Optional caption..."
							}
							value={inputText}
							onChange={(e) => setInputText(e.target.value)}
						/>
					) : (
						<span
							style={{
								flex: 1,
								fontSize: "13px",
								color: "var(--color-text-muted)",
							}}
						>
							Ready to send{" "}
							<strong style={{ color: "var(--color-text-main)" }}>
								{sendMode}
							</strong>{" "}
							message
						</span>
					)}
					<SharpButton
						type="submit"
						variant="primary"
						disabled={isSending || isRecording}
					>
						<Send size={15} />{" "}
						{isSending ? "Sending..." : editingTarget ? "Save Edit" : "Send"}
					</SharpButton>
				</div>
			</form>
		</div>
	)
}
