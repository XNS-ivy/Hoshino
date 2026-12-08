---
tags: [memory, frontend, components, settings, moc]
aliases: [Frontend Settings Components MOC]
updated: 2026-12-09
---

# ⚙️ Frontend Settings Tabs (`src/components/settings/`)

> **Source Directory**: [Hoshino-Frontend/src/components/settings](../../../../Hoshino-Frontend/src/components/settings/)
> **Parent Index**: [[Hoshino-Frontend/components/README|Components MOC]] · **Host Modal**: [[Hoshino-Frontend/components/AgentSettingsModal|AgentSettingsModal]]

| File | Responsibility | Memory Note | Source |
| :--- | :--- | :--- | :--- |
| `GeneralSettingsTab.tsx` | Prefix, welcome/goodbye templates, read/typing & anti-spam cooldown editor | [[Hoshino-Frontend/components/settings/GeneralSettingsTab\|GeneralSettingsTab]] | [GeneralSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx) |
| `BlueArchiveSettingsTab.tsx` | Blue Archive gacha rates/costs, spark, daily, duel & multiplier rules | [[Hoshino-Frontend/components/settings/BlueArchiveSettingsTab\|BlueArchiveSettingsTab]] | [BlueArchiveSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/BlueArchiveSettingsTab.tsx) |
| `SenseiTab.tsx` | Sensei player KPI summary, Pyroxene grant launcher, roster table & nested inspector host | [[Hoshino-Frontend/components/settings/SenseiTab\|SenseiTab]] | [SenseiTab.tsx](../../../../Hoshino-Frontend/src/components/settings/SenseiTab.tsx) |
| `SenseiGrantPanel.tsx` | Quick Pyroxene grant panel (`Existing` / `Contacts` / `Custom JID`, presets & projection) | [[Hoshino-Frontend/components/settings/SenseiGrantPanel\|SenseiGrantPanel]] | [SenseiGrantPanel.tsx](../../../../Hoshino-Frontend/src/components/settings/SenseiGrantPanel.tsx) |
| `SenseiDetailModal.tsx` | Nested `ModalShell` Sensei balance editor & roster/Eleph/MomoTalk inspector | [[Hoshino-Frontend/components/settings/SenseiDetailModal\|SenseiDetailModal]] | [SenseiDetailModal.tsx](../../../../Hoshino-Frontend/src/components/settings/SenseiDetailModal.tsx) |
| `senseiHelpers.ts` | Sensei inspection interfaces, pull presets & WhatsApp JID phone formatter | [[Hoshino-Frontend/components/settings/senseiHelpers\|senseiHelpers]] | [senseiHelpers.ts](../../../../Hoshino-Frontend/src/components/settings/senseiHelpers.ts) |
| `OwnersTab.tsx` | Per-agent RBAC `owner` / `master` user management | [[Hoshino-Frontend/components/settings/OwnersTab\|OwnersTab]] | [OwnersTab.tsx](../../../../Hoshino-Frontend/src/components/settings/OwnersTab.tsx) |
| `BlacklistTab.tsx` | Per-agent command blacklist add/remove with optional reason | [[Hoshino-Frontend/components/settings/BlacklistTab\|BlacklistTab]] | [BlacklistTab.tsx](../../../../Hoshino-Frontend/src/components/settings/BlacklistTab.tsx) |
| `AutoDeleteTab.tsx` | Per-group (`groupJid`) or global (`*`) message auto-delete policies | [[Hoshino-Frontend/components/settings/AutoDeleteTab\|AutoDeleteTab]] | [AutoDeleteTab.tsx](../../../../Hoshino-Frontend/src/components/settings/AutoDeleteTab.tsx) |
| `CommandTogglesTab.tsx` | Global per-command enable/disable switch list with search & group shortcut | [[Hoshino-Frontend/components/settings/CommandTogglesTab\|CommandTogglesTab]] | [CommandTogglesTab.tsx](../../../../Hoshino-Frontend/src/components/settings/CommandTogglesTab.tsx) |
| `GroupSettingsTab.tsx` | Group listening, welcome/goodbye, inline prefix & cooldown configuration | [[Hoshino-Frontend/components/settings/GroupSettingsTab\|GroupSettingsTab]] | [GroupSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/GroupSettingsTab.tsx) |
| `InGroupCommandModal.tsx` | Nested `ModalShell` per-group command override matrix with category filters & batch actions | [[Hoshino-Frontend/components/settings/InGroupCommandModal\|InGroupCommandModal]] | [InGroupCommandModal.tsx](../../../../Hoshino-Frontend/src/components/settings/InGroupCommandModal.tsx) |
| `InGroupCommandRow.tsx` | Command row with category badge, reset button & tactical toggle switch | [[Hoshino-Frontend/components/settings/InGroupCommandRow\|InGroupCommandRow]] | [InGroupCommandRow.tsx](../../../../Hoshino-Frontend/src/components/settings/InGroupCommandRow.tsx) |
| `inGroupCommandHelpers.ts` | Category display maps, badge tone classes & status filter constants | [[Hoshino-Frontend/components/settings/inGroupCommandHelpers\|inGroupCommandHelpers]] | [inGroupCommandHelpers.ts](../../../../Hoshino-Frontend/src/components/settings/inGroupCommandHelpers.ts) |
| `ContactSelector.tsx` | Reusable saved WhatsApp contact picker dropdown | [[Hoshino-Frontend/components/settings/ContactSelector\|ContactSelector]] | [ContactSelector.tsx](../../../../Hoshino-Frontend/src/components/settings/ContactSelector.tsx) |
| `useAgentSettingsData.ts` | Extracted settings data fetching, toast alerts & CRUD state mutation hook | [[Hoshino-Frontend/components/settings/useAgentSettingsData\|useAgentSettingsData]] | [useAgentSettingsData.ts](../../../../Hoshino-Frontend/src/components/settings/useAgentSettingsData.ts) |
| `settingsTypes.ts` | Shared `AgentSettingsTabId`, contact, owner, blacklist, auto-delete, command & group types | *(see source)* | [settingsTypes.ts](../../../../Hoshino-Frontend/src/components/settings/settingsTypes.ts) |
