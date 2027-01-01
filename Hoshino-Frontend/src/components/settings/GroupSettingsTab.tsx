import type React from "react"
import { useState } from "react"
import {
	Bot,
	Check,
	Edit2,
	Plus,
	Search,
	Sliders,
	Users,
	X,
	Zap,
} from "lucide-react"
import { SharpButton } from "../ui/SharpButton"
import { InGroupCommandModal } from "./InGroupCommandModal"
import type { GroupSettingsItem } from "./settingsTypes"

export type { GroupSettingsItem }

interface GroupSettingsTabProps {
	agentId: string
	groups: GroupSettingsItem[]
	onUpdateGroupSettings: (
		groupJid: string,
		settings: Partial<GroupSettingsItem>,
	) => Promise<void>
	onShowToast: (type: "success" | "error", message: string) => void
	onRefreshGroups?: () => void
}

/** Per-group WhatsApp listening, inline custom prefix, moderation policies & nested command override launcher. */
export const GroupSettingsTab: React.FC<GroupSettingsTabProps> = ({
	agentId,
	groups,
	onUpdateGroupSettings,
	onShowToast,
	onRefreshGroups,
}) => {
	const [newGroupJid, setNewGroupJid] = useState("")
	const [groupSearch, setGroupSearch] = useState("")
	const [managingGroupJid, setManagingGroupJid] = useState<string | null>(null)
	const [editingPrefixJid, setEditingPrefixJid] = useState<string | null>(null)
	const [tempPrefix, setTempPrefix] = useState<string>("")

	const handleAddGroupManually = async (e: React.FormEvent) => {
		e.preventDefault()
		let jid = newGroupJid.trim()
		if (!jid) return
		if (!jid.includes("@")) {
			jid = `${jid}@g.us`
		}
		const isGroup = jid.endsWith("@g.us")
		await onUpdateGroupSettings(
			jid,
			isGroup ? { botEnabled: true } : { antiDeleteEnabled: true },
		)
		setNewGroupJid("")
		onRefreshGroups?.()
	}

	const handleStartEditPrefix = (group: GroupSettingsItem) => {
		setEditingPrefixJid(group.jid)
		setTempPrefix(group.customPrefix || "")
	}

	const handleSavePrefix = async (groupJid: string) => {
		const prefixValue = tempPrefix.trim() || null
		await onUpdateGroupSettings(groupJid, { customPrefix: prefixValue })
		setEditingPrefixJid(null)
		onShowToast(
			"success",
			prefixValue
				? `Custom prefix set to "${prefixValue}" for group`
				: "Custom prefix cleared (using agent default)",
		)
		onRefreshGroups?.()
	}

	const handleCancelEditPrefix = () => {
		setEditingPrefixJid(null)
		setTempPrefix("")
	}

	const filteredGroups = groups.filter(
		(g) =>
			g.jid.toLowerCase().includes(groupSearch.toLowerCase()) ||
			(g.subject || "").toLowerCase().includes(groupSearch.toLowerCase()),
	)

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
			{/* Top Feature Banner */}
			<div className="settings-banner">
				<div
					style={{
						display: "flex",
						alignItems: "center",
						gap: "12px",
						minWidth: 0,
						flex: 1,
					}}
				>
					<div className="metric-card__icon metric-card__icon--pink">
						<Sliders size={18} />
					</div>
					<div>
						<h4
							style={{
								fontSize: "15px",
								fontWeight: 700,
								color: "var(--color-text-main)",
							}}
						>
							In-Group Command Management
						</h4>
						<p
							style={{
								fontSize: "12.5px",
								color: "var(--color-text-muted)",
								marginTop: "2px",
							}}
						>
							Configure command permissions, toggles, and registration policies
							per WhatsApp group.
						</p>
					</div>
				</div>

				{groups.length > 0 && (
					<SharpButton
						variant="primary"
						size="sm"
						onClick={() => setManagingGroupJid(groups[0]?.jid || null)}
					>
						<Zap size={14} /> Open Command Manager
					</SharpButton>
				)}
			</div>

			{/* Register Group Form */}
			<form
				onSubmit={handleAddGroupManually}
				className="settings-section-card"
				style={{
					flexDirection: "row",
					flexWrap: "wrap",
					alignItems: "flex-end",
					gap: "12px",
				}}
			>
				<div className="modal-field" style={{ flex: "1 1 260px" }}>
					<label htmlFor="grp-register-jid" className="modal-field__label">
						Register / Allow New Group JID
					</label>
					<input
						id="grp-register-jid"
						type="text"
						className="sharp-input"
						style={{ fontFamily: "var(--font-mono)" }}
						value={newGroupJid}
						onChange={(e) => setNewGroupJid(e.target.value)}
						placeholder="e.g. 120363123456789012@g.us"
					/>
				</div>

				<SharpButton type="submit" variant="primary" size="sm">
					<Plus size={14} /> Allow Group
				</SharpButton>
			</form>

			{/* Search Groups */}
			<div style={{ position: "relative" }}>
				<Search
					size={15}
					color="var(--color-text-dim)"
					style={{
						position: "absolute",
						left: "12px",
						top: "50%",
						transform: "translateY(-50%)",
						pointerEvents: "none",
					}}
				/>
				<input
					id="group-search-input"
					name="groupSearch"
					type="text"
					className="sharp-input"
					style={{ paddingLeft: "34px" }}
					value={groupSearch}
					onChange={(e) => setGroupSearch(e.target.value)}
					placeholder="Search groups by Name or JID..."
				/>
			</div>

			{/* Registered Groups List */}
			<div className="settings-section-card">
				<div
					style={{
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "8px",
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
						<Users size={16} color="var(--color-primary-pink)" /> Registered
						Groups ({filteredGroups.length})
					</h4>
					<span style={{ fontSize: "12px", color: "var(--color-text-dim)" }}>
						Click &quot;Manage Commands&quot; on any group to customize features
					</span>
				</div>

				{filteredGroups.length === 0 ? (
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
						No registered groups yet. Type{" "}
						<strong style={{ color: "var(--color-text-main)" }}>!bot on</strong>{" "}
						in a WhatsApp group or register a JID above.
					</p>
				) : (
					<div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
						{filteredGroups.map((group) => {
							const isEditingPrefix = editingPrefixJid === group.jid
							const customOverrides = group.customizedCommandsCount || 0

							return (
								<div
									key={group.jid}
									className="sharp-subcard"
									style={{
										padding: "16px 18px",
										display: "flex",
										flexDirection: "column",
										gap: "12px",
									}}
								>
									{/* Top Row */}
									<div
										style={{
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											gap: "12px",
											flexWrap: "wrap",
										}}
									>
										<div style={{ minWidth: 0, flex: 1 }}>
											<div
												style={{
													fontSize: "15px",
													fontWeight: 700,
													color: "var(--color-text-main)",
													display: "flex",
													alignItems: "center",
													gap: "8px",
													flexWrap: "wrap",
												}}
											>
												<Bot size={16} color="var(--color-status-green)" />
												<span>
													{group.subject && group.subject !== group.jid
														? group.subject
														: "WhatsApp Group"}
												</span>

												{customOverrides > 0 ? (
													<span className="settings-badge settings-badge--pink">
														<Zap size={10} /> {customOverrides} commands
														customized
													</span>
												) : (
													<span className="settings-badge">
														Default Commands
													</span>
												)}
											</div>

											<div
												style={{
													fontFamily: "var(--font-mono)",
													fontSize: "11.5px",
													color: "var(--color-text-dim)",
													marginTop: "3px",
												}}
											>
												{group.jid}
											</div>
										</div>

										<div
											style={{
												display: "flex",
												alignItems: "center",
												gap: "10px",
												flexWrap: "wrap",
											}}
										>
											<SharpButton
												variant="surface"
												size="sm"
												onClick={() => setManagingGroupJid(group.jid)}
											>
												<Sliders size={13} /> Manage Commands
											</SharpButton>

											<button
												type="button"
												onClick={() =>
													void onUpdateGroupSettings(group.jid, {
														botEnabled: !group.botEnabled,
													})
												}
												className={`tactical-switch ${group.botEnabled ? "tactical-switch--on" : "tactical-switch--off"}`}
											>
												{group.botEnabled ? "LISTEN ON" : "LISTEN OFF"}
											</button>
										</div>
									</div>

									{/* Prefix & Policy Row */}
									<div
										style={{
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											gap: "14px",
											borderTop: "1px solid var(--color-border-subtle)",
											paddingTop: "10px",
											flexWrap: "wrap",
										}}
									>
										<div
											style={{
												display: "flex",
												alignItems: "center",
												gap: "8px",
											}}
										>
											<span
												style={{
													fontSize: "12px",
													color: "var(--color-text-dim)",
												}}
											>
												Prefix:
											</span>
											{isEditingPrefix ? (
												<div
													style={{
														display: "flex",
														alignItems: "center",
														gap: "6px",
													}}
												>
													<input
														type="text"
														className="sharp-input"
														value={tempPrefix}
														onChange={(e) => setTempPrefix(e.target.value)}
														placeholder="Default"
														maxLength={5}
														style={{
															width: "74px",
															padding: "4px 8px",
															fontFamily: "var(--font-mono)",
															fontSize: "12px",
														}}
													/>
													<SharpButton
														variant="primary"
														size="sm"
														iconOnly
														onClick={() => void handleSavePrefix(group.jid)}
														title="Save prefix"
													>
														<Check size={12} />
													</SharpButton>
													<SharpButton
														variant="surface"
														size="sm"
														iconOnly
														onClick={handleCancelEditPrefix}
														title="Cancel"
													>
														<X size={12} />
													</SharpButton>
												</div>
											) : (
												<div
													style={{
														display: "flex",
														alignItems: "center",
														gap: "6px",
													}}
												>
													<span
														style={{
															fontSize: "12.5px",
															fontWeight: 700,
															color: group.customPrefix
																? "var(--color-primary-pink)"
																: "var(--color-text-dim)",
															fontFamily: "var(--font-mono)",
														}}
													>
														{group.customPrefix || "Default (.)"}
													</span>
													<SharpButton
														variant="surface"
														size="sm"
														iconOnly
														onClick={() => handleStartEditPrefix(group)}
														title="Edit group prefix"
													>
														<Edit2 size={11} />
													</SharpButton>
												</div>
											)}
										</div>

										<div
											style={{
												display: "flex",
												gap: "12px",
												alignItems: "center",
												flexWrap: "wrap",
											}}
										>
											{[
												{
													key: "welcomeEnabled" as const,
													label: "Welcome Msg",
													checked: group.welcomeEnabled,
													activeColor: "var(--color-text-main)",
													title: "Send greeting when new members join",
												},
												{
													key: "goodbyeEnabled" as const,
													label: "Goodbye Msg",
													checked: group.goodbyeEnabled,
													activeColor: "var(--color-text-main)",
													title: "Send farewell when members leave or are removed",
												},
												{
													key: "cooldownEnabled" as const,
													label: "Anti-Spam",
													checked: group.cooldownEnabled !== false,
													activeColor: "var(--color-status-green)",
													title: "Toggle anti-spam cooldown for this group",
												},
												{
													key: "antiLinkEnabled" as const,
													label: "Anti-Link",
													checked: Boolean(group.antiLinkEnabled),
													activeColor: "var(--color-status-amber)",
													title:
														"Automatically delete non-admin messages containing external links",
												},
												{
													key: "antiToxicEnabled" as const,
													label: "Anti-Toxic",
													checked: Boolean(group.antiToxicEnabled),
													activeColor: "var(--color-status-red)",
													title:
														"Automatically delete non-admin messages containing blocked toxic words",
												},
												{
													key: "antiDeleteEnabled" as const,
													label: "Anti-Delete",
													checked: Boolean(group.antiDeleteEnabled),
													activeColor: "var(--color-primary-pink)",
													title:
														"Recover deleted text/metadata and re-send cached media (or warn if uncached)",
												},
												{
													key: "aiAutoReplyEnabled" as const,
													label: "AI Chat (Full-Throttle)",
													checked: Boolean(group.aiAutoReplyEnabled),
													activeColor: "var(--color-primary-cyan, #22d3ee)",
													title:
														"Enable Hoshino Full-Throttle AI mention/reply auto-reply (requires Agent master switch ON; auto-disables .ai/.hoshino with snapshot)",
												},
												{
													key: "birthdayAnnounceEnabled" as const,
													label: "Student Birthday",
													checked: Boolean(group.birthdayAnnounceEnabled),
													activeColor: "var(--color-primary-pink)",
													title:
														"Announce Blue Archive student birthdays at 06:00, 12:00 & 18:00 with Pyroxene claim buttons",
												},
											].map((toggle) => (
												<label
													key={toggle.key}
													style={{
														display: "flex",
														alignItems: "center",
														gap: "6px",
														fontSize: "12px",
														color: toggle.checked
															? toggle.activeColor
															: "var(--color-text-dim)",
														cursor: "pointer",
													}}
													title={toggle.title}
												>
													<input
														type="checkbox"
														checked={toggle.checked}
														onChange={(e) =>
															void onUpdateGroupSettings(group.jid, {
																[toggle.key]: e.target.checked,
															})
														}
													/>
													{toggle.label}
												</label>
											))}

											{group.jid.endsWith("@g.us") && (
												<select
													aria-label="Group AI reply mode"
													className="sharp-input"
													value={group.aiReplyMode ?? ""}
													onChange={(e) =>
														void onUpdateGroupSettings(group.jid, {
															aiReplyMode:
																e.target.value === "concise" ||
																e.target.value === "normal"
																	? e.target.value
																	: null,
														})
													}
													style={{
														padding: "2px 6px",
														fontSize: "11px",
														height: "24px",
													}}
													title="Override AI output length for this group"
												>
													<option value="">AI: Default</option>
													<option value="concise">AI: Concise</option>
													<option value="normal">AI: Normal</option>
												</select>
											)}
										</div>
									</div>
								</div>
							)
						})}
					</div>
				)}
			</div>

			{managingGroupJid && (
				<InGroupCommandModal
					agentId={agentId}
					groups={groups}
					selectedGroupJid={managingGroupJid}
					onClose={() => setManagingGroupJid(null)}
					onGroupChanged={(newJid) => setManagingGroupJid(newJid)}
					onShowToast={onShowToast}
					onRefreshGroups={onRefreshGroups}
				/>
			)}
		</div>
	)
}
