import React from "react"
import { BarChart3, Bot, Bug, Cookie, Database, Plus, RefreshCw } from "lucide-react"
import { BackendStatus } from "./BackendStatus"

interface NavbarProps {
	isOnline: boolean
	isLoading: boolean
	onRefresh: () => void
	onOpenCreateModal: () => void
	onOpenDatabaseModal?: () => void
	onOpenCookiesModal?: () => void
	onOpenCrashlyticsModal?: () => void
	onOpenAnalyticsModal?: () => void
	openCrashCount?: number
	realtimeUsers30m?: number
	cookieCount?: number
}

export const Navbar: React.FC<NavbarProps> = ({
	isOnline,
	isLoading,
	onRefresh,
	onOpenCreateModal,
	onOpenDatabaseModal,
	onOpenCookiesModal,
	onOpenCrashlyticsModal,
	onOpenAnalyticsModal,
	openCrashCount = 0,
	realtimeUsers30m = 0,
	cookieCount = 0,
}) => {
	return (
		<header
			className="glass-panel"
			style={{
				margin: "20px 24px",
				padding: "16px 28px",
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				position: "sticky",
				top: "20px",
				zIndex: 50,
			}}
		>
			<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
				<div
					style={{
						width: "42px",
						height: "42px",
						borderRadius: "12px",
						background: "linear-gradient(135deg, #00f2fe 0%, #4facfe 100%)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						boxShadow: "0 0 20px rgba(0, 242, 254, 0.4)",
					}}
				>
					<Bot size={24} color="#040914" />
				</div>
				<div>
					<h1 style={{ fontSize: "1.3rem", fontWeight: 700, letterSpacing: "-0.02em" }}>
						Hoshino <span className="gradient-text">Web Console</span>
					</h1>
					<p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
						Multi-Instance WhatsApp Agent Manager
					</p>
				</div>
			</div>

			<div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
				<BackendStatus isOnline={isOnline} />

				{onOpenAnalyticsModal && (
					<button
						type="button"
						onClick={onOpenAnalyticsModal}
						className="secondary-btn"
						style={{
							padding: "8px 14px",
							display: "flex",
							alignItems: "center",
							gap: "6px",
							borderColor:
								realtimeUsers30m > 0 ? "rgba(0, 242, 254, 0.4)" : undefined,
						}}
						title="Open Self-Hosted Hoshino Analytics"
					>
						<BarChart3 size={15} color="#00f2fe" />
						Analytics
						{realtimeUsers30m > 0 && (
							<span
								style={{
									fontSize: "0.7rem",
									fontWeight: 700,
									padding: "1px 6px",
									borderRadius: "999px",
									background: "rgba(16, 185, 129, 0.2)",
									border: "1px solid rgba(16, 185, 129, 0.45)",
									color: "#34d399",
								}}
								title={`${realtimeUsers30m} active user(s) in the last 30 minutes`}
							>
								{realtimeUsers30m}
							</span>
						)}
					</button>
				)}

				{onOpenCrashlyticsModal && (
					<button
						type="button"
						onClick={onOpenCrashlyticsModal}
						className="secondary-btn"
						style={{
							padding: "8px 14px",
							display: "flex",
							alignItems: "center",
							gap: "6px",
							borderColor:
								openCrashCount > 0 ? "rgba(239, 68, 68, 0.45)" : undefined,
						}}
						title="Open Self-Hosted Hoshino Crashlytics"
					>
						<Bug size={15} color={openCrashCount > 0 ? "#f87171" : "#fb923c"} />
						Crashlytics
						{openCrashCount > 0 && (
							<span
								style={{
									fontSize: "0.7rem",
									fontWeight: 700,
									padding: "1px 6px",
									borderRadius: "999px",
									background: "rgba(239, 68, 68, 0.2)",
									border: "1px solid rgba(239, 68, 68, 0.5)",
									color: "#fca5a5",
								}}
							>
								{openCrashCount}
							</span>
						)}
					</button>
				)}

				{onOpenDatabaseModal && (
					<button
						type="button"
						onClick={onOpenDatabaseModal}
						className="secondary-btn"
						style={{ padding: "8px 14px", display: "flex", alignItems: "center", gap: "6px" }}
						title="Open Database Storage & Retention Management"
					>
						<Database size={15} color="#00f2fe" />
						Database
					</button>
				)}

				{onOpenCookiesModal && (
					<button
						type="button"
						onClick={onOpenCookiesModal}
						className="secondary-btn"
						style={{ padding: "8px 14px", display: "flex", alignItems: "center", gap: "6px" }}
						title="Manage yt-dlp Downloader Cookies (*-cookie.txt)"
					>
						<Cookie size={15} color="#f59e0b" />
						Cookies
						{cookieCount > 0 && (
							<span
								style={{
									fontSize: "0.7rem",
									fontWeight: 700,
									padding: "1px 6px",
									borderRadius: "999px",
									background: "rgba(245, 158, 11, 0.18)",
									border: "1px solid rgba(245, 158, 11, 0.45)",
									color: "#fbbf24",
								}}
							>
								{cookieCount}
							</span>
						)}
					</button>
				)}

				<button
					type="button"
					onClick={onRefresh}
					className="secondary-btn"
					style={{ padding: "8px 14px" }}
				>
					<RefreshCw size={14} className={isLoading ? "spin" : ""} />
					Refresh
				</button>

				<button
					type="button"
					onClick={onOpenCreateModal}
					className="gradient-btn"
				>
					<Plus size={18} />
					Add Agent
				</button>
			</div>
		</header>
	)
}
