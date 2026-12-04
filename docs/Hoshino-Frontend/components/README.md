---
tags: [memory, frontend, components, moc]
aliases: [Frontend Components MOC]
updated: 2026-12-04
---

# 🧩 Frontend Components (`src/components/`)

> **Source Directory**: [Hoshino-Frontend/src/components](../../../Hoshino-Frontend/src/components/)
> **Parent Index**: [[Hoshino-Frontend/README|Frontend Root MOC]] · **Summary Bridge**: [[Hoshino-Frontend/components/components|Components Overview]]

---

## 📦 Root Dialogs & Error Boundary (`src/components/`)

| Component | Role | Memory Note | Source |
| :--- | :--- | :--- | :--- |
| `AgentSettingsModal` | 8-tab agent configuration, Blue Archive & RBAC workspace | [[Hoshino-Frontend/components/AgentSettingsModal\|AgentSettingsModal]] | [AgentSettingsModal.tsx](../../../Hoshino-Frontend/src/components/AgentSettingsModal.tsx) |
| `ChatConsoleModal` | Real-time WebSocket WhatsApp chat console & reply modal | [[Hoshino-Frontend/components/ChatConsoleModal\|ChatConsoleModal]] | [ChatConsoleModal.tsx](../../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx) |
| `CrashErrorBoundary` | Top-level React ErrorBoundary reporting render crashes | [[Hoshino-Frontend/components/CrashErrorBoundary\|CrashErrorBoundary]] | [CrashErrorBoundary.tsx](../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx) |

---

## 📁 Component Submodules (39 Subfolder Components)

| Subfolder | Count | Scope | Category MOC | Source Directory |
| :--- | :--- | :--- | :--- | :--- |
| `analytics/` | 7 | Self-hosted Firebase-style Analytics console & helpers | [[Hoshino-Frontend/components/analytics/README\|analytics/README]] | [analytics](../../../Hoshino-Frontend/src/components/analytics/) |
| `chat/` | 6 | Conversation sidebar, message bubbles, quote bar & composer | [[Hoshino-Frontend/components/chat/README\|chat/README]] | [chat](../../../Hoshino-Frontend/src/components/chat/) |
| `dashboard/` | 6 | Top navbar, backend health pill, KPI summary & agent grid | [[Hoshino-Frontend/components/dashboard/README\|dashboard/README]] | [dashboard](../../../Hoshino-Frontend/src/components/dashboard/) |
| `modals/` | 10 | Agent auth/CRUD, Cookies CRUD, Crashlytics, Analytics, Database & Migration dialogs | [[Hoshino-Frontend/components/modals/README\|modals/README]] | [modals](../../../Hoshino-Frontend/src/components/modals/) |
| `settings/` | 10 | General, Blue Archive, Sensei, Owners, Blacklist, AutoDelete, Commands & Groups tabs | [[Hoshino-Frontend/components/settings/README\|settings/README]] | [settings](../../../Hoshino-Frontend/src/components/settings/) |
