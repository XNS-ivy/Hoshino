import type React from "react"
import { Gem, Plus, UserCheck } from "lucide-react"
import type { SenseiProfileItem } from "../../types"
import { SharpButton } from "../ui/SharpButton"
import { formatSenseiPhone, GRANT_PRESETS } from "./senseiHelpers"
import type { ContactItem } from "./settingsTypes"

interface SenseiGrantPanelProps {
	profiles: SenseiProfileItem[]
	contacts: ContactItem[]
	targetType: "existing" | "contact" | "custom"
	onChangeTargetType: (type: "existing" | "contact" | "custom") => void
	selectedProfileJid: string
	onChangeSelectedProfileJid: (jid: string) => void
	selectedContactJid: string
	onChangeSelectedContactJid: (jid: string) => void
	customJid: string
	onChangeCustomJid: (jid: string) => void
	grantMode: "add" | "set"
	onChangeGrantMode: (mode: "add" | "set") => void
	grantAmount: number
	onChangeGrantAmount: (amount: number) => void
	resolvedTargetJid: string
	targetProfile: SenseiProfileItem | null
	isGranting: boolean
	onSubmitGrant: () => void
}

/** Quick Pyroxene distribution card supporting existing Senseis, saved contacts, custom JIDs, presets & live projection. */
export const SenseiGrantPanel: React.FC<SenseiGrantPanelProps> = ({
	profiles,
	contacts,
	targetType,
	onChangeTargetType,
	selectedProfileJid,
	onChangeSelectedProfileJid,
	selectedContactJid,
	onChangeSelectedContactJid,
	customJid,
	onChangeCustomJid,
	grantMode,
	onChangeGrantMode,
	grantAmount,
	onChangeGrantAmount,
	resolvedTargetJid,
	targetProfile,
	isGranting,
	onSubmitGrant,
}) => {
	return (
		<div
			className="settings-section-card"
			style={{ borderColor: "var(--color-border-glow)" }}
		>
			<div
				style={{
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					flexWrap: "wrap",
					gap: "10px",
				}}
			>
				<span
					style={{
						fontSize: "14px",
						fontWeight: 700,
						color: "var(--color-primary-pink)",
						display: "flex",
						alignItems: "center",
						gap: "8px",
					}}
				>
					<Gem size={16} /> Quick Pyroxene Grant &amp; Management
				</span>

				<div className="chat-mode-strip">
					<button
						type="button"
						onClick={() => onChangeTargetType("existing")}
						className={`chat-mode-pill ${targetType === "existing" ? "chat-mode-pill--active" : ""}`}
					>
						Existing Sensei ({profiles.length})
					</button>
					{contacts.length > 0 && (
						<button
							type="button"
							onClick={() => onChangeTargetType("contact")}
							className={`chat-mode-pill ${targetType === "contact" ? "chat-mode-pill--active" : ""}`}
						>
							Saved Contacts
						</button>
					)}
					<button
						type="button"
						onClick={() => onChangeTargetType("custom")}
						className={`chat-mode-pill ${targetType === "custom" ? "chat-mode-pill--active" : ""}`}
					>
						Custom Phone / JID
					</button>
				</div>
			</div>

			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					gap: "10px",
					alignItems: "center",
				}}
			>
				<div style={{ flex: "1 1 220px", minWidth: 0 }}>
					{targetType === "existing" && (
						<select
							id="sensei-grant-existing"
							name="senseiGrantExisting"
							aria-label="Select existing Sensei"
							value={selectedProfileJid || (profiles[0]?.userJid ?? "")}
							onChange={(e) => onChangeSelectedProfileJid(e.target.value)}
							className="sharp-select"
							style={{ width: "100%" }}
						>
							{profiles.length === 0 ? (
								<option value="">No existing Sensei registered yet</option>
							) : (
								profiles.map((p) => (
									<option key={p.userJid} value={p.userJid}>
										{p.pushName || formatSenseiPhone(p.userJid)} (
										{formatSenseiPhone(p.userJid)}) •{" "}
										{p.pyroxenes.toLocaleString()} 💎
									</option>
								))
							)}
						</select>
					)}

					{targetType === "contact" && (
						<select
							id="sensei-grant-contact"
							name="senseiGrantContact"
							aria-label="Select saved contact"
							value={selectedContactJid}
							onChange={(e) => onChangeSelectedContactJid(e.target.value)}
							className="sharp-select"
							style={{ width: "100%" }}
						>
							<option value="">-- Select Saved Contact --</option>
							{contacts.map((c) => (
								<option key={c.jid} value={c.jid}>
									{c.pushName ? `${c.pushName} (${c.phoneNumber})` : c.jid}
								</option>
							))}
						</select>
					)}

					{targetType === "custom" && (
						<input
							id="sensei-grant-custom-jid"
							name="senseiGrantCustomJid"
							aria-label="Custom phone or JID"
							type="text"
							className="sharp-input"
							style={{ fontFamily: "var(--font-mono)" }}
							placeholder="Enter phone or JID (e.g. 6283199219663 or +55955454697708)"
							value={customJid}
							onChange={(e) => onChangeCustomJid(e.target.value)}
						/>
					)}
				</div>

				<div className="chat-mode-strip">
					<button
						type="button"
						onClick={() => onChangeGrantMode("add")}
						className={`chat-mode-pill ${grantMode === "add" ? "chat-mode-pill--active" : ""}`}
					>
						+ Add
					</button>
					<button
						type="button"
						onClick={() => onChangeGrantMode("set")}
						className={`chat-mode-pill ${grantMode === "set" ? "chat-mode-pill--active" : ""}`}
					>
						= Set Exact
					</button>
				</div>

				<input
					id="sensei-grant-amount"
					name="senseiGrantAmount"
					aria-label="Pyroxene grant amount"
					type="number"
					className="sharp-input"
					value={grantAmount}
					onChange={(e) => onChangeGrantAmount(Number(e.target.value))}
					style={{
						width: "125px",
						fontFamily: "var(--font-mono)",
						fontWeight: 700,
						color: "var(--color-primary-pink)",
					}}
				/>

				<SharpButton
					variant="primary"
					size="sm"
					disabled={!resolvedTargetJid || isGranting}
					onClick={onSubmitGrant}
				>
					<Plus size={15} /> {isGranting ? "Sending..." : "Send Pyroxenes"}
				</SharpButton>
			</div>

			<div
				style={{
					display: "flex",
					flexWrap: "wrap",
					alignItems: "center",
					justifyContent: "space-between",
					gap: "10px",
				}}
			>
				<div className="chat-mode-strip" style={{ alignItems: "center" }}>
					<span
						style={{
							fontSize: "12px",
							color: "var(--color-text-dim)",
							marginRight: "4px",
						}}
					>
						Presets:
					</span>
					{GRANT_PRESETS.map((preset) => (
						<button
							key={preset.val}
							type="button"
							onClick={() => {
								onChangeGrantAmount(preset.val)
								onChangeGrantMode("add")
							}}
							className={`chat-mode-pill ${grantAmount === preset.val && grantMode === "add" ? "chat-mode-pill--active" : ""}`}
						>
							{preset.label}
						</button>
					))}
				</div>

				{targetProfile && (
					<div
						className="sharp-subcard"
						style={{
							fontSize: "12px",
							color: "var(--color-text-muted)",
							display: "flex",
							alignItems: "center",
							gap: "8px",
							flexWrap: "wrap",
						}}
					>
						<UserCheck size={13} color="var(--color-primary-pink)" />
						<span>
							Target:{" "}
							<strong style={{ color: "var(--color-text-main)" }}>
								{targetProfile.pushName ||
									formatSenseiPhone(targetProfile.userJid)}
							</strong>
						</span>
						<span>•</span>
						<span>
							Current:{" "}
							<strong
								style={{
									color: "var(--color-accent-lavender)",
									fontFamily: "var(--font-mono)",
								}}
							>
								{targetProfile.pyroxenes.toLocaleString()} 💎
							</strong>
						</span>
						<span>➔</span>
						<span>
							Projected:{" "}
							<strong
								style={{
									color: "var(--color-status-green)",
									fontFamily: "var(--font-mono)",
								}}
							>
								{(grantMode === "set"
									? grantAmount
									: Math.max(0, targetProfile.pyroxenes + grantAmount)
								).toLocaleString()}{" "}
								💎
							</strong>
						</span>
					</div>
				)}
			</div>
		</div>
	)
}
