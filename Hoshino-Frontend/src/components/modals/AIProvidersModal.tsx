import type React from "react"
import { useCallback, useEffect, useState } from "react"
import {
	Activity,
	KeyRound,
	MessageSquare,
	Plus,
	RefreshCw,
	Route,
} from "lucide-react"
import {
	createCustomAiProvider,
	getAiRoutingSettings,
	listAiProviders,
} from "../../services/api"
import type { AiProviderItem, AiRoutingSettings } from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import { SharpTabs } from "../ui/SharpTabs"
import { ToastBanner } from "../ui/ToastBanner"
import { AiBenchmarkTab } from "./ai/AiBenchmarkTab"
import { AiPlaygroundTab } from "./ai/AiPlaygroundTab"
import { AiProviderCard } from "./ai/AiProviderCard"
import { AiRoutingTab } from "./ai/AiRoutingTab"

type AiStudioTab = "providers" | "routing" | "benchmark" | "playground"

interface AIProvidersModalProps {
	isOpen: boolean
	onClose: () => void
}

const DEFAULT_ROUTING: AiRoutingSettings = {
	scopeId: "global",
	chatProviderId: "gemini",
	chatModel: null,
	visionProviderId: "gemini",
	visionModel: null,
	audioProviderId: "gemini",
	audioModel: null,
	utilityProviderId: "gemini",
	utilityModel: null,
}

/** Global multi-provider AI vault, capability router, response quality benchmark & live chatbot playground. */
export const AIProvidersModal: React.FC<AIProvidersModalProps> = ({
	isOpen,
	onClose,
}) => {
	const [activeTab, setActiveTab] = useState<AiStudioTab>("providers")
	const [providers, setProviders] = useState<AiProviderItem[]>([])
	const [routing, setRouting] = useState<AiRoutingSettings>(DEFAULT_ROUTING)
	const [loading, setLoading] = useState(false)
	const [toast, setToast] = useState<{
		type: "success" | "error"
		message: string
	} | null>(null)

	const [showCustomForm, setShowCustomForm] = useState(false)
	const [customName, setCustomName] = useState("")
	const [customUrl, setCustomUrl] = useState("")
	const [customKey, setCustomKey] = useState("")
	const [customModel, setCustomModel] = useState("")
	const [customPrivate, setCustomPrivate] = useState(false)

	const showToast = useCallback(
		(type: "success" | "error", message: string) => {
			setToast({ type, message })
			window.setTimeout(() => {
				setToast((curr) => (curr?.message === message ? null : curr))
			}, 3500)
		},
		[],
	)

	const loadData = useCallback(async () => {
		setLoading(true)
		try {
			const [list, routeCfg] = await Promise.all([
				listAiProviders(),
				getAiRoutingSettings(),
			])
			setProviders(list)
			setRouting(routeCfg)
		} catch (err) {
			showToast(
				"error",
				err instanceof Error ? err.message : "Failed loading AI settings",
			)
		} finally {
			setLoading(false)
		}
	}, [showToast])

	useEffect(() => {
		if (!isOpen) return
		let cancelled = false
		void Promise.all([listAiProviders(), getAiRoutingSettings()])
			.then(([list, routeCfg]) => {
				if (cancelled) return
				setProviders(list)
				setRouting(routeCfg)
			})
			.catch((err) => {
				if (cancelled) return
				showToast(
					"error",
					err instanceof Error ? err.message : "Failed loading AI settings",
				)
			})
		return () => {
			cancelled = true
		}
	}, [isOpen, showToast])

	const handleAddCustom = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!customName.trim() || !customUrl.trim()) return
		try {
			await createCustomAiProvider({
				displayName: customName.trim(),
				baseUrl: customUrl.trim(),
				apiKey: customKey.trim() || null,
				selectedModel: customModel.trim() || null,
				allowPrivateUrl: customPrivate,
			})
			setCustomName("")
			setCustomUrl("")
			setCustomKey("")
			setCustomModel("")
			setCustomPrivate(false)
			setShowCustomForm(false)
			showToast("success", "Custom AI provider added")
			await loadData()
		} catch (err) {
			showToast(
				"error",
				err instanceof Error ? err.message : "Failed adding custom provider",
			)
		}
	}

	const configuredCount = providers.filter((p) => p.configured).length

	if (!isOpen) return null

	return (
		<ModalShell
			onClose={onClose}
			title="AI Studio & Providers"
			subtitle={`Encrypted API key vault (PostgreSQL/PGlite OTA-safe) · ${configuredCount} configured`}
			eyebrow="AI ENGINE"
			size="lg"
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
				{toast && <ToastBanner type={toast.type} message={toast.message} />}

				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						flexWrap: "wrap",
						gap: "10px",
					}}
				>
					<SharpTabs<AiStudioTab>
						activeTab={activeTab}
						onChange={setActiveTab}
						tabs={[
							{
								id: "providers",
								label: "Providers",
								icon: <KeyRound size={14} />,
								badge: configuredCount,
							},
							{
								id: "routing",
								label: "Routing",
								icon: <Route size={14} />,
							},
							{
								id: "benchmark",
								label: "Benchmark",
								icon: <Activity size={14} />,
							},
							{
								id: "playground",
								label: "Playground",
								icon: <MessageSquare size={14} />,
							},
						]}
					/>

					<div style={{ display: "flex", gap: "8px" }}>
						{activeTab === "providers" && (
							<SharpButton
								variant="surface"
								size="sm"
								onClick={() => setShowCustomForm((v) => !v)}
							>
								<Plus size={13} /> Custom Provider
							</SharpButton>
						)}
						<SharpButton
							variant="surface"
							size="sm"
							iconOnly
							onClick={() => void loadData()}
							title="Reload providers"
						>
							<RefreshCw size={13} className={loading ? "spin" : ""} />
						</SharpButton>
					</div>
				</div>

				{activeTab === "providers" && (
					<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
						{showCustomForm && (
							<form
								onSubmit={(e) => void handleAddCustom(e)}
								className="settings-section-card"
								style={{ gap: "10px" }}
							>
								<strong style={{ fontSize: "13px", color: "var(--color-text-main)" }}>
									Add Custom OpenAI-Compatible Endpoint
								</strong>
								<div
									style={{
										display: "grid",
										gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
										gap: "8px",
									}}
								>
									<input
										type="text"
										className="sharp-input"
										value={customName}
										onChange={(e) => setCustomName(e.target.value)}
										placeholder="Name (e.g. Ollama LAN)"
										required
									/>
									<input
										type="text"
										className="sharp-input"
										style={{ fontFamily: "var(--font-mono)" }}
										value={customUrl}
										onChange={(e) => setCustomUrl(e.target.value)}
										placeholder="http://127.0.0.1:11434/v1"
										required
									/>
									<input
										type="password"
										className="sharp-input"
										style={{ fontFamily: "var(--font-mono)" }}
										value={customKey}
										onChange={(e) => setCustomKey(e.target.value)}
										placeholder="API Key (optional)"
									/>
									<input
										type="text"
										className="sharp-input"
										style={{ fontFamily: "var(--font-mono)" }}
										value={customModel}
										onChange={(e) => setCustomModel(e.target.value)}
										placeholder="Default model ID"
									/>
								</div>
								<div
									style={{
										display: "flex",
										justifyContent: "space-between",
										alignItems: "center",
										flexWrap: "wrap",
										gap: "8px",
									}}
								>
									<label
										style={{
											display: "flex",
											alignItems: "center",
											gap: "6px",
											fontSize: "12px",
											color: "var(--color-text-muted)",
										}}
									>
										<input
											type="checkbox"
											checked={customPrivate}
											onChange={(e) => setCustomPrivate(e.target.checked)}
										/>
										Allow private/LAN URL
									</label>
									<SharpButton type="submit" variant="primary" size="sm">
										<Plus size={13} /> Save Custom Provider
									</SharpButton>
								</div>
							</form>
						)}

						{providers.map((provider) => (
							<AiProviderCard
								key={provider.id}
								provider={provider}
								onUpdated={loadData}
								onToast={showToast}
							/>
						))}
					</div>
				)}

				{activeTab === "routing" && (
					<AiRoutingTab
						providers={providers}
						routing={routing}
						onSaved={setRouting}
						onToast={showToast}
					/>
				)}

				{activeTab === "benchmark" && (
					<AiBenchmarkTab
						providers={providers}
						onUpdated={loadData}
						onToast={showToast}
					/>
				)}

				{activeTab === "playground" && (
					<AiPlaygroundTab providers={providers} onToast={showToast} />
				)}
			</div>
		</ModalShell>
	)
}
