export const PLATFORM_COLORS: Record<string, string> = {
	whatsapp: "var(--color-status-green)",
	frontend: "var(--color-primary-pink)",
	backend: "var(--color-accent-lavender)",
	http: "var(--color-status-amber)",
	external: "var(--color-primary-rose)",
}

export const CATEGORY_COLORS: Record<string, string> = {
	whatsapp: "var(--color-status-green)",
	command: "var(--color-primary-pink)",
	game: "var(--color-primary-rose)",
	web: "var(--color-accent-lavender)",
	http: "var(--color-status-amber)",
	system: "var(--color-text-main)",
	custom: "#fb923c",
}

export function getHeatmapCellColor(ratio: number): string {
	if (ratio <= 0) return "var(--color-border-subtle)"
	if (ratio < 0.25) return "rgba(255, 111, 165, 0.22)"
	if (ratio < 0.5) return "rgba(255, 111, 165, 0.45)"
	if (ratio < 0.75) return "rgba(244, 63, 142, 0.72)"
	return "#ff6fa5"
}

export function getCohortCellColor(rate: number): string {
	if (rate <= 0) return "var(--color-surface-inset)"
	if (rate < 20) return "rgba(192, 132, 252, 0.2)"
	if (rate < 45) return "rgba(255, 111, 165, 0.28)"
	if (rate < 70) return "rgba(16, 185, 129, 0.35)"
	return "rgba(16, 185, 129, 0.58)"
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
	return jid
		.replace("@s.whatsapp.net", "")
		.replace("@lid", " (LID)")
		.replace("@g.us", "")
}

export const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
