import type React from "react"
import { useState } from "react"
import { Save } from "lucide-react"
import { saveAiRoutingSettings } from "../../../services/api"
import type { AiProviderItem, AiRoutingSettings } from "../../../types"
import { SharpButton } from "../../ui/SharpButton"

interface AiRoutingTabProps {
	providers: AiProviderItem[]
	routing: AiRoutingSettings
	onSaved: (next: AiRoutingSettings) => void
	onToast: (type: "success" | "error", msg: string) => void
}

const ROUTES: Array<{
	key: "chat" | "vision" | "audio" | "utility"
	providerField: keyof AiRoutingSettings
	modelField: keyof AiRoutingSettings
	label: string
	hint: string
}> = [
	{
		key: "chat",
		providerField: "chatProviderId",
		modelField: "chatModel",
		label: "Chat & Persona (.ai / .hoshino)",
		hint: "Primary provider for WhatsApp conversations & autonomous commands.",
	},
	{
		key: "vision",
		providerField: "visionProviderId",
		modelField: "visionModel",
		label: "Vision & OCR (.ocr / image replies)",
		hint: "Filters automatically to vision-capable providers.",
	},
	{
		key: "audio",
		providerField: "audioProviderId",
		modelField: "audioModel",
		label: "Audio & STT (.stt / voice notes)",
		hint: "Filters automatically to audio-capable providers.",
	},
	{
		key: "utility",
		providerField: "utilityProviderId",
		modelField: "utilityModel",
		label: "Utility (.summary / .translate / triage)",
		hint: "Can point to a cheap/fast cloud model or Android Local LLM.",
	},
]

/** Per-capability primary provider & model router with live failover priority overview. */
export const AiRoutingTab: React.FC<AiRoutingTabProps> = ({
	providers,
	routing,
	onSaved,
	onToast,
}) => {
	const [draft, setDraft] = useState<AiRoutingSettings>(routing)
	const [saving, setSaving] = useState(false)

	const handleSave = async () => {
		setSaving(true)
		try {
			const updated = await saveAiRoutingSettings(draft)
			onSaved(updated)
			onToast("success", "AI capability routing saved")
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Failed saving routing",
			)
		} finally {
			setSaving(false)
		}
	}

	const orderedActive = [...providers]
		.filter((p) => p.enabled && p.configured)
		.sort((a, b) => a.priority - b.priority)

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
			{ROUTES.map((route) => {
				const selectedProviderId = String(draft[route.providerField] || "")
				const selectedModel = String(draft[route.modelField] || "")
				const capableProviders = providers.filter((p) => {
					if (route.key === "vision") return p.supportsVision
					if (route.key === "audio") return p.supportsAudio
					return true
				})
				const chosen = providers.find((p) => p.id === selectedProviderId)

				return (
					<div key={route.key} className="settings-section-card" style={{ gap: "8px" }}>
						<div>
							<strong style={{ fontSize: "13.5px", color: "var(--color-text-main)" }}>
								{route.label}
							</strong>
							<div style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
								{route.hint}
							</div>
						</div>
						<div
							style={{
								display: "grid",
								gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
								gap: "10px",
							}}
						>
							<select
								className="sharp-input"
								value={selectedProviderId}
								onChange={(e) =>
									setDraft((prev) => ({
										...prev,
										[route.providerField]: e.target.value || null,
									}))
								}
							>
								<option value="">Auto (Highest Priority)</option>
								{capableProviders.map((p) => (
									<option key={p.id} value={p.id}>
										{p.displayName} {p.configured ? "✓" : "(no key)"}
									</option>
								))}
							</select>
							<input
								type="text"
								className="sharp-input"
								style={{ fontFamily: "var(--font-mono)" }}
								list={`route-models-${route.key}`}
								value={selectedModel}
								onChange={(e) =>
									setDraft((prev) => ({
										...prev,
										[route.modelField]: e.target.value || null,
									}))
								}
								placeholder={
									chosen?.selectedModel
										? `Provider default (${chosen.selectedModel})`
										: "Provider default model"
								}
							/>
							<datalist id={`route-models-${route.key}`}>
								{(chosen?.lastModelsCache ?? []).map((m) => (
									<option key={m.id} value={m.id} />
								))}
							</datalist>
						</div>
					</div>
				)
			})}

			<div className="settings-section-card" style={{ gap: "8px" }}>
				<strong style={{ fontSize: "13px", color: "var(--color-text-main)" }}>
					Active Failover Order
				</strong>
				{orderedActive.length === 0 ? (
					<div style={{ fontSize: "12px", color: "var(--color-status-amber)" }}>
						No active configured providers yet. Add an API key in Providers & Keys.
					</div>
				) : (
					<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
						{orderedActive.map((p, idx) => (
							<span
								key={p.id}
								className="settings-badge"
								style={{ fontFamily: "var(--font-mono)" }}
							>
								#{idx + 1} {p.displayName} ({p.selectedModel || "default"})
							</span>
						))}
					</div>
				)}
			</div>

			<div style={{ display: "flex", justifyContent: "flex-end" }}>
				<SharpButton
					variant="primary"
					disabled={saving}
					onClick={() => void handleSave()}
				>
					<Save size={14} /> {saving ? "Saving..." : "Save Routing"}
				</SharpButton>
			</div>
		</div>
	)
}
