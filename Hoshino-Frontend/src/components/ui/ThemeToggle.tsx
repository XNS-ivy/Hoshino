import type React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "../../theme/useTheme"
import { SharpButton } from "./SharpButton"

interface ThemeToggleProps {
	showLabel?: boolean
}

/** Interactive Dark/Light mode switcher synchronized with `Shift+T` shortcut. */
export const ThemeToggle: React.FC<ThemeToggleProps> = ({
	showLabel = false,
}) => {
	const { theme, toggleTheme } = useTheme()
	const isDark = theme === "dark"

	return (
		<SharpButton
			variant="surface"
			size="sm"
			iconOnly={!showLabel}
			onClick={toggleTheme}
			title={`Switch to ${isDark ? "Light" : "Dark"} mode (Shift+T)`}
			aria-label={`Switch to ${isDark ? "Light" : "Dark"} mode`}
		>
			{isDark ? <Sun size={15} /> : <Moon size={15} />}
			{showLabel && <span>{isDark ? "Light Mode" : "Dark Mode"}</span>}
		</SharpButton>
	)
}
