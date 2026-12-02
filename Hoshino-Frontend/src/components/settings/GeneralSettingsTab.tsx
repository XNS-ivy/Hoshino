import React, { useEffect, useState } from "react"
import {
	CheckCircle2,
	MessageSquare,
	Save,
	ShieldAlert,
	Sliders,
} from "lucide-react"
import { API_BASE_URL } from "../../services/api"
import type { AgentGeneralSettings } from "../../types"

interface GeneralSettingsTabProps {
	agentId: string
	onShowToast: (type: "success" | "error", message: string) => void
}

export const GeneralSettingsTab: React.FC<GeneralSettingsTabProps> = ({
	agentId,
	onShowToast,
}) => {
	const [settings, setSettings] = useState<AgentGeneralSettings>({
		prefix: ".",
		welcomeMessage: "Selamat datang di grup @user!",
		goodbyeMessage: "Selamat tinggal @user!",
		autoRead: false,
		typingIndicator: true,
		cooldownEnabled: true,
		cooldownWindowMinutes: 5,
		cooldownQuota: 3,
		cooldownWarningThreshold: 5,
		cooldownBlacklistThreshold: 5,
		antiCallEnabled: false,
		antiCallAutoBlacklist: false,
		autoReadStatus: false,
		autoReactStatusEmoji: null,
	})
	const [loading, setLoading] = useState(false)
	const [saving, setSaving] = useState(false)

	useEffect(() => {
		const fetchSettings = async () => {
			setLoading(true)
			try {
				const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}/settings`)
				const json = await res.json()
				if (json.success && json.data) {
					setSettings(json.data)
				}
			} catch (err) {
				onShowToast("error", `Failed to load general settings: ${err}`)
			} finally {
				setLoading(false)
			}
		}

		fetchSettings()
	}, [agentId, onShowToast])

	const handleSave = async () => {
		setSaving(true)
		try {
			const res = await fetch(`${API_BASE_URL}/api/agents/${agentId}/settings`, {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(settings),
			})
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
			<div style={{ padding: "40px", textAlign: "center", color: "var(--text-muted)" }}>
				Loading general settings...
			</div>
		)
	}

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
			{/* Command Prefix Setting */}
			<div
				style={{
					background: "rgba(255, 255, 255, 0.04)",
					border: "1px solid var(--border-color)",
					borderRadius: "12px",
					padding: "18px",
				}}
			>
				<h4 style={{ fontSize: "0.95rem", fontWeight: 600, marginBottom: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
					<Sliders size={18} color="var(--primary-cyan)" /> Default Command Prefix
				</h4>
				<p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "14px" }}>
					Karakter awalan untuk memicu perintah bot (contoh: <code>.</code> atau <code>!</code>).
				</p>
				<input
					type="text"
					value={settings.prefix}
					maxLength={3}
					onChange={(e) => setSettings((prev) => ({ ...prev, prefix: e.target.value }))}
					style={{
						width: "120px",
						padding: "10px 14px",
						borderRadius: "8px",
						background: "rgba(255, 255, 255, 0.06)",
						border: "1px solid var(--border-color)",
						color: "var(--text-main)",
						fontSize: "1.1rem",
						fontWeight: 700,
						textAlign: "center",
						outline: "none",
					}}
				/>
			</div>

			{/* Welcome & Goodbye Messages */}
			<div
				style={{
					background: "rgba(255, 255, 255, 0.04)",
					border: "1px solid var(--border-color)",
					borderRadius: "12px",
					padding: "18px",
					display: "flex",
					flexDirection: "column",
					gap: "16px",
				}}
			>
				<h4 style={{ fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
					<MessageSquare size={18} color="var(--primary-cyan)" /> Group Greeting Templates
				</h4>

				<div>
					<label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "6px" }}>
						Welcome Message Template:
					</label>
					<textarea
						rows={3}
						value={settings.welcomeMessage || ""}
						placeholder="Selamat datang @user di grup @group!"
						onChange={(e) => setSettings((prev) => ({ ...prev, welcomeMessage: e.target.value }))}
						style={{
							width: "100%",
							padding: "10px 14px",
							borderRadius: "8px",
							background: "rgba(255, 255, 255, 0.05)",
							border: "1px solid var(--border-color)",
							color: "var(--text-main)",
							fontSize: "0.88rem",
							outline: "none",
							resize: "vertical",
						}}
					/>
					<span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
						Gunakan tag <code>@user</code> untuk mention member dan <code>@group</code> untuk nama grup.
					</span>
				</div>

				<div>
					<label style={{ fontSize: "0.82rem", fontWeight: 600, display: "block", marginBottom: "6px" }}>
						Goodbye Message Template:
					</label>
					<textarea
						rows={3}
						value={settings.goodbyeMessage || ""}
						placeholder="Selamat tinggal @user!"
						onChange={(e) => setSettings((prev) => ({ ...prev, goodbyeMessage: e.target.value }))}
						style={{
							width: "100%",
							padding: "10px 14px",
							borderRadius: "8px",
							background: "rgba(255, 255, 255, 0.05)",
							border: "1px solid var(--border-color)",
							color: "var(--text-main)",
							fontSize: "0.88rem",
							outline: "none",
							resize: "vertical",
						}}
					/>
				</div>
			</div>

			{/* Feature Toggles */}
			<div
				style={{
					background: "rgba(255, 255, 255, 0.04)",
					border: "1px solid var(--border-color)",
					borderRadius: "12px",
					padding: "18px",
					display: "flex",
					flexDirection: "column",
					gap: "14px",
				}}
			>
				<h4 style={{ fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
					<CheckCircle2 size={18} color="var(--primary-cyan)" /> Behavior Preferences
				</h4>

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<div>
						<span style={{ fontSize: "0.88rem", fontWeight: 600, display: "block" }}>
							Typing Indicator (Sedang Mengetik...)
						</span>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
							Menampilkan status "typing..." saat bot sedang memproses perintah atau AI.
						</span>
					</div>
					<input
						type="checkbox"
						checked={settings.typingIndicator}
						onChange={(e) => setSettings((prev) => ({ ...prev, typingIndicator: e.target.checked }))}
						style={{ width: "20px", height: "20px", cursor: "pointer" }}
					/>
				</div>

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<div>
						<span style={{ fontSize: "0.88rem", fontWeight: 600, display: "block" }}>
							Auto-Read Incoming Messages
						</span>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
							Otomatis centang biru pada pesan WhatsApp yang diterima.
						</span>
					</div>
					<input
						type="checkbox"
						checked={settings.autoRead}
						onChange={(e) => setSettings((prev) => ({ ...prev, autoRead: e.target.checked }))}
						style={{ width: "20px", height: "20px", cursor: "pointer" }}
					/>
				</div>

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<div>
						<span style={{ fontSize: "0.88rem", fontWeight: 600, display: "block" }}>
							Anti-Call Auto-Reject
						</span>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
							Otomatis menolak panggilan suara/video masuk dan mengirim pemberitahuan.
						</span>
					</div>
					<input
						type="checkbox"
						checked={settings.antiCallEnabled ?? false}
						onChange={(e) => setSettings((prev) => ({ ...prev, antiCallEnabled: e.target.checked }))}
						style={{ width: "20px", height: "20px", cursor: "pointer" }}
					/>
				</div>

				{(settings.antiCallEnabled ?? false) && (
					<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", paddingLeft: "14px", borderLeft: "2px solid rgba(248, 113, 113, 0.4)" }}>
						<div>
							<span style={{ fontSize: "0.85rem", fontWeight: 600, display: "block", color: "#fca5a5" }}>
								Auto-Blacklist & Block Repeat Callers
							</span>
							<span style={{ fontSize: "0.74rem", color: "var(--text-muted)" }}>
								Blokir otomatis penelepon yang menelepon berulang kali (2x+ dalam 10 menit).
							</span>
						</div>
						<input
							type="checkbox"
							checked={settings.antiCallAutoBlacklist ?? false}
							onChange={(e) => setSettings((prev) => ({ ...prev, antiCallAutoBlacklist: e.target.checked }))}
							style={{ width: "20px", height: "20px", cursor: "pointer" }}
						/>
					</div>
				)}

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<div>
						<span style={{ fontSize: "0.88rem", fontWeight: 600, display: "block" }}>
							Auto-View WhatsApp Status (Stories)
						</span>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
							Otomatis menandai Story/Status WhatsApp masuk sebagai terbaca tanpa memenuhi riwayat chat.
						</span>
					</div>
					<input
						type="checkbox"
						checked={settings.autoReadStatus ?? false}
						onChange={(e) => setSettings((prev) => ({ ...prev, autoReadStatus: e.target.checked }))}
						style={{ width: "20px", height: "20px", cursor: "pointer" }}
					/>
				</div>

				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
					<div>
						<span style={{ fontSize: "0.88rem", fontWeight: 600, display: "block" }}>
							Auto-React Status Emoji
						</span>
						<span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
							Kosongkan untuk menonaktifkan, atau isi emoji (contoh: ❤️) untuk bereaksi otomatis pada Story masuk.
						</span>
					</div>
					<input
						type="text"
						maxLength={8}
						placeholder="OFF"
						value={settings.autoReactStatusEmoji ?? ""}
						onChange={(e) =>
							setSettings((prev) => ({
								...prev,
								autoReactStatusEmoji: e.target.value || null,
							}))
						}
						style={{
							width: "76px",
							padding: "8px 10px",
							borderRadius: "8px",
							background: "rgba(255, 255, 255, 0.06)",
							border: "1px solid var(--border-color)",
							color: "var(--text-main)",
							textAlign: "center",
							fontSize: "0.95rem",
							outline: "none",
						}}
					/>
				</div>
			</div>

			{/* Anti-Spam Rate Limiter & Cooldown */}
			<div
				style={{
					background: "rgba(255, 255, 255, 0.04)",
					border: "1px solid var(--border-color)",
					borderRadius: "12px",
					padding: "18px",
					display: "flex",
					flexDirection: "column",
					gap: "16px",
				}}
			>
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<div>
						<h4 style={{ fontSize: "0.95rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
							<ShieldAlert size={18} color="var(--primary-cyan)" /> Anti-Spam Rate Limiter & Cooldown
						</h4>
						<span style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
							Membatasi frekuensi pemanggilan perintah per individu (grup & kontak privat) untuk mencegah spam dan nomor terblokir.
						</span>
					</div>
					<input
						type="checkbox"
						checked={settings.cooldownEnabled ?? true}
						onChange={(e) => setSettings((prev) => ({ ...prev, cooldownEnabled: e.target.checked }))}
						style={{ width: "20px", height: "20px", cursor: "pointer" }}
					/>
				</div>

				{(settings.cooldownEnabled ?? true) && (
					<div
						style={{
							display: "grid",
							gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
							gap: "14px",
							background: "rgba(0, 0, 0, 0.2)",
							padding: "14px",
							borderRadius: "8px",
							border: "1px solid rgba(255, 255, 255, 0.05)",
						}}
					>
						<div>
							<label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "6px", color: "var(--text-main)" }}>
								Kuota Perintah:
							</label>
							<input
								type="number"
								min={1}
								max={50}
								value={settings.cooldownQuota ?? 3}
								onChange={(e) => setSettings((prev) => ({ ...prev, cooldownQuota: Number.parseInt(e.target.value, 10) || 3 }))}
								style={{
									width: "100%",
									padding: "8px 12px",
									borderRadius: "6px",
									background: "rgba(255, 255, 255, 0.05)",
									border: "1px solid var(--border-color)",
									color: "var(--text-main)",
									fontSize: "0.88rem",
								}}
							/>
							<span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Default: 3 perintah</span>
						</div>

						<div>
							<label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "6px", color: "var(--text-main)" }}>
								Durasi Waktu (Menit):
							</label>
							<input
								type="number"
								min={1}
								max={60}
								value={settings.cooldownWindowMinutes ?? 5}
								onChange={(e) => setSettings((prev) => ({ ...prev, cooldownWindowMinutes: Number.parseInt(e.target.value, 10) || 5 }))}
								style={{
									width: "100%",
									padding: "8px 12px",
									borderRadius: "6px",
									background: "rgba(255, 255, 255, 0.05)",
									border: "1px solid var(--border-color)",
									color: "var(--text-main)",
									fontSize: "0.88rem",
								}}
							/>
							<span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Default: 5 menit</span>
						</div>

						<div>
							<label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "6px", color: "#facc15" }}>
								Peringatan Keras (Ke-N):
							</label>
							<input
								type="number"
								min={2}
								max={50}
								value={settings.cooldownWarningThreshold ?? 5}
								onChange={(e) => setSettings((prev) => ({ ...prev, cooldownWarningThreshold: Number.parseInt(e.target.value, 10) || 5 }))}
								style={{
									width: "100%",
									padding: "8px 12px",
									borderRadius: "6px",
									background: "rgba(255, 255, 255, 0.05)",
									border: "1px solid var(--border-color)",
									color: "var(--text-main)",
									fontSize: "0.88rem",
								}}
							/>
							<span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Peringatan ancaman blacklist (Default: 5)</span>
						</div>

						<div>
							<label style={{ fontSize: "0.8rem", fontWeight: 600, display: "block", marginBottom: "6px", color: "#f87171" }}>
								Batas Auto-Blacklist:
							</label>
							<input
								type="number"
								min={2}
								max={50}
								value={settings.cooldownBlacklistThreshold ?? 5}
								onChange={(e) => setSettings((prev) => ({ ...prev, cooldownBlacklistThreshold: Number.parseInt(e.target.value, 10) || 5 }))}
								style={{
									width: "100%",
									padding: "8px 12px",
									borderRadius: "6px",
									background: "rgba(255, 255, 255, 0.05)",
									border: "1px solid var(--border-color)",
									color: "var(--text-main)",
									fontSize: "0.88rem",
								}}
							/>
							<span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>Otomatis diblacklist jika melebihi ini (Default: 5)</span>
						</div>
					</div>
				)}
			</div>

			{/* Save Button */}
			<button
				type="button"
				onClick={handleSave}
				disabled={saving}
				style={{
					padding: "12px 24px",
					borderRadius: "10px",
					background: "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)",
					border: "none",
					color: "#040914",
					fontWeight: 700,
					fontSize: "0.95rem",
					cursor: saving ? "not-allowed" : "pointer",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					gap: "8px",
					boxShadow: "0 4px 15px rgba(0, 242, 254, 0.2)",
				}}
			>
				<Save size={18} /> {saving ? "Saving Changes..." : "Save Settings"}
			</button>
		</div>
	)
}
