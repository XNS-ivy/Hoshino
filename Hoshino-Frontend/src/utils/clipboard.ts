function copyViaLegacySelection(text: string): boolean {
	if (typeof document === "undefined" || !document.body) {
		return false
	}

	const textarea = document.createElement("textarea")
	const activeEl =
		document.activeElement instanceof HTMLElement
			? document.activeElement
			: null
	const selection =
		typeof window !== "undefined" ? window.getSelection() : null
	const savedRange =
		selection && selection.rangeCount > 0
			? selection.getRangeAt(0).cloneRange()
			: null

	textarea.value = text
	textarea.setAttribute("readonly", "")
	textarea.style.position = "fixed"
	textarea.style.top = "0"
	textarea.style.left = "0"
	textarea.style.width = "1px"
	textarea.style.height = "1px"
	textarea.style.padding = "0"
	textarea.style.border = "none"
	textarea.style.outline = "none"
	textarea.style.boxShadow = "none"
	textarea.style.background = "transparent"
	textarea.style.color = "transparent"
	textarea.style.fontSize = "16px"
	textarea.style.userSelect = "text"
	textarea.style.setProperty("-webkit-user-select", "text")
	document.body.appendChild(textarea)

	try {
		textarea.focus({ preventScroll: true })
		textarea.select()
		textarea.setSelectionRange(0, text.length)
		return document.execCommand("copy")
	} catch {
		return false
	} finally {
		document.body.removeChild(textarea)
		if (selection) {
			selection.removeAllRanges()
			if (savedRange) {
				selection.addRange(savedRange)
			}
		}
		activeEl?.focus({ preventScroll: true })
	}
}

/**
 * Copies text to the system clipboard across both HTTPS/localhost (`navigator.clipboard`)
 * and plain HTTP LAN origins (synchronous `<textarea>` + `document.execCommand("copy")` fallback).
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
	const hasSecureClipboard =
		typeof window !== "undefined" &&
		window.isSecureContext !== false &&
		typeof navigator !== "undefined" &&
		typeof navigator.clipboard?.writeText === "function"

	if (hasSecureClipboard) {
		try {
			await navigator.clipboard.writeText(text)
			return true
		} catch {
			// Fall through to legacy selection copy if permission is blocked
		}
	}

	return copyViaLegacySelection(text)
}
