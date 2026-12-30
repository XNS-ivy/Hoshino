import type React from "react"
import { useEffect, useState } from "react"
import {
	CheckCircle2,
	MessageSquare,
	Save,
	ShieldAlert,
	Sliders,
	Sparkles,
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
	aiAutoReplyEnabled: false,
	aiAutoReplyDmEnabled: false,
	aiReplyMode: "concise",
	aiReactionStickerEnabled: false,
	aiSplitMessagesEnabled: true,
	aiCooldownSeconds: 4,
	aiTimezone: "Asia/Jakarta",
}

/** Per-agent command prefix, greeting templates, behavior switches, and anti-spam cooldown editor. */
export const GeneralSettingsTab: React.FC<GeneralSettingsTabProps> = ({
	agentId,
	onShowToast,
}) => {
	const [settings, setSettings] = useState<AgentGeneralSettings>(
		DEFAULT_GENERAL_SETTINGS,
	)
	const [savedSettings, setSavedSettings] = useState<AgentGeneralSettings>(
		DEFAULT_GENERAL_SETTINGS,
	)
	const [loading, setLoading] = useState(true)
	const [saving, setSaving] = useState(false)
	const [savingSwitchKey, setSavingSwitchKey] = useState<string | null>(null)

	useEffect(() => {
		let cancelled = false
		fetch(`${API_BASE_URL}/api/agents/${agentId}/settings`)
			.then((res) => res.json())
			.then((json) => {
				if (!cancelled && json.success && json.data) {
					const merged = {
						...DEFAULT_GENERAL_SETTINGS,
						...json.data,
					}
					setSettings(merged)
					setSavedSettings(merged)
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

	const persistSwitchPatch = async (
		patch: Partial<AgentGeneralSettings>,
		switchKey: string,
		successMessage: string,
	) => {
		if (savingSwitchKey === switchKey) return
		const previousSnapshot = { ...settings }
		setSettings((prev) => ({ ...prev, ...patch }))
		setSavingSwitchKey(switchKey)

		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/settings`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(patch),
				},
			)
			const json = await res.json()
			if (json.success) {
				setSavedSettings((prev) => ({ ...prev, ...patch }))
				onShowToast("success", successMessage)
			} else {
				setSettings((prev) => ({
					...prev,
					...Object.fromEntries(
						Object.keys(patch).map((k) => [
							k,
							previousSnapshot[k as keyof AgentGeneralSettings],
						]),
					),
				}))
				onShowToast("error", json.message || "Failed to save setting")
			}
		} catch (err) {
			setSettings((prev) => ({
				...prev,
				...Object.fromEntries(
					Object.keys(patch).map((k) => [
						k,
						previousSnapshot[k as keyof AgentGeneralSettings],
					]),
				),
			}))
			onShowToast("error", `Error saving setting: ${err}`)
		} finally {
			setSavingSwitchKey(null)
		}
	}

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
				setSavedSettings({ ...settings })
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

	const hasUnsavedFieldChanges =
		settings.prefix !== savedSettings.prefix ||
		(settings.welcomeMessage ?? "") !== (savedSettings.welcomeMessage ?? "") ||
		(settings.goodbyeMessage ?? "") !== (savedSettings.goodbyeMessage ?? "") ||
		(settings.autoReactStatusEmoji ?? null) !==
			(savedSettings.autoReactStatusEmoji ?? null) ||
		(settings.cooldownQuota ?? 3) !== (savedSettings.cooldownQuota ?? 3) ||
		(settings.cooldownWindowMinutes ?? 5) !==
			(savedSettings.cooldownWindowMinutes ?? 5) ||
		(settings.cooldownWarningThreshold ?? 5) !==
			(savedSettings.cooldownWarningThreshold ?? 5) ||
		(settings.cooldownBlacklistThreshold ?? 5) !==
			(savedSettings.cooldownBlacklistThreshold ?? 5) ||
		(settings.aiCooldownSeconds ?? 4) !==
			(savedSettings.aiCooldownSeconds ?? 4) ||
		(settings.aiTimezone ?? "Asia/Jakarta") !==
			(savedSettings.aiTimezone ?? "Asia/Jakarta") ||
		(settings.aiReplyMode ?? "concise") !==
			(savedSettings.aiReplyMode ?? "concise")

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
					id="gen-command-prefix"
					name="commandPrefix"
					aria-label="Default Command Prefix"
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
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "12px",
						flexWrap: "wrap",
					}}
				>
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
					<span className="settings-badge settings-badge--lavender">
						Switches auto-save
					</span>
				</div>

				{[
					{
						key: "typingIndicator",
						label: "Typing Indicator",
						desc: 'Displays active "typing..." presence while processing commands or AI.',
						checked: settings.typingIndicator,
						onToggle: () => {
							const next = !settings.typingIndicator
							void persistSwitchPatch(
								{ typingIndicator: next },
								"typingIndicator",
								`Typing Indicator ${next ? "enabled" : "disabled"}`,
							)
						},
					},
					{
						key: "autoRead",
						label: "Auto-Read Incoming Messages",
						desc: "Automatically marks incoming WhatsApp messages with blue read receipts.",
						checked: settings.autoRead,
						onToggle: () => {
							const next = !settings.autoRead
							void persistSwitchPatch(
								{ autoRead: next },
								"autoRead",
								`Auto-Read Messages ${next ? "enabled" : "disabled"}`,
							)
						},
					},
					{
						key: "interactiveButtonsEnabled",
						label: "Interactive Button Menus",
						desc: "Sends WhatsApp interactive buttons on supported command menus. Turn OFF to force classic Legacy text commands (auto-falls back to Legacy text on failure).",
						checked: settings.interactiveButtonsEnabled ?? true,
						onToggle: () => {
							const next = !(settings.interactiveButtonsEnabled ?? true)
							void persistSwitchPatch(
								{ interactiveButtonsEnabled: next },
								"interactiveButtonsEnabled",
								next
									? "Interactive Button Menus enabled"
									: "Switched to Legacy Text Mode",
							)
						},
					},
					{
						key: "panelUpdateMode",
						label: "Panel Edit / Replace Mode",
						desc: "Prevents menu clutter: edits text menus in-place (< 14m) in Legacy mode and auto-replaces previous bot button panels on navigation.",
						checked: (settings.panelUpdateMode ?? "hybrid") === "hybrid",
						onToggle: () => {
							const next =
								(settings.panelUpdateMode ?? "hybrid") === "hybrid"
									? "new"
									: "hybrid"
							void persistSwitchPatch(
								{ panelUpdateMode: next },
								"panelUpdateMode",
								next === "hybrid"
									? "Hybrid Panel Edit/Replace mode enabled"
									: "Standard new-message panel mode enabled",
							)
						},
					},
					{
						key: "antiCallEnabled",
						label: "Anti-Call Auto-Reject",
						desc: "Rejects incoming voice/video calls and dispatches a warning reply.",
						checked: settings.antiCallEnabled ?? false,
						onToggle: () => {
							const next = !(settings.antiCallEnabled ?? false)
							void persistSwitchPatch(
								{ antiCallEnabled: next },
								"antiCallEnabled",
								`Anti-Call Auto-Reject ${next ? "enabled" : "disabled"}`,
							)
						},
					},
					{
						key: "autoReadStatus",
						label: "Auto-View WhatsApp Status (Stories)",
						desc: "Automatically reads incoming WhatsApp Status updates silently.",
						checked: settings.autoReadStatus ?? false,
						onToggle: () => {
							const next = !(settings.autoReadStatus ?? false)
							void persistSwitchPatch(
								{ autoReadStatus: next },
								"autoReadStatus",
								`Auto-View Status ${next ? "enabled" : "disabled"}`,
							)
						},
					},
				].map((row) => (
					<div key={row.key} className="settings-toggle-row">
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
							disabled={savingSwitchKey === row.key}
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
							disabled={savingSwitchKey === "antiCallAutoBlacklist"}
							onClick={() => {
								const next = !(settings.antiCallAutoBlacklist ?? false)
								void persistSwitchPatch(
									{ antiCallAutoBlacklist: next },
									"antiCallAutoBlacklist",
									`Auto-Blacklist Repeat Callers ${next ? "enabled" : "disabled"}`,
								)
							}}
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
						id="gen-auto-react-emoji"
						name="autoReactStatusEmoji"
						aria-label="Auto-React Status Emoji"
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
						disabled={savingSwitchKey === "cooldownEnabled"}
						onClick={() => {
							const next = !(settings.cooldownEnabled ?? true)
							void persistSwitchPatch(
								{ cooldownEnabled: next },
								"cooldownEnabled",
								`Anti-Spam Rate Limiter ${next ? "enabled" : "disabled"}`,
							)
						}}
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

			{/* Full-Throttle Hoshino AI */}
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
							<Sparkles size={17} color="var(--color-primary-pink)" />{" "}
							Full-Throttle Hoshino AI (Master Switch)
						</h4>
						<span
							style={{
								fontSize: "12px",
								color: "var(--color-text-muted)",
								marginTop: "4px",
								display: "block",
							}}
						>
							Enables passive mention/reply Hoshino persona across enabled
							groups. Auto-disables &amp; snapshots .ai/.hoshino per active
							group until turned OFF.
						</span>
					</div>
					<button
						type="button"
						role="switch"
						aria-checked={settings.aiAutoReplyEnabled ?? false}
						disabled={savingSwitchKey === "aiAutoReplyEnabled"}
						onClick={() => {
							const next = !(settings.aiAutoReplyEnabled ?? false)
							void persistSwitchPatch(
								{ aiAutoReplyEnabled: next },
								"aiAutoReplyEnabled",
								`Full-Throttle Hoshino AI ${next ? "enabled" : "disabled"}`,
							)
						}}
						className={`tactical-switch ${(settings.aiAutoReplyEnabled ?? false) ? "tactical-switch--on" : "tactical-switch--off"}`}
					>
						{(settings.aiAutoReplyEnabled ?? false) ? "ON" : "OFF"}
					</button>
				</div>

				<div
					className="sharp-subcard settings-field-grid"
					style={{ padding: "14px", gap: "12px" }}
				>
					<label
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontSize: "12.5px",
							color: "var(--color-text-main)",
							cursor: "pointer",
						}}
					>
						<input
							type="checkbox"
							checked={Boolean(settings.aiAutoReplyDmEnabled)}
							disabled={savingSwitchKey === "aiAutoReplyDmEnabled"}
							onChange={(e) => {
								const next = e.target.checked
								void persistSwitchPatch(
									{ aiAutoReplyDmEnabled: next },
									"aiAutoReplyDmEnabled",
									`DM Auto-Reply ${next ? "enabled" : "disabled"}`,
								)
							}}
						/>
						Auto-Reply in Direct Messages (no tag)
					</label>

					<label
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontSize: "12.5px",
							color: "var(--color-text-main)",
							cursor: "pointer",
						}}
					>
						<input
							type="checkbox"
							checked={settings.aiSplitMessagesEnabled ?? true}
							disabled={savingSwitchKey === "aiSplitMessagesEnabled"}
							onChange={(e) => {
								const next = e.target.checked
								void persistSwitchPatch(
									{ aiSplitMessagesEnabled: next },
									"aiSplitMessagesEnabled",
									`Smart bubble splitting ${next ? "enabled" : "disabled"}`,
								)
							}}
						/>
						Smart Bubble Split + Typing Delay
					</label>

					<label
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							fontSize: "12.5px",
							color: "var(--color-text-main)",
							cursor: "pointer",
						}}
					>
						<input
							type="checkbox"
							checked={Boolean(settings.aiReactionStickerEnabled)}
							disabled={savingSwitchKey === "aiReactionStickerEnabled"}
							onChange={(e) => {
								const next = e.target.checked
								void persistSwitchPatch(
									{ aiReactionStickerEnabled: next },
									"aiReactionStickerEnabled",
									`Reaction stickers ${next ? "enabled" : "disabled"}`,
								)
							}}
						/>
						Expression Reaction Stickers
					</label>

					<div className="modal-field">
						<label htmlFor="ai-reply-mode" className="modal-field__label">
							Default Output Mode
						</label>
						<select
							id="ai-reply-mode"
							className="sharp-input"
							value={settings.aiReplyMode ?? "concise"}
							onChange={(e) =>
								setSettings((prev) => ({
									...prev,
									aiReplyMode:
										e.target.value === "normal" ? "normal" : "concise",
								}))
							}
						>
							<option value="concise">Concise (Ringkas)</option>
							<option value="normal">Normal (Lengkap)</option>
						</select>
					</div>

					<div className="modal-field">
						<label htmlFor="ai-cooldown-sec" className="modal-field__label">
							Soft Cooldown (Seconds)
						</label>
						<input
							id="ai-cooldown-sec"
							type="number"
							min={0}
							max={60}
							className="sharp-input"
							value={settings.aiCooldownSeconds ?? 4}
							onChange={(e) =>
								setSettings((prev) => ({
									...prev,
									aiCooldownSeconds: Math.max(
										0,
										Math.min(60, Number.parseInt(e.target.value, 10) || 0),
									),
								}))
							}
						/>
					</div>

					<div className="modal-field">
						<label htmlFor="ai-timezone" className="modal-field__label">
							Time Environment (IANA TZ)
						</label>
						<input
							id="ai-timezone"
							type="text"
							className="sharp-input"
							placeholder="Asia/Jakarta"
							value={settings.aiTimezone ?? "Asia/Jakarta"}
							onChange={(e) =>
								setSettings((prev) => ({
									...prev,
									aiTimezone: e.target.value,
								}))
							}
						/>
					</div>
				</div>
			</div>

			<div
				style={{
					display: "flex",
					justifyContent: "flex-end",
					alignItems: "center",
					gap: "12px",
					flexWrap: "wrap",
				}}
			>
				{hasUnsavedFieldChanges && (
					<span className="settings-badge settings-badge--amber">
						Unsaved text / number changes
					</span>
				)}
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
