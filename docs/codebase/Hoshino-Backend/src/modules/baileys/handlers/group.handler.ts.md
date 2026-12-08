---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts`

**Source**: [group.handler.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 198
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `GroupHandlerContext` | `interface` | [L8-L12](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts#L8-L12) | `export interface GroupHandlerContext {` |
| `handleGroupsUpdate` | `function` | [L17-L28](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts#L17-L28) | Handles 'groups.update' event to refresh group metadata cache. |
| `renderGroupAnnouncementTemplate` | `function` | [L33-L40](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts#L33-L40) | Renders a group welcome/goodbye announcement template replacing '{user}', '{group}', and '{count}' variables cleanly. |
| `sendWelcomeMessage` | `function` | [L54-L57](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts#L54-L57) | Sends welcome message to newly joined participants. |
| `sendGoodbyeMessage` | `function` | [L86-L89](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts#L86-L89) | Sends goodbye message when participants leave or get removed. |
| `handleGroupParticipantsUpdate` | `function` | [L118-L124](../../../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts#L118-L124) | Handles 'group-participants.update' event for welcome & goodbye announcements using clean guard clauses. |
