import type React from "react"
import { useEffect, useState } from "react"
import {
	CheckCircle2,
	MessageSquare,
	Save,
	ShieldAlert,
	Sliders,
} from "lucide-react"
import { API_BASE_URL } from "../../services/api"
import type { AgentGeneralSettings } from "../../types"
import { SharpButton } from "../ui/SharpButton"

interface GeneralSettingsTabProps {
	agentId: string
	onShowToast: (type: "success" | "error", message: string) => void
}

const DEFAULT_GENERAL_SETTINGS: AgentGeneralSettings = {
	prefix: ".",
	welcomeMessage: "Selamat datang di grup @user!",
	goodbyeMessage: "Selamat tinggal @user!",
	autoRead: false,
	typingIndicator: true,
	interactiveButtonsEnabled: true,
	panelUpdateMode: "hybrid",
	cooldownEnabled: true,
	cooldownWindowMinutes: 5,
	cooldownQuota: 3,
	cooldownWarningThreshold: 5,
	cooldownBlacklistThreshold: 5,
	antiCallEnabled: false,
	antiCallAutoBlacklist: false,
	autoReadStatus: false,
	autoReactStatusEmoji: null,
}

/** Per-agent command prefix, greeting templates, behavior switches, and anti-spam cooldown editor. */
export const GeneralSettingsTab: React.FC<GeneralSettingsTabProps> = ({
	agentId,
	onShowToast,
}) => {
	const [settings, setSettings] = useState<AgentGeneralSettings>(
		DEFAULT_GENERAL_SETTINGS,
	)
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)

	useEffect(() => {
		let cancelled = false
		fetch(`${API_BASE_URL}/api/agents/${agentId}/settings`)
			.then((res) => res.json())
			.then((json) => {
				if (!cancelled && json.success && json.data) {
					setSettings({
						...DEFAULT_GENERAL_SETTINGS,
						...json.data,
					})
				}
			})
			.catch((err) => {
				if (!cancelled) {
					onShowToast("error", `Failed to load general settings: ${err}`)
				}
			})
			.finally(() => {
				if (!cancelled) setLoading(false)
			})
		return () => {
			cancelled = true
		}
	}, [agentId, onShowToast])

	const handleSave = async () => {
		setSaving(true)
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/settings`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(settings),
				},
			)
			const json = await res.json()
			if (json.success) {
				onShowToast("success", "General settings saved successfully")
			} else {
				onShowToast("error", json.message || "Failed to save settings")
			}
		} catch (err) {
			onShowToast("error", `Error: ${err}`)
		} finally {
			setSaving(false)
		}
	}

	if (loading) {
		return (
			<div
				className="sharp-subcard"
				style={{
					padding: "40px",
					textAlign: "center",
					color: "var(--color-text-muted)",
				}}
			>
				Loading general settings...
			</div>
		)
	}

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
			{/* Command Prefix Setting */}
			<div className="settings-section-card">
				<div>
					<h4
						style={{
							fontSize: "15px",
							fontWeight: 700,
							display: "flex",
							alignItems: "center",
							gap: "8px",
							color: "var(--color-text-main)",
						}}
					>
						<Sliders size={17} color="var(--color-primary-pink)" /> Default
						Command Prefix
					</h4>
					<p
						style={{
							fontSize: "12.5px",
							color: "var(--color-text-muted)",
							marginTop: "4px",
						}}
					>
						Leading symbol used to trigger bot commands (for example{" "}
						<code style={{ fontFamily: "var(--font-mono)" }}>.</code> or{" "}
						<code style={{ fontFamily: "var(--font-mono)" }}>!</code>).
					</p>
				</div>

				<input
					type="text"
					className="sharp-input"
					value={settings.prefix}
					maxLength={3}
					onChange={(e) =>
						setSettings((prev) => ({ ...prev, prefix: e.target.value }))
					}
					style={{
						width: "120px",
						fontFamily: "var(--font-mono)",
						fontSize: "17px",
						fontWeight: 700,
						textAlign: "center",
					}}
				/>
			</div>

			{/* Greeting Templates */}
			<div className="settings-section-card">
				<h4
					style={{
						fontSize: "15px",
						fontWeight: 700,
						display: "flex",
						alignItems: "center",
						gap: "8px",
						color: "var(--color-text-main)",
					}}
				>
					<MessageSquare size={17} color="var(--color-primary-pink)" /> Group
					Greeting Templates
				</h4>

				<div className="modal-field">
					<label htmlFor="gen-welcome-msg" className="modal-field__label">
						Welcome Message Template
					</label>
					<textarea
						id="gen-welcome-msg"
						rows={3}
						className="sharp-textarea"
						value={settings.welcomeMessage || ""}
						placeholder="Selamat datang @user di grup @group!"
						onChange={(e) =>
							setSettings((prev) => ({
								...prev,
								welcomeMessage: e.target.value,
							}))
						}
					/>
					<span style={{ fontSize: "11.5px", color: "var(--color-text-dim)" }}>
						Supports <code style={{ fontFamily: "var(--font-mono)" }}>@user</code>{" "}
						mention and{" "}
						<code style={{ fontFamily: "var(--font-mono)" }}>@group</code>{" "}
						subject placeholders.
					</span>
				</div>

				<div className="modal-field">
					<label htmlFor="gen-goodbye-msg" className="modal-field__label">
						Goodbye Message Template
					</label>
					<textarea
						id="gen-goodbye-msg"
						rows={3}
						className="sharp-textarea"
						value={settings.goodbyeMessage || ""}
						placeholder="Selamat tinggal @user!"
						onChange={(e) =>
							setSettings((prev) => ({
								...prev,
								goodbyeMessage: e.target.value,
							}))
						}
					/>
				</div>
			</div>

			{/* Behavior Toggles */}
			<div className="settings-section-card">
				<h4
					style={{
						fontSize: "15px",
						fontWeight: 700,
						display: "flex",
						alignItems: "center",
						gap: "8px",
						color: "var(--color-text-main)",
					}}
				>
					<CheckCircle2 size={17} color="var(--color-primary-pink)" /> Behavior
					Preferences
				</h4>

				{[
					{
						label: "Typing Indicator",
						desc: 'Displays active "typing..." presence while processing commands or AI.',
						checked: settings.typingIndicator,
						onToggle: () =>
							setSettings((prev) => ({
								...prev,
								typingIndicator: !prev.typingIndicator,
							})),
					},
					{
						label: "Auto-Read Incoming Messages",
						desc: "Automatically marks incoming WhatsApp messages with blue read receipts.",
						checked: settings.autoRead,
						onToggle: () =>
							setSettings((prev) => ({ ...prev, autoRead: !prev.autoRead })),
					},
					{
						label: "Interactive Button Menus",
						desc: "Sends WhatsApp interactive buttons and lists on supported command menus. Turn OFF to force classic Legacy text commands (auto-falls back to Legacy text on send error).",
						checked: settings.interactiveButtonsEnabled ?? true,
						onToggle: () =>
							setSettings((prev) => ({
								...prev,
								interactiveButtonsEnabled: !(
									prev.interactiveButtonsEnabled ?? true
								),
							})),
					},
					{
						label: "Panel Edit / Replace Mode",
						desc: "Prevents menu clutter: edits text menus in-place (< 14m) in Legacy mode and auto-replaces previous bot button panels on navigation.",
						checked: (settings.panelUpdateMode ?? "hybrid") === "hybrid",
						onToggle: () =>
							setSettings((prev) => ({
								...prev,
								panelUpdateMode:
									(prev.panelUpdateMode ?? "hybrid") === "hybrid"
										? "new"
										: "hybrid",
							})),
					},
					{
						label: "Anti-Call Auto-Reject",
						desc: "Rejects incoming voice/video calls and dispatches a warning reply.",
						checked: settings.antiCallEnabled ?? false,
						onToggle: () =>
							setSettings((prev) => ({
								...prev,
								antiCallEnabled: !(prev.antiCallEnabled ?? false),
							})),
					},
					{
						label: "Auto-View WhatsApp Status (Stories)",
						desc: "Automatically reads incoming WhatsApp Status updates silently.",
						checked: settings.autoReadStatus ?? false,
						onToggle: () =>
							setSettings((prev) => ({
								...prev,
								autoReadStatus: !(prev.autoReadStatus ?? false),
							})),
					},
				].map((row) => (
					<div key={row.label} className="settings-toggle-row">
						<div>
							<span
								style={{
									fontSize: "13.5px",
									fontWeight: 600,
									color: "var(--color-text-main)",
									display: "block",
								}}
							>
								{row.label}
							</span>
							<span
								style={{ fontSize: "12px", color: "var(--color-text-muted)" }}
							>
								{row.desc}
							</span>
						</div>
						<button
							type="button"
							role="switch"
							aria-checked={row.checked}
							onClick={row.onToggle}
							className={`tactical-switch ${row.checked ? "tactical-switch--on" : "tactical-switch--off"}`}
						>
							{row.checked ? "ON" : "OFF"}
						</button>
					</div>
				))}

				{(settings.antiCallEnabled ?? false) && (
					<div
						className="settings-toggle-row"
						style={{
							borderColor: "var(--color-status-red-border)",
							background: "var(--color-status-red-bg)",
						}}
					>
						<div>
							<span
								style={{
									fontSize: "13px",
									fontWeight: 700,
									display: "block",
									color: "var(--color-status-red)",
								}}
							>
								Auto-Blacklist &amp; Block Repeat Callers
							</span>
							<span
								style={{ fontSize: "12px", color: "var(--color-text-muted)" }}
							>
								Automatically blocks callers triggering 2+ calls within 10
								minutes.
							</span>
						</div>
						<button
							type="button"
							role="switch"
							aria-checked={settings.antiCallAutoBlacklist ?? false}
							onClick={() =>
								setSettings((prev) => ({
									...prev,
									antiCallAutoBlacklist: !(prev.antiCallAutoBlacklist ?? false),
								}))
							}
							className={`tactical-switch ${(settings.antiCallAutoBlacklist ?? false) ? "tactical-switch--on" : "tactical-switch--off"}`}
						>
							{settings.antiCallAutoBlacklist ? "ON" : "OFF"}
						</button>
					</div>
				)}

				<div className="settings-toggle-row">
					<div>
						<span
							style={{
								fontSize: "13.5px",
								fontWeight: 600,
								color: "var(--color-text-main)",
								display: "block",
							}}
						>
							Auto-React Status Emoji
						</span>
						<span
							style={{ fontSize: "12px", color: "var(--color-text-muted)" }}
						>
							Leave blank to disable, or specify an emoji (e.g. ❤️) to auto-react
							on Stories.
						</span>
					</div>
					<input
						type="text"
						maxLength={8}
						placeholder="OFF"
						className="sharp-input"
						value={settings.autoReactStatusEmoji ?? ""}
						onChange={(e) =>
							setSettings((prev) => ({
								...prev,
								autoReactStatusEmoji: e.target.value || null,
							}))
						}
						style={{ width: "78px", textAlign: "center" }}
					/>
				</div>
			</div>

			{/* Anti-Spam Cooldown */}
			<div className="settings-section-card">
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "12px",
					}}
				>
					<div>
						<h4
							style={{
								fontSize: "15px",
								fontWeight: 700,
								display: "flex",
								alignItems: "center",
								gap: "8px",
								color: "var(--color-text-main)",
							}}
						>
							<ShieldAlert size={17} color="var(--color-primary-pink)" />{" "}
							Anti-Spam Rate Limiter &amp; Cooldown
						</h4>
						<span
							style={{
								fontSize: "12px",
								color: "var(--color-text-muted)",
								marginTop: "4px",
								display: "block",
							}}
						>
							Throttles per-user command frequency in private and group chats to
							prevent abuse.
						</span>
					</div>
					<button
						type="button"
						role="switch"
						aria-checked={settings.cooldownEnabled ?? true}
						onClick={() =>
							setSettings((prev) => ({
								...prev,
								cooldownEnabled: !(prev.cooldownEnabled ?? true),
							}))
						}
						className={`tactical-switch ${(settings.cooldownEnabled ?? true) ? "tactical-switch--on" : "tactical-switch--off"}`}
					>
						{(settings.cooldownEnabled ?? true) ? "ON" : "OFF"}
					</button>
				</div>

				{(settings.cooldownEnabled ?? true) && (
					<div
						className="sharp-subcard settings-field-grid"
						style={{ padding: "14px" }}
					>
						<div className="modal-field">
							<label htmlFor="cd-quota" className="modal-field__label">
								Command Quota
							</label>
							<input
								id="cd-quota"
								type="number"
								min={1}
								max={50}
								className="sharp-input"
								value={settings.cooldownQuota ?? 3}
								onChange={(e) =>
									setSettings((prev) => ({
										...prev,
										cooldownQuota: Number.parseInt(e.target.value, 10) || 3,
									}))
								}
							/>
							<span
								style={{ fontSize: "11px", color: "var(--color-text-dim)" }}
							>
								Default: 3 commands
							</span>
						</div>

						<div className="modal-field">
							<label htmlFor="cd-window" className="modal-field__label">
								Window (Minutes)
							</label>
							<input
								id="cd-window"
								type="number"
								min={1}
								max={60}
								className="sharp-input"
								value={settings.cooldownWindowMinutes ?? 5}
								onChange={(e) =>
									setSettings((prev) => ({
										...prev,
										cooldownWindowMinutes:
											Number.parseInt(e.target.value, 10) || 5,
									}))
								}
							/>
							<span
								style={{ fontSize: "11px", color: "var(--color-text-dim)" }}
							>
								Default: 5 minutes
							</span>
						</div>

						<div className="modal-field">
							<label
								htmlFor="cd-warn"
								className="modal-field__label"
								style={{ color: "var(--color-status-amber)" }}
							>
								Hard Warning (Nth)
							</label>
							<input
								id="cd-warn"
								type="number"
								min={2}
								max={50}
								className="sharp-input"
								value={settings.cooldownWarningThreshold ?? 5}
								onChange={(e) =>
									setSettings((prev) => ({
										...prev,
										cooldownWarningThreshold:
											Number.parseInt(e.target.value, 10) || 5,
									}))
								}
							/>
							<span
								style={{ fontSize: "11px", color: "var(--color-text-dim)" }}
							>
								Final warning before auto-ban (Default: 5)
							</span>
						</div>

						<div className="modal-field">
							<label
								htmlFor="cd-ban"
								className="modal-field__label"
								style={{ color: "var(--color-status-red)" }}
							>
								Auto-Blacklist Threshold
							</label>
							<input
								id="cd-ban"
								type="number"
								min={2}
								max={50}
								className="sharp-input"
								value={settings.cooldownBlacklistThreshold ?? 5}
								onChange={(e) =>
									setSettings((prev) => ({
										...prev,
										cooldownBlacklistThreshold:
											Number.parseInt(e.target.value, 10) || 5,
									}))
								}
							/>
							<span
								style={{ fontSize: "11px", color: "var(--color-text-dim)" }}
							>
								Automatically blacklists above this count (Default: 5)
							</span>
						</div>
					</div>
				)}
			</div>

			<div style={{ display: "flex", justifyContent: "flex-end" }}>
				<SharpButton
					variant="primary"
					onClick={() => void handleSave()}
					disabled={saving}
				>
					<Save size={15} />{" "}
					{saving ? "Saving Changes..." : "Save General Settings"}
				</SharpButton>
			</div>
		</div>
	)
}
