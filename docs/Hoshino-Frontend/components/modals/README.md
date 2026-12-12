---
tags: [memory, frontend, components, modals, moc]
aliases: [Frontend Modals MOC]
updated: 2026-12-11
---

# 🪟 Frontend Modals (`src/components/modals/`)

> **Source Directory**: [Hoshino-Frontend/src/components/modals](../../../../Hoshino-Frontend/src/components/modals/)
> **Parent Index**: [[Hoshino-Frontend/components/README|Components MOC]]

| File | Responsibility | Memory Note | Source |
| :--- | :--- | :--- | :--- |
| `AnalyticsModal.tsx` | Modal overlay hosting `AnalyticsDashboard` with `/analytics` expand CTA | [[Hoshino-Frontend/components/modals/AnalyticsModal\|AnalyticsModal]] | [AnalyticsModal.tsx](../../../../Hoshino-Frontend/src/components/modals/AnalyticsModal.tsx) |
| `AuthModal.tsx` | WhatsApp QR / Pairing Code authentication dialog & socket wait state | [[Hoshino-Frontend/components/modals/AuthModal\|AuthModal]] | [AuthModal.tsx](../../../../Hoshino-Frontend/src/components/modals/AuthModal.tsx) |
| `CookiesModal.tsx` | Dynamic `cookies/*-cookie.txt` CRUD manager for `yt-dlp` downloaders | [[Hoshino-Frontend/components/modals/CookiesModal\|CookiesModal]] | [CookiesModal.tsx](../../../../Hoshino-Frontend/src/components/modals/CookiesModal.tsx) |
| `CrashlyticsModal.tsx` | Self-hosted Crashlytics console with KPIs, 24h chart, filters & issue list | [[Hoshino-Frontend/components/modals/CrashlyticsModal\|CrashlyticsModal]] | [CrashlyticsModal.tsx](../../../../Hoshino-Frontend/src/components/modals/CrashlyticsModal.tsx) |
| `CrashlyticsIssueDetail.tsx` | Crash inspector pane with triage actions, stack viewer, metadata & breadcrumbs | [[Hoshino-Frontend/components/modals/CrashlyticsIssueDetail\|CrashlyticsIssueDetail]] | [CrashlyticsIssueDetail.tsx](../../../../Hoshino-Frontend/src/components/modals/CrashlyticsIssueDetail.tsx) |
| `crashlyticsHelpers.ts` | Semantic token badge maps (`SEVERITY_STYLE`, `PLATFORM_COLOR`) & relative age formatter | [[Hoshino-Frontend/components/modals/crashlyticsHelpers\|crashlyticsHelpers]] | [crashlyticsHelpers.ts](../../../../Hoshino-Frontend/src/components/modals/crashlyticsHelpers.ts) |
| `CrashTriageCard.tsx` | Inline on-device Crashlytics AI root-cause, module, severity & remediation card | [[Hoshino-Frontend/components/modals/CrashTriageCard\|CrashTriageCard]] | [CrashTriageCard.tsx](../../../../Hoshino-Frontend/src/components/modals/CrashTriageCard.tsx) |
| `CreateAgentModal.tsx` | Form modal for spawning a new WhatsApp agent instance | [[Hoshino-Frontend/components/modals/CreateAgentModal\|CreateAgentModal]] | [CreateAgentModal.tsx](../../../../Hoshino-Frontend/src/components/modals/CreateAgentModal.tsx) |
| `DatabaseModal.tsx` | PostgreSQL storage KPIs, base64 bloat purge, `VACUUM` & table storage matrix | [[Hoshino-Frontend/components/modals/DatabaseModal\|DatabaseModal]] | [DatabaseModal.tsx](../../../../Hoshino-Frontend/src/components/modals/DatabaseModal.tsx) |
| `DatabaseRetentionPanel.tsx` | Message/log/analytics retention policy cards & `./logs/*.log` viewer | [[Hoshino-Frontend/components/modals/DatabaseRetentionPanel\|DatabaseRetentionPanel]] | [DatabaseRetentionPanel.tsx](../../../../Hoshino-Frontend/src/components/modals/DatabaseRetentionPanel.tsx) |
| `DeleteAgentModal.tsx` | Confirmation dialog for permanently deleting an agent & PostgreSQL keys | [[Hoshino-Frontend/components/modals/DeleteAgentModal\|DeleteAgentModal]] | [DeleteAgentModal.tsx](../../../../Hoshino-Frontend/src/components/modals/DeleteAgentModal.tsx) |
| `MigrateAgentModal.tsx` | Cross-agent PostgreSQL migration wizard (`copy`/`move`, `overwrite`/`merge`) | [[Hoshino-Frontend/components/modals/MigrateAgentModal\|MigrateAgentModal]] | [MigrateAgentModal.tsx](../../../../Hoshino-Frontend/src/components/modals/MigrateAgentModal.tsx) |
| `MigrationSummaryCard.tsx` | Category selection preview matrix, error alerts & post-migration row summary | [[Hoshino-Frontend/components/modals/MigrationSummaryCard\|MigrationSummaryCard]] | [MigrationSummaryCard.tsx](../../../../Hoshino-Frontend/src/components/modals/MigrationSummaryCard.tsx) |
| `PairingCodeGuide.tsx` | 8-digit pairing code copy box & step-by-step phone instructions | [[Hoshino-Frontend/components/modals/PairingCodeGuide\|PairingCodeGuide]] | [PairingCodeGuide.tsx](../../../../Hoshino-Frontend/src/components/modals/PairingCodeGuide.tsx) |
| `QRCodeGuide.tsx` | QR code SVG renderer (`qrcode.react`) & Linked Devices scan guide | [[Hoshino-Frontend/components/modals/QRCodeGuide\|QRCodeGuide]] | [QRCodeGuide.tsx](../../../../Hoshino-Frontend/src/components/modals/QRCodeGuide.tsx) |
