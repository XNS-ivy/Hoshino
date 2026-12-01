import type { AnalyticsCategory } from "../types"
import { API_BASE_URL } from "./api"

const CLIENT_ID_KEY = "hoshino_analytics_cid"
const SESSION_ID_KEY = "hoshino_analytics_sid"
const SESSION_TS_KEY = "hoshino_analytics_sts"
const SESSION_TIMEOUT_MS = 30 * 60 * 1000
const FLUSH_INTERVAL_MS = 4000

interface QueuedWebEvent {
	eventName: string
	category: AnalyticsCategory
	platform: "frontend"
	agentId?: string | null
	userId: string
	displayName?: string | null
	sessionId: string
	durationMs?: number | null
	value?: number | null
	params?: Record<string, unknown>
	deviceInfo?: Record<string, unknown>
	occurredAt: string
}

let eventQueue: QueuedWebEvent[] = []
let flushTimer: ReturnType<typeof setTimeout> | null = null
let handlersInstalled = false
let pageEnteredAt = Date.now()
let lastTrackedPath = ""

function randomToken(): string {
	if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
		return crypto.randomUUID()
	}
	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

export function getAnalyticsClientId(): string {
	if (typeof window === "undefined") return "web-ssr"
	try {
		const existing = window.localStorage.getItem(CLIENT_ID_KEY)
		if (existing) return existing
		const created = `web-${randomToken()}`
		window.localStorage.setItem(CLIENT_ID_KEY, created)
		return created
	} catch {
		return "web-ephemeral"
	}
}

export function getAnalyticsSessionId(): { sessionId: string; isNew: boolean } {
	if (typeof window === "undefined") {
		return { sessionId: "sess-ssr", isNew: false }
	}
	try {
		const now = Date.now()
		const existingSid = window.sessionStorage.getItem(SESSION_ID_KEY)
		const lastTs = Number(window.sessionStorage.getItem(SESSION_TS_KEY) || "0")

		if (existingSid && now - lastTs < SESSION_TIMEOUT_MS) {
			window.sessionStorage.setItem(SESSION_TS_KEY, String(now))
			return { sessionId: existingSid, isNew: false }
		}

		const fresh = `sess-${randomToken()}`
		window.sessionStorage.setItem(SESSION_ID_KEY, fresh)
		window.sessionStorage.setItem(SESSION_TS_KEY, String(now))
		return { sessionId: fresh, isNew: true }
	} catch {
		return { sessionId: `sess-${randomToken()}`, isNew: true }
	}
}

function getDeviceInfo(): Record<string, unknown> {
	if (typeof window === "undefined") return {}
	return {
		viewport: `${window.innerWidth}x${window.innerHeight}`,
		language: navigator.language,
		platform: navigator.platform || "web",
		timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
	}
}

export function flushAnalyticsQueue(useBeacon = false): void {
	if (flushTimer) {
		clearTimeout(flushTimer)
		flushTimer = null
	}
	if (eventQueue.length === 0 || typeof window === "undefined") return

	const batch = eventQueue.splice(0, 50)
	const body = JSON.stringify({ events: batch })
	const url = `${API_BASE_URL}/api/analytics/collect`

	if (useBeacon && typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
		try {
			const blob = new Blob([body], { type: "text/plain;charset=UTF-8" })
			if (navigator.sendBeacon(url, blob)) {
				return
			}
		} catch {
			// Fall back to keepalive fetch
		}
	}

	void fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body,
		keepalive: true,
	}).catch(() => {
		// Silently ignore telemetry network errors so UI is never disrupted
	})
}

export function logAnalyticsEvent(
	eventName: string,
	params?: Record<string, unknown>,
	options?: {
		category?: AnalyticsCategory
		agentId?: string | null
		durationMs?: number | null
		value?: number | null
		immediate?: boolean
	},
): void {
	if (typeof window === "undefined" || !eventName.trim()) return

	const clientId = getAnalyticsClientId()
	const { sessionId } = getAnalyticsSessionId()

	eventQueue.push({
		eventName,
		category: options?.category || "web",
		platform: "frontend",
		agentId: options?.agentId ?? null,
		userId: clientId,
		displayName: "Web Console",
		sessionId,
		durationMs: options?.durationMs ?? null,
		value: options?.value ?? null,
		params: {
			path: window.location.pathname,
			...(params || {}),
		},
		deviceInfo: getDeviceInfo(),
		occurredAt: new Date().toISOString(),
	})

	if (options?.immediate || eventQueue.length >= 10) {
		flushAnalyticsQueue(false)
	} else if (!flushTimer) {
		flushTimer = setTimeout(() => {
			flushTimer = null
			flushAnalyticsQueue(false)
		}, FLUSH_INTERVAL_MS)
	}
}

export async function setAnalyticsUserProperty(
	properties: Record<string, unknown>,
): Promise<void> {
	if (typeof window === "undefined") return
	try {
		await fetch(`${API_BASE_URL}/api/analytics/user-properties`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				userId: getAnalyticsClientId(),
				platform: "frontend",
				displayName: "Web Console",
				properties,
			}),
			keepalive: true,
		})
	} catch {
		// Ignore telemetry errors
	}
}

export function trackPageView(pathname: string, title?: string): void {
	if (typeof window === "undefined") return
	const now = Date.now()
	if (lastTrackedPath && lastTrackedPath !== pathname) {
		const elapsed = now - pageEnteredAt
		if (elapsed >= 500) {
			logAnalyticsEvent(
				"user_engagement",
				{ path: lastTrackedPath },
				{ durationMs: elapsed },
			)
		}
	}
	lastTrackedPath = pathname
	pageEnteredAt = now
	logAnalyticsEvent("page_view", {
		path: pathname,
		title: title || document.title || "Hoshino Web Console",
	})
}

/**
 * Installs automatic Firebase-style frontend session, engagement, and button click tracking.
 */
export function installGlobalAnalyticsHandlers(): void {
	if (handlersInstalled || typeof window === "undefined") return
	handlersInstalled = true

	const { isNew } = getAnalyticsSessionId()
	pageEnteredAt = Date.now()

	if (isNew) {
		logAnalyticsEvent("session_start", {
			entryPath: window.location.pathname,
			referrer: document.referrer || "direct",
		})
	}

	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "hidden") {
			const elapsed = Date.now() - pageEnteredAt
			if (elapsed >= 1000) {
				logAnalyticsEvent(
					"user_engagement",
					{ path: window.location.pathname, trigger: "visibility_hidden" },
					{ durationMs: elapsed },
				)
			}
			flushAnalyticsQueue(true)
		} else {
			pageEnteredAt = Date.now()
		}
	})

	window.addEventListener("pagehide", () => {
		flushAnalyticsQueue(true)
	})

	window.addEventListener(
		"click",
		(event) => {
			const target = event.target as HTMLElement | null
			if (!target) return
			const btn = target.closest("button, a") as HTMLElement | null
			if (!btn) return
			const label = (
				btn.getAttribute("data-analytics-label") ||
				btn.textContent ||
				btn.getAttribute("title") ||
				""
			)
				.trim()
				.replace(/\s+/g, " ")
				.slice(0, 60)
			if (!label) return
			logAnalyticsEvent("ui_click", {
				label,
				tag: btn.tagName.toLowerCase(),
				path: window.location.pathname,
			})
		},
		{ capture: true },
	)
}
