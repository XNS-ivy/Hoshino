import type React from "react"
import { useState } from "react"
import { ChevronsRight, Menu, X } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { HoshinoMark } from "../ui/HoshinoMark"
import { SharpButton } from "../ui/SharpButton"
import { ThemeToggle } from "../ui/ThemeToggle"

/** Top navigation bar for `LandingPage` matching Page 1 (`10671` / `15473`). */
export const LandingNavbar: React.FC = () => {
	const navigate = useNavigate()
	const [drawerOpen, setDrawerOpen] = useState(false)

	const navItems = [
		{ label: "Platform Intro", action: () => navigate("/"), active: true },
		{ label: "Console", action: () => navigate("/console"), active: false },
		{ label: "Analytics", action: () => navigate("/analytics"), active: false },
		{ label: "Tokens", action: () => navigate("/console"), active: false },
	]

	return (
		<>
			<header className="hoshino-navbar">
				<HoshinoMark onClick={() => navigate("/")} />

				<nav className="hoshino-nav-links" aria-label="Landing navigation">
					{navItems.map((item, idx) => (
						<span
							key={item.label}
							style={{ display: "inline-flex", alignItems: "center", gap: "16px" }}
						>
							{idx > 0 && <span className="hoshino-brand__slash" aria-hidden="true" />}
							<button
								type="button"
								onClick={item.action}
								className={`hoshino-nav-item ${item.active ? "hoshino-nav-item--active" : ""}`}
							>
								{item.label}
							</button>
						</span>
					))}
				</nav>

				<div className="hoshino-nav-actions hoshino-nav-actions--desktop">
					<ThemeToggle />
					<SharpButton variant="primary" onClick={() => navigate("/console")}>
						<span>Open Console</span>
						<ChevronsRight size={16} />
					</SharpButton>
				</div>

				<div className="hoshino-mobile-controls">
					<ThemeToggle />
					<SharpButton
						variant="primary"
						size="sm"
						onClick={() => navigate("/console")}
					>
						<span>
							<span className="hide-xs">Open </span>Console
						</span>
					</SharpButton>
					<SharpButton
						variant="surface"
						size="sm"
						iconOnly
						onClick={() => setDrawerOpen((prev) => !prev)}
						aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
						aria-expanded={drawerOpen}
					>
						{drawerOpen ? <X size={16} /> : <Menu size={16} />}
					</SharpButton>
				</div>
			</header>

			{drawerOpen && (
				<nav className="hoshino-mobile-drawer" aria-label="Mobile menu">
					{navItems.map((item) => (
						<SharpButton
							key={item.label}
							variant="surface"
							size="sm"
							fullWidth
							onClick={() => {
								setDrawerOpen(false)
								item.action()
							}}
						>
							{item.label}
						</SharpButton>
					))}
				</nav>
			)}
		</>
	)
}
