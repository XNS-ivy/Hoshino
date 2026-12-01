---
tags: [memory, backend, baileys, utils, group]
aliases: [GroupHelper, getOrFetchGroupMetadata, resolveGroupSubject, refreshGroupCache]
updated: 2026-12-01
---

# 🏢 Baileys Group Helper (`groupHelper.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts)

> [!NOTE]
> Coordinates cached and live WhatsApp group metadata lookups while automatically synchronizing group cache and Signal LID/PN mappings in [[Hoshino-Backend/services/contextBuilder|contextBuilder.ts]].

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/services/contextBuilder|setCachedGroupMetadata & invalidateCachedGroupMetadata]]
- **External**: `@cacheable/node-cache`, `baileys` (`GroupMetadata`, `WASocket`)

---

## 🔧 Functions

### `getOrFetchGroupMetadata(sock: WASocket, jid: string, groupCache: NodeCache<unknown>): Promise<GroupMetadata | undefined>`
Returns `undefined` immediately unless `jid.endsWith("@g.us")`. Checks `groupCache` first (calling `setCachedGroupMetadata(jid, cached, sock)` to sync LID mappings), falling back to `sock.groupMetadata(jid)` on miss and caching the response. Swallows network errors and returns `undefined`.

### `resolveGroupSubject(jid: string, sock: WASocket, groupCache: NodeCache<unknown>): Promise<string | undefined>`
Guard checks `@g.us` suffix and returns `(await getOrFetchGroupMetadata(sock, jid, groupCache))?.subject`.

### `refreshGroupCache(sock: WASocket, groupId: string, groupCache: NodeCache<unknown>): Promise<GroupMetadata | undefined>`
Invalidates `groupId` in `contextBuilder`'s cache, fetches fresh `sock.groupMetadata(groupId)`, updates both `groupCache` and `setCachedGroupMetadata`, and returns `undefined` on error.
