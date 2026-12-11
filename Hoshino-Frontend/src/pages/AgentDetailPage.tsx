import type React from "react"
import { useEffect, useState } from "react"
import {
	ArrowLeft,
	Bot,
	Crown,
	Gamepad2,
	MessageSquare,
	RefreshCw,
	Settings,
	ShieldAlert,
	Sliders,
	Sparkles,
	Terminal,
	Trash2,
	Users,
} from "lucide-react"
import { useNavigate, useParams } from "react-router-dom"
import { AgentSettingsModal } from "../components/AgentSettingsModal"
import { ChatConsoleModal } from "../components/ChatConsoleModal"
import type { AgentSettingsTabId } from "../components/settings/settingsTypes"
import { BlueprintBackground } from "../components/ui/BlueprintBackground"
import { EyebrowTag } from "../components/ui/EyebrowTag"
import { HoshinoMark } from "../components/ui/HoshinoMark"
import { SharpButton } from "../components/ui/SharpButton"
import { SiteFooter } from "../components/ui/SiteFooter"
import { StatusPill } from "../components/ui/StatusPill"
import { ThemeToggle } from "../components/ui/ThemeToggle"
import { fetchAgents } from "../services/api"
import { reportFrontendCrash } from "../services/crashReporter"
import type { Agent } from "../types"

interface ConfigModuleCard {
	id: AgentSettingsTabId
	title: string
	description: string
	icon: React.ReactNode
}

const CONFIG_MODULES: ConfigModuleCard[] = [
	{
		id: "general",
		title: "General",
		description: "Prefixes, prompts & session toggles",
		icon: <Sliders size={16} color="var(--color-primary-pink)" />,
	},
	{
		id: "bluearchive",
		title: "Blue Archive",
		description: "AI persona & SchaleDB cache controls",
		icon: <Sparkles size={16} color="var(--color-accent-lavender)" />,
	},
	{
		id: "sensei",
		title: "Sensei Profile",
		description: "Pyroxene, pulls & bond inspection",
		icon: <Gamepad2 size={16} color="var(--color-primary-pink)" />,
	},
	{
		id: "owners",
		title: "Owners",
		description: "RBAC owners & root permissions",
		icon: <Crown size={16} color="var(--color-status-amber)" />,
	},
	{
		id: "blacklist",
		title: "Blacklist",
		description: "Blocked contacts & flood filters",
		icon: <ShieldAlert size={16} color="var(--color-status-red)" />,
	},
	{
		id: "autodelete",
		title: "AutoDelete",
		description: "Scheduled message cleanup rules",
		icon: <Trash2 size={16} color="var(--color-status-red)" />,
	},
	{
		id: "commands",
		title: "Commands",
		description: "93 module toggles & global policy",
		icon: <Terminal size={16} color="var(--color-status-green)" />,
	},
	{
		id: "groups",
		title: "Groups",
		description: "Per-group prefixes, welcome & policies",
		icon: <Users size={16} color="var(--color-accent-lavender)" />,
	},
]

/** Agent detail & configuration hub (`/console/agents/:agentId`) aligned to Page 2 (`11201`). */
export const AgentDetailPage: React.FC = () => {
	const { agentId } = useParams<{ agentId: string }>()
	const navigate = useNavigate()
	const [agent, setAgent] = useState<Agent | null>(null)
	const [loading, setLoading] = useState(true)
	const [loadError, setLoadError] = useState<string | null>(null)
	const [reloadTick, setReloadTick] = useState(0)
	const [isChatOpen, setIsChatOpen] = useState(false)
	const [settingsInitialTab, setSettingsInitialTab] =
		useState<AgentSettingsTabId | null>(null)

	useEffect(() => {
		let cancelled = false
		async function load() {
			try {
				const list = await fetchAgents()
				if (cancelled) return
				const found = list.find((a) => a.agentId === agentId)
				setAgent(found || null)
				setLoadError(null)
			} catch (err) {
				if (cancelled) return
				const msg = err instanceof Error ? err.message : String(err)
				setLoadError(msg)
				void reportFrontendCrash({
					errorName: err instanceof Error ? err.name : "AgentLoadError",
					message: `Failed loading agent details for ${agentId}: ${msg}`,
					stack: err instanceof Error ? err.stack : undefined,
					source: "AgentDetailPage",
					metadata: { agentId },
				})
			} finally {
				if (!cancelled) setLoading(false)
			}
		}
		void load()
		return () => {
			cancelled = true
		}
	}, [agentId, reloadTick])

	const detailHeader = (
		<header className="hoshino-navbar">
			<SharpButton
				variant="surface"
				size="sm"
				onClick={() => navigate("/console")}
			>
				<ArrowLeft size={15} />
				<span>
					Back<span className="hide-xs"> to Dashboard</span>
				</span>
			</SharpButton>

			<div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
				<HoshinoMark
					tag="AGENT DETAIL"
					onClick={() => navigate("/console")}
				/>
				<ThemeToggle />
			</div>
		</header>
	)

	return (
		<div className="hoshino-page">
			<BlueprintBackground coordinateLabel="SEC-07 // AGENT-DETAIL" />

			<div className="hoshino-shell">
				{detailHeader}

				<main className="hoshino-main">
					{loading && (
						<div
							className="sharp-panel"
							style={{
								padding: "56px 24px",
								textAlign: "center",
								color: "var(--color-text-muted)",
							}}
						>
							Loading agent details...
						</div>
					)}

					{!loading && loadError && (
						<div
							className="sharp-panel"
							style={{
								padding: "48px 24px",
								textAlign: "center",
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: "12px",
							}}
						>
							<h2 style={{ color: "var(--color-status-red)", fontSize: "20px" }}>
								Failed to Load Agent
							</h2>
							<p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>
								{loadError}
							</p>
							<div style={{ display: "flex", gap: "12px", marginTop: "8px", flexWrap: "wrap" }}>
								<SharpButton
									variant="primary"
									onClick={() => {
										setLoading(true)
										setLoadError(null)
										setReloadTick((t) => t + 1)
									}}
								>
									<RefreshCw size={15} />
									<span>Retry</span>
								</SharpButton>
								<SharpButton
									variant="secondary"
									onClick={() => navigate("/console")}
								>
									<ArrowLeft size={15} />
									<span>Back to Dashboard</span>
								</SharpButton>
							</div>
						</div>
					)}

					{!loading && !loadError && !agent && (
						<div
							className="sharp-panel"
							style={{
								padding: "56px 24px",
								textAlign: "center",
								display: "flex",
								flexDirection: "column",
								alignItems: "center",
								gap: "14px",
							}}
						>
							<Bot size={42} color="var(--color-primary-pink)" />
							<h2 style={{ fontSize: "20px" }}>Agent Not Found</h2>
							<p style={{ fontSize: "14px", color: "var(--color-text-muted)" }}>
								No session found for identifier <span className="mono">{agentId}</span>.
							</p>
							<SharpButton
								variant="primary"
								onClick={() => navigate("/console")}
							>
								<ArrowLeft size={15} />
								<span>Back to Dashboard</span>
							</SharpButton>
						</div>
					)}

					{!loading && !loadError && agent && (
						<>
							<EyebrowTag
								index="03"
								label="AGENT INSTANCE  //  ACTIVE SESSION"
							/>

							{/* Agent Identity Panel */}
							<section
								className="sharp-card"
								style={{
									padding: "24px 28px",
									display: "flex",
									flexDirection: "column",
									gap: "20px",
								}}
							>
								<span
									className="sharp-blade sharp-blade--wide"
									aria-hidden="true"
								/>

								<div
									style={{
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: "16px",
										flexWrap: "wrap",
									}}
								>
									<div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
										<div
											style={{
												width: "56px",
												height: "56px",
												display: "flex",
												alignItems: "center",
												justifyContent: "center",
												background: "var(--color-primary-pink)",
												color: "var(--color-on-accent)",
												borderRadius: "var(--radius-callout-chip)",
												flexShrink: 0,
											}}
										>
											<Bot size={28} />
										</div>
										<div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
											<h1 style={{ fontSize: "26px", fontWeight: 700, lineHeight: 1.15 }}>
												{agent.name}
											</h1>
											<div
												className="mono"
												style={{ fontSize: "12px", color: "var(--color-text-muted)" }}
											>
												{agent.agentId} · {agent.phoneNumber || "Unlinked"}
											</div>
										</div>
									</div>

									<StatusPill status={agent.status} />
								</div>

								<div className="agent-detail-actions">
									{agent.status === "connected" && (
										<SharpButton
											variant="primary"
											onClick={() => setIsChatOpen(true)}
										>
											<MessageSquare size={16} />
											<span>Open Live Chat</span>
										</SharpButton>
									)}

									<SharpButton
										variant="secondary"
										onClick={() => setSettingsInitialTab("general")}
									>
										<Settings size={16} />
										<span>Open Settings</span>
									</SharpButton>
								</div>
							</section>

							{/* 8-Card Configuration Matrix */}
							<section
								style={{ display: "flex", flexDirection: "column", gap: "14px" }}
								aria-label="Configuration modules"
							>
								<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
									<span
										className="sharp-blade"
										style={{ width: "28px" }}
										aria-hidden="true"
									/>
									<h2 style={{ fontSize: "16px", fontWeight: 600 }}>
										Configuration
									</h2>
								</div>

								<div className="config-grid-4">
									{CONFIG_MODULES.map((mod) => (
										<button
											key={mod.id}
											type="button"
											onClick={() => setSettingsInitialTab(mod.id)}
											className="sharp-card sharp-card--interactive"
											style={{
												padding: "20px",
												textAlign: "left",
												display: "flex",
												flexDirection: "column",
												gap: "8px",
											}}
										>
											<div
												style={{
													display: "flex",
													alignItems: "center",
													justifyContent: "space-between",
													width: "100%",
												}}
											>
												<span style={{ fontSize: "15px", fontWeight: 600 }}>
													{mod.title}
												</span>
												{mod.icon}
											</div>
											<span style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>
												{mod.description}
											</span>
										</button>
									))}
								</div>
							</section>
						</>
					)}
				</main>

				<SiteFooter />
			</div>

			{agent && isChatOpen && (
				<ChatConsoleModal agent={agent} onClose={() => setIsChatOpen(false)} />
			)}

			{agent && settingsInitialTab && (
				<AgentSettingsModal
					key={settingsInitialTab}
					agent={agent}
					initialTab={settingsInitialTab}
					onClose={() => setSettingsInitialTab(null)}
				/>
			)}
		</div>
	)
}
