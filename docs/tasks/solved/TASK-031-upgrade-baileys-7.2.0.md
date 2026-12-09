---
id: TASK-031
status: solved
tags: [task, solved, backend, baileys, upgrade]
aliases: [TASK-031, Upgrade Baileys 7.2.0]
created: 2026-12-09
updated: 2026-12-09
---

# ✅ `TASK-031`: Upgrade `baileys` (`7.0.2` → `7.2.0`) & Adapt Hoshino Backend

> **Status**: ✅ Solved (Awaiting Live WhatsApp Runtime Smoke Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

> [!IMPORTANT]
> Jumping from `baileys@7.0.2` to `baileys@7.2.0` spans three upstream releases (`7.1.0`, `7.1.1`, and `7.2.0`), introducing `libsignal 7`, `protococktail`, `sock.query()` throwing `Boom(408)` on timeout, native `<offline_batch>` catch-up, `message-secret` + `SignalKeyStore.listIds`, `<status>` delivery with `isGroupStatus`, `requestPairingCode()` server-ack errors, and `DisconnectReason` mapping changes.
> Also keep in mind any pre-existing uncommitted working-tree edits (such as ViewOnce / Anti-Toxic fixes) should either be committed cleanly via `/commit` before executing this upgrade or carefully preserved throughout implementation.

---

## 🎯 Objective & Scope

1. Upgrade `baileys` in [package.json](../../../Hoshino-Backend/package.json) from `7.0.2` to `7.2.0` (verified npm `latest` dist-tag).
2. Adapt Hoshino's multi-tenant WhatsApp engine (`auth.ts`, `socket.ts`, `connection.handler.ts`, `message.handler.ts`, and helper modules) to match all breaking and behavioral changes across Baileys `7.1.0` → `7.2.0`.
3. Retire redundant custom workarounds superseded by upstream fixes (specifically `attachOfflineBatchDrainer` in retired `offlineBatchDrain.ts`) after inspecting installed Baileys `7.2.0` runtime code.
4. Verify protobuf compatibility for custom sound stickers ([soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts) wire tag `0xb2 0x08` / field `134`) under `protococktail ^2.1029496320.0`.
5. Pass `bun run typecheck`, `bunx biome lint .`, `bunx biome check`, `bun test`, `code-search --sync`, and `path-resolver --audit`.

### Explicitly Out of Scope (Defer to Separate Feature Tasks)
- Adopting optional new `7.1.0` / `7.2.0` APIs such as `autoConnect: false`, `sendGroupHistory`, or rewriting custom relay menus in [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) to use native `<biz>` buttons unless regression issues appear.

---

## 🧩 Related Modules

- [[Hoshino-Backend/modules/baileys/README|Baileys Module MOC]]
- [[Hoshino-Backend/modules/baileys/auth|PostgresAuth]] — [auth.ts](../../../Hoshino-Backend/src/modules/baileys/auth.ts) · [db.ts](../../../Hoshino-Backend/src/utils/db.ts)
- [[Hoshino-Backend/modules/baileys/socket|SocketManager]] — [socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts)
- [[Hoshino-Backend/modules/baileys/handlers/connection.handler|connection.handler]] — [connection.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts)
- [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler]] — [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts)
- Retired `offlineBatchDrain.ts` (superseded by Baileys `7.2.0` native catch-up `#3014`)
- [[Hoshino-Backend/modules/baileys/utils/soundSticker|soundSticker]] — [soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts)
- [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion]] — [waVersion.ts](../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts)
- [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages]] — [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts)
- [[Hoshino-Backend/modules/baileys/utils/socketAutomations|socketAutomations]] — [socketAutomations.ts](../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts)
- [[Hoshino-Backend/modules/baileys/utils/stickerMediaHelper|stickerMediaHelper]] — [stickerMediaHelper.ts](../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts)
- [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper]] — [groupHelper.ts](../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts)

---

## 🧠 Architecture & Implementation Plan

```mermaid
flowchart TD
    A["1. Upgrade package to baileys@7.2.0"] --> B["2. Inspect node_modules runtime: socket.js, process-message.js, protococktail"]
    B --> C{"Gate Check: protococktail field 134 and libsignal 7"}
    C --> D["3. Implement PostgresAuth.keys.listIds + audit message-secret"]
    C --> E["4. Retire offlineBatchDrain and configure recentMessageCache + fromMe store keys"]
    C --> F["5. Harden connection.handler: stop 440 loop, handle pairing errors, audit sock.query 408"]
    C --> G["6. Align message.handler: verify pollUpdateMessage + isGroupStatus guard"]
    D --> H["7. Run tests, typecheck, Biome, and sync docs/"]
    E --> H
    F --> H
    G --> H
```

### Phase Breakdown

#### Phase 1 — Dependency Upgrade & Upstream Runtime Verification
1. Run `bun add baileys@7.2.0` in `Hoshino-Backend/`.
2. Inspect the installed package sources directly in `Hoshino-Backend/node_modules/baileys/` and `protococktail` (never guess behavior from changelogs alone):
   - Verify native `<offline_batch>` catch-up loop (`#3014`) so retiring `offlineBatchDrain.ts` has zero regression risk.
   - Verify `process-message.js` handling of `pollUpdateMessage` and `message-secret` (`#3030`) vs [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts).
   - Verify `protococktail` (`^2.1029496320.0`) exports, `proto.Message.encode` / `decode`, `StickerMessage`, and confirm protobuf field `134` used by [soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts) has no schema collision.
   - Verify `SignalDataTypeMap`, `SignalKeyStore.listIds`, and `makeWASocket` config type signatures (`recentMessageCache`, `DisconnectReason`).

#### Phase 2 — Auth Store Upgrade (`auth.ts`)
1. Implement `listIds(type: keyof SignalDataTypeMap): AsyncIterable<string>` inside `PostgresAuth.keys` in [auth.ts](../../../Hoshino-Backend/src/modules/baileys/auth.ts):
   - Compute the safe key prefix matching `toSafeSignalKey(type, "")` (i.e., `${safeTypePrefix}-`) and escape SQL `LIKE` wildcards (`\`, `%`, `_`) cleanly.
   - Query `SELECT key_id FROM auth.keys WHERE agent_id = ${this.agentId} AND key_id LIKE ${escapedPrefix + "%"} ESCAPE '\\'`.
   - Reconcile live in-memory `cache` tombstones (`value === null`) and uncommitted/cached keys for `type` so `listIds(type)` yields accurate non-deleted IDs without duplicates.
   - Confirm `reviveSignalKeyValue` leaves `message-secret` records intact through `BufferJSON` serialization/deserialization without breaking typed arrays or keys.
   - Evaluate adding optional `clear()` on `PostgresAuth.keys` only if required by `SignalKeyStore` in `7.2.0` (never silently wipe other agents' rows).

#### Phase 3 — Socket, Catch-Up & Message Store (`socket.ts`, `offlineBatchDrain.ts`, Helpers)
1. **Retire `offlineBatchDrain` (`#3014`)**:
   - Remove `attachOfflineBatchDrainer(sock, safeAgentId)` from [socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts) so Hoshino does not double-query `<offline_batch>` alongside Baileys `7.2.0` core catch-up.
   - Remove `offlineBatchDrain.ts`, `offlineBatchDrain.test.ts` (migrating `resolveStoredProtoMessage` tests to [baileysRestartDurability.test.ts](../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts)), and its doc note (`offlineBatchDrain.md`), updating `docs/Hoshino-Backend/modules/baileys/utils/README.md` and `docs/file_registry/`.
2. **`getMessage` & `messageStore` `fromMe` Keying (`#3030`)**:
   - Update `messageStore` writes (`socket.ts`, `message.handler.ts`, `stickerMediaHelper.ts`) and lookups (`socket.ts`, `interactiveMessages.ts`) to store/resolve keys scoped by `fromMe` (e.g. `${jid}:${id}:${fromMe ? "me" : "them"}`), while preserving fallback lookup for `fromMe: false` / legacy `${jid}:${id}` keys so pre-upgrade message secrets and poll retries continue resolving.
3. **Explicit `recentMessageCache` Config**:
   - `baileys@7.2.0` defaults `recentMessageCache` to `256` messages with no TTL. Explicitly pass `{ maxMessages: 512, ttlMs: 300_000 }` (or validated equivalent matching `7.2.0` `SocketConfig`) in `makeWASocket` inside [socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts) to cap memory across multi-tenant sockets.

#### Phase 4 — Connection, Pairing, Status & Polls (`connection.handler.ts`, `message.handler.ts`)
1. **Stop Infinite Reconnect on `440` (`DisconnectReason.connectionReplaced`) (`#3013`)**:
   - Update `handleConnectionClose` in [connection.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts) so `statusCode === DisconnectReason.connectionReplaced` (`440`) stops automatic reconnection, updates DB/session status clearly, and notifies the web console instead of stealing the session back repeatedly.
   - Keep `408` (`connectionLost`) reconnectable (note unknown stream errors now map to `408` instead of `500` `badSession`, which improves stability, while `code="516"` and non-`replaced` conflicts map to `401` `loggedOut`).
2. **Surface `requestPairingCode` Server Rejections (`#3016`)**:
   - In `7.2.0`, `sock.requestPairingCode()` awaits server acknowledgment and rejects on `rate-overlimit` or protocol errors.
   - Ensure `requestPairingCode` in [connection.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts) broadcasts non-cancelled failures (including `rate-overlimit`) cleanly to `wsManager` / session error state so the web console does not stay stuck waiting.
3. **`sock.query()` Timeout `Boom(408)` Guard (`v7.1.0`)**:
   - Audit every direct `sock.query` caller and surrounding socket helper (`getProfilePictureUrl`, [waVersion.ts](../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts), [groupHelper.ts](../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts), [stickerMediaHelper.ts](../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts)) to confirm `Boom(408)` exceptions are caught gracefully without unhandled rejections.
4. **Verify Poll Updates & `<status>` / `isGroupStatus` Delivery (`#2904`, `#3030`, `#3032`)**:
   - Confirm [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts) routes `status@broadcast` and `isGroupStatus` payloads strictly through `handleIncomingStatusBroadcast` ([socketAutomations.ts](../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts)) without invoking regular group commands or crashing `parseIncomingMessage`.
   - Reconcile manual `pollUpdateMessage` handling in [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts) with `7.2.0`'s native `process-message.js` behavior so votes are neither missed nor handled twice.
   - Confirm direct-chat receipts (`#3023` moving receipt timestamp updates from `messages.update` to `message-receipt.update`) do not affect [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts).

---

## 🔍 Detailed Codebase Impact & Change Matrix

| Component / File | Upstream Change (`7.1.0`–`7.2.0`) | Required Action in Hoshino | Risk |
| :--- | :--- | :--- | :--- |
| [package.json](../../../Hoshino-Backend/package.json) | `baileys` `7.0.2` → `7.2.0`, `libsignal 7.0.1`, `protococktail ^2` | Bump version + lockfile via `bun add baileys@7.2.0` | Medium |
| `offlineBatchDrain.ts` *(Retired)* | `#3014`: Native recursive `<offline_batch>` catch-up | Removed custom drainer & `offlineBatchDrain.test.ts` after confirming `socket.js` | High |
| [auth.ts](../../../Hoshino-Backend/src/modules/baileys/auth.ts) | `#3030`: `message-secret` + `listIds(type)` cleanup | Implement `PostgresAuth.keys.listIds(type)`, verify `BufferJSON` & `libsignal 7` compat | High |
| [socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts) | `#3030` `fromMe` key, `recentMessageCache` default `256` | Remove drainer call, add `fromMe` store keying + fallback, set bounded `recentMessageCache` | High |
| [connection.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts) | `#3013` error codes (`408`/`401`/`440`), `#3016` pairing throw | Stop reconnect on `440 connectionReplaced`; propagate `requestPairingCode` rejections to UI/status | High |
| [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts) | `#2904`/`#3032` `<status>` + `isGroupStatus`, `#3030` poll decrypt | Guard `isGroupStatus` safely; verify `pollUpdateMessage` vs `7.2.0` `process-message.js` | Medium |
| [soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts) | `7.1.0`/`7.1.1`: `protococktail ^2` proto layer | Verify `proto.Message` API + ensure field `134` (`0xb2 0x08`) has zero collision | High (Verify) |
| [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) & [stickerMediaHelper.ts](../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts) | `#3030` `getMessage` `fromMe`, `#3023` receipts event | Align `resolveStoredProtoMessage` / `messageStore` `fromMe` keying; confirm `messages.update` | Low–Medium |
| [waVersion.ts](../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts) & [groupHelper.ts](../../../Hoshino-Backend/src/modules/baileys/utils/groupHelper.ts) | `7.1.0`: `sock.query()` throws `Boom(408)` on timeout | Verify `try/catch` error paths handle `408` throws cleanly | Low |

---

## 🛡️ Edge Cases & Guardrails

1. **Multi-Tenant Key Isolation in `listIds(type)`**: Every SQL query in `PostgresAuth.keys.listIds` MUST remain strictly scoped by `WHERE agent_id = ${this.agentId}` and escape SQL `LIKE` metacharacters (`%`, `_`, `\`) so cleaning `message-secret` for one agent never touches another tenant or unrelated key prefixes.
2. **Pre-Upgrade Message & Poll Secret Continuity**: After upgrading existing connected agents to `7.2.0`, previously cached/stored entries lack `:me`/`:them` or `message-secret` keys; `getMessage` and `resolveStoredProtoMessage()` MUST fall back safely (`fromMe: false` / legacy `${jid}:${id}`) when a strict `fromMe` lookup misses.
3. **Zero Uncaught Query Timeouts (`Boom 408`)**: Because `sock.query()` now throws on timeout instead of resolving `undefined`, every caller must safely catch rejections before updating agent state or dropping messages.
4. **PostgreSQL Auth Session Compatibility**: Verify existing persisted `auth.credentials` and `auth.keys` rows created under `baileys@7.0.2` hydrate cleanly under `7.2.0` + `libsignal@7.0.1` (add focused serialization/deserialization checks to [baileysRestartDurability.test.ts](../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts)).

---

## 🧪 Verification Plan

1. **Automated Checks (`Hoshino-Backend/`)**:
   - `bun run typecheck` (`0` TS errors across `src/` & `tests/`)
   - `bunx biome lint .` & `bunx biome check .`
   - `bun test` (including updated [baileysRestartDurability.test.ts](../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts), [soundSticker.test.ts](../../../Hoshino-Backend/tests/soundSticker.test.ts), and [stickerMediaLookup.test.ts](../../../Hoshino-Backend/tests/stickerMediaLookup.test.ts))
2. **Docs & Code Index Synchronization**:
   - Update 1:1 mirrored notes in `docs/Hoshino-Backend/`, remove retired `offlineBatchDrain.md`, update `docs/file_registry/` & `docs/memory/`, and move `TASK-031` to `in-progress/` → `solved/`.
   - Run `bun run .agents/skills/code-search/scripts/search-code.ts --sync`
   - Run `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit` (`0` broken links)
3. **Runtime Smoke Checklist (Post-Implement)**:
   - Cold-boot existing PostgreSQL-backed agent session (`auth.credentials` + `auth.keys` migration integrity) and test offline catch-up sync without duplicate batch requests.
   - Verify pairing code rate-limit / rejection feedback, `440 connectionReplaced` stop guard, group/personal poll votes, group status handling, and `.soundsticker` playback.

---

## ✅ Execution & Discovery Record (`2026-12-09`)

1. **`protococktail ^2` & Field-134 Sound Stickers**: `protococktail` now officially defines `Message.audioStickerMessage` at wire field `134` and `StickerMessage.audioMessage` at field `26`. Updated [soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts) (`installSoundStickerEncoder`, `installSoundStickerDecoder`, `getStickerAudio`) and [stickerMediaHelper.ts](../../../Hoshino-Backend/src/modules/baileys/utils/stickerMediaHelper.ts) (`extractStickerFromProto`) so both raw wire tags (`0xb2 0x08`) and native `audioStickerMessage` payloads encode without duplicate field-134 writes and hydrate cleanly.
2. **Auth Durability (`message-secret` + `listIds`)**: Added `toSafeSignalPrefix()`, `listIds(type)` (`ESCAPE '!'` PostgreSQL `LIKE` + cache merge + tombstone exclusion), and key-scoped `clear()` to [auth.ts](../../../Hoshino-Backend/src/modules/baileys/auth.ts) (both `PostgresAuth` and `ImprovedAuth`), verified by [baileysRestartDurability.test.ts](../../../Hoshino-Backend/tests/baileysRestartDurability.test.ts).
3. **`getMessage` `fromMe` Scoping & Cache Config**: Added `storeCachedMessage()` and `getCachedMessage()` in [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts), updated `resolveStoredProtoMessage()` ownership/fromMe guards, updated writers in [socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts), [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts), [poll.ts](../../../Hoshino-Backend/src/commands/utility/poll.ts), and [event.ts](../../../Hoshino-Backend/src/commands/utility/event.ts), configured `recentMessageCache: { maxMessages: 512, ttlMs: 300_000 }`, and deduplicated poll vote persistence across `messages.upsert` and `messages.update`.
4. **Native Catch-Up, Status & Connection Handling**: Removed `offlineBatchDrain.ts` after verifying native recursive `<offline_batch>` catch-up in `node_modules/baileys/lib/Socket/socket.js`; excluded `status@broadcast` from `shouldIgnoreJid` in `socket.ts`; added `isGroupStatusMessage` handling in [socketAutomations.ts](../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts); added `440 connectionReplaced` stop guard (keeping DB session intact) and `requestPairingCode` error status broadcast in [connection.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts).
