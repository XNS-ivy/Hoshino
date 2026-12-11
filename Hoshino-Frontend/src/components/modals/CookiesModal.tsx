import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
	AlertTriangle,
	Check,
	Edit3,
	FileText,
	Plus,
	RefreshCw,
	Save,
	ShieldCheck,
	Trash2,
	Upload,
} from "lucide-react"
import {
	createCookieFile,
	deleteCookieFile,
	fetchCookieDetail,
	fetchCookies,
	updateCookieFile,
} from "../../services/api"
import type { CookieSummary } from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import { SharpTag } from "../ui/SharpTag"

interface CookiesModalProps {
	isOpen: boolean
	onClose: () => void
	onCountChanged?: (count: number) => void
}

const PLATFORM_PRESETS = [
	"instagram",
	"youtube",
	"facebook",
	"twitter",
	"tiktok",
]

function normalizePreviewSlug(input: string): string {
	return input
		.trim()
		.toLowerCase()
		.replace(/-cookie\.txt$/i, "")
		.replace(/\.txt$/i, "")
		.replace(/[^a-z0-9_-]/g, "")
}

function inferPlatformFromFilename(fileName: string): string {
	const lower = fileName.trim().toLowerCase()
	if (lower.includes("instagram")) return "instagram"
	if (lower.includes("youtube")) return "youtube"
	if (lower.includes("facebook")) return "facebook"
	if (
		lower.includes("twitter") ||
		lower.startsWith("x-") ||
		lower.startsWith("x.")
	) {
		return "twitter"
	}
	if (lower.includes("tiktok")) return "tiktok"
	return normalizePreviewSlug(lower.replace(/\.json$/i, ""))
}

function formatBytes(bytes: number): string {
	if (bytes < 1024) return `${bytes} B`
	if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
	return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/** Modal managing Netscape cookies.txt / JSON credential files hot-loaded by yt-dlp downloaders. */
export const CookiesModal: React.FC<CookiesModalProps> = ({
	isOpen,
	onClose,
	onCountChanged,
}) => {
	const [cookies, setCookies] = useState<CookieSummary[]>([])
	const [isLoading, setIsLoading] = useState(false)
	const [isSaving, setIsSaving] = useState(false)
	const [editingPlatform, setEditingPlatform] = useState<string | null>(null)
	const [platformInput, setPlatformInput] = useState("instagram")
	const [contentInput, setContentInput] = useState("")
	const [confirmDeletePlatform, setConfirmDeletePlatform] = useState<
		string | null
	>(null)
	const [toast, setToast] = useState<{
		type: "success" | "error"
		message: string
	} | null>(null)
	const fileInputRef = useRef<HTMLInputElement | null>(null)

	const showToast = useCallback((type: "success" | "error", message: string) => {
		setToast({ type, message })
		window.setTimeout(() => setToast(null), 4500)
	}, [])

	const loadCookies = useCallback(async () => {
		setIsLoading(true)
		try {
			const list = await fetchCookies()
			setCookies(list)
			onCountChanged?.(list.length)
		} catch (err) {
			showToast(
				"error",
				err instanceof Error ? err.message : "Failed to load cookie files",
			)
		} finally {
			setIsLoading(false)
		}
	}, [onCountChanged, showToast])

	useEffect(() => {
		if (!isOpen) return
		let cancelled = false
		fetchCookies()
			.then((list) => {
				if (cancelled) return
				setCookies(list)
				onCountChanged?.(list.length)
			})
			.catch((err) => {
				if (cancelled) return
				showToast(
					"error",
					err instanceof Error ? err.message : "Failed to load cookie files",
				)
			})
		return () => {
			cancelled = true
		}
	}, [isOpen, onCountChanged, showToast])

	if (!isOpen) return null

	const previewSlug = normalizePreviewSlug(platformInput)
	const previewFileName = previewSlug
		? `${previewSlug}-cookie.txt`
		: "*-cookie.txt"

	const handleResetForm = () => {
		setEditingPlatform(null)
		setPlatformInput("instagram")
		setContentInput("")
	}

	const handleSelectEdit = async (platform: string) => {
		try {
			setIsLoading(true)
			const detail = await fetchCookieDetail(platform)
			setEditingPlatform(detail.platform)
			setPlatformInput(detail.platform)
			setContentInput(detail.content)
			setConfirmDeletePlatform(null)
		} catch (err) {
			showToast(
				"error",
				err instanceof Error ? err.message : "Failed to load cookie content",
			)
		} finally {
			setIsLoading(false)
		}
	}

	const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0]
		e.target.value = ""
		if (!file) return

		try {
			const text = await file.text()
			setContentInput(text)
			if (!editingPlatform) {
				const inferred = inferPlatformFromFilename(file.name)
				if (inferred) {
					setPlatformInput(inferred)
				}
			}
			showToast(
				"success",
				`Loaded ${file.name} into editor. Review and save.`,
			)
		} catch {
			showToast("error", "Failed to read selected file.")
		}
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!previewSlug) {
			showToast(
				"error",
				"Enter a valid platform name (e.g. instagram, youtube).",
			)
			return
		}
		if (!contentInput.trim()) {
			showToast(
				"error",
				"Paste Netscape cookies.txt or JSON cookie content first.",
			)
			return
		}

		setIsSaving(true)
		try {
			if (editingPlatform) {
				const updated = await updateCookieFile(editingPlatform, {
					content: contentInput,
					newPlatform:
						previewSlug !== editingPlatform ? previewSlug : undefined,
				})
				showToast(
					"success",
					`Updated ${updated.fileName} (${updated.cookieCount} cookies)`,
				)
				setEditingPlatform(updated.platform)
				setPlatformInput(updated.platform)
				setContentInput(updated.content)
			} else {
				const alreadyExists = cookies.some((c) => c.platform === previewSlug)
				const created = await createCookieFile({
					platform: previewSlug,
					content: contentInput,
					overwrite: alreadyExists,
				})
				showToast(
					"success",
					`Saved ${created.fileName} (${created.cookieCount} cookies)`,
				)
				setEditingPlatform(created.platform)
				setContentInput(created.content)
			}
			await loadCookies()
		} catch (err) {
			showToast(
				"error",
				err instanceof Error ? err.message : "Failed to save cookie file",
			)
		} finally {
			setIsSaving(false)
		}
	}

	const handleDelete = async (platform: string) => {
		try {
			setIsSaving(true)
			const deleted = await deleteCookieFile(platform)
			if (editingPlatform === platform) {
				handleResetForm()
			}
			setConfirmDeletePlatform(null)
			showToast("success", `Deleted ${deleted.fileName}`)
			await loadCookies()
		} catch (err) {
			showToast(
				"error",
				err instanceof Error ? err.message : "Failed to delete cookie file",
			)
		} finally {
			setIsSaving(false)
		}
	}

	return (
		<ModalShell
			title="Downloader Cookies Manager"
			eyebrow="SEC-13 // COOKIES"
			subtitle="Dynamic Hoshino-Backend/cookies/*-cookie.txt files hot-loaded by yt-dlp"
			size="lg"
			onClose={onClose}
			headerExtra={
				<SharpButton
					variant="surface"
					size="sm"
					onClick={loadCookies}
					disabled={isLoading}
				>
					<RefreshCw size={14} className={isLoading ? "spin" : ""} />
					Refresh
				</SharpButton>
			}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
				{toast && (
					<div
						className={`modal-alert ${toast.type === "success" ? "modal-alert--green" : "modal-alert--error"}`}
					>
						{toast.type === "success" ? (
							<Check size={16} />
						) : (
							<AlertTriangle size={16} />
						)}
						<span>{toast.message}</span>
					</div>
				)}

				<div className="modal-split-2col">
					<div
						style={{ display: "flex", flexDirection: "column", gap: "12px" }}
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
							<span className="modal-field__label">
								Active Cookie Files ({cookies.length})
							</span>
							<SharpButton
								variant="surface"
								size="sm"
								onClick={handleResetForm}
							>
								<Plus size={13} />
								New Cookie
							</SharpButton>
						</div>

						{cookies.length === 0 ? (
							<div
								className="sharp-subcard"
								style={{
									padding: "24px 16px",
									borderStyle: "dashed",
									textAlign: "center",
									color: "var(--color-text-muted)",
									fontSize: "13px",
									lineHeight: 1.5,
								}}
							>
								<FileText
									size={24}
									color="var(--color-text-dim)"
									style={{ margin: "0 auto 8px", display: "block" }}
								/>
								No{" "}
								<code style={{ fontFamily: "var(--font-mono)" }}>
									*-cookie.txt
								</code>{" "}
								files stored yet. Create one on the right for{" "}
								<strong>instagram</strong>, <strong>youtube</strong>, or other
								yt-dlp platforms.
							</div>
						) : (
							<div
								style={{
									display: "flex",
									flexDirection: "column",
									gap: "10px",
								}}
							>
								{cookies.map((item) => {
									const isEditing = editingPlatform === item.platform
									const isConfirmingDelete =
										confirmDeletePlatform === item.platform
									return (
										<div
											key={item.fileName}
											className="sharp-subcard"
											style={{
												padding: "12px",
												borderColor: isEditing
													? "var(--color-primary-pink)"
													: undefined,
												background: isEditing
													? "rgba(255, 111, 165, 0.08)"
													: undefined,
												display: "flex",
												flexDirection: "column",
												gap: "8px",
											}}
										>
											<div
												style={{
													display: "flex",
													alignItems: "center",
													justifyContent: "space-between",
													gap: "8px",
												}}
											>
												<div style={{ minWidth: 0 }}>
													<div
														style={{
															fontFamily: "var(--font-mono)",
															fontSize: "13px",
															fontWeight: 700,
															color: "var(--color-text-main)",
															overflow: "hidden",
															textOverflow: "ellipsis",
														}}
													>
														{item.fileName}
													</div>
													<div
														style={{
															fontSize: "11.5px",
															color: "var(--color-text-dim)",
															marginTop: "2px",
														}}
													>
														{item.cookieCount} entries |{" "}
														{formatBytes(item.sizeBytes)}
													</div>
												</div>

												<div
													style={{
														display: "flex",
														alignItems: "center",
														gap: "6px",
													}}
												>
													<SharpButton
														variant="surface"
														size="sm"
														onClick={() => handleSelectEdit(item.platform)}
														disabled={isSaving}
													>
														<Edit3 size={12} />
														Edit
													</SharpButton>

													{isConfirmingDelete ? (
														<>
															<SharpButton
																variant="danger"
																size="sm"
																onClick={() => handleDelete(item.platform)}
																disabled={isSaving}
															>
																Confirm
															</SharpButton>
															<SharpButton
																variant="surface"
																size="sm"
																onClick={() => setConfirmDeletePlatform(null)}
															>
																Cancel
															</SharpButton>
														</>
													) : (
														<SharpButton
															variant="danger"
															size="sm"
															iconOnly
															onClick={() =>
																setConfirmDeletePlatform(item.platform)
															}
															title={`Delete ${item.fileName}`}
															disabled={isSaving}
														>
															<Trash2 size={13} />
														</SharpButton>
													)}
												</div>
											</div>

											{item.domains.length > 0 && (
												<div
													style={{
														display: "flex",
														flexWrap: "wrap",
														gap: "4px",
													}}
												>
													{item.domains.slice(0, 4).map((domain) => (
														<SharpTag key={domain} tone="default">
															{domain}
														</SharpTag>
													))}
													{item.domains.length > 4 && (
														<span
															style={{
																fontSize: "11px",
																color: "var(--color-text-dim)",
																padding: "2px 4px",
															}}
														>
															+{item.domains.length - 4} more
														</span>
													)}
												</div>
											)}
										</div>
									)
								})}
							</div>
						)}

						<div className="modal-alert modal-alert--info">
							<ShieldCheck
								size={15}
								color="var(--color-primary-pink)"
								style={{ flexShrink: 0, marginTop: "2px" }}
							/>
							<div>
								<strong
									style={{
										display: "block",
										color: "var(--color-primary-pink)",
										marginBottom: "3px",
									}}
								>
									Security &amp; Format Notes
								</strong>
								Export cookies via <em>Get cookies.txt LOCALLY</em> (Netscape{" "}
								<code style={{ fontFamily: "var(--font-mono)" }}>
									cookies.txt
								</code>
								) or Cookie-Editor JSON. Use a secondary/burner account to
								reduce account checkpoint risks.
							</div>
						</div>
					</div>

					<form
						onSubmit={handleSubmit}
						className="sharp-card"
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "12px",
							padding: "16px",
						}}
					>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: "8px",
							}}
						>
							<h4
								style={{
									fontSize: "14.5px",
									fontWeight: 700,
									color: "var(--color-text-main)",
								}}
							>
								{editingPlatform
									? `Editing ${editingPlatform}-cookie.txt`
									: "Add / Save Platform Cookie"}
							</h4>
							{editingPlatform && (
								<SharpButton
									variant="surface"
									size="sm"
									onClick={handleResetForm}
								>
									Cancel Edit
								</SharpButton>
							)}
						</div>

						<div className="modal-field">
							<label
								htmlFor="cookie-platform-input"
								className="modal-field__label"
							>
								Platform Slug (saved as{" "}
								<code style={{ color: "var(--color-primary-pink)" }}>
									{previewFileName}
								</code>
								)
							</label>

							<div className="chat-mode-strip" style={{ marginBottom: "4px" }}>
								{PLATFORM_PRESETS.map((preset) => (
									<button
										key={preset}
										type="button"
										onClick={() => setPlatformInput(preset)}
										className={`chat-mode-pill ${previewSlug === preset ? "chat-mode-pill--active" : ""}`}
									>
										{preset}
									</button>
								))}
							</div>

							<input
								id="cookie-platform-input"
								name="cookiePlatform"
								type="text"
								className="sharp-input"
								style={{ fontFamily: "var(--font-mono)" }}
								value={platformInput}
								onChange={(e) => setPlatformInput(e.target.value)}
								placeholder="instagram"
							/>
						</div>

						<div
							className="modal-field"
							style={{ flex: 1, display: "flex", flexDirection: "column" }}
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
								<label
									htmlFor="cookie-content-textarea"
									className="modal-field__label"
								>
									Cookie Content (Netscape cookies.txt or JSON)
								</label>

								<input
									id="cookie-file-upload"
									name="cookieFileUpload"
									ref={fileInputRef}
									type="file"
									accept=".txt,.json"
									onChange={handleFileUpload}
									style={{ display: "none" }}
								/>
								<SharpButton
									variant="surface"
									size="sm"
									onClick={() => fileInputRef.current?.click()}
								>
									<Upload size={13} />
									Upload .txt / .json
								</SharpButton>
							</div>

							<textarea
								id="cookie-content-textarea"
								name="cookieContent"
								className="sharp-textarea"
								value={contentInput}
								onChange={(e) => setContentInput(e.target.value)}
								placeholder={`# Netscape HTTP Cookie File\n.instagram.com\tTRUE\t/\tTRUE\t1798761600\tsessionid\t...`}
								rows={11}
								style={{ minHeight: "220px", lineHeight: 1.45 }}
							/>
						</div>

						<div
							style={{
								display: "flex",
								justifyContent: "flex-end",
								gap: "10px",
								marginTop: "4px",
							}}
						>
							<SharpButton
								type="submit"
								variant="primary"
								disabled={isSaving || !previewSlug || !contentInput.trim()}
							>
								<Save size={15} />
								{isSaving
									? "Saving..."
									: editingPlatform
										? `Update ${previewFileName}`
										: `Save ${previewFileName}`}
							</SharpButton>
						</div>
					</form>
				</div>
			</div>
		</ModalShell>
	)
}
