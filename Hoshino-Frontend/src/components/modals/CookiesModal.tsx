import React, { useCallback, useEffect, useRef, useState } from "react"
import {
	AlertTriangle,
	Check,
	Cookie,
	Edit3,
	FileText,
	Plus,
	RefreshCw,
	Save,
	ShieldCheck,
	Trash2,
	Upload,
	X,
} from "lucide-react"
import {
	createCookieFile,
	deleteCookieFile,
	fetchCookieDetail,
	fetchCookies,
	updateCookieFile,
} from "../../services/api"
import type { CookieSummary } from "../../types"

interface CookiesModalProps {
	isOpen: boolean
	onClose: () => void
	onCountChanged?: (count: number) => void
}

const PLATFORM_PRESETS = ["instagram", "youtube", "facebook", "twitter", "tiktok"]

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
	if (lower.includes("twitter") || lower.startsWith("x-") || lower.startsWith("x.")) {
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
	const [confirmDeletePlatform, setConfirmDeletePlatform] = useState<string | null>(null)
	const [toast, setToast] = useState<{
		type: "success" | "error"
		message: string
	} | null>(null)
	const fileInputRef = useRef<HTMLInputElement | null>(null)

	const showToast = useCallback((type: "success" | "error", message: string) => {
		setToast({ type, message })
		setTimeout(() => setToast(null), 4500)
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
	const previewFileName = previewSlug ? `${previewSlug}-cookie.txt` : "*-cookie.txt"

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
			showToast("success", `Loaded ${file.name} into editor. Review and save.`)
		} catch {
			showToast("error", "Failed to read selected file.")
		}
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!previewSlug) {
			showToast("error", "Enter a valid platform name (e.g. instagram, youtube).")
			return
		}
		if (!contentInput.trim()) {
			showToast("error", "Paste Netscape cookies.txt or JSON cookie content first.")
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
		<div
			style={{
				position: "fixed",
				inset: 0,
				background: "rgba(0, 0, 0, 0.78)",
				backdropFilter: "blur(8px)",
				display: "flex",
				alignItems: "center",
				justifyContent: "center",
				zIndex: 110,
				padding: "20px",
			}}
		>
			<div
				className="glass-panel"
				style={{
					width: "100%",
					maxWidth: "980px",
					maxHeight: "90vh",
					display: "flex",
					flexDirection: "column",
					background: "var(--bg-card)",
					overflow: "hidden",
				}}
			>
				{/* Header */}
				<div
					style={{
						padding: "20px 24px",
						borderBottom: "1px solid var(--border-color)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "12px",
					}}
				>
					<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
						<div
							style={{
								width: "38px",
								height: "38px",
								borderRadius: "10px",
								background: "rgba(245, 158, 11, 0.14)",
								border: "1px solid rgba(245, 158, 11, 0.35)",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							<Cookie size={20} color="#f59e0b" />
						</div>
						<div>
							<h3 style={{ fontSize: "1.15rem", fontWeight: 700 }}>
								Downloader Cookies Manager
							</h3>
							<p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
								Dynamic{" "}
								<code style={{ fontFamily: "var(--font-mono)", color: "#00f2fe" }}>
									Hoshino-Backend/cookies/*-cookie.txt
								</code>{" "}
								files hot-loaded by yt-dlp
							</p>
						</div>
					</div>

					<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
						<button
							type="button"
							onClick={loadCookies}
							className="secondary-btn"
							style={{ padding: "8px 12px", fontSize: "0.84rem" }}
							disabled={isLoading}
						>
							<RefreshCw size={14} className={isLoading ? "spin" : ""} />
							Refresh
						</button>
						<button
							type="button"
							onClick={onClose}
							className="secondary-btn"
							style={{ padding: "8px 10px" }}
							aria-label="Close cookies modal"
						>
							<X size={16} />
						</button>
					</div>
				</div>

				{toast && (
					<div
						style={{
							margin: "12px 24px 0",
							padding: "10px 14px",
							borderRadius: "10px",
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontSize: "0.86rem",
							background:
								toast.type === "success"
									? "rgba(16, 185, 129, 0.12)"
									: "rgba(239, 68, 68, 0.12)",
							border:
								toast.type === "success"
									? "1px solid rgba(16, 185, 129, 0.35)"
									: "1px solid rgba(239, 68, 68, 0.35)",
							color: toast.type === "success" ? "#34d399" : "#fca5a5",
						}}
					>
						{toast.type === "success" ? (
							<Check size={16} />
						) : (
							<AlertTriangle size={16} />
						)}
						<span>{toast.message}</span>
					</div>
				)}

				{/* Body */}
				<div
					style={{
						padding: "20px 24px",
						overflowY: "auto",
						display: "grid",
						gridTemplateColumns: "minmax(280px, 0.95fr) minmax(320px, 1.35fr)",
						gap: "20px",
					}}
				>
					{/* Left: Cookie File Inventory */}
					<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
						<div
							style={{
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
							}}
						>
							<span
								style={{
									fontSize: "0.86rem",
									fontWeight: 600,
									color: "var(--text-muted)",
								}}
							>
								Active Cookie Files ({cookies.length})
							</span>
							<button
								type="button"
								onClick={handleResetForm}
								className="secondary-btn"
								style={{ padding: "5px 10px", fontSize: "0.78rem" }}
							>
								<Plus size={13} />
								New Cookie
							</button>
						</div>

						{cookies.length === 0 ? (
							<div
								style={{
									padding: "24px 16px",
									borderRadius: "12px",
									border: "1px dashed var(--border-color)",
									background: "rgba(255, 255, 255, 0.02)",
									textAlign: "center",
									color: "var(--text-muted)",
									fontSize: "0.85rem",
									lineHeight: 1.5,
								}}
							>
								<FileText
									size={24}
									color="#64748b"
									style={{ margin: "0 auto 8px", display: "block" }}
								/>
								No{" "}
								<code style={{ fontFamily: "var(--font-mono)" }}>*-cookie.txt</code>{" "}
								files stored yet. Create one on the right for{" "}
								<strong>instagram</strong>, <strong>youtube</strong>, or other yt-dlp
								platforms.
							</div>
						) : (
							<div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
								{cookies.map((item) => {
									const isEditing = editingPlatform === item.platform
									const isConfirmingDelete = confirmDeletePlatform === item.platform
									return (
										<div
											key={item.fileName}
											style={{
												padding: "14px",
												borderRadius: "12px",
												background: isEditing
													? "rgba(0, 242, 254, 0.06)"
													: "rgba(255, 255, 255, 0.03)",
												border: isEditing
													? "1px solid rgba(0, 242, 254, 0.4)"
													: "1px solid var(--border-color)",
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
															fontSize: "0.9rem",
															fontWeight: 600,
															color: "#f8fafc",
															overflow: "hidden",
															textOverflow: "ellipsis",
														}}
													>
														{item.fileName}
													</div>
													<div
														style={{
															fontSize: "0.75rem",
															color: "var(--text-muted)",
															marginTop: "2px",
														}}
													>
														{item.cookieCount} entries | {formatBytes(item.sizeBytes)}
													</div>
												</div>

												<div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
													<button
														type="button"
														onClick={() => handleSelectEdit(item.platform)}
														className="secondary-btn"
														style={{ padding: "6px 10px", fontSize: "0.76rem" }}
														disabled={isSaving}
													>
														<Edit3 size={12} />
														Edit
													</button>

													{isConfirmingDelete ? (
														<>
															<button
																type="button"
																onClick={() => handleDelete(item.platform)}
																className="danger-btn"
																style={{ padding: "6px 10px", fontSize: "0.76rem" }}
																disabled={isSaving}
															>
																Confirm
															</button>
															<button
																type="button"
																onClick={() => setConfirmDeletePlatform(null)}
																className="secondary-btn"
																style={{ padding: "6px 8px", fontSize: "0.76rem" }}
															>
																Cancel
															</button>
														</>
													) : (
														<button
															type="button"
															onClick={() => setConfirmDeletePlatform(item.platform)}
															className="danger-btn"
															style={{ padding: "6px 8px" }}
															title={`Delete ${item.fileName}`}
															disabled={isSaving}
														>
															<Trash2 size={13} />
														</button>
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
														<span
															key={domain}
															style={{
																fontFamily: "var(--font-mono)",
																fontSize: "0.68rem",
																padding: "2px 6px",
																borderRadius: "6px",
																background: "rgba(255, 255, 255, 0.05)",
																color: "#94a3b8",
															}}
														>
															{domain}
														</span>
													))}
													{item.domains.length > 4 && (
														<span
															style={{
																fontSize: "0.68rem",
																color: "var(--text-dim)",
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

						<div
							style={{
								padding: "12px",
								borderRadius: "10px",
								background: "rgba(0, 242, 254, 0.05)",
								border: "1px solid rgba(0, 242, 254, 0.16)",
								fontSize: "0.77rem",
								color: "var(--text-muted)",
								lineHeight: 1.5,
							}}
						>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									gap: "6px",
									color: "#00f2fe",
									fontWeight: 600,
									marginBottom: "4px",
								}}
							>
								<ShieldCheck size={14} />
								Security & Format Notes
							</div>
							Export cookies via <em>Get cookies.txt LOCALLY</em> (Netscape{" "}
							<code style={{ fontFamily: "var(--font-mono)" }}>cookies.txt</code>) or
							Cookie-Editor JSON. Use a secondary/burner account to reduce account
							checkpoint risks.
						</div>
					</div>

					{/* Right: Create / Edit Form */}
					<form
						onSubmit={handleSubmit}
						style={{
							display: "flex",
							flexDirection: "column",
							gap: "12px",
							padding: "16px",
							borderRadius: "12px",
							background: "rgba(255, 255, 255, 0.02)",
							border: "1px solid var(--border-color)",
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
							<h4 style={{ fontSize: "0.95rem", fontWeight: 600 }}>
								{editingPlatform
									? `Editing ${editingPlatform}-cookie.txt`
									: "Add / Save Platform Cookie"}
							</h4>
							{editingPlatform && (
								<button
									type="button"
									onClick={handleResetForm}
									className="secondary-btn"
									style={{ padding: "4px 10px", fontSize: "0.75rem" }}
								>
									Cancel Edit
								</button>
							)}
						</div>

						<div>
							<label
								htmlFor="cookie-platform-input"
								style={{
									display: "block",
									fontSize: "0.8rem",
									color: "var(--text-muted)",
									marginBottom: "6px",
								}}
							>
								Platform Slug (saved as{" "}
								<code style={{ fontFamily: "var(--font-mono)", color: "#00f2fe" }}>
									{previewFileName}
								</code>
								)
							</label>

							<div
								style={{
									display: "flex",
									flexWrap: "wrap",
									gap: "6px",
									marginBottom: "8px",
								}}
							>
								{PLATFORM_PRESETS.map((preset) => (
									<button
										key={preset}
										type="button"
										onClick={() => setPlatformInput(preset)}
										style={{
											padding: "4px 10px",
											borderRadius: "999px",
											fontSize: "0.74rem",
											fontFamily: "var(--font-mono)",
											cursor: "pointer",
											border:
												previewSlug === preset
													? "1px solid rgba(0, 242, 254, 0.55)"
													: "1px solid var(--border-color)",
											background:
												previewSlug === preset
													? "rgba(0, 242, 254, 0.15)"
													: "rgba(255, 255, 255, 0.04)",
											color:
												previewSlug === preset ? "#00f2fe" : "var(--text-muted)",
										}}
									>
										{preset}
									</button>
								))}
							</div>

							<input
								id="cookie-platform-input"
								type="text"
								value={platformInput}
								onChange={(e) => setPlatformInput(e.target.value)}
								placeholder="instagram"
								style={{
									width: "100%",
									padding: "10px 12px",
									borderRadius: "8px",
									border: "1px solid var(--border-color)",
									background: "rgba(4, 9, 20, 0.7)",
									color: "var(--text-main)",
									fontFamily: "var(--font-mono)",
									fontSize: "0.88rem",
								}}
							/>
						</div>

						<div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
							<div
								style={{
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									marginBottom: "6px",
								}}
							>
								<label
									htmlFor="cookie-content-textarea"
									style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}
								>
									Cookie File Content (Netscape{" "}
									<code style={{ fontFamily: "var(--font-mono)" }}>cookies.txt</code>{" "}
									or JSON)
								</label>

								<input
									ref={fileInputRef}
									type="file"
									accept=".txt,.json"
									onChange={handleFileUpload}
									style={{ display: "none" }}
								/>
								<button
									type="button"
									onClick={() => fileInputRef.current?.click()}
									className="secondary-btn"
									style={{ padding: "5px 10px", fontSize: "0.75rem" }}
								>
									<Upload size={13} />
									Upload .txt / .json
								</button>
							</div>

							<textarea
								id="cookie-content-textarea"
								value={contentInput}
								onChange={(e) => setContentInput(e.target.value)}
								placeholder={`# Netscape HTTP Cookie File\n.instagram.com\tTRUE\t/\tTRUE\t1798761600\tsessionid\t...`}
								rows={11}
								style={{
									width: "100%",
									minHeight: "220px",
									resize: "vertical",
									padding: "12px",
									borderRadius: "8px",
									border: "1px solid var(--border-color)",
									background: "rgba(4, 9, 20, 0.85)",
									color: "#e2e8f0",
									fontFamily: "var(--font-mono)",
									fontSize: "0.78rem",
									lineHeight: 1.45,
								}}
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
							<button
								type="submit"
								className="gradient-btn"
								disabled={isSaving || !previewSlug || !contentInput.trim()}
							>
								<Save size={15} />
								{isSaving
									? "Saving..."
									: editingPlatform
										? `Update ${previewFileName}`
										: `Save ${previewFileName}`}
							</button>
						</div>
					</form>
				</div>
			</div>
		</div>
	)
}
