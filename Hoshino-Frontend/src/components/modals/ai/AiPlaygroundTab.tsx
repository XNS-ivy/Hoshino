import type React from "react"
import { useEffect, useRef, useState } from "react"
import { Copy, RefreshCw, Send, Sparkles, Trash2 } from "lucide-react"
import { sendAiPlaygroundChat } from "../../../services/api"
import type {
	AiPlaygroundMode,
	AiPlaygroundTurn,
	AiProviderItem,
} from "../../../types"
import { copyTextToClipboard } from "../../../utils/clipboard"
import { SharpButton } from "../../ui/SharpButton"

interface AiPlaygroundTabProps {
	providers: AiProviderItem[]
	onToast: (type: "success" | "error", msg: string) => void
}

/** Interactive multi-turn chatbot panel for testing live AI providers, Hoshino persona, mood, and action tags. */
export const AiPlaygroundTab: React.FC<AiPlaygroundTabProps> = ({
	providers,
	onToast,
}) => {
	const [providerId, setProviderId] = useState("auto")
	const [modelOverride, setModelOverride] = useState("")
	const [mode, setMode] = useState<AiPlaygroundMode>("hoshino_concise")
	const [customSystemPrompt, setCustomSystemPrompt] = useState("")
	const [temperature, setTemperature] = useState(0.7)
	const [input, setInput] = useState("")
	const [sending, setSending] = useState(false)
	const [turns, setTurns] = useState<AiPlaygroundTurn[]>([])
	const scrollRef = useRef<HTMLDivElement | null>(null)

	const activeProvider =
		providerId === "auto"
			? null
			: (providers.find((p) => p.id === providerId) ?? null)

	useEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = scrollRef.current.scrollHeight
		}
	}, [turns, sending])

	const handleSend = async (e?: React.FormEvent) => {
		e?.preventDefault()
		const text = input.trim()
		if (!text || sending) return

		const nextTurns: AiPlaygroundTurn[] = [
			...turns,
			{ role: "user", content: text },
		]
		setTurns(nextTurns)
		setInput("")
		setSending(true)

		try {
			const res = await sendAiPlaygroundChat({
				providerId,
				model: modelOverride.trim() || undefined,
				mode,
				customSystemPrompt:
					mode === "custom" ? customSystemPrompt : undefined,
				temperature,
				messages: nextTurns
					.filter((t) => !t.error)
					.map((t) => ({ role: t.role, content: t.content })),
			})

			setTurns((prev) => [
				...prev,
				{
					role: "assistant",
					content: res.reply,
					meta: {
						providerId: res.providerId,
						model: res.model,
						latencyMs: res.latencyMs,
						speedTier: res.speedTier,
						finishReason: res.finishReason,
						promptTokens: res.promptTokens,
						completionTokens: res.completionTokens,
						mood: res.mood,
						action: res.action,
					},
				},
			])
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err)
			setTurns((prev) => [
				...prev,
				{
					role: "assistant",
					content: `Error: ${msg}`,
					error: true,
				},
			])
			onToast("error", msg)
		} finally {
			setSending(false)
		}
	}

	const handleCopy = async (text: string) => {
		const ok = await copyTextToClipboard(text)
		onToast(ok ? "success" : "error", ok ? "Copied response" : "Copy failed")
	}

	const speedColor = (tier: string) =>
		tier === "fast"
			? "var(--color-status-green)"
			: tier === "normal"
				? "var(--color-status-amber)"
				: "var(--color-status-red)"

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
			{/* Controls bar */}
			<div
				className="settings-section-card"
				style={{ gap: "10px", padding: "12px" }}
			>
				<div
					style={{
						display: "grid",
						gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
						gap: "8px",
					}}
				>
					<select
						className="sharp-input"
						value={providerId}
						onChange={(e) => {
							setProviderId(e.target.value)
							setModelOverride("")
						}}
					>
						<option value="auto">Auto Router (Priority + Failover)</option>
						{providers.map((p) => (
							<option key={p.id} value={p.id}>
								{p.displayName} {p.configured ? "✓" : "(no key)"}
							</option>
						))}
					</select>

					<input
						type="text"
						className="sharp-input"
						style={{ fontFamily: "var(--font-mono)" }}
						list="playground-model-list"
						value={modelOverride}
						onChange={(e) => setModelOverride(e.target.value)}
						placeholder={
							activeProvider?.selectedModel
								? `Model (${activeProvider.selectedModel})`
								: "Default routed model"
						}
					/>
					<datalist id="playground-model-list">
						{(activeProvider?.lastModelsCache ?? []).map((m) => (
							<option key={m.id} value={m.id} />
						))}
					</datalist>

					<select
						className="sharp-input"
						value={mode}
						onChange={(e) => setMode(e.target.value as AiPlaygroundMode)}
					>
						<option value="hoshino_concise">Hoshino (Concise WA)</option>
						<option value="hoshino_normal">Hoshino (Normal Full)</option>
						<option value="general">General Assistant</option>
						<option value="custom">Custom System Prompt</option>
					</select>

					<div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
						<span
							style={{
								fontSize: "11px",
								fontFamily: "var(--font-mono)",
								color: "var(--color-text-dim)",
								whiteSpace: "nowrap",
							}}
						>
							T={temperature.toFixed(1)}
						</span>
						<input
							type="range"
							min={0}
							max={1.5}
							step={0.1}
							value={temperature}
							onChange={(e) => setTemperature(Number(e.target.value))}
							style={{ width: "100%" }}
						/>
						<SharpButton
							variant="surface"
							size="sm"
							iconOnly
							onClick={() => setTurns([])}
							title="Clear chat"
						>
							<Trash2 size={13} />
						</SharpButton>
					</div>
				</div>

				{mode === "custom" && (
					<textarea
						className="sharp-input"
						rows={2}
						value={customSystemPrompt}
						onChange={(e) => setCustomSystemPrompt(e.target.value)}
						placeholder="Enter custom system instruction..."
					/>
				)}
			</div>

			{/* Chat history */}
			<div
				ref={scrollRef}
				style={{
					display: "flex",
					flexDirection: "column",
					gap: "10px",
					minHeight: "260px",
					maxHeight: "380px",
					overflowY: "auto",
					padding: "14px",
					background: "var(--color-surface-inset)",
					border: "1px solid var(--color-border-subtle)",
				}}
			>
				{turns.length === 0 ? (
					<div
						style={{
							margin: "auto",
							textAlign: "center",
							color: "var(--color-text-dim)",
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: "8px",
						}}
					>
						<Sparkles size={22} color="var(--color-primary-pink)" />
						<div style={{ fontSize: "13px" }}>
							Send a message to test live AI response quality, speed & persona.
						</div>
						<div style={{ display: "flex", gap: "6px", flexWrap: "wrap", justifyContent: "center" }}>
							{[
								"Pagi Hoshino, lagi ngapain?",
								"Siapa murid Abydos?",
								"Coba cek gacha 10x!",
							].map((sample) => (
								<button
									key={sample}
									type="button"
									className="settings-badge"
									style={{ cursor: "pointer" }}
									onClick={() => setInput(sample)}
								>
									{sample}
								</button>
							))}
						</div>
					</div>
				) : (
					turns.map((turn, idx) => {
						const isUser = turn.role === "user"
						return (
							<div
								key={`${turn.role}-${idx}`}
								style={{
									alignSelf: isUser ? "flex-end" : "flex-start",
									maxWidth: "84%",
									display: "flex",
									flexDirection: "column",
									gap: "4px",
								}}
							>
								<div
									style={{
										padding: "10px 12px",
										background: isUser
											? "var(--color-primary-pink)"
											: turn.error
												? "rgba(239,68,68,0.14)"
												: "var(--color-bg-card)",
										color: isUser
											? "#0B0D14"
											: turn.error
												? "var(--color-status-red)"
												: "var(--color-text-main)",
										border: isUser
											? "none"
											: "1px solid var(--color-border-subtle)",
										fontSize: "13px",
										lineHeight: 1.5,
										whiteSpace: "pre-wrap",
										wordBreak: "break-word",
									}}
								>
									{turn.content}
								</div>

								{turn.meta && (
									<div
										style={{
											display: "flex",
											flexWrap: "wrap",
											alignItems: "center",
											gap: "6px",
											fontSize: "10.5px",
											fontFamily: "var(--font-mono)",
											color: "var(--color-text-dim)",
										}}
									>
										<span>
											{turn.meta.providerId} · {turn.meta.model}
										</span>
										<span style={{ color: speedColor(turn.meta.speedTier) }}>
											{turn.meta.latencyMs}ms
										</span>
										{turn.meta.completionTokens !== undefined && (
											<span>
												{turn.meta.promptTokens ?? 0}→{turn.meta.completionTokens} tok
											</span>
										)}
										{turn.meta.mood && (
											<span style={{ color: "var(--color-primary-pink)" }}>
												mood:{turn.meta.mood}
											</span>
										)}
										{turn.meta.action && (
											<span style={{ color: "var(--color-accent-lavender)" }}>
												cmd:{turn.meta.action.command}
											</span>
										)}
										<button
											type="button"
											onClick={() => void handleCopy(turn.content)}
											style={{
												background: "none",
												border: "none",
												color: "var(--color-text-dim)",
												cursor: "pointer",
												padding: 0,
												display: "inline-flex",
											}}
											title="Copy response"
										>
											<Copy size={11} />
										</button>
									</div>
								)}
							</div>
						)
					})
				)}
				{sending && (
					<div
						style={{
							alignSelf: "flex-start",
							fontSize: "12px",
							color: "var(--color-text-dim)",
							display: "flex",
							alignItems: "center",
							gap: "6px",
						}}
					>
						<RefreshCw size={12} className="spin" /> Thinking...
					</div>
				)}
			</div>

			{/* Composer */}
			<form
				onSubmit={(e) => void handleSend(e)}
				style={{ display: "flex", gap: "8px", alignItems: "center" }}
			>
				<input
					type="text"
					className="sharp-input"
					style={{ flex: 1 }}
					value={input}
					onChange={(e) => setInput(e.target.value)}
					placeholder="Type a message to test the active AI model..."
					disabled={sending}
				/>
				<SharpButton
					type="submit"
					variant="primary"
					disabled={sending || !input.trim()}
				>
					<Send size={14} /> Send
				</SharpButton>
			</form>
		</div>
	)
}
