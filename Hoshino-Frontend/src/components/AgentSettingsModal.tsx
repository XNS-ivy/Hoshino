import type React from "react"
import { useState } from "react"
import {
	AlertCircle,
	CheckCircle2,
	Crown,
	Gamepad2,
	Settings,
	ShieldAlert,
	Sliders,
	Sparkles,
	Trash2,
	Users,
	X,
} from "lucide-react"
import type { Agent } from "../types"
import { AutoDeleteTab } from "./settings/AutoDeleteTab"
import { BlacklistTab } from "./settings/BlacklistTab"
import { BlueArchiveSettingsTab } from "./settings/BlueArchiveSettingsTab"
import { CommandTogglesTab } from "./settings/CommandTogglesTab"
import { GeneralSettingsTab } from "./settings/GeneralSettingsTab"
import { GroupSettingsTab } from "./settings/GroupSettingsTab"
import { OwnersTab } from "./settings/OwnersTab"
import { SenseiTab } from "./settings/SenseiTab"
import type { AgentSettingsTabId } from "./settings/settingsTypes"
import { useAgentSettingsData } from "./settings/useAgentSettingsData"
import { ModalShell } from "./ui/ModalShell"
import { SharpTabs } from "./ui/SharpTabs"
import { StatusPill } from "./ui/StatusPill"
import type { SharpTabOption } from "./ui/uiTypes"

interface AgentSettingsModalProps {
	agent: Agent
	initialTab?: AgentSettingsTabId
	onClose: () => void
}

const SETTINGS_TABS: Array<SharpTabOption<AgentSettingsTabId>> = [
	{ id: "general", label: "General", icon: <Sliders size={14} /> },
	{ id: "bluearchive", label: "Blue Archive", icon: <Gamepad2 size={14} /> },
	{ id: "sensei", label: "Sensei & Gacha", icon: <Sparkles size={14} /> },
	{ id: "owners", label: "Owners", icon: <Crown size={14} /> },
	{ id: "blacklist", label: "Blacklist", icon: <ShieldAlert size={14} /> },
	{ id: "autodelete", label: "Auto-Delete", icon: <Trash2 size={14} /> },
	{ id: "commands", label: "Commands", icon: <Settings size={14} /> },
	{ id: "groups", label: "Groups", icon: <Users size={14} /> },
]

/** Lean ModalShell orchestrator hosting all 8 per-agent configuration tabs via `useAgentSettingsData`. */
export const AgentSettingsModal: React.FC<AgentSettingsModalProps> = ({
	agent,
	initialTab = "general",
	onClose,
}) => {
	const [activeTab, setActiveTab] = useState<AgentSettingsTabId>(initialTab)
	const {
		loading,
		toast,
		setToast,
		showToast,
		senseiProfiles,
		owners,
		blacklist,
		autoDeleteList,
		commands,
		groups,
		contacts,
		fetchTabData,
		handleAddOwner,
		handleRemoveOwner,
		handleAddBlacklist,
		handleRemoveBlacklist,
		handleAddAutoDelete,
		handleRemoveAutoDelete,
		handleToggleCommand,
		handleUpdateGroupSettings,
	} = useAgentSettingsData(agent.agentId, activeTab)

	return (
		<ModalShell
			title={`Agent Settings: ${agent.name}`}
			eyebrow="SEC-10 // AGENT SETTINGS"
			subtitle={`Instance ID: ${agent.agentId}`}
			size="full"
			onClose={onClose}
			headerExtra={<StatusPill status={agent.status} />}
		>
			<div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
				<SharpTabs
					tabs={SETTINGS_TABS}
					activeTab={activeTab}
					onChange={setActiveTab}
				/>

				{toast && (
					<div
						className={`modal-alert ${toast.type === "success" ? "modal-alert--green" : "modal-alert--error"}`}
						style={{ justifyContent: "space-between", alignItems: "center" }}
					>
						<div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
							{toast.type === "success" ? (
								<CheckCircle2 size={15} />
							) : (
								<AlertCircle size={15} />
							)}
							<span>{toast.message}</span>
						</div>
						<button
							type="button"
							onClick={() => setToast(null)}
							style={{
								background: "none",
								border: "none",
								color: "inherit",
								cursor: "pointer",
								padding: "2px",
								display: "flex",
							}}
							aria-label="Dismiss notification"
						>
							<X size={14} />
						</button>
					</div>
				)}

				{activeTab === "general" && (
					<GeneralSettingsTab agentId={agent.agentId} onShowToast={showToast} />
				)}

				{activeTab === "bluearchive" && (
					<BlueArchiveSettingsTab
						agentId={agent.agentId}
						onShowToast={showToast}
					/>
				)}

				{activeTab === "sensei" &&
					(loading && senseiProfiles.length === 0 ? (
						<div
							className="sharp-subcard"
							style={{
								padding: "32px",
								textAlign: "center",
								color: "var(--color-text-muted)",
							}}
						>
							Loading sensei profiles...
						</div>
					) : (
						<SenseiTab
							agentId={agent.agentId}
							profiles={senseiProfiles}
							contacts={contacts}
							loading={loading}
							onRefresh={() => void fetchTabData("sensei", true)}
							onShowToast={showToast}
						/>
					))}

				{activeTab === "owners" &&
					(loading && owners.length === 0 ? (
						<div
							className="sharp-subcard"
							style={{
								padding: "32px",
								textAlign: "center",
								color: "var(--color-text-muted)",
							}}
						>
							Loading owners...
						</div>
					) : (
						<OwnersTab
							owners={owners}
							contacts={contacts}
							onAddOwner={handleAddOwner}
							onRemoveOwner={handleRemoveOwner}
						/>
					))}

				{activeTab === "blacklist" &&
					(loading && blacklist.length === 0 ? (
						<div
							className="sharp-subcard"
							style={{
								padding: "32px",
								textAlign: "center",
								color: "var(--color-text-muted)",
							}}
						>
							Loading blacklist...
						</div>
					) : (
						<BlacklistTab
							blacklist={blacklist}
							contacts={contacts}
							onAddBlacklist={handleAddBlacklist}
							onRemoveBlacklist={handleRemoveBlacklist}
						/>
					))}

				{activeTab === "autodelete" &&
					(loading && autoDeleteList.length === 0 ? (
						<div
							className="sharp-subcard"
							style={{
								padding: "32px",
								textAlign: "center",
								color: "var(--color-text-muted)",
							}}
						>
							Loading auto-delete list...
						</div>
					) : (
						<AutoDeleteTab
							autoDeleteList={autoDeleteList}
							contacts={contacts}
							groups={groups}
							onAddAutoDelete={handleAddAutoDelete}
							onRemoveAutoDelete={handleRemoveAutoDelete}
						/>
					))}

				{activeTab === "commands" &&
					(loading && commands.length === 0 ? (
						<div
							className="sharp-subcard"
							style={{
								padding: "32px",
								textAlign: "center",
								color: "var(--color-text-muted)",
							}}
						>
							Loading commands...
						</div>
					) : (
						<CommandTogglesTab
							commands={commands}
							onToggleCommand={handleToggleCommand}
							onNavigateToGroups={() => setActiveTab("groups")}
						/>
					))}

				{activeTab === "groups" &&
					(loading && groups.length === 0 ? (
						<div
							className="sharp-subcard"
							style={{
								padding: "32px",
								textAlign: "center",
								color: "var(--color-text-muted)",
							}}
						>
							Loading groups...
						</div>
					) : (
						<GroupSettingsTab
							agentId={agent.agentId}
							groups={groups}
							onUpdateGroupSettings={handleUpdateGroupSettings}
							onShowToast={showToast}
							onRefreshGroups={() => void fetchTabData("groups", true)}
						/>
					))}
			</div>
		</ModalShell>
	)
}
