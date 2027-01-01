import type React from "react"
import { useState } from "react"
import { Activity, GitCompare, RefreshCw } from "lucide-react"
import { compareAiProviders, testAiProvider } from "../../../services/api"
import type {
	AiCompareEntry,
	AiProviderItem,
	AiQualityReport,
} from "../../../types"
import { SharpButton } from "../../ui/SharpButton"

interface AiBenchmarkTabProps {
	providers: AiProviderItem[]
	onUpdated: () => Promise<void>
	onToast: (type: "success" | "error", msg: string) => void
}

/** Response quality probe (Indonesian, JSON, Hoshino Persona) and side-by-side compare view. */
export const AiBenchmarkTab: React.FC<AiBenchmarkTabProps> = ({
	providers,
	onUpdated,
	onToast,
}) => {
	const available = providers.filter((p) => p.configured || p.id === "local_llm")
	const [selectedId, setSelectedId] = useState(
		available[0]?.id || providers[0]?.id || "gemini",
	)
	const [mode, setMode] = useState<"quick" | "quality" | "custom">("quality")
	const [customPrompt, setCustomPrompt] = useState(
		"Jelaskan strategi gacha Blue Archive secara singkat dalam 3 poin.",
	)
	const [runningProbe, setRunningProbe] = useState(false)
	const [report, setReport] = useState<AiQualityReport | null>(null)

	const [compareIds, setCompareIds] = useState<string[]>(
		available.slice(0, 2).map((p) => p.id),
	)
	const [comparePrompt, setComparePrompt] = useState(
		"Sapa Sensei sebagai Takanashi Hoshino dalam 2 kalimat santai bahasa Indonesia.",
	)
	const [runningCompare, setRunningCompare] = useState(false)
	const [compareResults, setCompareResults] = useState<AiCompareEntry[]>([])

	const handleRunProbe = async () => {
		setRunningProbe(true)
		try {
			const res = await testAiProvider(selectedId, {
				mode,
				customPrompt: mode === "custom" ? customPrompt : undefined,
			})
			setReport(res)
			onToast(
				res.status === "fail" ? "error" : "success",
				`${res.providerId}: ${res.status.toUpperCase()} (${res.score}/100)`,
			)
			await onUpdated()
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Probe failed",
			)
		} finally {
			setRunningProbe(false)
		}
	}

	const toggleCompareId = (id: string) => {
		setCompareIds((prev) =>
			prev.includes(id)
				? prev.filter((item) => item !== id)
				: prev.length < 4
					? [...prev, id]
					: prev,
		)
	}

	const handleRunCompare = async () => {
		if (compareIds.length === 0) return
		setRunningCompare(true)
		try {
			const entries = await compareAiProviders({
				targets: compareIds.map((providerId) => ({ providerId })),
				prompt: comparePrompt,
			})
			setCompareResults(entries)
		} catch (err) {
			onToast(
				"error",
				err instanceof Error ? err.message : "Compare failed",
			)
		} finally {
			setRunningCompare(false)
		}
	}

	const badgeColor = (status: string) =>
		status === "pass"
			? "var(--color-status-green)"
			: status === "warn"
				? "var(--color-status-amber)"
				: "var(--color-status-red)"

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* Quality Probe */}
			<div className="settings-section-card" style={{ gap: "10px" }}>
				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					<Activity size={16} color="var(--color-primary-pink)" />
					<strong style={{ fontSize: "14px", color: "var(--color-text-main)" }}>
						Single-Provider Quality Suite
					</strong>
				</div>

				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
						gap: "10px",
					}}
				>
					<select
						className="sharp-input"
						value={selectedId}
						onChange={(e) => setSelectedId(e.target.value)}
					>
						{providers.map((p) => (
							<option key={p.id} value={p.id}>
								{p.displayName} ({p.selectedModel || "default"})
							</option>
						))}
					</select>
					<select
						className="sharp-input"
						value={mode}
						onChange={(e) =>
							setMode(e.target.value as "quick" | "quality" | "custom")
						}
					>
						<option value="quality">Quality Suite (ID + JSON + Persona)</option>
						<option value="quick">Quick Ping</option>
						<option value="custom">Custom Prompt</option>
					</select>
					<SharpButton
						variant="primary"
						disabled={runningProbe}
						onClick={() => void handleRunProbe()}
					>
						{runningProbe ? (
							<RefreshCw size={14} className="spin" />
						) : (
							<Activity size={14} />
						)}{" "}
						Run Probe
					</SharpButton>
				</div>

				{mode === "custom" && (
					<textarea
						className="sharp-input"
						rows={2}
						value={customPrompt}
						onChange={(e) => setCustomPrompt(e.target.value)}
						placeholder="Type a custom evaluation prompt..."
					/>
				)}

				{report && (
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						<div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
							<span
								className="settings-badge"
								style={{
									color: badgeColor(report.status),
									borderColor: badgeColor(report.status),
									fontFamily: "var(--font-mono)",
								}}
							>
								{report.status.toUpperCase()} · {report.score}/100
							</span>
							<span className="settings-badge" style={{ fontFamily: "var(--font-mono)" }}>
								{report.latencyMs}ms · {report.speedTier.toUpperCase()}
							</span>
							{report.completionTokens !== undefined && (
								<span className="settings-badge" style={{ fontFamily: "var(--font-mono)" }}>
									{report.promptTokens ?? 0} in / {report.completionTokens} out
								</span>
							)}
						</div>

						{report.checks.map((c) => (
							<div
								key={c.id}
								style={{
									padding: "8px 10px",
									background: "var(--color-surface-inset)",
									borderLeft: `3px solid ${badgeColor(c.status)}`,
									fontSize: "12px",
								}}
							>
								<div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
									<strong style={{ color: "var(--color-text-main)" }}>{c.label}</strong>
									<span style={{ fontFamily: "var(--font-mono)", color: badgeColor(c.status) }}>
										{c.status.toUpperCase()} · {c.latencyMs}ms
									</span>
								</div>
								<div style={{ color: "var(--color-text-dim)", marginTop: "2px" }}>{c.detail}</div>
								{c.preview && (
									<div style={{ color: "var(--color-text-muted)", marginTop: "4px", whiteSpace: "pre-wrap" }}>
										{c.preview}
									</div>
								)}
							</div>
						))}
					</div>
				)}
			</div>

			{/* Side-by-Side Compare */}
			<div className="settings-section-card" style={{ gap: "10px" }}>
				<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
					<GitCompare size={16} color="var(--color-accent-lavender)" />
					<strong style={{ fontSize: "14px", color: "var(--color-text-main)" }}>
						Side-by-Side Compare (up to 4)
					</strong>
				</div>

				<div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
					{providers.map((p) => {
						const active = compareIds.includes(p.id)
						return (
							<button
								key={p.id}
								type="button"
								className={`tactical-switch ${active ? "tactical-switch--on" : "tactical-switch--off"}`}
								onClick={() => toggleCompareId(p.id)}
							>
								{p.displayName}
							</button>
						)
					})}
				</div>

				<textarea
					className="sharp-input"
					rows={2}
					value={comparePrompt}
					onChange={(e) => setComparePrompt(e.target.value)}
				/>

				<SharpButton
					variant="surface"
					disabled={runningCompare || compareIds.length === 0}
					onClick={() => void handleRunCompare()}
				>
					{runningCompare ? (
						<RefreshCw size={14} className="spin" />
					) : (
						<GitCompare size={14} />
					)}{" "}
					Compare {compareIds.length} Provider(s)
				</SharpButton>

				{compareResults.length > 0 && (
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
							gap: "10px",
						}}
					>
						{compareResults.map((entry) => (
							<div
								key={entry.providerId}
								style={{
									padding: "10px",
									background: "var(--color-surface-inset)",
									border: "1px solid var(--color-border-subtle)",
									borderTop: `3px solid ${badgeColor(entry.status)}`,
									display: "flex",
									flexDirection: "column",
									gap: "6px",
								}}
							>
								<div style={{ display: "flex", justifyContent: "space-between", gap: "6px" }}>
									<strong style={{ fontSize: "13px", color: "var(--color-text-main)" }}>
										{entry.displayName}
									</strong>
									<span style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: badgeColor(entry.status) }}>
										{entry.latencyMs}ms
									</span>
								</div>
								<div style={{ fontFamily: "var(--font-mono)", fontSize: "11px", color: "var(--color-text-dim)" }}>
									{entry.model}
								</div>
								<div style={{ fontSize: "12.5px", color: "var(--color-text-muted)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>
									{entry.error ? `Error: ${entry.error}` : entry.text}
								</div>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	)
}
