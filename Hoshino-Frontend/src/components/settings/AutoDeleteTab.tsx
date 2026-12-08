import type React from "react"
import { useState } from "react"
import { Globe, Plus, Trash2, Users } from "lucide-react"
import { SharpButton } from "../ui/SharpButton"
import { ContactSelector } from "./ContactSelector"
import type {
	AutoDeleteItem,
	ContactItem,
	GroupSettingsItem,
} from "./settingsTypes"

export type { AutoDeleteItem }

interface AutoDeleteTabProps {
	autoDeleteList: AutoDeleteItem[]
	contacts: ContactItem[]
	groups?: GroupSettingsItem[]
	onAddAutoDelete: (userJid: string, groupJid?: string) => Promise<void>
	onRemoveAutoDelete: (userJid: string, groupJid?: string) => Promise<void>
}

/** Per-group or global (`*`) automatic user message deletion policy configuration panel. */
export const AutoDeleteTab: React.FC<AutoDeleteTabProps> = ({
	autoDeleteList,
	contacts,
	groups = [],
	onAddAutoDelete,
	onRemoveAutoDelete,
}) => {
	const [newAutoDeleteJid, setNewAutoDeleteJid] = useState("")
	const [selectedTargetGroup, setSelectedTargetGroup] = useState<string>("*")
	const [scopeFilter, setScopeFilter] = useState<string>("all")

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!newAutoDeleteJid.trim()) return
		await onAddAutoDelete(newAutoDeleteJid.trim(), selectedTargetGroup)
		setNewAutoDeleteJid("")
	}

	const filteredList = autoDeleteList.filter((item) => {
		if (scopeFilter === "all") return true
		if (scopeFilter === "*") return !item.jid || item.jid === "*"
		return item.jid === scopeFilter
	})

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
			<div className="modal-alert modal-alert--amber">
				<div>
					<strong style={{ color: "var(--color-status-amber)" }}>
						Per-Group Auto-Delete Policy:
					</strong>{" "}
					Restrict automatic message deletion to a{" "}
					<strong>specific WhatsApp group</strong>, or apply across{" "}
					<strong>all groups (global *)</strong>. Running{" "}
					<code style={{ fontFamily: "var(--font-mono)" }}>
						!autodelete @user
					</code>{" "}
					in WhatsApp scopes automatically to that group.
				</div>
			</div>

			<form onSubmit={handleSubmit} className="settings-section-card">
				<ContactSelector
					contacts={contacts}
					onSelectJid={setNewAutoDeleteJid}
					themeColor="var(--color-status-amber)"
				/>

				<div
					style={{
						display: "flex",
						gap: "12px",
						alignItems: "flex-end",
						flexWrap: "wrap",
					}}
				>
					<div className="modal-field" style={{ flex: "1 1 240px" }}>
						<label htmlFor="autodel-jid" className="modal-field__label">
							Target User JID / LID
						</label>
						<input
							id="autodel-jid"
							type="text"
							className="sharp-input"
							style={{ fontFamily: "var(--font-mono)" }}
							value={newAutoDeleteJid}
							onChange={(e) => setNewAutoDeleteJid(e.target.value)}
							placeholder="e.g. 628123456789@s.whatsapp.net"
						/>
					</div>

					<div className="modal-field" style={{ flex: "1 1 200px" }}>
						<label htmlFor="autodel-scope" className="modal-field__label">
							Target Scope
						</label>
						<select
							id="autodel-scope"
							className="sharp-select"
							style={{ width: "100%" }}
							value={selectedTargetGroup}
							onChange={(e) => setSelectedTargetGroup(e.target.value)}
						>
							<option value="*">All Groups (Global *)</option>
							{groups.map((g) => (
								<option key={g.jid} value={g.jid}>
									Group:{" "}
									{g.subject && g.subject !== g.jid
										? g.subject
										: g.jid.split("@")[0]}
								</option>
							))}
						</select>
					</div>

					<SharpButton type="submit" variant="primary" size="sm">
						<Plus size={14} /> Add Target
					</SharpButton>
				</div>
			</form>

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
							fontSize: "14px",
							fontWeight: 700,
							color: "var(--color-text-main)",
							display: "flex",
							alignItems: "center",
							gap: "8px",
						}}
					>
						<Trash2 size={16} color="var(--color-status-amber)" /> Auto-Delete
						Targets ({filteredList.length})
					</h4>

					{autoDeleteList.length > 0 && (
						<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
							<span
								style={{ fontSize: "12px", color: "var(--color-text-dim)" }}
							>
								Filter:
							</span>
							<select
								value={scopeFilter}
								onChange={(e) => setScopeFilter(e.target.value)}
								className="sharp-select"
							>
								<option value="all">All Targets</option>
								<option value="*">Global Only (*)</option>
								{groups.map((g) => (
									<option key={g.jid} value={g.jid}>
										{g.subject && g.subject !== g.jid
											? g.subject
											: g.jid.split("@")[0]}
									</option>
								))}
							</select>
						</div>
					)}
				</div>

				{filteredList.length === 0 ? (
					<p
						className="sharp-subcard"
						style={{
							fontSize: "13px",
							color: "var(--color-text-muted)",
							textAlign: "center",
							padding: "24px",
							borderStyle: "dashed",
						}}
					>
						No auto-delete targets matching this filter.
					</p>
				) : (
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						{filteredList.map((item) => {
							const isGlobal = !item.jid || item.jid === "*"
							return (
								<div
									key={`${item.jid || "*"}_${item.userJid}`}
									className="settings-item-row"
								>
									<div
										style={{
											display: "flex",
											alignItems: "center",
											gap: "10px",
											flexWrap: "wrap",
										}}
									>
										<span
											style={{
												fontFamily: "var(--font-mono)",
												fontSize: "13px",
												fontWeight: 700,
												color: "var(--color-status-amber)",
											}}
										>
											{item.userJid}
										</span>

										{isGlobal ? (
											<span className="settings-badge settings-badge--amber">
												<Globe size={11} /> Global (*)
											</span>
										) : (
											<span className="settings-badge settings-badge--pink">
												<Users size={11} /> Group:{" "}
												{item.groupSubject || item.jid?.split("@")[0]}
											</span>
										)}
									</div>

									<SharpButton
										variant="danger"
										size="sm"
										onClick={() =>
											void onRemoveAutoDelete(item.userJid, item.jid)
										}
									>
										<Trash2 size={13} /> Delete
									</SharpButton>
								</div>
							)
						})}
					</div>
				)}
			</div>
		</div>
	)
}
