import type React from "react"
import { useState } from "react"
import { Check, Code2, Copy, Key, Play, Plus, Power, Trash2 } from "lucide-react"
import {
	API_BASE_URL,
	createAnalyticsApp,
	deleteAnalyticsApp,
	sendCustomAnalyticsEvent,
	toggleAnalyticsApp,
} from "../../services/api"
import type { AnalyticsAppRecord } from "../../types"
import { copyTextToClipboard } from "../../utils/clipboard"
import { SharpButton } from "../ui/SharpButton"
import { SharpTabs } from "../ui/SharpTabs"
import { StatusPill } from "../ui/StatusPill"
import type { SharpTabOption } from "../ui/uiTypes"
import { formatRelativeTime } from "./analyticsHelpers"

interface AnalyticsSdkTabProps {
	apps: AnalyticsAppRecord[]
	onRefreshApps: () => Promise<void>
	onNotify: (type: "success" | "error", message: string) => void
}

type SnippetLanguage = "ts" | "node" | "curl"

const SNIPPET_TABS: ReadonlyArray<SharpTabOption<SnippetLanguage>> = [
	{ id: "ts", label: "Browser TS" },
	{ id: "node", label: "Bun / Node" },
	{ id: "curl", label: "cURL" },
]

/** Measurement Protocol apps, API keys, drop-in snippets & playground tab (`11761`). */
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
	const [snippetLang, setSnippetLang] = useState<SnippetLanguage>("ts")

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
		const ok = await copyTextToClipboard(text)
		if (ok) {
			setCopiedKey(id)
			window.setTimeout(() => setCopiedKey(null), 1800)
		} else {
			onNotify("error", "Clipboard access denied — please copy manually")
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
			onNotify(
				"success",
				`Created analytics app "${created.name}" (${created.appId})`,
			)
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
			onNotify(
				"success",
				`App "${app.name}" ${!app.isActive ? "enabled" : "disabled"}`,
			)
			await onRefreshApps()
		} catch (err) {
			onNotify("error", err instanceof Error ? err.message : String(err))
		} finally {
			setBusy(false)
		}
	}

	const handleDeleteApp = async (app: AnalyticsAppRecord) => {
		if (
			!confirm(
				`Delete analytics app "${app.name}" (${app.appId})? Its API key will stop working immediately.`,
			)
		) {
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

	const snippets: Record<SnippetLanguage, string> = {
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
			<div className="sharp-card" style={{ padding: "16px 18px" }}>
				<div
					style={{
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: "12px",
						flexWrap: "wrap",
						marginBottom: "14px",
					}}
				>
					<div>
						<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
							<Key size={15} color="var(--color-status-amber)" />
							<span>Measurement Protocol Apps & API Keys</span>
						</h3>
						<p style={{ fontSize: "12px", color: "var(--color-text-muted)" }}>
							Create dedicated API keys for external bots, websites, or services to send events to Hoshino Analytics
						</p>
					</div>

					<form onSubmit={handleCreateApp} style={{ display: "flex", gap: "8px", flexWrap: "wrap", width: "100%", maxWidth: "560px" }}>
						<input
							id="sdk-new-app-name"
							name="newAppName"
							type="text"
							value={newAppName}
							onChange={(e) => setNewAppName(e.target.value)}
							placeholder="New app name (e.g. Portfolio Web)"
							className="sharp-input"
							style={{ flex: "1 1 180px", minWidth: 0 }}
						/>
						<select
							id="sdk-new-app-platform"
							name="newAppPlatform"
							value={newAppPlatform}
							onChange={(e) => setNewAppPlatform(e.target.value)}
							className="sharp-select"
							aria-label="New app platform"
						>
							<option value="external">External App</option>
							<option value="web">Web App</option>
							<option value="bot">External Bot</option>
							<option value="backend">Backend Service</option>
						</select>
						<SharpButton
							type="submit"
							variant="primary"
							size="sm"
							disabled={busy || !newAppName.trim()}
						>
							<Plus size={14} />
							<span>Create App</span>
						</SharpButton>
					</form>
				</div>

				<div className="sharp-table-wrap">
					<table className="sharp-table">
						<thead>
							<tr>
								<th>App</th>
								<th>API Key (x-analytics-key)</th>
								<th style={{ textAlign: "right" }}>Events</th>
								<th>Status</th>
								<th style={{ textAlign: "right" }}>Actions</th>
							</tr>
						</thead>
						<tbody>
							{apps.map((app) => {
								const isInternal = app.appId === "hoshino-internal"
								return (
									<tr key={app.appId}>
										<td>
											<div style={{ fontWeight: 600 }}>{app.name}</div>
											<div className="mono" style={{ fontSize: "11px", color: "var(--color-text-dim)" }}>
												{app.appId} · {app.platform}
											</div>
										</td>
										<td>
											<div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
												<code
													className="sharp-subcard mono"
													style={{
														fontSize: "12px",
														padding: "3px 8px",
														color: "var(--color-primary-pink)",
													}}
												>
													{app.apiKey}
												</code>
												<SharpButton
													variant="surface"
													size="sm"
													iconOnly
													onClick={() => void handleCopy(`key-${app.appId}`, app.apiKey)}
													title="Copy API Key"
													aria-label={`Copy key for ${app.name}`}
												>
													{copiedKey === `key-${app.appId}` ? (
														<Check size={12} color="var(--color-status-green)" />
													) : (
														<Copy size={12} />
													)}
												</SharpButton>
											</div>
										</td>
										<td className="mono" style={{ textAlign: "right" }}>
											<div>{app.eventsCount.toLocaleString()}</div>
											{app.lastEventAt && (
												<div style={{ fontSize: "11px", color: "var(--color-text-dim)" }}>
													{formatRelativeTime(app.lastEventAt)}
												</div>
											)}
										</td>
										<td>
											<StatusPill
												status={app.isActive ? "connected" : "disconnected"}
												label={app.isActive ? "Active" : "Disabled"}
											/>
										</td>
										<td style={{ textAlign: "right" }}>
											<div style={{ display: "inline-flex", gap: "6px" }}>
												<SharpButton
													variant="surface"
													size="sm"
													onClick={() => setSelectedSnippetAppId(app.appId)}
												>
													Use in SDK
												</SharpButton>
												{!isInternal && (
													<>
														<SharpButton
															variant="surface"
															size="sm"
															iconOnly
															disabled={busy}
															onClick={() => void handleToggleApp(app)}
															title={app.isActive ? "Disable app" : "Enable app"}
															aria-label={app.isActive ? `Disable ${app.name}` : `Enable ${app.name}`}
														>
															<Power
																size={13}
																color={
																	app.isActive
																		? "var(--color-status-amber)"
																		: "var(--color-status-green)"
																}
															/>
														</SharpButton>
														<SharpButton
															variant="danger"
															size="sm"
															iconOnly
															disabled={busy}
															onClick={() => void handleDeleteApp(app)}
															title="Delete app"
															aria-label={`Delete ${app.name}`}
														>
															<Trash2 size={13} />
														</SharpButton>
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
			<div className="analytics-split-wide">
				<div className="sharp-card" style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: "12px" }}>
					<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
						<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
							<Code2 size={15} color="var(--color-primary-pink)" />
							<span>SDK & Measurement Protocol Snippets</span>
						</h3>
						<SharpButton
							variant="surface"
							size="sm"
							onClick={() => void handleCopy("snippet", snippets[snippetLang])}
						>
							{copiedKey === "snippet" ? (
								<Check size={12} color="var(--color-status-green)" />
							) : (
								<Copy size={12} />
							)}
							<span>Copy</span>
						</SharpButton>
					</div>

					<SharpTabs
						tabs={SNIPPET_TABS}
						activeTab={snippetLang}
						onChange={setSnippetLang}
					/>

					<pre className="sharp-codebox" style={{ whiteSpace: "pre", overflowX: "auto", width: "100%" }}>
						{snippets[snippetLang]}
					</pre>
				</div>

				{/* Custom Event Playground */}
				<form
					onSubmit={handleSendPlayground}
					className="sharp-card"
					style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}
				>
					<h3 style={{ fontSize: "15px", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
						<Play size={14} color="var(--color-status-green)" />
						<span>Custom Event Playground</span>
					</h3>

					<div className="analytics-form-grid-2">
						<div>
							<label htmlFor="pg-event-name" style={{ fontSize: "11px", color: "var(--color-text-dim)", display: "block", marginBottom: "4px" }}>
								Event Name
							</label>
							<input
								id="pg-event-name"
								name="pgEventName"
								type="text"
								value={pgEventName}
								onChange={(e) => setPgEventName(e.target.value)}
								className="sharp-input mono"
							/>
						</div>
						<div>
							<label htmlFor="pg-category" style={{ fontSize: "11px", color: "var(--color-text-dim)", display: "block", marginBottom: "4px" }}>
								Category
							</label>
							<select
								id="pg-category"
								name="pgCategory"
								value={pgCategory}
								onChange={(e) => setPgCategory(e.target.value)}
								className="sharp-select"
								style={{ width: "100%" }}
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

					<div className="analytics-form-grid-split">
						<div>
							<label htmlFor="pg-user-id" style={{ fontSize: "11px", color: "var(--color-text-dim)", display: "block", marginBottom: "4px" }}>
								User ID
							</label>
							<input
								id="pg-user-id"
								name="pgUserId"
								type="text"
								value={pgUserId}
								onChange={(e) => setPgUserId(e.target.value)}
								className="sharp-input mono"
							/>
						</div>
						<div>
							<label htmlFor="pg-value" style={{ fontSize: "11px", color: "var(--color-text-dim)", display: "block", marginBottom: "4px" }}>
								Numeric Value
							</label>
							<input
								id="pg-value"
								name="pgValue"
								type="number"
								value={pgValue}
								onChange={(e) => setPgValue(e.target.value)}
								className="sharp-input mono"
							/>
						</div>
					</div>

					<div>
						<label htmlFor="pg-params-json" style={{ fontSize: "11px", color: "var(--color-text-dim)", display: "block", marginBottom: "4px" }}>
							Event Params (JSON) — Target App:{" "}
							<strong style={{ color: "var(--color-primary-pink)" }}>
								{selectedApp?.appId || "hoshino-internal"}
							</strong>
						</label>
						<textarea
							id="pg-params-json"
							name="pgParamsJson"
							rows={4}
							value={pgParamsJson}
							onChange={(e) => setPgParamsJson(e.target.value)}
							className="sharp-textarea"
						/>
					</div>

					<SharpButton type="submit" variant="primary" fullWidth disabled={busy}>
						<Play size={14} />
						<span>Send Live Event</span>
					</SharpButton>
				</form>
			</div>
		</div>
	)
}
