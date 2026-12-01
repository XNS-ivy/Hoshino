import type { CrashBreadcrumb, CrashSeverity } from "../types"
import { API_BASE_URL } from "./api"

const MAX_BREADCRUMBS = 20
const uiBreadcrumbs: CrashBreadcrumb[] = []
let handlersInstalled = false

export function recordUiBreadcrumb(
	source: string,
	message: string,
	level: "info" | "warn" | "error" = "info",
): void {
	uiBreadcrumbs.push({
		timestamp: new Date().toISOString(),
		level,
		source,
		message: message.slice(0, 240),
	})
	if (uiBreadcrumbs.length > MAX_BREADCRUMBS) {
		uiBreadcrumbs.shift()
	}
}

export async function reportFrontendCrash(params: {
	errorName?: string
	message: string
	stack?: string
	source?: string
	severity?: CrashSeverity
	metadata?: Record<string, unknown>
}): Promise<void> {
	try {
		const payload = {
			platform: "frontend" as const,
			severity: params.severity || "error",
			errorName: params.errorName || "FrontendError",
			message: params.message || "Unhandled frontend error",
			stack: params.stack,
			source: params.source || window.location.pathname || "frontend",
			metadata: {
				url: window.location.href,
				userAgent: navigator.userAgent,
				viewport: `${window.innerWidth}x${window.innerHeight}`,
				...(params.metadata || {}),
			},
			breadcrumbs: [...uiBreadcrumbs],
		}

		await fetch(`${API_BASE_URL}/api/crashlytics/report`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify(payload),
			keepalive: true,
		})
	} catch {
		// Avoid cascading errors if backend is temporarily unreachable
	}
}

/**
 * Installs global window error, unhandledrejection, and click breadcrumbs for self-hosted Crashlytics.
 */
export function installGlobalCrashHandlers(): void {
	if (handlersInstalled || typeof window === "undefined") return
	handlersInstalled = true

	recordUiBreadcrumb("lifecycle", `Session started at ${window.location.pathname}`)

	window.addEventListener("error", (event) => {
		const err = event.error instanceof Error ? event.error : null
		void reportFrontendCrash({
			errorName: err?.name || "WindowError",
			message: err?.message || event.message || "Unhandled script error",
			stack:
				err?.stack ||
				(event.filename
					? `at ${event.filename}:${event.lineno}:${event.colno}`
					: undefined),
			source: event.filename || window.location.pathname,
			severity: "error",
		})
	})

	window.addEventListener("unhandledrejection", (event) => {
		const reason = event.reason
		const err = reason instanceof Error ? reason : null
		void reportFrontendCrash({
			errorName: err?.name || "UnhandledPromiseRejection",
			message: err?.message || String(reason ?? "Unhandled promise rejection"),
			stack: err?.stack,
			source: window.location.pathname,
			severity: "error",
		})
	})

	window.addEventListener(
		"click",
		(event) => {
			const target = event.target as HTMLElement | null
			if (!target) return
			const btn = target.closest("button, a") as HTMLElement | null
			if (!btn) return
			const label = (btn.textContent || btn.getAttribute("title") || btn.tagName)
				.trim()
				.slice(0, 60)
			if (label) {
				recordUiBreadcrumb("ui.click", `Clicked "${label}" on ${window.location.pathname}`)
			}
		},
		{ capture: true },
	)
}
