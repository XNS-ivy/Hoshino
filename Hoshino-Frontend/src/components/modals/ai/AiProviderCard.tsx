import type React from "react"
import { useState } from "react"
import {
	CheckCircle2,
	ChevronDown,
	ChevronUp,
	KeyRound,
	RefreshCw,
	Save,
	Trash2,
	Zap,
} from "lucide-react"
import {
	deleteAiProvider,
	fetchAiProviderModels,
	saveAiProvider,
	testAiProvider,
} from "../../../services/api"
import type { AiModelInfo, AiProviderItem } from "../../../types"
import { SharpButton } from "../../ui/SharpButton"

interface AiProviderCardProps {
	provider: AiProviderItem
	onUpdated: () => Promise<void>
	onToast: (type: "success" | "error", msg: string) => void
}

/** Editable card for one AI provider (masked API key, model fetch, fallback model & quick test). */
export const AiProviderCard: React.FC<AiProviderCardProps> = ({
	provider,
	onUpdated,
	onToast,
}) => {
	const [expanded, setExpanded] = useState(
		provider.configured || provider.id === "gemini",
	)
	const [apiKeyDraft, setApiKeyDraft] = useState("")
	const [baseUrlDraft, setBaseUrlDraft] = useState(provider.baseUrl || "")
	const [selectedModel, setSelectedModel] = useState(
		provider.selectedModel || "",
	)
	const [fallbackModel, setFallbackModel] = useState(
		provider.fallbackModel || "",
	)
	const [priority, setPriority] = useState(provider.priority)
	const [allowPrivateUrl, setAllowPrivateUrl] = useState(
		provider.allowPrivateUrl,
	)
	const [models, setModels] = useState<AiModelInfo[]>(
		provider.lastModelsCache ?? [],
	)
	const [modelFilter, setModelFilter] = useState("")
	const [saving, setSaving] = useState(false)
	const [fetchingModels, setFetchingModels] = useState(false)
	const [testing, setTesting] = useState(false)

	const filteredModels = models.filter(
		(m) =>
			m.id.toLowerCase().includes(modelFilter.toLowerCase()) ||
			m.name.toLowerCase().includes(modelFilter.toLowerCase()),
	)

	const handleSave = async () => {
		setSaving(true)
		try {
			await saveAiProvider(provider.id, {
				apiKey: apiKeyDraft.trim() || undefined,
				baseUrl: baseUrlDraft.trim() || null,
				selectedModel: selectedModel.trim() || null,
				fallbackModel: fallbackModel.trim() || null,
				priority: Number(priority) || provider.priority,
				allowPrivateUrl,
			})
			setApiKeyDraft("")
			onToast("success", `Saved ${provider.displayName} settings`)
			await onUpdated()
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Failed to save provider",
			)
		} finally {
			setSaving(false)
		}
	}

	const handleToggleEnabled = async () => {
		try {
			await saveAiProvider(provider.id, { enabled: !provider.enabled })
			await onUpdated()
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Failed toggling provider",
			)
		}
	}

	const handleFetchModels = async () => {
		setFetchingModels(true)
		try {
			const fetched = await fetchAiProviderModels(provider.id, {
				apiKey: apiKeyDraft.trim() || undefined,
				baseUrl: baseUrlDraft.trim() || undefined,
				providerType: provider.providerType,
				allowPrivateUrl,
			})
			setModels(fetched)
			if (!selectedModel && fetched[0]) {
				setSelectedModel(fetched[0].id)
			}
			onToast(
				"success",
				`Fetched ${fetched.length} models from ${provider.displayName}`,
			)
			if (!apiKeyDraft.trim() && !baseUrlDraft.trim()) {
				await onUpdated()
			}
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Failed to fetch models",
			)
		} finally {
			setFetchingModels(false)
		}
	}

	const handleQuickTest = async () => {
		setTesting(true)
		try {
			const report = await testAiProvider(provider.id, {
				mode: "quick",
				model: selectedModel.trim() || undefined,
				apiKey: apiKeyDraft.trim() || undefined,
				baseUrl: baseUrlDraft.trim() || undefined,
				allowPrivateUrl,
			})
			onToast(
				report.status === "fail" ? "error" : "success",
				report.status === "fail"
					? report.error || `${provider.displayName} test failed`
					: `${provider.displayName}: ${report.status.toUpperCase()} (${report.latencyMs}ms)`,
			)
			if (!apiKeyDraft.trim() && !baseUrlDraft.trim()) {
				await onUpdated()
			}
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Quick test failed",
			)
		} finally {
			setTesting(false)
		}
	}

	const handleClearOrDelete = async () => {
		try {
			await deleteAiProvider(provider.id)
			setApiKeyDraft("")
			onToast(
				"success",
				provider.isCustom
					? `Removed ${provider.displayName}`
					: `Cleared DB key for ${provider.displayName}`,
			)
			await onUpdated()
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Failed clearing provider",
			)
		}
	}

	const statusColor =
		provider.lastTestStatus === "pass"
			? "var(--color-status-green)"
			: provider.lastTestStatus === "warn"
				? "var(--color-status-amber)"
				: provider.lastTestStatus === "fail"
					? "var(--color-status-red)"
					: "var(--color-text-dim)"

	return (
		<div className="settings-section-card" style={{ gap: "12px" }}>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "12px",
					flexWrap: "wrap",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
					<KeyRound
						size={16}
						color={
							provider.configured
								? "var(--color-primary-pink)"
								: "var(--color-text-dim)"
						}
					/>
					<div style={{ minWidth: 0 }}>
						<div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
							<strong style={{ fontSize: "14px", color: "var(--color-text-main)" }}>
								{provider.displayName}
							</strong>
							<span className="settings-badge" style={{ fontFamily: "var(--font-mono)" }}>
								{provider.keySource === "db"
									? `DB · ${provider.keyHint || "saved"}`
									: provider.keySource === "env"
										? `ENV · ${provider.keyHint || "set"}`
										: provider.providerType === "local_llm"
											? "LOCAL"
											: "NO KEY"}
							</span>
							{provider.lastTestStatus && (
								<span
									className="settings-badge"
									style={{
										color: statusColor,
										borderColor: statusColor,
										fontFamily: "var(--font-mono)",
									}}
								>
									{provider.lastTestStatus.toUpperCase()}
									{provider.lastTestLatencyMs !== null
										? ` · ${provider.lastTestLatencyMs}ms`
										: ""}
								</span>
							)}
						</div>
						<div
							style={{
								fontSize: "11.5px",
								color: "var(--color-text-dim)",
								fontFamily: "var(--font-mono)",
								marginTop: "2px",
							}}
						>
							Model: {provider.selectedModel || "default"} · Priority #{provider.priority}
						</div>
					</div>
				</div>

				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					<button
						type="button"
						onClick={() => void handleToggleEnabled()}
						className={`tactical-switch ${provider.enabled ? "tactical-switch--on" : "tactical-switch--off"}`}
					>
						{provider.enabled ? "ON" : "OFF"}
					</button>
					<SharpButton
						variant="surface"
						size="sm"
						iconOnly
						onClick={() => setExpanded((v) => !v)}
						title={expanded ? "Collapse" : "Expand"}
					>
						{expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
					</SharpButton>
				</div>
			</div>

			{expanded && (
				<div
					style={{
						display: "flex",
						flexDirection: "column",
						gap: "10px",
						borderTop: "1px solid var(--color-border-subtle)",
						paddingTop: "12px",
					}}
				>
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
							gap: "10px",
						}}
					>
						{provider.providerType !== "local_llm" && (
							<div className="modal-field">
								<label className="modal-field__label">
									API Key {provider.envVarName ? `(${provider.envVarName})` : ""}
								</label>
								<input
									type="password"
									className="sharp-input"
									style={{ fontFamily: "var(--font-mono)" }}
									value={apiKeyDraft}
									onChange={(e) => setApiKeyDraft(e.target.value)}
									placeholder={
										provider.keyHint
											? `Saved: ${provider.keyHint} (leave blank to keep)`
											: "Paste API key..."
									}
									autoComplete="off"
								/>
							</div>
						)}

						<div className="modal-field">
							<label className="modal-field__label">Base URL Override</label>
							<input
								type="text"
								className="sharp-input"
								style={{ fontFamily: "var(--font-mono)" }}
								value={baseUrlDraft}
								onChange={(e) => setBaseUrlDraft(e.target.value)}
								placeholder={provider.defaultBaseUrl || "https://..."}
							/>
						</div>

						<div className="modal-field">
							<label className="modal-field__label">Failover Priority</label>
							<input
								type="number"
								className="sharp-input"
								style={{ fontFamily: "var(--font-mono)" }}
								value={priority}
								min={1}
								max={999}
								onChange={(e) => setPriority(Number(e.target.value))}
							/>
						</div>
					</div>

					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
							gap: "10px",
						}}
					>
						<div className="modal-field">
							<label className="modal-field__label">
								Primary Model ({models.length} cached)
							</label>
							<input
								type="text"
								className="sharp-input"
								style={{ fontFamily: "var(--font-mono)" }}
								list={`models-${provider.id}`}
								value={selectedModel}
								onChange={(e) => setSelectedModel(e.target.value)}
								placeholder="e.g. gemini-2.5-flash"
							/>
							<datalist id={`models-${provider.id}`}>
								{filteredModels.map((m) => (
									<option key={m.id} value={m.id}>
										{m.name}
									</option>
								))}
							</datalist>
						</div>

						<div className="modal-field">
							<label className="modal-field__label">Fallback Model (optional)</label>
							<input
								type="text"
								className="sharp-input"
								style={{ fontFamily: "var(--font-mono)" }}
								list={`models-${provider.id}`}
								value={fallbackModel}
								onChange={(e) => setFallbackModel(e.target.value)}
								placeholder="Optional backup model ID"
							/>
						</div>

						{models.length > 0 && (
							<div className="modal-field">
								<label className="modal-field__label">Filter Cached Models</label>
								<input
									type="text"
									className="sharp-input"
									value={modelFilter}
									onChange={(e) => setModelFilter(e.target.value)}
									placeholder="Search flash, gpt, llama..."
								/>
							</div>
						)}
					</div>

					{(provider.providerType === "custom" ||
						provider.providerType === "local_llm") && (
						<label
							style={{
								display: "flex",
								alignItems: "center",
								gap: "8px",
								fontSize: "12px",
								color: "var(--color-text-muted)",
								cursor: "pointer",
							}}
						>
							<input
								type="checkbox"
								checked={allowPrivateUrl}
								onChange={(e) => setAllowPrivateUrl(e.target.checked)}
							/>
							Allow private/LAN URL (for local Ollama / LM Studio)
						</label>
					)}

					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: "8px",
							flexWrap: "wrap",
						}}
					>
						<div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
							<SharpButton
								variant="primary"
								size="sm"
								disabled={saving}
								onClick={() => void handleSave()}
							>
								<Save size={13} /> {saving ? "Saving..." : "Save"}
							</SharpButton>
							<SharpButton
								variant="surface"
								size="sm"
								disabled={fetchingModels}
								onClick={() => void handleFetchModels()}
							>
								<RefreshCw size={13} className={fetchingModels ? "spin" : ""} />{" "}
								Fetch Models
							</SharpButton>
							<SharpButton
								variant="surface"
								size="sm"
								disabled={testing}
								onClick={() => void handleQuickTest()}
							>
								{testing ? (
									<RefreshCw size={13} className="spin" />
								) : (
									<Zap size={13} />
								)}{" "}
								Quick Test
							</SharpButton>
						</div>

						{(provider.keySource === "db" || provider.isCustom) && (
							<SharpButton
								variant="surface"
								size="sm"
								onClick={() => void handleClearOrDelete()}
								title={
									provider.isCustom
										? "Delete custom provider"
										: "Clear DB key (reverts to .env)"
								}
							>
								<Trash2 size={13} color="var(--color-status-red)" />{" "}
								{provider.isCustom ? "Remove" : "Clear Key"}
							</SharpButton>
						)}
					</div>

					{provider.lastTestSummary?.previewText && (
						<div
							style={{
								padding: "8px 10px",
								background: "var(--color-surface-inset)",
								border: "1px solid var(--color-border-subtle)",
								fontSize: "12px",
								color: "var(--color-text-muted)",
								display: "flex",
								gap: "8px",
								alignItems: "flex-start",
							}}
						>
							<CheckCircle2
								size={14}
								color={statusColor}
								style={{ flexShrink: 0, marginTop: "2px" }}
							/>
							<span style={{ wordBreak: "break-word" }}>
								{provider.lastTestSummary.previewText}
							</span>
						</div>
					)}
				</div>
			)}
		</div>
	)
}
