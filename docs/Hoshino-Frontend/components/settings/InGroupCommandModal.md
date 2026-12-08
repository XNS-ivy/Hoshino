---
tags: [memory, frontend, components, settings, groups, commands]
aliases: [InGroupCommandModal]
updated: 2026-12-09
---

# `InGroupCommandModal`

> **Source Code**: [InGroupCommandModal.tsx](../../../../Hoshino-Frontend/src/components/settings/InGroupCommandModal.tsx) (526 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Nested `ModalShell` (`SEC-10 // GROUP POLICY`, `nested={true}`) opened from [[Hoshino-Frontend/components/settings/GroupSettingsTab|GroupSettingsTab]] for managing per-group command overrides (`public.agent_group_commands`), delegating row rendering to [[Hoshino-Frontend/components/settings/InGroupCommandRow|InGroupCommandRow]] and category metadata to [[Hoshino-Frontend/components/settings/inGroupCommandHelpers|inGroupCommandHelpers]].

## Props & Constants
- `InGroupCommandModalProps`: `{ agentId: string; groups: GroupSettingsItem[]; selectedGroupJid: string; onClose: () => void; onGroupChanged?: (newGroupJid: string) => void; onShowToast; onRefreshGroups? }`
- Category metadata (`CATEGORY_NAMES`, `CATEGORY_COLORS`): `"all"`, `"bluearchive"`, `"downloaders"`, `"utility"`, `"waifuImages"`, `"group"`, `"owner"`.

## API Actions & State
- Fetches overrides via `GET /api/agents/:agentId/groups/:jid/commands`.
- Optimistically toggles commands via `PATCH /api/agents/:agentId/groups/:jid/commands/:commandName`.
- Resets single override to global default via `DELETE /api/agents/:agentId/groups/:jid/commands/:commandName`.
- Executes category-scoped or group-wide batch actions (`"enable_all"`, `"disable_all"`, `"reset_all"`) via `POST /api/agents/:agentId/groups/:jid/commands/batch`.
- Supports live group switching and filtering by `searchQuery`, `selectedCategory`, and `statusFilter` (`"all" | "enabled" | "disabled" | "customized"`).
