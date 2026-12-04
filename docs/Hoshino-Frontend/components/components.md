---
tags: [memory, frontend, components, react, ui, analytics, crashlytics, bridge]
aliases: [Frontend Components, components.md]
updated: 2026-12-04
---

# 🎨 Frontend Components, Modals & Pages (`src/components/` & `src/pages/`)

> **Source Directories**: [Hoshino-Frontend/src/components](../../../Hoshino-Frontend/src/components/) · [Hoshino-Frontend/src/pages](../../../Hoshino-Frontend/src/pages/)
> **Canonical Index**: [[Hoshino-Frontend/components/README|Components MOC]] · **Frontend Root**: [[Hoshino-Frontend/README|Frontend Root MOC]]

> [!NOTE]
> Master UI overview hub linking into dedicated per-component and per-page documentation notes across `pages/` and `components/`.

---

## 1. Pages (`src/pages/`) — [[Hoshino-Frontend/pages/README|Pages MOC]]
- [[Hoshino-Frontend/pages/AgentListPage|AgentListPage]] ([source](../../../Hoshino-Frontend/src/pages/AgentListPage.tsx)): Main dashboard at `/` orchestrating 3s polling, live Crashlytics & Analytics badges, KPI summary, agent grid, and modal dialogs.
- [[Hoshino-Frontend/pages/AgentDetailPage|AgentDetailPage]] ([source](../../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx)): Per-agent entry route at `/agents/:agentId` launching Chat Console or Settings.
- [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage]] ([source](../../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx)): Full-page self-hosted Analytics host at `/analytics`.
- [[Hoshino-Frontend/pages/NotFoundPage|NotFoundPage]] ([source](../../../Hoshino-Frontend/src/pages/NotFoundPage.tsx)): Fallback 404 route (`*`).

---

## 2. Root Dialogs & Error Boundary (`src/components/`) — [[Hoshino-Frontend/components/README|Components MOC]]
- [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]] ([source](../../../Hoshino-Frontend/src/components/AgentSettingsModal.tsx)): 8-tab agent configuration dialog.
- [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]] ([source](../../../Hoshino-Frontend/src/components/ChatConsoleModal.tsx)): Real-time WebSocket chat console dialog.
- [[Hoshino-Frontend/components/CrashErrorBoundary|CrashErrorBoundary]] ([source](../../../Hoshino-Frontend/src/components/CrashErrorBoundary.tsx)): React ErrorBoundary reporting crashes via [[Hoshino-Frontend/services/crashReporter|CrashReporter]].

---

## 3. Dashboard (`src/components/dashboard/`) — [[Hoshino-Frontend/components/dashboard/README|Dashboard MOC]]
- [[Hoshino-Frontend/components/dashboard/Navbar|Navbar]] · [[Hoshino-Frontend/components/dashboard/BackendStatus|BackendStatus]] · [[Hoshino-Frontend/components/dashboard/MetricsSummary|MetricsSummary]] · [[Hoshino-Frontend/components/dashboard/MetricCard|MetricCard]] · [[Hoshino-Frontend/components/dashboard/AgentGrid|AgentGrid]] · [[Hoshino-Frontend/components/dashboard/AgentCard|AgentCard]]

---

## 4. Self-Hosted Analytics (`src/components/analytics/`) — [[Hoshino-Frontend/components/analytics/README|Analytics MOC]]
- [[Hoshino-Frontend/components/analytics/AnalyticsDashboard|AnalyticsDashboard]] · [[Hoshino-Frontend/components/analytics/AnalyticsOverviewTab|AnalyticsOverviewTab]] · [[Hoshino-Frontend/components/analytics/AnalyticsRealtimeTab|AnalyticsRealtimeTab]] · [[Hoshino-Frontend/components/analytics/AnalyticsEventsCommandsTab|AnalyticsEventsCommandsTab]] · [[Hoshino-Frontend/components/analytics/AnalyticsUsersRetentionTab|AnalyticsUsersRetentionTab]] · [[Hoshino-Frontend/components/analytics/AnalyticsSdkTab|AnalyticsSdkTab]] · [[Hoshino-Frontend/components/analytics/analyticsHelpers|analyticsHelpers]]

---

## 5. Modals (`src/components/modals/`) — [[Hoshino-Frontend/components/modals/README|Modals MOC]]
- [[Hoshino-Frontend/components/modals/AnalyticsModal|AnalyticsModal]] · [[Hoshino-Frontend/components/modals/CookiesModal|CookiesModal]] · [[Hoshino-Frontend/components/modals/CrashlyticsModal|CrashlyticsModal]] · [[Hoshino-Frontend/components/modals/DatabaseModal|DatabaseModal]] · [[Hoshino-Frontend/components/modals/MigrateAgentModal|MigrateAgentModal]] · [[Hoshino-Frontend/components/modals/CreateAgentModal|CreateAgentModal]] · [[Hoshino-Frontend/components/modals/DeleteAgentModal|DeleteAgentModal]] · [[Hoshino-Frontend/components/modals/AuthModal|AuthModal]] · [[Hoshino-Frontend/components/modals/QRCodeGuide|QRCodeGuide]] · [[Hoshino-Frontend/components/modals/PairingCodeGuide|PairingCodeGuide]]

---

## 6. Settings Tabs (`src/components/settings/`) — [[Hoshino-Frontend/components/settings/README|Settings MOC]]
- [[Hoshino-Frontend/components/settings/GeneralSettingsTab|GeneralSettingsTab]] · [[Hoshino-Frontend/components/settings/BlueArchiveSettingsTab|BlueArchiveSettingsTab]] · [[Hoshino-Frontend/components/settings/SenseiTab|SenseiTab]] · [[Hoshino-Frontend/components/settings/OwnersTab|OwnersTab]] · [[Hoshino-Frontend/components/settings/BlacklistTab|BlacklistTab]] · [[Hoshino-Frontend/components/settings/AutoDeleteTab|AutoDeleteTab]] · [[Hoshino-Frontend/components/settings/CommandTogglesTab|CommandTogglesTab]] · [[Hoshino-Frontend/components/settings/GroupSettingsTab|GroupSettingsTab]] · [[Hoshino-Frontend/components/settings/InGroupCommandModal|InGroupCommandModal]] · [[Hoshino-Frontend/components/settings/ContactSelector|ContactSelector]]

---

## 7. Live Chat Console (`src/components/chat/`) — [[Hoshino-Frontend/components/chat/README|Chat MOC]]
- [[Hoshino-Frontend/components/chat/ChatSidebar|ChatSidebar]] · [[Hoshino-Frontend/components/chat/ChatItem|ChatItem]] · [[Hoshino-Frontend/components/chat/ChatMessageList|ChatMessageList]] · [[Hoshino-Frontend/components/chat/ChatMessageBubble|ChatMessageBubble]] · [[Hoshino-Frontend/components/chat/QuotedPreviewBar|QuotedPreviewBar]] · [[Hoshino-Frontend/components/chat/ChatInputFooter|ChatInputFooter]]
