import type { CrashPlatform, CrashSeverity } from "../../types"

export const SEVERITY_STYLE: Record<
	CrashSeverity,
	{ bg: string; border: string; color: string; label: string }
> = {
	fatal: {
		bg: "var(--color-status-red-bg)",
		border: "var(--color-status-red-border)",
		color: "var(--color-status-red)",
		label: "FATAL",
	},
	error: {
		bg: "var(--color-status-amber-bg)",
		border: "var(--color-status-amber-border)",
		color: "var(--color-status-amber)",
		label: "ERROR",
	},
	warning: {
		bg: "rgba(192, 132, 252, 0.14)",
		border: "rgba(192, 132, 252, 0.36)",
		color: "var(--color-accent-lavender)",
		label: "WARN",
	},
}

export const PLATFORM_COLOR: Record<CrashPlatform, string> = {
	backend: "var(--color-primary-pink)",
	frontend: "var(--color-accent-lavender)",
	http: "var(--color-status-green)",
	socket: "var(--color-status-amber)",
	command: "var(--color-primary-rose)",
}

/** Formats an ISO timestamp into short relative age labels (e.g. 5m ago). */
export function formatRelativeTime(iso: string): string {
	const diffMs = Date.now() - new Date(iso).getTime()
	if (diffMs < 60_000) return `${Math.max(1, Math.floor(diffMs / 1000))}s ago`
	if (diffMs < 3_600_000) return `${Math.floor(diffMs / 60_000)}m ago`
	if (diffMs < 86_400_000) return `${Math.floor(diffMs / 3_600_000)}h ago`
	return `${Math.floor(diffMs / 86_400_000)}d ago`
}
