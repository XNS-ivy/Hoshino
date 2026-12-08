import type React from "react"
import { useCallback, useEffect, useMemo, useState } from "react"
import { Check, RefreshCw, RotateCcw, Search, X } from "lucide-react"
import { API_BASE_URL } from "../../services/api"
import type { GroupCommandItem } from "../../types"
import { ModalShell } from "../ui/ModalShell"
import { SharpButton } from "../ui/SharpButton"
import { StatusPill } from "../ui/StatusPill"
import {
	CATEGORY_NAMES,
	type GroupCommandStatusFilter,
	STATUS_FILTER_OPTIONS,
} from "./inGroupCommandHelpers"
import { InGroupCommandRow } from "./InGroupCommandRow"
import type { GroupSettingsItem } from "./settingsTypes"

interface InGroupCommandModalProps {
	agentId: string
	groups: GroupSettingsItem[]
	selectedGroupJid: string
	onClose: () => void
	onGroupChanged?: (newGroupJid: string) => void
	onShowToast: (type: "success" | "error", message: string) => void
	onRefreshGroups?: () => void
}

/** Nested modal managing granular per-group command overrides, batch toggles, and resets. */
export const InGroupCommandModal: React.FC<InGroupCommandModalProps> = ({
	agentId,
	groups,
	selectedGroupJid,
	onClose,
	onGroupChanged,
	onShowToast,
	onRefreshGroups,
}) => {
	const [activeJid, setActiveJid] = useState<string>(selectedGroupJid)
	const [fetchedState, setFetchedState] = useState<{
		jid: string
		items: GroupCommandItem[]
	}>({ jid: "", items: [] })
	const [togglingMap, setTogglingMap] = useState<Record<string, boolean>>({})
	const [batchLoading, setBatchLoading] = useState<boolean>(false)

	const [searchQuery, setSearchQuery] = useState<string>("")
	const [selectedCategory, setSelectedCategory] = useState<string>("all")
	const [statusFilter, setStatusFilter] =
		useState<GroupCommandStatusFilter>("all")

	const currentGroup = useMemo(() => {
		return (
			groups.find((g) => g.jid === activeJid) || {
				agentId,
				jid: activeJid,
				subject: activeJid,
				botEnabled: false,
				welcomeEnabled: false,
				goodbyeEnabled: false,
			}
		)
	}, [groups, activeJid, agentId])

	const refreshGroupCommands = useCallback(
		async (jid: string) => {
			if (!jid) return
			try {
				const res = await fetch(
					`${API_BASE_URL}/api/agents/${agentId}/groups/${encodeURIComponent(jid)}/commands`,
				)
				const json = await res.json()
				if (json.success && Array.isArray(json.data)) {
					setFetchedState({ jid, items: json.data })
				} else {
					onShowToast("error", json.message || "Failed to load group commands")
					setFetchedState((prev) => ({ jid, items: prev.items }))
				}
			} catch (err) {
				onShowToast("error", `Network error loading group commands: ${err}`)
				setFetchedState((prev) => ({ jid, items: prev.items }))
			}
		},
		[agentId, onShowToast],
	)

	useEffect(() => {
		if (!activeJid) return
		let cancelled = false
		fetch(
			`${API_BASE_URL}/api/agents/${agentId}/groups/${encodeURIComponent(activeJid)}/commands`,
		)
			.then((res) => res.json())
			.then((json) => {
				if (cancelled) return
				if (json.success && Array.isArray(json.data)) {
					setFetchedState({ jid: activeJid, items: json.data })
				} else {
					onShowToast("error", json.message || "Failed to load group commands")
					setFetchedState({ jid: activeJid, items: [] })
				}
			})
			.catch((err) => {
				if (cancelled) return
				onShowToast("error", `Network error loading group commands: ${err}`)
				setFetchedState({ jid: activeJid, items: [] })
			})

		return () => {
			cancelled = true
		}
	}, [activeJid, agentId, onShowToast])

	const loading = Boolean(activeJid) && fetchedState.jid !== activeJid
	const commands = useMemo(
		() => (fetchedState.jid === activeJid ? fetchedState.items : []),
		[fetchedState, activeJid],
	)

	const handleSelectGroup = (jid: string) => {
		setActiveJid(jid)
		onGroupChanged?.(jid)
	}

	const handleToggleCommand = async (
		commandName: string,
		currentStatus: "enabled" | "disabled",
	) => {
		const newStatus = currentStatus === "enabled" ? "disabled" : "enabled"
		setTogglingMap((prev) => ({ ...prev, [commandName]: true }))

		setFetchedState((prev) => ({
			jid: prev.jid,
			items: prev.items.map((c) =>
				c.name === commandName
					? { ...c, status: newStatus, isCustomized: true }
					: c,
			),
		}))

		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/groups/${encodeURIComponent(activeJid)}/commands/${encodeURIComponent(commandName)}`,
				{
					method: "PATCH",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ status: newStatus }),
				},
			)
			const json = await res.json()
			if (json.success) {
				onShowToast(
					"success",
					`.${commandName} ${newStatus === "enabled" ? "enabled" : "disabled"} for this group`,
				)
				onRefreshGroups?.()
			} else {
				onShowToast("error", json.message || "Failed to toggle command")
				await refreshGroupCommands(activeJid)
			}
		} catch (err) {
			onShowToast("error", `Failed to toggle command: ${err}`)
			await refreshGroupCommands(activeJid)
		} finally {
			setTogglingMap((prev) => ({ ...prev, [commandName]: false }))
		}
	}

	const handleResetCommand = async (commandName: string) => {
		setTogglingMap((prev) => ({ ...prev, [commandName]: true }))
		try {
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/groups/${encodeURIComponent(activeJid)}/commands/${encodeURIComponent(commandName)}`,
				{ method: "DELETE" },
			)
			const json = await res.json()
			if (json.success) {
				onShowToast("success", `.${commandName} reset to default policy`)
				await refreshGroupCommands(activeJid)
				onRefreshGroups?.()
			} else {
				onShowToast("error", json.message || "Failed to reset command")
			}
		} catch (err) {
			onShowToast("error", `Failed to reset command: ${err}`)
		} finally {
			setTogglingMap((prev) => ({ ...prev, [commandName]: false }))
		}
	}

	const handleBatchAction = async (
		action: "enable_all" | "disable_all" | "reset_all",
	) => {
		const actionLabel =
			action === "enable_all"
				? "Enable All"
				: action === "disable_all"
					? "Disable All"
					: "Reset All to Defaults"

		const confirmMsg =
			action === "reset_all"
				? "Are you sure you want to reset all command overrides for this group back to defaults?"
				: `Are you sure you want to ${actionLabel.toLowerCase()} commands for this group?`

		if (!window.confirm(confirmMsg)) return

		setBatchLoading(true)
		try {
			const categoryPayload =
				selectedCategory !== "all" ? selectedCategory : undefined
			const res = await fetch(
				`${API_BASE_URL}/api/agents/${agentId}/groups/${encodeURIComponent(activeJid)}/commands/batch`,
				{
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ action, category: categoryPayload }),
				},
			)
			const json = await res.json()
			if (json.success) {
				onShowToast(
					"success",
					json.message || `Successfully executed ${actionLabel}`,
				)
				await refreshGroupCommands(activeJid)
				onRefreshGroups?.()
			} else {
				onShowToast("error", json.message || "Failed to execute batch action")
			}
		} catch (err) {
			onShowToast("error", `Failed to execute batch action: ${err}`)
		} finally {
			setBatchLoading(false)
		}
	}

	const categories = useMemo(() => {
		const cats = new Set<string>()
		for (const cmd of commands) {
			if (cmd.category) cats.add(cmd.category)
		}
		return ["all", ...Array.from(cats)]
	}, [commands])

	const filteredCommands = useMemo(() => {
		return commands.filter((cmd) => {
			const matchesSearch =
				searchQuery === "" ||
				cmd.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
				cmd.aliases.some((a) =>
					a.toLowerCase().includes(searchQuery.toLowerCase()),
				) ||
				(cmd.description || "")
					.toLowerCase()
					.includes(searchQuery.toLowerCase())

			const matchesCategory =
				selectedCategory === "all" || cmd.category === selectedCategory

			let matchesStatus = true
			if (statusFilter === "enabled") matchesStatus = cmd.status === "enabled"
			if (statusFilter === "disabled") matchesStatus = cmd.status === "disabled"
			if (statusFilter === "customized") matchesStatus = cmd.isCustomized

			return matchesSearch && matchesCategory && matchesStatus
		})
	}, [commands, searchQuery, selectedCategory, statusFilter])

	const totalCommands = commands.length
	const enabledCount = commands.filter((c) => c.status === "enabled").length
	const disabledCount = commands.filter((c) => c.status === "disabled").length
	const customizedCount = commands.filter((c) => c.isCustomized).length

	return (
		<ModalShell
			title="In-Group Command Management"
			eyebrow="SEC-10 // GROUP POLICY"
			subtitle="Granular control over bot features & command permissions per WhatsApp group"
			size="full"
			nested
			onClose={onClose}
			headerExtra={
				<StatusPill
					status={currentGroup.botEnabled ? "online" : "offline"}
					label={currentGroup.botEnabled ? "Bot Active" : "Bot Muted"}
				/>
			}
			footer={
				<div
					style={{
						width: "100%",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: "12px",
						fontSize: "12.5px",
						color: "var(--color-text-dim)",
					}}
				>
					<span>
						Showing{" "}
						<strong style={{ color: "var(--color-text-main)" }}>
							{filteredCommands.length}
						</strong>{" "}
						of {totalCommands} commands
					</span>
					<SharpButton variant="surface" size="sm" onClick={onClose}>
						Done
					</SharpButton>
				</div>
			}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
				{/* Group Selector & Stats Strip */}
				<div className="settings-banner">
					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "10px",
							flex: "1 1 300px",
						}}
					>
						<label
							htmlFor="ingroup-selector"
							className="modal-field__label"
							style={{ whiteSpace: "nowrap" }}
						>
							Target Group:
						</label>
						<select
							id="ingroup-selector"
							value={activeJid}
							onChange={(e) => handleSelectGroup(e.target.value)}
							className="sharp-select"
							style={{ flex: 1, maxWidth: "420px" }}
						>
							{groups.map((g) => (
								<option key={g.jid} value={g.jid}>
									{g.subject && g.subject !== g.jid ? g.subject : g.jid} (
									{g.jid.split("@")[0]})
								</option>
							))}
						</select>
					</div>

					<div
						style={{
							display: "flex",
							alignItems: "center",
							gap: "8px",
							flexWrap: "wrap",
						}}
					>
						<span className="settings-badge settings-badge--lavender">
							Total: {totalCommands}
						</span>
						<span className="settings-badge settings-badge--green">
							Enabled: {enabledCount}
						</span>
						<span className="settings-badge settings-badge--red">
							Disabled: {disabledCount}
						</span>
						{customizedCount > 0 && (
							<span className="settings-badge settings-badge--pink">
								Overrides: {customizedCount}
							</span>
						)}
					</div>
				</div>

				{/* Search, Status Filter & Batch Bar */}
				<div className="settings-section-card" style={{ padding: "14px 16px" }}>
					<div
						style={{
							display: "flex",
							gap: "10px",
							alignItems: "center",
							flexWrap: "wrap",
						}}
					>
						<div style={{ position: "relative", flex: "1 1 240px" }}>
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
								type="text"
								className="sharp-input"
								style={{ paddingLeft: "34px" }}
								value={searchQuery}
								onChange={(e) => setSearchQuery(e.target.value)}
								placeholder="Search commands by name, alias, or description..."
							/>
						</div>

						<div className="chat-mode-strip">
							{STATUS_FILTER_OPTIONS.map((mode) => (
								<button
									key={mode.id}
									type="button"
									onClick={() => setStatusFilter(mode.id)}
									className={`chat-mode-pill ${statusFilter === mode.id ? "chat-mode-pill--active" : ""}`}
								>
									{mode.label}
								</button>
							))}
						</div>

						<div
							style={{
								display: "flex",
								gap: "6px",
								marginLeft: "auto",
								flexWrap: "wrap",
							}}
						>
							<SharpButton
								variant="surface"
								size="sm"
								disabled={batchLoading || loading}
								onClick={() => void handleBatchAction("enable_all")}
								style={{
									borderColor: "var(--color-status-green-border)",
									color: "var(--color-status-green)",
								}}
							>
								<Check size={13} /> Enable All
							</SharpButton>

							<SharpButton
								variant="danger"
								size="sm"
								disabled={batchLoading || loading}
								onClick={() => void handleBatchAction("disable_all")}
							>
								<X size={13} /> Disable All
							</SharpButton>

							<SharpButton
								variant="surface"
								size="sm"
								disabled={batchLoading || loading}
								onClick={() => void handleBatchAction("reset_all")}
								style={{
									borderColor: "var(--color-status-amber-border)",
									color: "var(--color-status-amber)",
								}}
							>
								<RotateCcw size={13} /> Reset Defaults
							</SharpButton>
						</div>
					</div>

					{/* Category Filter Pills */}
					<div className="chat-mode-strip">
						{categories.map((cat) => (
							<button
								key={cat}
								type="button"
								onClick={() => setSelectedCategory(cat)}
								className={`chat-mode-pill ${selectedCategory === cat ? "chat-mode-pill--active" : ""}`}
							>
								{CATEGORY_NAMES[cat] || cat}
							</button>
						))}
					</div>
				</div>

				{/* Command List */}
				{loading ? (
					<div
						className="sharp-subcard"
						style={{
							padding: "40px",
							textAlign: "center",
							color: "var(--color-text-muted)",
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							gap: "12px",
						}}
					>
						<RefreshCw
							size={22}
							className="spin"
							color="var(--color-primary-pink)"
						/>
						Loading group commands...
					</div>
				) : filteredCommands.length === 0 ? (
					<div
						className="sharp-subcard"
						style={{
							padding: "36px",
							textAlign: "center",
							color: "var(--color-text-muted)",
						}}
					>
						No commands match your search query or filter.
					</div>
				) : (
					<div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
						{filteredCommands.map((cmd) => (
							<InGroupCommandRow
								key={cmd.name}
								cmd={cmd}
								isToggling={Boolean(togglingMap[cmd.name])}
								onToggle={(name, status) =>
									void handleToggleCommand(name, status)
								}
								onReset={(name) => void handleResetCommand(name)}
							/>
						))}
					</div>
				)}
			</div>
		</ModalShell>
	)
}
