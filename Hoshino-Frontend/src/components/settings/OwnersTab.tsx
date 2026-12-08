import type React from "react"
import { useState } from "react"
import { Crown, Plus, Trash2 } from "lucide-react"
import { SharpButton } from "../ui/SharpButton"
import { SharpTag } from "../ui/SharpTag"
import { ContactSelector } from "./ContactSelector"
import type { ContactItem, OwnerItem } from "./settingsTypes"

export type { OwnerItem }

interface OwnersTabProps {
	owners: OwnerItem[]
	contacts: ContactItem[]
	onAddOwner: (userJid: string, role: string) => Promise<void>
	onRemoveOwner: (userJid: string) => Promise<void>
}

/** Per-agent RBAC owner and master privilege management panel. */
export const OwnersTab: React.FC<OwnersTabProps> = ({
	owners,
	contacts,
	onAddOwner,
	onRemoveOwner,
}) => {
	const [newOwnerJid, setNewOwnerJid] = useState("")
	const [newOwnerRole, setNewOwnerRole] = useState("owner")

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!newOwnerJid.trim()) return
		await onAddOwner(newOwnerJid.trim(), newOwnerRole)
		setNewOwnerJid("")
	}

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
			<form onSubmit={handleSubmit} className="settings-section-card">
				<ContactSelector
					contacts={contacts}
					onSelectJid={setNewOwnerJid}
					themeColor="var(--color-accent-lavender)"
				/>

				<div
					style={{
						display: "flex",
						flexWrap: "wrap",
						gap: "12px",
						alignItems: "flex-end",
					}}
				>
					<div className="modal-field" style={{ flex: 1, minWidth: "220px" }}>
						<label htmlFor="owner-jid-input" className="modal-field__label">
							User JID / Phone Number
						</label>
						<input
							id="owner-jid-input"
							type="text"
							className="sharp-input"
							style={{ fontFamily: "var(--font-mono)" }}
							value={newOwnerJid}
							onChange={(e) => setNewOwnerJid(e.target.value)}
							placeholder="e.g. 628123456789@s.whatsapp.net"
						/>
					</div>

					<div className="modal-field" style={{ width: "130px" }}>
						<label htmlFor="owner-role-select" className="modal-field__label">
							Role
						</label>
						<select
							id="owner-role-select"
							className="sharp-select"
							style={{ width: "100%" }}
							value={newOwnerRole}
							onChange={(e) => setNewOwnerRole(e.target.value)}
						>
							<option value="owner">Owner</option>
							<option value="master">Master</option>
						</select>
					</div>

					<SharpButton type="submit" variant="primary" size="sm">
						<Plus size={14} /> Add Owner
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
					<Crown size={16} color="var(--color-accent-lavender)" /> Current
					Registered Owners ({owners.length})
				</h4>

				{owners.length === 0 ? (
					<p
						className="sharp-subcard"
						style={{
							fontSize: "13px",
							color: "var(--color-text-muted)",
							textAlign: "center",
							padding: "24px",
						}}
					>
						No registered owners for this agent.
					</p>
				) : (
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						{owners.map((owner) => (
							<div key={owner.userJid} className="settings-item-row">
								<div
									style={{
										display: "flex",
										flexDirection: "column",
										gap: "4px",
									}}
								>
									<span
										style={{
											fontFamily: "var(--font-mono)",
											fontSize: "13px",
											fontWeight: 700,
											color: "var(--color-accent-lavender)",
										}}
									>
										{owner.userJid}
									</span>
									<div>
										<SharpTag tone="lavender">
											<span style={{ textTransform: "uppercase" }}>
												{owner.role}
											</span>
										</SharpTag>
									</div>
								</div>

								<SharpButton
									variant="danger"
									size="sm"
									onClick={() => void onRemoveOwner(owner.userJid)}
								>
									<Trash2 size={13} /> Delete
								</SharpButton>
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	)
}
