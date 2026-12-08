import { useEffect, useSyncExternalStore } from "react"
import {
	getTheme,
	isEditableEventTarget,
	setTheme,
	subscribeTheme,
	type ThemeMode,
	toggleTheme,
} from "./themeStore"

const SERVER_FALLBACK_THEME: ThemeMode = "dark"
const getServerThemeSnapshot = (): ThemeMode => SERVER_FALLBACK_THEME

/** React hook subscribing to persisted Dark/Light theme state. */
export function useTheme(): {
	theme: ThemeMode
	setTheme: (theme: ThemeMode) => void
	toggleTheme: () => ThemeMode
} {
	const theme = useSyncExternalStore(
		subscribeTheme,
		getTheme,
		getServerThemeSnapshot,
	)
	return { theme, setTheme, toggleTheme }
}

/** Binds global `Shift+T` shortcut matching FigCraft prototype while ignoring text inputs. */
export function useGlobalThemeShortcut(): void {
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.ctrlKey || event.metaKey || event.altKey) return
			if (!event.shiftKey || event.key.toLowerCase() !== "t") return
			if (isEditableEventTarget(event.target)) return
			event.preventDefault()
			toggleTheme()
		}
		window.addEventListener("keydown", handleKeyDown)
		return () => {
			window.removeEventListener("keydown", handleKeyDown)
		}
	}, [])
}
