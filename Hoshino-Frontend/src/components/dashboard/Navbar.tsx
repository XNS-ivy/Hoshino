import type React from "react"
import { useState } from "react"
import {
	BarChart3,
	Bot,
	Bug,
	Cookie,
	Database,
	Menu,
	Plus,
	RefreshCw,
	X,
} from "lucide-react"
import { useNavigate } from "react-router-dom"
import { HoshinoMark } from "../ui/HoshinoMark"
import { SharpButton } from "../ui/SharpButton"
import { ThemeToggle } from "../ui/ThemeToggle"
import { BackendStatus } from "./BackendStatus"

interface NavbarProps {
	isOnline: boolean
	isLoading: boolean
	onRefresh: () => void
	onOpenCreateModal: () => void
	onOpenDatabaseModal?: () => void
	onOpenCookiesModal?: () => void
	onOpenAiStudioModal?: () => void
	onOpenCrashlyticsModal?: () => void
	onOpenAnalyticsModal?: () => void
	openCrashCount?: number
	realtimeUsers30m?: number
	cookieCount?: number
}

/** Console header bar aligned to Page 2 (`10882`) with mobile drawer support. */
export const Navbar: React.FC<NavbarProps> = ({
	isOnline,
	isLoading,
	onRefresh,
	onOpenCreateModal,
	onOpenDatabaseModal,
	onOpenCookiesModal,
	onOpenAiStudioModal,
	onOpenCrashlyticsModal,
	onOpenAnalyticsModal,
	openCrashCount = 0,
	realtimeUsers30m = 0,
	cookieCount = 0,
}) => {
	const navigate = useNavigate()
	const [drawerOpen, setDrawerOpen] = useState(false)

	const navActions: Array<{
		key: string
		label: string
		icon: React.ReactNode
		badge?: number
		dangerBadge?: boolean
		title: string
		onClick?: () => void
	}> = [
		{
			key: "analytics",
			label: "Analytics",
			icon: <BarChart3 size={14} color="var(--color-primary-pink)" />,
			badge: realtimeUsers30m > 0 ? realtimeUsers30m : undefined,
			title: "Open Self-Hosted Hoshino Analytics",
			onClick: onOpenAnalyticsModal,
		},
		{
			key: "crashlytics",
			label: "Crashlytics",
			icon: (
				<Bug
					size={14}
					color={
						openCrashCount > 0
							? "var(--color-status-red)"
							: "var(--color-status-amber)"
					}
				/>
			),
			badge: openCrashCount > 0 ? openCrashCount : undefined,
			dangerBadge: openCrashCount > 0,
			title: "Open Self-Hosted Hoshino Crashlytics",
			onClick: onOpenCrashlyticsModal,
		},
		{
			key: "database",
			label: "Database",
			icon: <Database size={14} color="var(--color-accent-lavender)" />,
			title: "Open Database Storage & Retention Management",
			onClick: onOpenDatabaseModal,
		},
		{
			key: "cookies",
			label: "Cookies",
			icon: <Cookie size={14} color="var(--color-status-amber)" />,
			badge: cookieCount > 0 ? cookieCount : undefined,
			title: "Manage yt-dlp Downloader Cookies (*-cookie.txt)",
			onClick: onOpenCookiesModal,
		},
		{
			key: "ai-studio",
			label: "AI Studio",
			icon: <Bot size={14} color="var(--color-primary-pink)" />,
			title: "Manage AI Provider API Keys, Models, Benchmark & Playground",
			onClick: onOpenAiStudioModal,
		},
	].filter((item) => Boolean(item.onClick))

	return (
		<>
			<header className="hoshino-navbar">
				<HoshinoMark tag="CONSOLE" onClick={() => navigate("/")} />

				<nav className="hoshino-nav-links" aria-label="Console utilities">
					{navActions.map((item, idx) => (
						<span
							key={item.key}
							style={{ display: "inline-flex", alignItems: "center", gap: "16px" }}
						>
							{idx > 0 && <span className="hoshino-brand__slash" aria-hidden="true" />}
							<button
								type="button"
								onClick={item.onClick}
								title={item.title}
								className="hoshino-nav-item"
							>
								{item.icon}
								<span>{item.label}</span>
								{item.badge !== undefined && (
									<span
										className={`hoshino-nav-badge ${item.dangerBadge ? "hoshino-nav-badge--danger" : ""}`}
									>
										{item.badge}
									</span>
								)}
							</button>
						</span>
					))}
				</nav>

				<div className="hoshino-nav-actions hoshino-nav-actions--desktop">
					<BackendStatus isOnline={isOnline} />
					<SharpButton
						variant="surface"
						size="sm"
						iconOnly
						onClick={onRefresh}
						title="Refresh agent sessions"
						aria-label="Refresh agent sessions"
					>
						<RefreshCw size={14} className={isLoading ? "spin" : ""} />
					</SharpButton>
					<ThemeToggle />
					<SharpButton variant="primary" onClick={onOpenCreateModal}>
						<Plus size={16} />
						<span>Add Agent</span>
					</SharpButton>
				</div>

				<div className="hoshino-mobile-controls">
					<ThemeToggle />
					<SharpButton variant="primary" size="sm" onClick={onOpenCreateModal}>
						<Plus size={14} />
						<span>
							Add<span className="hide-xs"> Agent</span>
						</span>
					</SharpButton>
					<SharpButton
						variant="surface"
						size="sm"
						iconOnly
						onClick={() => setDrawerOpen((prev) => !prev)}
						aria-label={drawerOpen ? "Close console menu" : "Open console menu"}
						aria-expanded={drawerOpen}
					>
						{drawerOpen ? <X size={16} /> : <Menu size={16} />}
					</SharpButton>
				</div>
			</header>

			{drawerOpen && (
				<nav className="hoshino-mobile-drawer" aria-label="Console mobile menu">
					<div
						style={{
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							paddingBottom: "8px",
							borderBottom: "1px solid var(--color-border-subtle)",
						}}
					>
						<BackendStatus isOnline={isOnline} />
						<SharpButton
							variant="surface"
							size="sm"
							onClick={() => {
								onRefresh()
								setDrawerOpen(false)
							}}
						>
							<RefreshCw size={13} className={isLoading ? "spin" : ""} />
							<span>Refresh</span>
						</SharpButton>
					</div>

					{navActions.map((item) => (
						<SharpButton
							key={item.key}
							variant="surface"
							size="sm"
							fullWidth
							onClick={() => {
								setDrawerOpen(false)
								item.onClick?.()
							}}
						>
							{item.icon}
							<span>{item.label}</span>
							{item.badge !== undefined && (
								<span
									className={`hoshino-nav-badge ${item.dangerBadge ? "hoshino-nav-badge--danger" : ""}`}
								>
									{item.badge}
								</span>
							)}
						</SharpButton>
					))}
				</nav>
			)}
		</>
	)
}
