---
tags: [memory, frontend, components, settings, general]
aliases: [GeneralSettingsTab]
updated: 2026-12-01
---

# `GeneralSettingsTab`

> **Source Code**: [GeneralSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx) (399 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Fetches and persists `AgentGeneralSettings` directly against [[Hoshino-Backend/routes/agents|/api/agents/:agentId/settings]] inside [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]].

## Props & State
- `GeneralSettingsTabProps`: `{ agentId: string; onShowToast: (type: "success" | "error", message: string) => void }`
- Default initial settings: `prefix: "."`, `welcomeMessage: "Selamat datang di grup @user!"`, `goodbyeMessage: "Selamat tinggal @user!"`, `autoRead: false`, `typingIndicator: true`, `cooldownEnabled: true`, `cooldownWindowMinutes: 5`, `cooldownQuota: 3`, `cooldownWarningThreshold: 5`, `cooldownBlacklistThreshold: 5`.
- Loads state via `GET /api/agents/:agentId/settings` and persists via `PATCH /api/agents/:agentId/settings`, displaying loading state and toast alerts on failure/success.
