const modalStack: string[] = []

/** Registers a mounted modal instance on top of the active stack. */
export function pushModalToken(token: string): void {
	modalStack.push(token)
}

/** Removes an unmounted modal instance from the stack. */
export function removeModalToken(token: string): void {
	const index = modalStack.lastIndexOf(token)
	if (index !== -1) {
		modalStack.splice(index, 1)
	}
}

/** Returns true only when `token` owns the top-most Escape key layer. */
export function isTopModalToken(token: string): boolean {
	return modalStack.length > 0 && modalStack[modalStack.length - 1] === token
}

/** Tracks active modal overlay count for safe body scroll locking. */
export function hasActiveModals(): boolean {
	return modalStack.length > 0
}
