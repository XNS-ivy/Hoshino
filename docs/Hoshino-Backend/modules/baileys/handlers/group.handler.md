---
tags: [memory, backend, baileys, handlers, group]
aliases: [GroupHandler, handleGroupsUpdate, handleGroupParticipantsUpdate]
updated: 2026-12-01
---

# 👥 Baileys Group Handler (`group.handler.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts](../../../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts)

> [!NOTE]
> Processes WhatsApp group metadata mutations and participant join/leave announcements (`welcomeEnabled` / `goodbyeEnabled`), keeping the in-memory `groupCache` synchronized and emitting join/leave analytics events.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper]]
- **External**: `baileys` (`GroupMetadata`, `WASocket`), `@cacheable/node-cache` (`NodeCache`)

---

## 📦 Interfaces

### `GroupHandlerContext`
```ts
export interface GroupHandlerContext {
	sock: WASocket
	safeAgentId: string
	groupCache: NodeCache<unknown>
}
```

---

## 🔧 Functions

### `handleGroupsUpdate(groups: Partial<GroupMetadata>[], sock: WASocket, groupCache: NodeCache<unknown>): Promise<void>`
- **Purpose**: Handles `groups.update` events by refreshing each modified group's metadata in `groupCache`.
- **Logic**: Guard returns if `!groups?.length`; iterates entries and invokes `refreshGroupCache(sock, group.id, groupCache)` when `group.id` is present.

### `sendWelcomeMessage(sock, groupId, participants, groupCache): Promise<void>` *(internal)*
- **Logic**: Normalizes participant JIDs (handling string or `{ id }` objects), reads `groupCache.get(groupId)?.subject` (default `"kami"`), and sends Indonesian greeting with `mentions`.

### `sendGoodbyeMessage(sock, groupId, participants): Promise<void>` *(internal)*
- **Logic**: Normalizes participant JIDs and sends Indonesian farewell text with `mentions`.

### `handleGroupParticipantsUpdate(update: { id: string; author?: string; participants: (string | { id: string })[]; action: string }, ctx: GroupHandlerContext): Promise<void>`
- **Logic**:
  1. Guards against missing `id` or empty `participants`.
  2. Always refreshes `groupCache` via `refreshGroupCache(sock, id, groupCache)`.
  3. Tracks `group_member_join`, `group_member_leave`, `group_member_promote`, or `group_member_demote` (`category: "whatsapp"`, `platform: "whatsapp"`, `value: participants.length`, `params: { action, participantCount, groupName }`).
  4. Guard returns unless `action === "add" || action === "remove"` (no duplicate chat announcements for `promote` / `demote`).
  5. Queries `commandRepository.getGroupSettings(safeAgentId, id)`; returns early if `!groupSettings.botEnabled`.
  6. Sends welcome if `action === "add" && groupSettings.welcomeEnabled`, or goodbye if `action === "remove" && groupSettings.goodbyeEnabled`.
- **Error Handling**: Catches and logs announcement errors via `logger.error("/modules/baileys/handlers/group.handler.ts", ...)`.
