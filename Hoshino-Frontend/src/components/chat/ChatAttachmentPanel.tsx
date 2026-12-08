import type React from "react"
import { Link2, Mic, Square, Upload, X } from "lucide-react"
import type { ComposerMessageType } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { ACCEPT_BY_MODE, formatDuration } from "./chatHelpers"

export interface AttachedFileState {
	name: string
	sizeBytes: number
	mimetype: string
	dataUrl: string
}

interface ChatAttachmentPanelProps {
	sendMode: ComposerMessageType
	mediaInputSource: "upload" | "url"
	onChangeMediaInputSource: (source: "upload" | "url") => void
	mediaUrl: string
	onChangeMediaUrl: (url: string) => void
	fileName: string
	onChangeFileName: (name: string) => void
	attachedFile: AttachedFileState | null
	onClearAttachment: () => void
	fileInputRef: React.RefObject<HTMLInputElement | null>
	onFilePicked: (e: React.ChangeEvent<HTMLInputElement>) => void
	gifPlayback: boolean
	onToggleGifPlayback: (val: boolean) => void
	pttVoiceNote: boolean
	onTogglePttVoiceNote: (val: boolean) => void
	stickerPack: string
	onChangeStickerPack: (val: string) => void
	stickerAuthor: string
	onChangeStickerAuthor: (val: string) => void
	isRecording: boolean
	recordSeconds: number
	onStartMicRecording: () => void
	onStopMicRecording: () => void
}

/** Media upload/URL switcher, mic voice-note recorder, document filename, and sticker pack metadata subpanel. */
export const ChatAttachmentPanel: React.FC<ChatAttachmentPanelProps> = ({
	sendMode,
	mediaInputSource,
	onChangeMediaInputSource,
	mediaUrl,
	onChangeMediaUrl,
	fileName,
	onChangeFileName,
	attachedFile,
	onClearAttachment,
	fileInputRef,
	onFilePicked,
	gifPlayback,
	onToggleGifPlayback,
	pttVoiceNote,
	onTogglePttVoiceNote,
	stickerPack,
	onChangeStickerPack,
	stickerAuthor,
	onChangeStickerAuthor,
	isRecording,
	recordSeconds,
	onStartMicRecording,
	onStopMicRecording,
}) => {
	return (
		<div className="chat-subpanel">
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
						onClick={() => onChangeMediaInputSource("upload")}
						className={`chat-mode-pill ${mediaInputSource === "upload" ? "chat-mode-pill--active" : ""}`}
					>
						<Upload size={12} /> Local File
					</button>
					<button
						type="button"
						onClick={() => onChangeMediaInputSource("url")}
						className={`chat-mode-pill ${mediaInputSource === "url" ? "chat-mode-pill--active" : ""}`}
					>
						<Link2 size={12} /> External URL
					</button>
				</div>

				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: "12px",
						flexWrap: "wrap",
					}}
				>
					{sendMode === "video" && (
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
								checked={gifPlayback}
								onChange={(e) => onToggleGifPlayback(e.target.checked)}
							/>
							Loop as GIF
						</label>
					)}
					{sendMode === "audio" && (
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
								checked={pttVoiceNote}
								onChange={(e) => onTogglePttVoiceNote(e.target.checked)}
							/>
							Voice Note (Ogg/Opus PTT)
						</label>
					)}
				</div>
			</div>

			{mediaInputSource === "upload" ? (
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: "10px",
						flexWrap: "wrap",
					}}
				>
					<input
						ref={fileInputRef}
						type="file"
						accept={ACCEPT_BY_MODE[sendMode] || "*/*"}
						onChange={onFilePicked}
						style={{ display: "none" }}
					/>
					<SharpButton
						variant="surface"
						size="sm"
						onClick={() => fileInputRef.current?.click()}
					>
						<Upload size={14} /> Choose File
					</SharpButton>

					{sendMode === "audio" && (
						<SharpButton
							variant={isRecording ? "danger" : "surface"}
							size="sm"
							onClick={isRecording ? onStopMicRecording : onStartMicRecording}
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
						</SharpButton>
					)}

					{attachedFile ? (
						<div
							className="sharp-subcard"
							style={{
								display: "inline-flex",
								alignItems: "center",
								gap: "8px",
								fontSize: "12px",
								borderColor: "var(--color-border-glow)",
							}}
						>
							<span>
								{attachedFile.name} ({(attachedFile.sizeBytes / 1024).toFixed(1)}{" "}
								KB)
							</span>
							<button
								type="button"
								onClick={onClearAttachment}
								style={{
									background: "none",
									border: "none",
									color: "var(--color-text-muted)",
									cursor: "pointer",
									padding: 0,
									display: "flex",
								}}
								title="Clear attachment"
							>
								<X size={13} />
							</button>
						</div>
					) : (
						<span style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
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
					className="sharp-input"
					placeholder="Direct http(s):// media URL..."
					value={mediaUrl}
					onChange={(e) => onChangeMediaUrl(e.target.value)}
				/>
			)}

			{sendMode === "audio" && attachedFile && (
				<audio
					controls
					src={attachedFile.dataUrl}
					style={{ height: "34px", width: "100%" }}
				/>
			)}

			{sendMode === "document" && (
				<input
					type="text"
					className="sharp-input"
					placeholder="Document File Name (e.g. report.pdf)"
					value={fileName}
					onChange={(e) => onChangeFileName(e.target.value)}
				/>
			)}

			{sendMode === "sticker" && (
				<div className="modal-form-grid-2">
					<input
						type="text"
						className="sharp-input"
						placeholder="Pack Name (optional, default Hoshino Bot)"
						value={stickerPack}
						onChange={(e) => onChangeStickerPack(e.target.value)}
					/>
					<input
						type="text"
						className="sharp-input"
						placeholder="Author / Publisher (optional)"
						value={stickerAuthor}
						onChange={(e) => onChangeStickerAuthor(e.target.value)}
					/>
				</div>
			)}
		</div>
	)
}
