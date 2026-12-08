import type React from "react"
import { useState } from "react"
import { Plus, ShieldAlert } from "lucide-react"
import { SharpButton } from "../ui/SharpButton"
import { ContactSelector } from "./ContactSelector"
import type { BlacklistItem, ContactItem } from "./settingsTypes"

export type { BlacklistItem }

interface BlacklistTabProps {
	blacklist: BlacklistItem[]
	contacts: ContactItem[]
	onAddBlacklist: (userJid: string, reason?: string) => Promise<void>
	onRemoveBlacklist: (userJid: string) => Promise<void>
}

/** Per-agent user blacklist add/remove panel with optional moderation reason. */
export const BlacklistTab: React.FC<BlacklistTabProps> = ({
	blacklist,
	contacts,
	onAddBlacklist,
	onRemoveBlacklist,
}) => {
	const [newBlacklistJid, setNewBlacklistJid] = useState("")
	const [newBlacklistReason, setNewBlacklistReason] = useState("")

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!newBlacklistJid.trim()) return
		await onAddBlacklist(
			newBlacklistJid.trim(),
			newBlacklistReason.trim() || undefined,
		)
		setNewBlacklistJid("")
		setNewBlacklistReason("")
	}

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
			<form onSubmit={handleSubmit} className="settings-section-card">
				<ContactSelector
					contacts={contacts}
					onSelectJid={setNewBlacklistJid}
					themeColor="var(--color-status-red)"
				/>

				<div
					style={{
						display: "flex",
						flexWrap: "wrap",
						gap: "12px",
						alignItems: "flex-end",
					}}
				>
					<div className="modal-field" style={{ flex: 1, minWidth: "200px" }}>
						<label htmlFor="bl-jid-input" className="modal-field__label">
							Target User JID
						</label>
						<input
							id="bl-jid-input"
							type="text"
							className="sharp-input"
							style={{ fontFamily: "var(--font-mono)" }}
							value={newBlacklistJid}
							onChange={(e) => setNewBlacklistJid(e.target.value)}
							placeholder="e.g. 628123456789@s.whatsapp.net"
						/>
					</div>

					<div className="modal-field" style={{ flex: 1, minWidth: "180px" }}>
						<label htmlFor="bl-reason-input" className="modal-field__label">
							Reason (Optional)
						</label>
						<input
							id="bl-reason-input"
							type="text"
							className="sharp-input"
							value={newBlacklistReason}
							onChange={(e) => setNewBlacklistReason(e.target.value)}
							placeholder="Spamming command"
						/>
					</div>

					<SharpButton type="submit" variant="danger" size="sm">
						<Plus size={14} /> Blacklist User
					</SharpButton>
				</div>
			</form>

			<div className="settings-section-card">
				<h4
					style={{
						fontSize: "14px",
						fontWeight: 700,
						color: "var(--color-text-main)",
						display: "flex",
						alignItems: "center",
						gap: "8px",
					}}
				>
					<ShieldAlert size={16} color="var(--color-status-red)" /> Blacklisted
					Users ({blacklist.length})
				</h4>

				{blacklist.length === 0 ? (
					<p
						className="sharp-subcard"
						style={{
							fontSize: "13px",
							color: "var(--color-text-muted)",
							textAlign: "center",
							padding: "24px",
						}}
					>
						No blacklisted users currently.
					</p>
				) : (
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						{blacklist.map((item) => (
							<div key={item.userJid} className="settings-item-row">
								<div>
									<div
										style={{
											fontFamily: "var(--font-mono)",
											fontSize: "13px",
											fontWeight: 700,
											color: "var(--color-status-red)",
										}}
									>
										{item.userJid}
									</div>
									{item.reason && (
										<div
											style={{
												fontSize: "12px",
												color: "var(--color-text-muted)",
												marginTop: "2px",
											}}
										>
											Reason: {item.reason}
										</div>
									)}
								</div>

								<SharpButton
									variant="surface"
									size="sm"
									onClick={() => void onRemoveBlacklist(item.userJid)}
								>
									Unblock
								</SharpButton>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	)
}
