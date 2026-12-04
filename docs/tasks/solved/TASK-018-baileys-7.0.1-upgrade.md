---
id: TASK-018
status: solved
tags: [task, solved, backend, baileys, dependencies]
aliases: [TASK-018, Upgrade Baileys to 7.0.1]
created: 2026-12-04
updated: 2026-12-04
---

# ✅ `TASK-018`: Upgrade `baileys` (`7.0.0-rc14` → `7.0.1`) & Verify Codebase Compatibility

> **Status**: ✅ Solved — Ready for Runtime Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Implemented Scope
1. **Package Upgrade ([Hoshino-Backend/package.json](../../../Hoshino-Backend/package.json))**:
   - Upgraded `baileys` from `^7.0.0-rc14` to `^7.0.1` (`bun update baileys`) and updated `Hoshino-Backend/bun.lock`.
2. **Baileys `7.0.1` Verification & Codebase Cleanup**:
   - Replaced internal subpath import `baileys/lib/Types` in [[Hoshino-Backend/modules/baileys/socket|socket.ts]] with the root `"baileys"` export (`type CacheStore`).
   - Verified `node_modules/baileys/lib/Utils/process-message.js` in `7.0.1` still leaves `pollUpdateMessage` commented out, confirming `handleIncomingPollVote` in [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]] remains necessary (updated comment from `7.0.0-rc14` to `7.0.1`).
   - Verified `WAProto.proto` highest `Message` field remains `114` (`pollResultSnapshotMessageV3`), so [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker.ts]] field-134 hooks remain intact and `soundSticker.test.ts` passes.
   - Verified `messages-media.js` checks `sharp` before `jimp`, and `link-preview.js` calls `getLinkPreview` compatibly with `link-preview-js@6.0.1`.
   - Synchronized docs notes (`socket.md`, `pinmsg.md`, `unpinmsg.md`, `soundSticker.md`).

## ✅ Verification
- `Hoshino-Backend`: `bun run typecheck` (exit 0), `bunx biome lint .` (165 files, 0 errors, 0 warnings), `bun test` (49 pass, 0 fail across 10 files), `bun outdated` (empty).
- Docs vault link audit via `resolve-path.ts --audit`.
