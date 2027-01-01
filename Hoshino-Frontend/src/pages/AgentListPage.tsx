import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import { AgentSettingsModal } from "../components/AgentSettingsModal"
import { ChatConsoleModal } from "../components/ChatConsoleModal"
import { AgentGrid } from "../components/dashboard/AgentGrid"
import { MetricsSummary } from "../components/dashboard/MetricsSummary"
import { Navbar } from "../components/dashboard/Navbar"
import { AnalyticsModal } from "../components/modals/AnalyticsModal"
import { AuthModal } from "../components/modals/AuthModal"
import { AIProvidersModal } from "../components/modals/AIProvidersModal"
import { CookiesModal } from "../components/modals/CookiesModal"
import { CrashlyticsModal } from "../components/modals/CrashlyticsModal"
import { CreateAgentModal } from "../components/modals/CreateAgentModal"
import { DatabaseModal } from "../components/modals/DatabaseModal"
import { DeleteAgentModal } from "../components/modals/DeleteAgentModal"
import { MigrateAgentModal } from "../components/modals/MigrateAgentModal"
import { BlueprintBackground } from "../components/ui/BlueprintBackground"
import { EyebrowTag } from "../components/ui/EyebrowTag"
import { SiteFooter } from "../components/ui/SiteFooter"
import { ToastBanner } from "../components/ui/ToastBanner"
import { logAnalyticsEvent } from "../services/analyticsTracker"
import {
	createAgent,
	deleteAgent,
	fetchAgents,
	fetchAnalyticsRealtime,
	fetchCookies,
	fetchCrashlyticsSummary,
	reconnectAgent,
} from "../services/api"
import type { Agent } from "../types"

/** Main multi-tenant WhatsApp console (`/console`) aligned to Page 2 (`10875`). */
export const AgentListPage: React.FC = () => {
	const [agents, setAgents] = useState<Agent[]>([])
	const [isLoading, setIsLoading] = useState(true)
	const [isBackendOnline, setIsBackendOnline] = useState(false)
	const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
	const [isDatabaseModalOpen, setIsDatabaseModalOpen] = useState(false)
	const [isCookiesModalOpen, setIsCookiesModalOpen] = useState(false)
	const [isAiStudioModalOpen, setIsAiStudioModalOpen] = useState(false)
	const [isCrashlyticsModalOpen, setIsCrashlyticsModalOpen] = useState(false)
	const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false)
	const [openCrashCount, setOpenCrashCount] = useState(0)
	const [realtimeUsers30m, setRealtimeUsers30m] = useState(0)
	const [cookieCount, setCookieCount] = useState(0)
	const [isMigrateModalOpen, setIsMigrateModalOpen] = useState(false)
	const [migrateSourceAgentId, setMigrateSourceAgentId] = useState<string | null>(null)

	const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
	const selectedAgentIdRef = useRef<string | null>(null)

	const [activeChatAgent, setActiveChatAgent] = useState<Agent | null>(null)
	const [settingsAgent, setSettingsAgent] = useState<Agent | null>(null)
	const [agentToDelete, setAgentToDelete] = useState<Agent | null>(null)
	const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(
		null,
	)

	const showToast = useCallback((type: "success" | "error", message: string) => {
		setToast({ type, message })
		setTimeout(() => setToast(null), 3200)
	}, [])

	const handleSetSelectedAgent = (agent: Agent | null) => {
		selectedAgentIdRef.current = agent ? agent.agentId : null
		setSelectedAgent(agent)
	}

	const applyDashboardSnapshot = useCallback(async () => {
		const [data, crashSummary, realtimeSummary, cookieList] =
			await Promise.all([
				fetchAgents(),
				fetchCrashlyticsSummary().catch(() => null),
				fetchAnalyticsRealtime().catch(() => null),
				fetchCookies().catch(() => null),
			])
		return { data, crashSummary, realtimeSummary, cookieList }
	}, [])

	const loadAgents = useCallback(async () => {
		try {
			const { data, crashSummary, realtimeSummary, cookieList } =
				await applyDashboardSnapshot()
			setAgents(data)
			setIsBackendOnline(true)
			if (crashSummary) {
				setOpenCrashCount(crashSummary.openIssues)
			}
			if (realtimeSummary) {
				setRealtimeUsers30m(realtimeSummary.activeUsers30m)
			}
			if (cookieList) {
				setCookieCount(cookieList.length)
			}

			// Keep selected agent synced with auto-polling data
			const currentSelectedId = selectedAgentIdRef.current
			if (currentSelectedId) {
				const updated = data.find((a) => a.agentId === currentSelectedId)
				if (updated) {
					setSelectedAgent(updated)
				}
			}
		} catch {
			setIsBackendOnline(false)
		} finally {
			setIsLoading(false)
		}
	}, [applyDashboardSnapshot])

	useEffect(() => {
		let cancelled = false
		const syncOnce = async () => {
			try {
				const { data, crashSummary, realtimeSummary, cookieList } =
					await applyDashboardSnapshot()
				if (cancelled) return
				setAgents(data)
				setIsBackendOnline(true)
				if (crashSummary) setOpenCrashCount(crashSummary.openIssues)
				if (realtimeSummary) setRealtimeUsers30m(realtimeSummary.activeUsers30m)
				if (cookieList) setCookieCount(cookieList.length)
				const currentSelectedId = selectedAgentIdRef.current
				if (currentSelectedId) {
					const updated = data.find((a) => a.agentId === currentSelectedId)
					if (updated) setSelectedAgent(updated)
				}
			} catch {
				if (!cancelled) setIsBackendOnline(false)
			} finally {
				if (!cancelled) setIsLoading(false)
			}
		}
		void syncOnce()
		const interval = window.setInterval(() => {
			void syncOnce()
		}, 3000)
		return () => {
			cancelled = true
			window.clearInterval(interval)
		}
	}, [applyDashboardSnapshot])

	const handleCreateAgent = async (name: string, phoneNumber?: string) => {
		const newAgent = await createAgent(name, phoneNumber)
		handleSetSelectedAgent(newAgent)
		await loadAgents()
	}

	const handleReconnect = async (agentId: string, phoneNumber?: string) => {
		try {
			await reconnectAgent(agentId, phoneNumber)
			showToast("success", `Reconnect triggered for ${agentId}`)
			await loadAgents()
		} catch (err) {
			showToast("error", `Failed to reconnect: ${err}`)
		}
	}

	const handleConfirmDelete = async () => {
		if (!agentToDelete) return
		try {
			await deleteAgent(agentToDelete.agentId)
			if (selectedAgentIdRef.current === agentToDelete.agentId) {
				handleSetSelectedAgent(null)
			}
			showToast("success", `Deleted agent ${agentToDelete.name}`)
			setAgentToDelete(null)
			await loadAgents()
		} catch (err) {
			showToast("error", `Failed to delete agent: ${err}`)
		}
	}

	return (
		<div className="hoshino-page">
			<BlueprintBackground coordinateLabel="SEC-07 // AGENTS-CONSOLE" />

			<div className="hoshino-shell">
				<Navbar
					isOnline={isBackendOnline}
					isLoading={isLoading}
					onRefresh={loadAgents}
					onOpenCreateModal={() => {
						logAnalyticsEvent("modal_open", { modal: "create_agent" })
						setIsCreateModalOpen(true)
					}}
					onOpenDatabaseModal={() => {
						logAnalyticsEvent("modal_open", { modal: "database" })
						setIsDatabaseModalOpen(true)
					}}
					onOpenCookiesModal={() => {
						logAnalyticsEvent("modal_open", { modal: "cookies" })
						setIsCookiesModalOpen(true)
					}}
					onOpenAiStudioModal={() => {
						logAnalyticsEvent("modal_open", { modal: "ai_studio" })
						setIsAiStudioModalOpen(true)
					}}
					onOpenCrashlyticsModal={() => {
						logAnalyticsEvent("modal_open", { modal: "crashlytics" })
						setIsCrashlyticsModalOpen(true)
					}}
					onOpenAnalyticsModal={() => {
						logAnalyticsEvent("modal_open", { modal: "analytics" })
						setIsAnalyticsModalOpen(true)
					}}
					openCrashCount={openCrashCount}
					realtimeUsers30m={realtimeUsers30m}
					cookieCount={cookieCount}
				/>

				<main className="hoshino-main">
					<div className="section-head">
						<EyebrowTag
							index="02"
							label="MULTI-TENANT CONSOLE  //  LIVE SESSIONS"
						/>
						<div className="section-head__title-row">
							<span
								className="sharp-blade"
								style={{ width: "44px" }}
								aria-hidden="true"
							/>
							<h1 className="section-head__h1">Agents</h1>
						</div>
						<p className="section-head__sub">
							Monitor connected WhatsApp instances and session status.
						</p>
					</div>

					<MetricsSummary agents={agents} />

					<AgentGrid
						agents={agents}
						isLoading={isLoading}
						onSelect={(agent) => handleSetSelectedAgent(agent)}
						onOpenChat={(agent) => setActiveChatAgent(agent)}
						onOpenSettings={(agent) => setSettingsAgent(agent)}
						onOpenMigrate={(agent) => {
							setMigrateSourceAgentId(agent?.agentId ?? null)
							setIsMigrateModalOpen(true)
						}}
						onReconnect={handleReconnect}
						onDeleteConfirm={(agent) => setAgentToDelete(agent)}
						onOpenCreateModal={() => setIsCreateModalOpen(true)}
					/>
				</main>

				<SiteFooter
					onOpenCrashlytics={() => {
						logAnalyticsEvent("modal_open", { modal: "crashlytics" })
						setIsCrashlyticsModalOpen(true)
					}}
				/>
			</div>

			{toast && <ToastBanner type={toast.type} message={toast.message} />}

			<CreateAgentModal
				isOpen={isCreateModalOpen}
				onClose={() => setIsCreateModalOpen(false)}
				onSubmit={handleCreateAgent}
			/>

			<DeleteAgentModal
				agent={agentToDelete}
				onClose={() => setAgentToDelete(null)}
				onConfirmDelete={handleConfirmDelete}
			/>

			<DatabaseModal
				isOpen={isDatabaseModalOpen}
				onClose={() => setIsDatabaseModalOpen(false)}
			/>

			<CookiesModal
				isOpen={isCookiesModalOpen}
				onClose={() => setIsCookiesModalOpen(false)}
				onCountChanged={(count) => setCookieCount(count)}
			/>

			<AIProvidersModal
				isOpen={isAiStudioModalOpen}
				onClose={() => setIsAiStudioModalOpen(false)}
			/>

			{isCrashlyticsModalOpen && (
				<CrashlyticsModal
					onClose={() => setIsCrashlyticsModalOpen(false)}
					onSummaryChanged={(count) => setOpenCrashCount(count)}
				/>
			)}

			{isAnalyticsModalOpen && (
				<AnalyticsModal
					onClose={() => setIsAnalyticsModalOpen(false)}
					onRealtimeCountChanged={(count) => setRealtimeUsers30m(count)}
				/>
			)}

			{isMigrateModalOpen && (
				<MigrateAgentModal
					isOpen={isMigrateModalOpen}
					agents={agents}
					initialSourceAgentId={migrateSourceAgentId}
					onClose={() => {
						setIsMigrateModalOpen(false)
						setMigrateSourceAgentId(null)
					}}
					onMigrated={loadAgents}
				/>
			)}

			<AuthModal
				agent={selectedAgent}
				onClose={() => handleSetSelectedAgent(null)}
			/>

			{activeChatAgent && (
				<ChatConsoleModal
					agent={activeChatAgent}
					onClose={() => setActiveChatAgent(null)}
				/>
			)}

			{settingsAgent && (
				<AgentSettingsModal
					agent={settingsAgent}
					onClose={() => setSettingsAgent(null)}
				/>
			)}
		</div>
	)
}
