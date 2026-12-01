import React, { useState } from "react"
import { Check, Code2, Copy, Key, Play, Plus, Power, Trash2 } from "lucide-react"
import {
	API_BASE_URL,
	createAnalyticsApp,
	deleteAnalyticsApp,
	sendCustomAnalyticsEvent,
	toggleAnalyticsApp,
} from "../../services/api"
import type { AnalyticsAppRecord } from "../../types"
import { formatRelativeTime } from "./analyticsHelpers"

interface AnalyticsSdkTabProps {
	apps: AnalyticsAppRecord[]
	onRefreshApps: () => Promise<void>
	onNotify: (type: "success" | "error", message: string) => void
}

export const AnalyticsSdkTab: React.FC<AnalyticsSdkTabProps> = ({
	apps,
	onRefreshApps,
	onNotify,
}) => {
	const [newAppName, setNewAppName] = useState("")
	const [newAppPlatform, setNewAppPlatform] = useState("external")
	const [busy, setBusy] = useState(false)
	const [copiedKey, setCopiedKey] = useState<string | null>(null)
	const [selectedSnippetAppId, setSelectedSnippetAppId] = useState<string>(
		apps.find((a) => a.appId !== "hoshino-internal")?.appId || "hoshino-internal",
	)
	const [snippetLang, setSnippetLang] = useState<"ts" | "node" | "curl">("ts")

	// Custom Event Playground state
	const [pgEventName, setPgEventName] = useState("custom_feature_used")
	const [pgCategory, setPgCategory] = useState("custom")
	const [pgUserId, setPgUserId] = useState("playground-user-1")
	const [pgValue, setPgValue] = useState("1")
	const [pgParamsJson, setPgParamsJson] = useState(
		JSON.stringify({ source: "playground", plan: "self-hosted" }, null, 2),
	)

	const selectedApp =
		apps.find((a) => a.appId === selectedSnippetAppId) || apps[0] || null
	const activeApiKey = selectedApp?.apiKey || "hsh_internal_default"

	const handleCopy = async (id: string, text: string) => {
		try {
			await navigator.clipboard.writeText(text)
			setCopiedKey(id)
			setTimeout(() => setCopiedKey(null), 1800)
		} catch {
			onNotify("error", "Clipboard access denied")
		}
	}

	const handleCreateApp = async (e: React.FormEvent) => {
		e.preventDefault()
		if (!newAppName.trim()) return
		setBusy(true)
		try {
			const created = await createAnalyticsApp(newAppName.trim(), newAppPlatform)
			setNewAppName("")
			setSelectedSnippetAppId(created.appId)
			onNotify("success", `Created analytics app "${created.name}" (${created.appId})`)
			await onRefreshApps()
		} catch (err) {
			onNotify("error", err instanceof Error ? err.message : String(err))
		} finally {
			setBusy(false)
		}
	}

	const handleToggleApp = async (app: AnalyticsAppRecord) => {
		setBusy(true)
		try {
			await toggleAnalyticsApp(app.appId, !app.isActive)
			onNotify("success", `App "${app.name}" ${!app.isActive ? "enabled" : "disabled"}`)
			await onRefreshApps()
		} catch (err) {
			onNotify("error", err instanceof Error ? err.message : String(err))
		} finally {
			setBusy(false)
		}
	}

	const handleDeleteApp = async (app: AnalyticsAppRecord) => {
		if (!confirm(`Delete analytics app "${app.name}" (${app.appId})? Its API key will stop working immediately.`)) {
			return
		}
		setBusy(true)
		try {
			await deleteAnalyticsApp(app.appId)
			onNotify("success", `Deleted app "${app.name}"`)
			await onRefreshApps()
		} catch (err) {
			onNotify("error", err instanceof Error ? err.message : String(err))
		} finally {
			setBusy(false)
		}
	}

	const handleSendPlayground = async (e: React.FormEvent) => {
		e.preventDefault()
		let parsedParams: Record<string, unknown> = {}
		try {
			parsedParams = pgParamsJson.trim() ? JSON.parse(pgParamsJson) : {}
		} catch {
			onNotify("error", "Invalid JSON in event parameters")
			return
		}

		setBusy(true)
		try {
			const res = await sendCustomAnalyticsEvent({
				eventName: pgEventName.trim() || "custom_event",
				category: pgCategory,
				platform: selectedApp?.appId === "hoshino-internal" ? "frontend" : "external",
				userId: pgUserId.trim() || undefined,
				value: pgValue.trim() ? Number(pgValue) : undefined,
				params: parsedParams,
				apiKey: selectedApp?.appId === "hoshino-internal" ? undefined : activeApiKey,
			})
			onNotify(
				"success",
				`Sent "${pgEventName}" to app [${res.appId}] — check Realtime DebugView!`,
			)
			await onRefreshApps()
		} catch (err) {
			onNotify("error", err instanceof Error ? err.message : String(err))
		} finally {
			setBusy(false)
		}
	}

	const snippets: Record<"ts" | "node" | "curl", string> = {
		ts: `// Lightweight Self-Hosted Hoshino Analytics Client (Browser / TS)
const ANALYTICS_URL = "${API_BASE_URL}/api/analytics/collect";
const ANALYTICS_KEY = "${activeApiKey}";

export function logEvent(
  eventName: string,
  params: Record<string, unknown> = {},
  userId = "user-123"
) {
  return fetch(ANALYTICS_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-analytics-key": ANALYTICS_KEY,
    },
    body: JSON.stringify({
      eventName,
      category: "custom",
      platform: "external",
      userId,
      params,
    }),
    keepalive: true,
  });
}

// Example:
logEvent("button_click", { section: "pricing", plan: "pro" });`,
		node: `// Bun / Node.js Batch Ingestion Example
await fetch("${API_BASE_URL}/api/analytics/collect", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-analytics-key": "${activeApiKey}",
  },
  body: JSON.stringify({
    events: [
      {
        eventName: "order_completed",
        category: "custom",
        platform: "external",
        userId: "usr_42",
        value: 99000,
        durationMs: 210,
        params: { currency: "IDR", items: 3 },
      },
    ],
  }),
});`,
		curl: `curl -X POST "${API_BASE_URL}/api/analytics/collect" \\
  -H "Content-Type: application/json" \\
  -H "x-analytics-key: ${activeApiKey}" \\
  -d '{
    "eventName": "server_boot",
    "category": "system",
    "platform": "external",
    "userId": "worker-1",
    "value": 1,
    "params": { "env": "production" }
  }'`,
	}

	return (
		<div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
			{/* App & Measurement Protocol API Keys */}
			<div className="glass-card" style={{ padding: "16px 18px" }}>
				<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", flexWrap: "wrap", marginBottom: "12px" }}>
					<div>
						<h4 style={{ fontSize: "0.92rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
							<Key size={15} color="#fbbf24" />
							Measurement Protocol Apps & API Keys
						</h4>
						<p style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
							Create dedicated API keys for external bots, websites, or services to send events to Hoshino Analytics
						</p>
					</div>

					<form onSubmit={handleCreateApp} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
						<input
							type="text"
							value={newAppName}
							onChange={(e) => setNewAppName(e.target.value)}
							placeholder="New app name (e.g. Portfolio Web)"
							style={{
								padding: "7px 11px",
								borderRadius: "8px",
								border: "1px solid var(--border-color)",
								background: "rgba(255,255,255,0.04)",
								color: "var(--text-main)",
								fontSize: "0.78rem",
								minWidth: "210px",
							}}
						/>
						<select
							value={newAppPlatform}
							onChange={(e) => setNewAppPlatform(e.target.value)}
							style={{
								padding: "7px 10px",
								borderRadius: "8px",
								border: "1px solid var(--border-color)",
								background: "var(--bg-card)",
								color: "var(--text-main)",
								fontSize: "0.78rem",
							}}
						>
							<option value="external">External App</option>
							<option value="web">Web App</option>
							<option value="bot">External Bot</option>
							<option value="backend">Backend Service</option>
						</select>
						<button type="submit" disabled={busy || !newAppName.trim()} className="gradient-btn" style={{ padding: "7px 12px", fontSize: "0.78rem" }}>
							<Plus size={14} />
							Create App
						</button>
					</form>
				</div>

				<div style={{ overflowX: "auto" }}>
					<table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.77rem" }}>
						<thead>
							<tr style={{ color: "var(--text-dim)", textAlign: "left", borderBottom: "1px solid var(--border-color)" }}>
								<th style={{ padding: "6px 8px" }}>App</th>
								<th style={{ padding: "6px 8px" }}>API Key (`x-analytics-key`)</th>
								<th style={{ padding: "6px 8px", textAlign: "right" }}>Events</th>
								<th style={{ padding: "6px 8px" }}>Status</th>
								<th style={{ padding: "6px 8px", textAlign: "right" }}>Actions</th>
							</tr>
						</thead>
						<tbody>
							{apps.map((app) => {
								const isInternal = app.appId === "hoshino-internal"
								return (
									<tr key={app.appId} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
										<td style={{ padding: "8px" }}>
											<div style={{ fontWeight: 600 }}>{app.name}</div>
											<div style={{ fontSize: "0.7rem", fontFamily: "var(--font-mono)", color: "var(--text-dim)" }}>
												{app.appId} • {app.platform}
											</div>
										</td>
										<td style={{ padding: "8px" }}>
											<div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
												<code style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", padding: "3px 7px", borderRadius: "6px", background: "rgba(255,255,255,0.04)", color: "#00f2fe" }}>
													{app.apiKey}
												</code>
												<button
													type="button"
													onClick={() => void handleCopy(`key-${app.appId}`, app.apiKey)}
													className="secondary-btn"
													style={{ padding: "3px 6px", fontSize: "0.7rem" }}
													title="Copy API Key"
												>
													{copiedKey === `key-${app.appId}` ? <Check size={12} color="#34d399" /> : <Copy size={12} />}
												</button>
											</div>
										</td>
										<td style={{ padding: "8px", textAlign: "right", fontFamily: "var(--font-mono)" }}>
											<div>{app.eventsCount.toLocaleString()}</div>
											{app.lastEventAt && (
												<div style={{ fontSize: "0.66rem", color: "var(--text-dim)" }}>
													{formatRelativeTime(app.lastEventAt)}
												</div>
											)}
										</td>
										<td style={{ padding: "8px" }}>
											<span
												style={{
													fontSize: "0.7rem",
													padding: "2px 8px",
													borderRadius: "999px",
													background: app.isActive ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.16)",
													color: app.isActive ? "#34d399" : "#f87171",
													border: `1px solid ${app.isActive ? "rgba(16,185,129,0.4)" : "rgba(239,68,68,0.4)"}`,
												}}
											>
												{app.isActive ? "Active" : "Disabled"}
											</span>
										</td>
										<td style={{ padding: "8px", textAlign: "right" }}>
											<div style={{ display: "inline-flex", gap: "6px" }}>
												<button
													type="button"
													onClick={() => setSelectedSnippetAppId(app.appId)}
													className="secondary-btn"
													style={{ padding: "4px 8px", fontSize: "0.7rem" }}
												>
													Use in SDK
												</button>
												{!isInternal && (
													<>
														<button
															type="button"
															disabled={busy}
															onClick={() => void handleToggleApp(app)}
															className="secondary-btn"
															style={{ padding: "4px 7px" }}
															title={app.isActive ? "Disable app" : "Enable app"}
														>
															<Power size={12} color={app.isActive ? "#fbbf24" : "#34d399"} />
														</button>
														<button
															type="button"
															disabled={busy}
															onClick={() => void handleDeleteApp(app)}
															className="danger-btn"
															style={{ padding: "4px 7px" }}
															title="Delete app"
														>
															<Trash2 size={12} />
														</button>
													</>
												)}
											</div>
										</td>
									</tr>
								)
							})}
						</tbody>
					</table>
				</div>
			</div>

			{/* Bottom Grid: Drop-in SDK Snippets + Live Custom Event Playground */}
			<div
				style={{
					display: "grid",
					gridTemplateColumns: "minmax(360px, 1.35fr) minmax(300px, 1fr)",
					gap: "14px",
				}}
			>
				{/* SDK Snippets */}
				<div className="glass-card" style={{ padding: "16px 18px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", marginBottom: "10px", flexWrap: "wrap" }}>
						<h4 style={{ fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
							<Code2 size={15} color="#00f2fe" />
							SDK & Measurement Protocol Snippets
						</h4>
						<div style={{ display: "flex", gap: "6px" }}>
							{(["ts", "node", "curl"] as const).map((lang) => (
								<button
									key={lang}
									type="button"
									onClick={() => setSnippetLang(lang)}
									className={snippetLang === lang ? "gradient-btn" : "secondary-btn"}
									style={{ padding: "4px 9px", fontSize: "0.72rem" }}
								>
									{lang === "ts" ? "Browser TS" : lang === "node" ? "Bun / Node" : "cURL"}
								</button>
							))}
							<button
								type="button"
								onClick={() => void handleCopy("snippet", snippets[snippetLang])}
								className="secondary-btn"
								style={{ padding: "4px 8px", fontSize: "0.72rem" }}
							>
								{copiedKey === "snippet" ? <Check size={12} color="#34d399" /> : <Copy size={12} />}
								Copy
							</button>
						</div>
					</div>

					<pre
						style={{
							background: "rgba(4, 9, 20, 0.85)",
							border: "1px solid var(--border-color)",
							borderRadius: "10px",
							padding: "12px",
							fontFamily: "var(--font-mono)",
							fontSize: "0.74rem",
							color: "#e2e8f0",
							overflowX: "auto",
							lineHeight: 1.5,
						}}
					>
						{snippets[snippetLang]}
					</pre>
				</div>

				{/* Custom Event Playground */}
				<form onSubmit={handleSendPlayground} className="glass-card" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}>
					<h4 style={{ fontSize: "0.9rem", fontWeight: 600, display: "flex", alignItems: "center", gap: "6px" }}>
						<Play size={14} color="#34d399" />
						Custom Event Playground
					</h4>

					<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
						<div>
							<label style={{ fontSize: "0.7rem", color: "var(--text-dim)", display: "block", marginBottom: "3px" }}>
								Event Name
							</label>
							<input
								type="text"
								value={pgEventName}
								onChange={(e) => setPgEventName(e.target.value)}
								style={{
									width: "100%",
									padding: "6px 9px",
									borderRadius: "7px",
									border: "1px solid var(--border-color)",
									background: "rgba(255,255,255,0.04)",
									color: "var(--text-main)",
									fontFamily: "var(--font-mono)",
									fontSize: "0.76rem",
								}}
							/>
						</div>
						<div>
							<label style={{ fontSize: "0.7rem", color: "var(--text-dim)", display: "block", marginBottom: "3px" }}>
								Category
							</label>
							<select
								value={pgCategory}
								onChange={(e) => setPgCategory(e.target.value)}
								style={{
									width: "100%",
									padding: "6px 9px",
									borderRadius: "7px",
									border: "1px solid var(--border-color)",
									background: "var(--bg-card)",
									color: "var(--text-main)",
									fontSize: "0.76rem",
								}}
							>
								<option value="custom">custom</option>
								<option value="web">web</option>
								<option value="whatsapp">whatsapp</option>
								<option value="command">command</option>
								<option value="game">game</option>
								<option value="system">system</option>
							</select>
						</div>
					</div>

					<div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "8px" }}>
						<div>
							<label style={{ fontSize: "0.7rem", color: "var(--text-dim)", display: "block", marginBottom: "3px" }}>
								User ID
							</label>
							<input
								type="text"
								value={pgUserId}
								onChange={(e) => setPgUserId(e.target.value)}
								style={{
									width: "100%",
									padding: "6px 9px",
									borderRadius: "7px",
									border: "1px solid var(--border-color)",
									background: "rgba(255,255,255,0.04)",
									color: "var(--text-main)",
									fontFamily: "var(--font-mono)",
									fontSize: "0.76rem",
								}}
							/>
						</div>
						<div>
							<label style={{ fontSize: "0.7rem", color: "var(--text-dim)", display: "block", marginBottom: "3px" }}>
								Numeric Value
							</label>
							<input
								type="number"
								value={pgValue}
								onChange={(e) => setPgValue(e.target.value)}
								style={{
									width: "100%",
									padding: "6px 9px",
									borderRadius: "7px",
									border: "1px solid var(--border-color)",
									background: "rgba(255,255,255,0.04)",
									color: "var(--text-main)",
									fontFamily: "var(--font-mono)",
									fontSize: "0.76rem",
								}}
							/>
						</div>
					</div>

					<div>
						<label style={{ fontSize: "0.7rem", color: "var(--text-dim)", display: "block", marginBottom: "3px" }}>
							Event Params (JSON) — Target App: <strong style={{ color: "#00f2fe" }}>{selectedApp?.appId || "hoshino-internal"}</strong>
						</label>
						<textarea
							rows={4}
							value={pgParamsJson}
							onChange={(e) => setPgParamsJson(e.target.value)}
							style={{
								width: "100%",
								padding: "8px 10px",
								borderRadius: "7px",
								border: "1px solid var(--border-color)",
								background: "rgba(4, 9, 20, 0.8)",
								color: "#e2e8f0",
								fontFamily: "var(--font-mono)",
								fontSize: "0.74rem",
								resize: "vertical",
							}}
						/>
					</div>

					<button type="submit" disabled={busy} className="gradient-btn" style={{ justifyContent: "center", padding: "8px 14px", fontSize: "0.8rem" }}>
						<Play size={14} />
						Send Live Event
					</button>
				</form>
			</div>
		</div>
	)
}
