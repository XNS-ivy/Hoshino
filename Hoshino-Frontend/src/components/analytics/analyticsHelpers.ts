export const PLATFORM_COLORS: Record<string, string> = {
	whatsapp: "#25d366",
	frontend: "#c084fc",
	backend: "#38bdf8",
	http: "#fbbf24",
	external: "#f472b6",
}

export const CATEGORY_COLORS: Record<string, string> = {
	whatsapp: "#34d399",
	command: "#00f2fe",
	game: "#f472b6",
	web: "#a78bfa",
	http: "#fbbf24",
	system: "#60a5fa",
	custom: "#fb923c",
}

export function formatCompact(value: number): string {
	if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`
	if (value >= 10_000) return `${(value / 1_000).toFixed(1)}K`
	return value.toLocaleString()
}

export function formatMs(ms: number | null | undefined): string {
	if (ms === null || ms === undefined || Number.isNaN(ms)) return "—"
	if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`
	return `${Math.round(ms)}ms`
}

export function formatRelativeTime(iso: string): string {
	const diffMs = Date.now() - new Date(iso).getTime()
	if (diffMs < 5_000) return "just now"
	if (diffMs < 60_000) return `${Math.floor(diffMs / 1000)}s ago`
	if (diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)}m ago`
	if (diffMs < 86_400_000) return `${Math.floor(diffMs / 3_600_000)}h ago`
	return `${Math.floor(diffMs / 86_400_000)}d ago`
}

export function shortenJid(jid: string | null | undefined): string {
	if (!jid) return "anonymous"
	return jid.replace("@s.whatsapp.net", "").replace("@lid", " (LID)").replace("@g.us", "")
}

export const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
