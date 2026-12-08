import type React from "react"
import type { SharpTabOption } from "./uiTypes"

interface SharpTabsProps<T extends string> {
	tabs: ReadonlyArray<SharpTabOption<T>>
	activeTab: T
	onChange: (tabId: T) => void
}

/** Skewed horizontal tab strip that wraps into a 2-row grid on mobile screens. */
export function SharpTabs<T extends string>({
	tabs,
	activeTab,
	onChange,
}: SharpTabsProps<T>): React.ReactElement {
	return (
		<div className="sharp-tabs" role="tablist">
			{tabs.map((tab) => {
				const isActive = tab.id === activeTab
				return (
					<button
						key={tab.id}
						type="button"
						role="tab"
						aria-selected={isActive}
						onClick={() => onChange(tab.id)}
						className={`sharp-tab ${isActive ? "sharp-tab--active" : ""}`}
					>
						{tab.icon}
						<span>{tab.label}</span>
						{tab.badge !== undefined && (
							<span className="hoshino-nav-badge">{tab.badge}</span>
						)}
					</button>
				)
			})}
		</div>
	)
}
