---
tags: [moc, frontend, react, internal-memory]
aliases: [Frontend Architecture Hub, Hoshino-Frontend MOC]
updated: 2026-12-11
---

# 💻 Hoshino Frontend - Internal Memory MOC

> **Source Directory**: [Hoshino-Frontend/src](../../Hoshino-Frontend/src/)
> **Parent Vault**: [[README|Workspace Root MOC]]

> [!NOTE]
> React + TypeScript + Vite web console for managing multi-instance Hoshino WhatsApp agents, live QR/Pairing authentication, WebSocket live chat, multi-tenant Blue Archive & RBAC settings, PostgreSQL maintenance & cross-agent migration, self-hosted Crashlytics, and self-hosted Hoshino Analytics. Every `.ts`/`.tsx` script module under `Hoshino-Frontend/src/` mirrors 1:1 into `docs/Hoshino-Frontend/`.

---

## 🗂️ Module & File Reference Map

### 1. Application Bootstrap, Theme & Shared Types
- [[Hoshino-Frontend/main|main.tsx]] ([source](../../Hoshino-Frontend/src/main.tsx)): Attaches global Crashlytics/Analytics listeners and mounts the React tree inside `CrashErrorBoundary`.
- [[Hoshino-Frontend/App|App.tsx]] ([source](../../Hoshino-Frontend/src/App.tsx)): React Router (`/`, `/console`, `/console/agents/:agentId`, `/analytics`, `*`), `Shift+T` shortcut & automatic route `page_view` tracking.
- [[Hoshino-Frontend/types|types.ts]] ([source](../../Hoshino-Frontend/src/types.ts)): Domain interfaces and telemetry/API response contracts.
- [[Hoshino-Frontend/theme/README|theme/]] (2 files): Dual Dark/Light theme external store (`hoshino.theme`) & keyboard shortcut hook.

### 2. Pages (`src/pages/`) — [[Hoshino-Frontend/pages/README|pages/README]]
- [[Hoshino-Frontend/pages/LandingPage|LandingPage.tsx]] ([source](../../Hoshino-Frontend/src/pages/LandingPage.tsx))
- [[Hoshino-Frontend/pages/AgentListPage|AgentListPage.tsx]] ([source](../../Hoshino-Frontend/src/pages/AgentListPage.tsx))
- [[Hoshino-Frontend/pages/AgentDetailPage|AgentDetailPage.tsx]] ([source](../../Hoshino-Frontend/src/pages/AgentDetailPage.tsx))
- [[Hoshino-Frontend/pages/AnalyticsPage|AnalyticsPage.tsx]] ([source](../../Hoshino-Frontend/src/pages/AnalyticsPage.tsx))
- [[Hoshino-Frontend/pages/NotFoundPage|NotFoundPage.tsx]] ([source](../../Hoshino-Frontend/src/pages/NotFoundPage.tsx))

### 3. Client Services (`src/services/`) — [[Hoshino-Frontend/services/README|services/README]]
- [[Hoshino-Frontend/services/api|api.ts]] ([source](../../Hoshino-Frontend/src/services/api.ts)): Typed Fetch client targeting port `3040`.
- [[Hoshino-Frontend/services/analyticsTracker|analyticsTracker.ts]] ([source](../../Hoshino-Frontend/src/services/analyticsTracker.ts)): Batched Firebase-style browser analytics SDK.
- [[Hoshino-Frontend/services/crashReporter|crashReporter.ts]] ([source](../../Hoshino-Frontend/src/services/crashReporter.ts)): Global error/rejection & 20-item click breadcrumb reporter.

### 4. UI Components (`src/components/`) — [[Hoshino-Frontend/components/README|components/README]] · [[Hoshino-Frontend/components/components|Overview Hub]]
- **Root Dialogs & Boundary**: [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]] · [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]] · [[Hoshino-Frontend/components/CrashErrorBoundary|CrashErrorBoundary]]
- **Submodules**:
  - [[Hoshino-Frontend/components/ui/README|ui/]] (13 files): Sharp Parallelogram primitives (`BlueprintBackground`, `ModalShell`, `SharpButton`, `SharpTabs`, `ThemeToggle`, `SiteFooter`, etc.).
  - [[Hoshino-Frontend/components/landing/README|landing/]] (3 files): LandingNavbar, HeroShowcase, HeroCalloutCard.
  - [[Hoshino-Frontend/components/analytics/README|analytics/]] (7 files): Analytics Dashboard, Overview, Realtime, Events/Commands, Users/Retention, SDK & Helpers.
  - [[Hoshino-Frontend/components/dashboard/README|dashboard/]] (6 files): Navbar, BackendStatus, MetricsSummary, MetricCard, AgentGrid, AgentCard.
  - [[Hoshino-Frontend/components/modals/README|modals/]] (14 files): AnalyticsModal, AuthModal, CookiesModal, CrashlyticsModal (+ CrashlyticsIssueDetail, crashlyticsHelpers), DatabaseModal (+ DatabaseRetentionPanel), MigrateAgentModal (+ MigrationSummaryCard), CreateAgentModal, DeleteAgentModal, QRCodeGuide, PairingCodeGuide.
  - [[Hoshino-Frontend/components/settings/README|settings/]] (17 files): GeneralSettingsTab, BlueArchiveSettingsTab, SenseiTab (+ SenseiGrantPanel, SenseiDetailModal, senseiHelpers), OwnersTab, BlacklistTab, AutoDeleteTab, CommandTogglesTab, GroupSettingsTab, InGroupCommandModal (+ InGroupCommandRow, inGroupCommandHelpers), ContactSelector, useAgentSettingsData, settingsTypes.
  - [[Hoshino-Frontend/components/chat/README|chat/]] (8 files): ChatSidebar, ChatItem, ChatMessageList, ChatMessageBubble, QuotedPreviewBar, ChatInputFooter, ChatAttachmentPanel, chatHelpers.

### 5. Client Utilities (`src/utils/`) — [[Hoshino-Frontend/utils/README|utils/README]]
- [[Hoshino-Frontend/utils/clipboard|clipboard.ts]] ([source](../../Hoshino-Frontend/src/utils/clipboard.ts)): Secure-context + HTTP LAN `execCommand("copy")` clipboard fallback helper.
