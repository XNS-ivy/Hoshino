/** Theme mode contract aligned with `Hoshino Tokens` Dark/Light collections. */
export type ThemeMode = "dark" | "light"

const STORAGE_KEY = "hoshino.theme"
const listeners = new Set<() => void>()

function readInitialTheme(): ThemeMode {
	if (typeof document !== "undefined") {
		const attr = document.documentElement.dataset.theme
		if (attr === "light" || attr === "dark") return attr
	}
	if (typeof window !== "undefined") {
		try {
			const saved = window.localStorage.getItem(STORAGE_KEY)
			if (saved === "light" || saved === "dark") return saved
		} catch {
			// Ignore storage read failures in restricted contexts
		}
	}
	return "dark"
}

let currentTheme: ThemeMode = readInitialTheme()

function applyThemeToDocument(theme: ThemeMode): void {
	if (typeof document !== "undefined") {
		document.documentElement.dataset.theme = theme
	}
	if (typeof window !== "undefined") {
		try {
			window.localStorage.setItem(STORAGE_KEY, theme)
		} catch {
			// Ignore storage write failures
		}
	}
}

export function getTheme(): ThemeMode {
	return currentTheme
}

export function setTheme(next: ThemeMode): void {
	if (currentTheme === next) return
	currentTheme = next
	applyThemeToDocument(next)
	for (const listener of listeners) {
		listener()
	}
}

export function toggleTheme(): ThemeMode {
	const next: ThemeMode = currentTheme === "dark" ? "light" : "dark"
	setTheme(next)
	return next
}

export function subscribeTheme(listener: () => void): () => void {
	listeners.add(listener)
	return () => {
		listeners.delete(listener)
	}
}

export function isEditableEventTarget(target: EventTarget | null): boolean {
	if (!(target instanceof HTMLElement)) return false
	const tag = target.tagName.toLowerCase()
	if (tag === "input" || tag === "textarea" || tag === "select") return true
	if (target.isContentEditable) return true
	return Boolean(target.closest("[contenteditable='true']"))
}
