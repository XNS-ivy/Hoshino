---
id: TASK-035
status: solved
tags: [task, pending, backend, frontend, baileys, bugfix, interactive, buttons, ux]
aliases: [TASK-035, Fix .menu NativeFlow Async NACK 479 Fallback and Frontend Switch Auto-Save]
created: 2026-12-09
updated: 2026-12-09
---

# ✅ `TASK-035`: Fix `.menu` `smax-invalid (479)` Rejection, Async NACK Legacy Fallback & Frontend Switch Auto-Save

> **Status**: ✅ Solved (Awaiting Live WhatsApp & Console Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

> [!IMPORTANT]
> **Verified Live Production Findings (`2026-12-09`, `agent_nay` & `baileys@7.2.0`)**:
> 1. **`.menu` / `.help` Root Hub Rejected With `smax-invalid (479)`**: Mode A in [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts) sends `{ list: ... }` (legacy `listMessage` with `<biz><list type="single_select" v="2"/></biz>` and `mediatype="list"`). Live WhatsApp servers rejected every `.menu` attempt with `479 smax-invalid`, while `.btntest` `interactive.nativeFlow` (`quick_reply`) delivered and handled button taps cleanly without `479`.
> 2. **Async NACK (`WAMessageStatus.ERROR`) Bypassed `sendCommandMenu()` Auto-Fallback**: In `baileys/lib/Socket/messages-send.js` (`sendWithAckTracking`), normal messages (`mutation = false`) resolve as soon as the stanza is flushed to the WebSocket—~200–450ms BEFORE `<ack error="479"/>` arrives in `messages-recv.js` and emits `messages.update` with `status: WAMessageStatus.ERROR`. Because [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) ignored `status === WAMessageStatus.ERROR`, [commandMenuPanel.ts](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts) never triggered legacy fallback, left failed messages marked `"sent"` in `public.messages`, and cached failed message IDs in `panelMemoryCache`.
> 3. **Frontend Toggle UX Mismatch in [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx)**: Unlike [CommandTogglesTab.tsx](../../../Hoshino-Frontend/src/components/settings/CommandTogglesTab.tsx) and [GroupSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GroupSettingsTab.tsx) (which immediately persist on `tactical-switch` clicks), `GeneralSettingsTab.tsx` only mutated local React state until clicking the bottom `"Save General Settings"` button—causing `interactive_buttons_enabled` to stay `true` in PostgreSQL when users flipped the switch and immediately returned to WhatsApp.

---

## 🎯 Objective & Scope

1. **Migrate `.help` / `.menu` Root Hub (`help.ts`) From Legacy `listMessage` to `interactive.nativeFlow` (`quick_reply`)**:
   - Replace `{ list: ... }` in Mode A of [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts) with `interactive: { header, body, footer, nativeFlow: { buttons } }` using `quick_reply` buttons (proven compatible in live `.btntest` probes), strictly bounded to `<= 10` (`MAX_QUICK_REPLY_BUTTONS`).
2. **Add Async Server NACK (`WAMessageStatus.ERROR` / `479`) Fallback & DB Status Sync**:
   - Track dispatched interactive panel payloads briefly (`15s` TTL bounded `NodeCache`) inside [commandMenuPanel.ts](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts).
   - Extend `handleMessagesUpdateEvents()` inside [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) to process `update.status === WAMessageStatus.ERROR`:
     - Update PostgreSQL `public.messages` (`status = "failed"`, preserving error code metadata) and broadcast `"message_update"` via [[Hoshino-Backend/services/wsManager|wsManager]].
     - Trigger `handleInteractiveSendNackFallback()` atomically (at-most-once per rejected `msgId`) so any interactive message rejected asynchronously by WhatsApp (`479`, etc.) immediately emits `interactive_menu_fallback` telemetry, clears/replaces the invalid panel entry in `panelMemoryCache`, and sends `spec.legacyContent` cleanly to WhatsApp!
3. **Auto-Save All `tactical-switch` Controls in `GeneralSettingsTab.tsx`**:
   - Match the immediate auto-save pattern used by `CommandTogglesTab.tsx` and `GroupSettingsTab.tsx` across all boolean switches in [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx) (`Interactive Button Menus`, `Panel Edit / Replace Mode`, `Typing Indicator`, `Auto-Read`, `Anti-Call`, `Anti-Blacklist Repeat Callers`, `Auto-View Status`, and `Cooldown Enabled`) with optimistic state, per-switch in-flight guard, rollback on error, and immediate toast confirmation.
   - Add a clear `"Unsaved field changes"` badge near `"Save General Settings"` when text/numeric inputs (`prefix`, greeting templates, cooldown numbers, status emoji) differ from the last persisted snapshot.

---

## 🧩 Related Modules

- [[Hoshino-Backend/commands/utility/help|help.ts]] — [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts)
- [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|commandMenuPanel.ts]] — [commandMenuPanel.ts](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts)
- [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|interactiveMessages.ts]] — [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts)
- [[Hoshino-Backend/repositories/message.repository|MessageRepository]] — [message.repository.ts](../../../Hoshino-Backend/src/repositories/message.repository.ts)
- [[Hoshino-Frontend/components/settings/GeneralSettingsTab|GeneralSettingsTab.tsx]] — [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx)

---

## 🧠 Architecture & Implementation Plan

```mermaid
sequenceDiagram
    participant U as WhatsApp User
    participant H as help.ts / commandMenuPanel.ts
    participant WA as Baileys Socket & WA Server
    participant MU as interactiveMessages.ts (messages.update)
    participant DB as PostgreSQL + wsManager

    U->>H: Sends ".menu" (interactiveButtonsEnabled = true)
    H->>WA: sendCommandMenu() -> nativeFlow quick_reply categories (<= 10)
    WA-->>H: Resolves msgKey (stanza flushed)
    H->>H: Register pending NACK fallback entry (TTL 15s)

    alt Server accepts interactive message
        Note over WA: Buttons render cleanly on WA Web & Mobile
    else Server rejects asynchronously (e.g. ack error="479")
        WA->>MU: messages.update (status = WAMessageStatus.ERROR, ['479'])
        MU->>DB: patchMessageContent(status="failed") + WS broadcast
        MU->>H: handleInteractiveSendNackFallback(agentId, sock, key)
        H->>H: Consume pending entry atomically & drop failed key from panelMemoryCache
        H->>WA: Send spec.legacyContent fallback (quoted) + cache fallback key
        H->>DB: Track analytics "interactive_menu_fallback" (async_nack_479)
    end
```

---

## 📦 Proposed Changes

### 1. Replace Legacy `listMessage` With `nativeFlow` Quick Replies (`help.ts`)

#### [MODIFY] [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts)
1. Extend `CategoryMeta` with compact `buttonLabel` (strictly `<= 22` chars) so WhatsApp mobile/desktop button chips stay concise without truncation glitches:
   - `bluearchive`: `"🌸 Blue Archive"`
   - `downloaders`: `"📥 Downloaders"`
   - `waifuimages`: `"🎨 Anime & Waifu"`
   - `utility`: `"🛠️ Utility Tools"`
   - `group`: `"🛡️ Group Admin"`
   - `owner`: `"👑 Owner Panel"`
2. Export `buildHelpMenuQuickButtons(...)` (unit-testable pure helper) producing up to `10` `quick_reply` buttons (`MAX_QUICK_REPLY_BUTTONS = 10` in Baileys):
   - Up to 8 visible categories (`sortedCategories.slice(0, maxCategories)`), followed by `"📜 Full Text List"` (`${p}help all`) and, for owners (`isOwnerOrMaster`) when total count `<= 10`, `"🎛️ UI Mode"` (`${p}buttonmode`).
3. Update Mode A `sendCommandMenu(ctx, ...)` `interactivePayload`:
   ```ts
   interactive: {
   	header: {
   		title: "🌸 Hoshino Command Menu",
   		subtitle: `${visibleCommands.length} commands • Prefix "${p}"`,
   	},
   	body: hubBodyLines.join("\n"),
   	footer: `Tap a category below or type ${p}help all`,
   	nativeFlow: {
   		buttons: buildHelpMenuQuickButtons({
   			sortedCategories,
   			prefix: p,
   			isOwnerOrMaster,
   		}),
   	},
   }
   ```

---

### 2. Async Server NACK Fallback & `WAMessageStatus.ERROR` Handling (`Hoshino-Backend`)

#### [MODIFY] [commandMenuPanel.ts](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts)
1. Add bounded pending NACK fallback registry (`pendingInteractiveAckCache = new NodeCache({ stdTTL: 15, checkperiod: 5, maxKeys: 1000, useClones: false })`) keyed by `${agentId}:${chatJid}:${msgId}`.
2. Right after `sendCommandMenu()` dispatches an interactive payload (`isInteractiveSent && sent?.key?.id`), register `PendingInteractiveAckEntry` (containing `legacyContent`, `quotedMsg`, `cacheKey`, `flowKey`, `commandName`, `senderJid`, and `scope`).
3. Export `handleInteractiveSendNackFallback(params: { agentId: string; sock: WASocket; key: WAMessageKey; status?: number | null; stubParameters?: unknown[] }, deps?: CommandMenuDeps): Promise<boolean>`:
   - Check `status === WAMessageStatus.ERROR` (`0`).
   - Atomically read & delete (`del`) `${agentId}:${chatJid}:${msgId}` from `pendingInteractiveAckCache`.
   - Extract server error code (`String(stubParameters?.[0] ?? "unknown")`).
   - If the failed `msgId` is currently stored at `panelMemoryCache.get(entry.cacheKey)`, delete that stale failed entry so subsequent hybrid runs don't attempt `{ delete: rejectedKey }`.
   - Log warning + emit `"interactive_menu_fallback"` analytics (`reason: \`async_nack_${code}\``).
   - Send fallback `legacyContent` cleanly via `sock.sendMessage(entry.chatJid, payload, { quoted: entry.quotedMsg })` and store the newly sent fallback message into `panelMemoryCache` with `isInteractive: false`!

#### [MODIFY] [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts)
In `handleMessagesUpdateEvents()` (right before/alongside `WAMessageStubType.REVOKE` handling):
1. Detect `update.status === WAMessageStatus.ERROR` (importing `WAMessageStatus` from `"baileys"`):
   - Extract optional `errorCode = Array.isArray(update.messageStubParameters) ? String(update.messageStubParameters[0] ?? "") : ""`.
   - Patch PostgreSQL `public.messages` (`status: "failed"`, merging `sendErrorCode` into `content` if present) and broadcast `"message_update"` via `wsManager` so Web Console accurately reflects delivery failure instead of keeping `"sent"`.
   - Call `await handleInteractiveSendNackFallback({ agentId, sock: ctx.sock, key, status: update.status, stubParameters: update.messageStubParameters })` inside `try/catch` so async WhatsApp rejections (`479`, etc.) trigger Legacy fallback automatically!

---

### 3. Auto-Save Switches & Unsaved Indicator (`GeneralSettingsTab.tsx`)

#### [MODIFY] [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx)
1. Store `savedSettings` (`AgentGeneralSettings`) alongside editable `settings` so we know exact persisted baseline vs uncommitted text/number edits.
2. Add `savingSwitchKey: string | null` + `persistPatch(patch: Partial<AgentGeneralSettings>, switchKey: string, successMessage: string)`:
   - Updates `settings` and `savedSettings` optimistically, dispatches `PATCH /api/agents/${agentId}/settings` **with only the toggled patch** (preventing unintended overwrite of half-edited text inputs!), shows toast feedback (`"Interactive Button Menus: OFF (Legacy)"` etc.), and reverts cleanly on failure.
3. Convert every `tactical-switch` row in `GeneralSettingsTab.tsx` (`Typing Indicator`, `Auto-Read Incoming Messages`, `Interactive Button Menus`, `Panel Edit / Replace Mode`, `Anti-Call Auto-Reject`, `Auto-Blacklist & Block Repeat Callers`, `Auto-View WhatsApp Status`, and `Anti-Spam Rate Limiter & Cooldown`) to trigger `void persistPatch(...)` immediately on click (matching `CommandTogglesTab.tsx` and `GroupSettingsTab.tsx`).
4. Derive `hasUnsavedFieldChanges` for non-switch text/number fields (`prefix`, `welcomeMessage`, `goodbyeMessage`, `autoReactStatusEmoji`, cooldown numeric thresholds) and show a crisp inline amber indicator next to `"Save General Settings"` whenever text/numeric fields have unsaved edits.

---

## 🛡️ Edge Cases & Guardrails

1. **Duplicate `messages.update` NACKs**: `pendingInteractiveAckCache.del(...)` executes synchronously before `await sock.sendMessage(...)`, guaranteeing at-most-once fallback delivery even if multiple ack/update events fire for one message ID.
2. **Button Count Limit (`MAX_QUICK_REPLY_BUTTONS = 10`)**: `buildHelpMenuQuickButtons()` strictly slices category buttons so the total array (categories + `"Full Text List"` + optional `"UI Mode"`) never exceeds `10`.
3. **Partial PATCH Safety on Frontend Switch Clicks**: Auto-saving a single toggle sends ONLY `{ [field]: nextValue }` (not the entire draft `settings` object), so unfinished edits in Greeting Templates won't get prematurely saved when flipping a toggle!
4. **No Infinite Loop on Fallback Failure**: Async fallback sends `legacyContent` directly via `sock.sendMessage(...)` (not re-entering interactive send), and deletes the pending entry first, preventing recursive fallback loops even if the chat is disconnected.

---

## 🧪 Verification Plan

### 1. Automated Backend Checks (`cd Hoshino-Backend`)
- Add unit tests in [commandMenuPanel.test.ts](../../../Hoshino-Backend/tests/commandMenuPanel.test.ts):
  - `buildHelpMenuQuickButtons()` respects `<= 10` WhatsApp quick-reply limit and includes `help all` / owner `buttonmode`.
  - Async NACK `handleInteractiveSendNackFallback()` fires fallback `sock.sendMessage()` exactly once on `WAMessageStatus.ERROR`, emits `interactive_menu_fallback` telemetry (`async_nack_479`), clears rejected panel from `panelMemoryCache`, and caches fallback message key cleanly.
  - Second duplicate NACK for same `msgId` is ignored cleanly (`returns false`).
- Run `bun run typecheck`, `bunx biome lint .`, and `bun test`.

### 2. Automated Frontend Checks (`cd Hoshino-Frontend`)
- Run `bun run typecheck`, `bun run lint` (`oxlint`), and `bun run build`.

### 3. Docs & Index Sync
- Sync updated notes (`help.md`, `commandMenuPanel.md`, `interactiveMessages.md`, `GeneralSettingsTab.md`), transition `TASK-035` -> `in-progress/` -> `solved/`, run `search-code.ts --sync` and `resolve-path.ts --audit`.

### 4. Manual Runtime Verification (VPS / Web Console)
- Test `.menu` and `.help` on WhatsApp -> verify category `quick_reply` buttons render without `479 smax-invalid`, and tapping a category navigates cleanly with hybrid panel replacement.
- Toggle `Interactive Button Menus` OFF in Web Console **without clicking Save at bottom** -> immediately send `.menu` in WhatsApp -> verify Legacy full command text menu replies cleanly.

---

## ✅ Execution & Verification Summary (`2026-12-09`)
- **Backend (`Hoshino-Backend/`)**: `bun run typecheck` (`0` errors), `bunx biome lint .` (`173` files, `0` errors/warnings), and `bun test` (`83 pass`, `0` fail, `610 expect()` across `14` files, including new async NACK `479` fallback and `buildHelpMenuQuickButtons()` tests in [commandMenuPanel.test.ts](../../../Hoshino-Backend/tests/commandMenuPanel.test.ts)).
- **Frontend (`Hoshino-Frontend/`)**: `bun run typecheck` (`0` errors), `bun run lint` (`0` errors/warnings across `86` files), and `bun run build` (`vite build`, `2295` modules).
- **Implemented Fixes**:
  - Replaced legacy `listMessage` in [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts) Mode A with `buildHelpMenuQuickButtons()` (`interactive.nativeFlow` `quick_reply`, capped `<= 10`).
  - Added 15s TTL `PendingAckStore` + `handleInteractiveSendNackFallback()` in [commandMenuPanel.ts](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts) wired into `handleMessagesUpdateEvents()` (`WAMessageStatus.ERROR`) in [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) with DB `"failed"` status sync.
  - Enabled immediate partial `PATCH` auto-save for all boolean switches + `hasUnsavedFieldChanges` indicator in [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx).
