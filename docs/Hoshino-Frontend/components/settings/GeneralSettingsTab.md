---
tags: [memory, frontend, components, settings, general]
aliases: [GeneralSettingsTab]
updated: 2026-12-09
---

# `GeneralSettingsTab`

> **Source Code**: [GeneralSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Fetches and persists `AgentGeneralSettings` directly against [[Hoshino-Backend/routes/agents|/api/agents/:agentId/settings]] inside [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]].

## Props & State
- `GeneralSettingsTabProps`: `{ agentId: string; onShowToast: (type: "success" | "error", message: string) => void }`
- Default initial settings: `prefix: "."`, `welcomeMessage: "Selamat datang di grup @user!"`, `goodbyeMessage: "Selamat tinggal @user!"`, `autoRead: false`, `typingIndicator: true`, `interactiveButtonsEnabled: true`, `panelUpdateMode: "hybrid"`, `cooldownEnabled: true`, `cooldownWindowMinutes: 5`, `cooldownQuota: 3`, `cooldownWarningThreshold: 5`, `cooldownBlacklistThreshold: 5`, `antiCallEnabled: false`, `antiCallAutoBlacklist: false`, `autoReadStatus: false`, `autoReactStatusEmoji: null`.
- Exposes immediate auto-saving `tactical-switch` toggles (optimistic update, scoped partial `PATCH /api/agents/:agentId/settings`, error rollback, toast feedback) for Interactive Button Menus (`ON`/`OFF` vs Legacy text fallback), Panel Edit / Replace Mode (`hybrid` vs `new`), Typing Indicator, Auto-Read, Anti-Call Auto-Reject, conditional Auto-Blacklist Repeat Callers, Auto-View WhatsApp Status, and Cooldown Enabled inside Behavior Preferences.
- Retains `"Save General Settings"` (with an amber unsaved-changes badge when `prefix`, templates, `autoReactStatusEmoji`, or numeric cooldown thresholds differ from `savedSettings`).
- Loads state via `GET /api/agents/:agentId/settings` and persists via `PATCH /api/agents/:agentId/settings`, displaying loading state and toast alerts on failure/success.
