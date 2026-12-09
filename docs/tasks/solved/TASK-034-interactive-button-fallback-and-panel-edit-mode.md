---
id: TASK-034
status: solved
tags: [task, pending, backend, frontend, baileys, interactive, buttons, settings]
aliases: [TASK-034, Interactive Button Toggle Legacy Fallback and Hybrid Edit Mode]
created: 2026-12-09
updated: 2026-12-09
---

# ✅ `TASK-034`: Per-Agent Interactive Button Toggle, Legacy Fallback & Hybrid Panel Edit/Replace Mode

> **Status**: ✅ Solved (Awaiting Live WhatsApp Runtime Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

> [!IMPORTANT]
> **Verified WhatsApp / `baileys@7.2.0` Protocol Constraint (`MESSAGE_EDIT` vs `<biz>` Interactive Panels)**:
> Direct inspection of `Hoshino-Backend/node_modules/baileys/lib/Types/Message.d.ts`, `lib/Utils/messages.js`, and `lib/Utils/interactive-messages.js` confirms that WhatsApp's native in-place message edit (`protocolMessage.Type.MESSAGE_EDIT` via `{ text, edit: targetKey }`) ONLY supports **plain text** (`conversation` / `extendedTextMessage`), **media captions**, and **polls** (within WhatsApp's 15-minute window on `fromMe: true` messages).
> `ButtonsMessageContent`, `ListMessageContent`, `TemplateMessageContent`, and `InteractiveMessageContent` do **not** implement `Editable`, and `getBizNodeForMessage()` does not unwrap `protocolMessage.editedMessage`.
> Therefore, anti-clutter mode uses a **Hybrid Clean-Panel Strategy**:
> 1. **Interactive Mode (`interactiveButtonsEnabled = true`) + `hybrid`**: Send the updated interactive button menu first, then automatically revoke (`{ delete: prevKey }`) the bot's previous interactive panel (`fromMe: true`) so stale clickable menus never stack up in chat.
> 2. **Legacy Text Mode (`interactiveButtonsEnabled = false`) + `hybrid`**: Reuse WhatsApp's native **in-place text edit** (`{ text, edit: prevKey }`) within the safe 14-minute edit window for same-flow panel updates (falling back cleanly to new message / revoke if expired or editing fails), eliminating extra message clutter cleanly.

---

## 🎯 Objective & Scope

1. **Per-Agent Interaction & Anti-Clutter Configuration (PostgreSQL + Repository + API)**:
   - Add two per-agent settings on `public.agents`:
     - `interactive_buttons_enabled` (`BOOLEAN DEFAULT true`): Simple **ON / OFF** switch controlling whether button-capable commands send interactive `<biz>` buttons or classic **Legacy Text** menus.
     - `panel_update_mode` (`VARCHAR(16) DEFAULT 'hybrid'`): `"hybrid"` (auto-replace previous interactive bot panel on navigation + in-place edit for text-only updates in Legacy mode) vs `"new"` (standard append-only replies).
   - Expose both fields in `GET /api/agents/:id/settings` and `PATCH /api/agents/:id/settings` with TypeBox schema validation.
2. **Centralized Panel Delivery & Auto-Fallback Engine (`commandMenuPanel.ts`)**:
   - Build a unified helper `sendCommandMenu(ctx, spec)` used by interactive commands so:
     - When `interactiveButtonsEnabled` is **OFF**: renders `spec.legacyContent` immediately with zero `<biz>` overhead, and edits the previous tracked text panel in-place when `panelUpdateMode === "hybrid"` and eligible (`< 14m`, plain text, `fromMe: true`).
     - When `interactiveButtonsEnabled` is **ON**: sends `spec.interactivePayload`; if WhatsApp/Baileys throws or rejects the `<biz>` payload at runtime, catches the error cleanly, logs warning + analytics telemetry (`interactive_menu_fallback`), and **automatically falls back to `spec.legacyContent`** so the command never fails silently.
     - When `panelUpdateMode === "hybrid"`: tracks active per-flow panel keys in a bounded 15-minute `NodeCache` (scoped by `agentId`, `chatJid`, `flowKey`, and `userJid` where appropriate) and revokes superseded `<biz>` panels cleanly **after** the replacement panel is delivered, keeping PostgreSQL `public.messages` and Web Console `wsManager` synchronized.
3. **Dedicated Owner Bot Command (`src/commands/owner/buttonmode.ts`)**:
   - Follow Hoshino's **1 Command Purpose = 1 Dedicated File** standard (`access: "owner"`, `textOnly: true`).
   - Allows Bot Owners to inspect and switch both `interactiveButtonsEnabled` (`on` / `off` / `legacy`) and `panelUpdateMode` (`hybrid` / `edit` / `replace` vs `new`) directly from WhatsApp using plain text arguments (guaranteeing owners can ALWAYS disable broken buttons via `.buttonmode legacy` or `.buttonmode off`).
4. **Frontend Per-Agent Toggles (`GeneralSettingsTab.tsx`)**:
   - Expose **Interactive Button Menus** (`ON` / `OFF` `tactical-switch`) and **Panel Edit / Replace Mode** (`Hybrid Edit/Replace` `ON` vs `New Messages` `OFF`) inside the Behavior Preferences card in `AgentSettingsModal` -> General Settings.
5. **Initial Command Migrations (`help.ts`, `btntest.ts`, `momotalk.ts`, `gacha.ts`, `raid.ts`)**:
   - Migrate primary navigation/menu commands through `sendCommandMenu()` cleanly so both Interactive + Hybrid Clean-Panel and Legacy Text + In-Place Edit work consistently without deleting permanent media rewards (e.g., 3-star Gacha artwork).

### Out of Scope
- Migrating every utility/group command across all 70+ commands in this single task (remaining commands can opt into `sendCommandMenu()` incrementally once verified live).
- Deleting incoming user messages in groups (this task only edits/replaces the **bot's own** tracked panel messages `fromMe: true`, working identically in private chats and groups without requiring Group Admin privileges).

---

## 🧩 Related Modules

- [[Hoshino-Backend/utils/db|db.ts]] — [db.ts](../../../Hoshino-Backend/src/utils/db.ts)
- [[Hoshino-Backend/repositories/agent.repository|AgentRepository]] — [agent.repository.ts](../../../Hoshino-Backend/src/repositories/agent.repository.ts)
- [[Hoshino-Backend/routes/agents|Agent Routes]] — [agents.ts](../../../Hoshino-Backend/src/routes/agents.ts)
- [[Hoshino-Backend/modules/baileys/utils/interactiveMessages|InteractiveMessages]] — [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts)
- [[Hoshino-Backend/modules/baileys/utils/progressMessage|ProgressMessage]] — [progressMessage.ts](../../../Hoshino-Backend/src/modules/baileys/utils/progressMessage.ts)
- [[Hoshino-Backend/commands/owner/README|Owner Commands MOC]]
- [[Hoshino-Backend/commands/utility/btntest|btntest]] · [[Hoshino-Backend/commands/utility/help|help]]
- [[Hoshino-Backend/commands/bluearchive/README|Blue Archive Commands MOC]] — [gacha.ts](../../../Hoshino-Backend/src/commands/bluearchive/gacha.ts) · [momotalk.ts](../../../Hoshino-Backend/src/commands/bluearchive/momotalk.ts) · [raid.ts](../../../Hoshino-Backend/src/commands/bluearchive/raid.ts)
- [[Hoshino-Frontend/components/settings/GeneralSettingsTab|GeneralSettingsTab]] — [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx) · [types.ts](../../../Hoshino-Frontend/src/types.ts)

---

## 🧠 Architecture & Implementation Plan

```mermaid
flowchart TD
    CMD["Command invokes sendCommandMenu(ctx, spec)"] --> CFG["Load agent settings (interactiveButtonsEnabled, panelUpdateMode)"]
    CFG --> CHK{"interactiveButtonsEnabled?"}

    CHK -->|"true (ON)"| SEND_BTN["Send interactivePayload via sock.sendMessage()"]
    SEND_BTN -->|"Success"| SENT_BTN["Record new panel key (isInteractive: true)"]
    SEND_BTN -->|"Error / Rejected"| FALLBACK["Log warning + fallback_legacy -> send legacyContent"]
    FALLBACK --> SENT_LEG["Record new panel key (isInteractive: false)"]

    CHK -->|"false (Legacy OFF)"| HYBRID_TXT{"panelUpdateMode === 'hybrid' AND prevKey plain text < 14m?"}
    HYBRID_TXT -->|"Yes"| EDIT["Edit prevKey in-place: sock.sendMessage(jid, { text, edit: prevKey })"]
    EDIT -->|"Success"| SYNC_EDIT["Patch messageRepository + broadcast WS message_update"]
    EDIT -->|"Edit Failed (>15m/missing)"| SEND_LEG["Send fresh legacyContent via ctx.reply()"]
    HYBRID_TXT -->|"No"| SEND_LEG
    SEND_LEG --> SENT_LEG

    SENT_BTN --> CLEAN_PREV{"panelUpdateMode === 'hybrid' AND prevKey exists?"}
    SENT_LEG --> CLEAN_PREV
    CLEAN_PREV -->|"Yes"| REVOKE["Delete old bot panel: sock.sendMessage(jid, { delete: prevKey }) + sync WS/DB"]
    CLEAN_PREV -->|"No ('new')"| DONE["Done"]
    REVOKE --> DONE
    SYNC_EDIT --> DONE
```

---

## 📦 Proposed Changes

### 1. Database, Repository & REST API (`Hoshino-Backend`)

#### [MODIFY] [db.ts](../../../Hoshino-Backend/src/utils/db.ts)
Add idempotent schema columns to `public.agents` inside `initAuthDatabase()`:
```sql
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS interactive_buttons_enabled BOOLEAN DEFAULT true;
ALTER TABLE public.agents ADD COLUMN IF NOT EXISTS panel_update_mode VARCHAR(16) DEFAULT 'hybrid';
```

#### [MODIFY] [agent.repository.ts](../../../Hoshino-Backend/src/repositories/agent.repository.ts)
1. Extend `AgentDbRecord`:
   ```ts
   interactiveButtonsEnabled?: boolean
   panelUpdateMode?: "hybrid" | "new"
   ```
2. Extend `updateAgent(agentId, data)` parameter type, normalized update values (`interactiveButtonsEnabled` boolean, `panelUpdateMode` coerced cleanly to `"hybrid" | "new"`), `UPDATE public.agents SET ... RETURNING ...`, `findAllAgents()`, and `findAgentById()` projections. Cache invalidation (`this.agentCache.del` / `set`) ensures WhatsApp handlers observe toggles within 0ms on the next message.

#### [MODIFY] [agents.ts](../../../Hoshino-Backend/src/routes/agents.ts)
1. In `GET /api/agents/:id/settings`: return `interactiveButtonsEnabled: agent.interactiveButtonsEnabled ?? true` and `panelUpdateMode: agent.panelUpdateMode === "new" ? "new" : "hybrid"`.
2. In `PATCH /api/agents/:id/settings`: validate optional `interactiveButtonsEnabled: t.Optional(t.Boolean())` and `panelUpdateMode: t.Optional(t.Union([t.Literal("hybrid"), t.Literal("new")]))`.

---

### 2. Centralized Command Menu Panel & Fallback Engine (`Hoshino-Backend`)

#### [NEW] [commandMenuPanel.ts](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts)
Design a focused, testable utility (~250 lines) managing agent mode lookup, panel session tracking, in-place text edits, delete-old-panel replacement, and automatic runtime fallback:

```ts
export type PanelUpdateMode = "hybrid" | "new"

export interface CommandMenuSpec {
	/** Logical menu identifier (e.g. "help", "btntest", "buttonmode", "momotalk", "gacha_nav", "raid") */
	flowKey: string
	/** Interactive message payload (nativeFlow / list / replyButtons) when buttons are enabled */
	interactivePayload: AnyMessageContent
	/** Classic plain text or media+caption content used in Legacy mode or when interactive send fails */
	legacyContent: string | AnyMessageContent
	/** When true (default), hybrid mode edits/replaces the previous panel in the same scope; set false for permanent media pulls */
	trackPanel?: boolean
	/** Scope isolation: "user" (default) prevents users in a group from wiping another user's open menu; "chat" shares one panel */
	scope?: "user" | "chat"
}

export interface CommandMenuResult {
	sent: WAMessage | undefined
	deliveryMode: "interactive" | "legacy_setting" | "legacy_fallback"
	action: "sent" | "edited" | "replaced"
}
```

Key implementation details:
1. **Panel Tracking Cache (`NodeCache`, `stdTTL: 900`, `checkperiod: 120`, `maxKeys: 2000`)**:
   - Key format: `${agentId}:${chatJid}:${flowKey}:${scope === "chat" ? "chat" : canonicalSender}`.
   - Entry stores `{ key: WAMessageKey; isInteractive: boolean; isPlainText: boolean; createdAt: number }`.
   - Also maintain a secondary reverse lookup `${agentId}:${chatJid}:msgid:${quotedId}` -> `flowSessionKey` so tapping a quick-reply/list button from an interactive panel resolves its exact parent panel even if a subcommand changed.
2. **Delivery & Replacement Order (Zero Orphan Deletion)**:
   - **Legacy Text + `hybrid` + Eligible Prior Text Panel**:
     - Eligible iff `typeof legacyText === "string"` (or `{ text: string }`), `prev.isPlainText === true`, `prev.key.id`, `prev.key.fromMe !== false`, and `Date.now() - prev.createdAt < 14 * 60 * 1000`.
     - Execute `sock.sendMessage(ctx.jid, { text: nextText, edit: prev.key })`.
     - On success: update `prev.createdAt` timestamp (keep original `prev.key` ID), patch DB via `messageRepository.patchMessageContent(agentId, prev.key.id, ...)` (`text: nextText, edited: true`), broadcast `"message_update"` via `wsManager`, and return `{ action: "edited" }`.
     - On edit rejection: fall through to standard `ctx.reply(legacyContent)`.
   - **Interactive / Media / Fresh Send Path**:
     - If `interactiveButtonsEnabled`: try sending `spec.interactivePayload` via `ctx.reply(spec.interactivePayload)`.
     - If sending throws: log warning (`/modules/baileys/utils/commandMenuPanel.ts`), track `"interactive_menu_fallback"` analytics event, and send `spec.legacyContent` via `ctx.reply(...)` cleanly (`deliveryMode: "legacy_fallback"`).
     - After the replacement panel sends cleanly and returns a valid `sent.key`, if `panelUpdateMode === "hybrid"` and `prev?.key?.id` differs from `sent.key.id`:
       - Fire `sock.sendMessage(ctx.jid, { delete: prev.key })` (wrapped in `try/catch` so revoke failures never fail the command), patch DB record `deleted: true`, and broadcast `"message_update"`.
3. **Pure Helper Exports for Unit Testing**:
   - Export `canEditPanelInPlace()`, `buildPanelCacheKey()`, and `truncateButtonText()` cleanly so Bun unit tests cover every decision branch without live WhatsApp sockets.

---

### 3. Dedicated Owner Command (`Hoshino-Backend`)

#### [NEW] [buttonmode.ts](../../../Hoshino-Backend/src/commands/owner/buttonmode.ts)
Single-purpose owner command (`access: "owner"`, `category: "owner"`, `textOnly: true`):
- **Triggers**: `["buttonmode", "btnmode", "uimode"]`
- **Supported Text Arguments** (always functional regardless of whether buttons are ON, OFF, or broken in WhatsApp clients):
  - `buttonmode` (no args): Displays active `Interactive Buttons` (`ON` / `OFF`) and `Panel Anti-Clutter Mode` (`hybrid` vs `new`), plus quick instructions — rendered via `sendCommandMenu()` so owners can tap quick buttons when working, or type subcommands in Legacy mode.
  - `buttonmode on` / `buttonmode interactive` -> sets `interactiveButtonsEnabled: true`
  - `buttonmode off` / `buttonmode legacy` -> sets `interactiveButtonsEnabled: false`
  - `buttonmode hybrid` / `buttonmode edit` / `buttonmode replace` -> sets `panelUpdateMode: "hybrid"`
  - `buttonmode new` / `buttonmode normal` -> sets `panelUpdateMode: "new"`
  - `buttonmode reset` -> resets to defaults (`interactiveButtonsEnabled: true`, `panelUpdateMode: "hybrid"`).

---

### 4. Initial Command Migrations (`Hoshino-Backend`)

1. #### [MODIFY] [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts)
   - Keep full role- and group-policy filtering (`canSee(cmd)`) unified across both modes.
   - Add category filter support (`help <category>` e.g. `help utility`, `help bluearchive`, plus `help all`) so both button taps and text navigation work smoothly.
   - **Legacy mode (`OFF` or `help all`)**: Renders existing structured full text menu / command detail and updates in-place in `hybrid` mode when navigating between `.help`, `.help utility`, and `.help sticker`.
   - **Interactive mode (`ON`)**:
     - Root `.help` / `.menu` sends a clean overview message with a `<biz>` **Category Selector** (`list` menu listing visible categories + "Full Command List (`help all`)" row).
     - Category view `.help <category>` shows that category's commands + quick buttons (`📋 Back to Menu`, `📜 Show All Commands`).
     - Detail view `.help <command>` shows full usage + quick action (`📋 Back to Menu`).

2. #### [MODIFY] [btntest.ts](../../../Hoshino-Backend/src/commands/utility/btntest.ts)
   - Route `.btntest help`, `.btntest quick`, `.btntest ack`, etc. through `sendCommandMenu()` with `flowKey: "btntest"`.
   - When `interactiveButtonsEnabled` is OFF (or forced fallback), reply with clear diagnostic notice explaining that buttons are currently in Legacy Text mode for this agent (showing quick `.buttonmode on` hint for owners) plus the fallback text output, instead of sending blocked `<biz>` payloads (keep `.btntest legacy` / explicit probe diagnostics testable).
   - Verify `hybrid` mode cleans up previous probe menus cleanly on repeated taps!

3. #### [MODIFY] [momotalk.ts](../../../Hoshino-Backend/src/commands/bluearchive/momotalk.ts)
   - Wrap the opening dialogue prompt (`choices[0..2]`) through `sendCommandMenu()` with `flowKey: "momotalk"`:
     - **Interactive ON**: If `cardBuf` / `imgBuf` is available, attach `{ image: buf }` as `interactive.header` + `nativeFlow` `quick_reply` buttons for choices `[1]`, `[2]`, `[3]` (`id: "${p}momo 1"`, `"${p}momo 2"`, `"${p}momo 3"` — truncated cleanly to WhatsApp button label limits while preserving full option text in `body`).
     - **Legacy OFF / Fallback**: Sends the exact existing `{ image: buf, caption: promptText }` (or text `promptText`) transparently.

4. #### [MODIFY] [gacha.ts](../../../Hoshino-Backend/src/commands/bluearchive/gacha.ts) & [raid.ts](../../../Hoshino-Backend/src/commands/bluearchive/raid.ts)
   - Keep pulled 3★ artwork / raid result cards **non-replaced** (`trackPanel: false` or separate permanent reply), while routing interactive menus (insufficient Pyroxenes helper, Raid difficulty picker `raid` without args -> `Normal`..`Insane` list/buttons, post-pull/hub navigation prompts) through `sendCommandMenu()` with `flowKey: "gacha_nav"` / `"raid_menu"` and 1:1 legacy text equivalents.

---

### 5. Frontend Per-Agent Toggles (`Hoshino-Frontend`)

#### [MODIFY] [types.ts](../../../Hoshino-Frontend/src/types.ts)
Extend `AgentGeneralSettings`:
```ts
export interface AgentGeneralSettings {
	prefix: string
	welcomeMessage?: string | null
	goodbyeMessage?: string | null
	autoRead: boolean
	typingIndicator: boolean
	interactiveButtonsEnabled?: boolean
	panelUpdateMode?: "hybrid" | "new"
	cooldownEnabled?: boolean
	...
}
```

#### [MODIFY] [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx)
1. Extend `DEFAULT_GENERAL_SETTINGS` with `interactiveButtonsEnabled: true` and `panelUpdateMode: "hybrid"`.
2. Add two tactical switch rows inside **Behavior Preferences** (`tactical-switch` following existing Pink Sharp Parallelogram System tokens):
   - **Interactive Button Menus** (`settings.interactiveButtonsEnabled ?? true`) — explains ON (send interactive buttons/lists with automatic Legacy fallback on delivery error) vs OFF (force classic Legacy text commands).
   - **Panel Edit / Replace Mode** (`(settings.panelUpdateMode ?? "hybrid") === "hybrid"`) — explains `ON` = Hybrid Anti-Clutter Mode (in-place `edit` in Legacy text within 15m + auto-delete previous bot button menu on navigation) vs `OFF` = Standard New Messages.

---

## 🛡️ Edge Cases & Guardrails

1. **Quoted Context on Button Taps**: Remember some WhatsApp clients attach `contextInfo.stanzaId` on interactive replies, while others omit it; `commandMenuPanel.ts` MUST track panels primarily by `(agentId, chatJid, flowKey, senderJid)` AND also index `quotedId` as an accelerator, so old button panels still get cleaned up cleanly.
2. **Group Safety (`scope: "user"`)**: In group chats, User A browsing `.help` or `.momotalk` MUST NEVER accidentally delete or overwrite User B's active menu message. Default `scope: "user"` isolates panel replacement/editing per sender unless explicitly set to `"chat"`.
3. **15-Minute WhatsApp Edit Window & Failed Edits**: Only attempt `{ text, edit: prev.key }` when `Date.now() - prev.createdAt < 14 * 60 * 1000` and `!prev.isInteractive`. Always catch rejected edits and fall back cleanly to `ctx.reply(legacyText)` without throwing.
4. **Infinite Loop & Fallback Safety**: If `interactivePayload` fails and triggers `legacyContent` fallback, track `sent` with `isInteractive: false` so subsequent updates in the same session do not attempt invalid mixed interactive-to-text edits.
5. **100% Backward Compatibility for Existing Mock Tests**: Existing unit tests constructing partial `CommandContext` objects will not break because interaction mode lookup reads via `agentRepository` (cached) inside `sendCommandMenu(ctx, spec)` rather than requiring new mandatory methods on `CommandContext`.

---

## 🧪 Verification Plan

### 1. Automated Backend Checks (`cd Hoshino-Backend`)
- `bun run typecheck` (`0` TypeScript errors)
- `bunx biome lint .` (`0` errors/warnings across formatted TS files)
- `bun test` — add unit tests in `tests/commandMenuPanel.test.ts` covering:
  - Toggle ON -> interactive send succeeds (`interactive`)
  - Toggle ON -> interactive send throws -> automatic fallback to `legacyContent` (`legacy_fallback`)
  - Toggle OFF -> sends `legacyContent` immediately (`legacy_setting`)
  - `hybrid` mode + Legacy text (`< 14m`) -> edits existing panel in-place (`edited`)
  - `hybrid` mode + Legacy text (`>= 14m` or edit fails) -> falls back safely to sending new message (`sent`)
  - `hybrid` mode + Interactive buttons -> sends replacement first, deletes old panel after (`replaced`)
  - `new` mode -> leaves prior panels untouched (`sent`)
  - `.buttonmode` command parsing (`on`, `off`, `legacy`, `hybrid`, `edit`, `new`, `reset`)

### 2. Automated Frontend Checks (`cd Hoshino-Frontend`)
- `bun run typecheck` (`0` errors)
- `bun run lint` (`0` Oxlint errors/warnings)
- `bun run build` (`vite build` succeeds cleanly)

### 3. Documentation & Index Synchronization
- Update 1:1 `docs/` notes (`db.md`, `agent.repository.md`, `agents.md`, `help.md`, `btntest.md`, `momotalk.md`, `gacha.md`, `raid.md`, `GeneralSettingsTab.md`), add `docs/Hoshino-Backend/modules/baileys/utils/commandMenuPanel.md` and `docs/Hoshino-Backend/commands/owner/buttonmode.md`, update MOCs & `docs/file_registry/`.
- Transition `TASK-034` -> `in-progress/` -> `solved/`.
- Run `bun run .agents/skills/code-search/scripts/search-code.ts --sync` and `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit` (`0` broken links).

### 4. Manual Runtime Smoke Checklist (Post-Implementation)
- Toggle `Interactive Button Menus` OFF in Web Console General Settings -> trigger `.help` and `.momotalk hoshino` in WhatsApp -> confirm classic Legacy text replies appear and subsequent `.help <cmd>` edits in-place in Legacy Hybrid mode.
- Run `.buttonmode on` and `.buttonmode hybrid` as Bot Owner in WhatsApp -> verify Web Console reflects updated ON state on reload, then tap `.help` categories & `.btntest quick` callbacks -> confirm previous bot panel is deleted cleanly without piling up.

---

## ✅ Execution & Verification Summary (`2026-12-09`)
- **Backend (`Hoshino-Backend/`)**: `bun run typecheck` (`0` errors), `bunx biome lint .` (`173` files, `0` errors/warnings), and `bun test` (`81 pass`, `0` fail, `592 expect()` across `14` files, including new [commandMenuPanel.test.ts](../../../Hoshino-Backend/tests/commandMenuPanel.test.ts)).
- **Frontend (`Hoshino-Frontend/`)**: `bun run typecheck` (`0` errors), `bun run lint` (`0` warnings/errors across `86` files), and `bun run build` (`vite build`, `2295` modules).
- **Implemented Modules**:
  - `public.agents` columns (`interactive_buttons_enabled`, `panel_update_mode`), [agent.repository.ts](../../../Hoshino-Backend/src/repositories/agent.repository.ts), and `/api/agents/:id/settings` in [agents.ts](../../../Hoshino-Backend/src/routes/agents.ts).
  - Centralized helper [commandMenuPanel.ts](../../../Hoshino-Backend/src/modules/baileys/utils/commandMenuPanel.ts) and owner command [buttonmode.ts](../../../Hoshino-Backend/src/commands/owner/buttonmode.ts).
  - Primary interactive/menu migrations across [help.ts](../../../Hoshino-Backend/src/commands/utility/help.ts), [btntest.ts](../../../Hoshino-Backend/src/commands/utility/btntest.ts), [momotalk.ts](../../../Hoshino-Backend/src/commands/bluearchive/momotalk.ts), [gacha.ts](../../../Hoshino-Backend/src/commands/bluearchive/gacha.ts), and [raid.ts](../../../Hoshino-Backend/src/commands/bluearchive/raid.ts).
  - Frontend per-agent toggles in [GeneralSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GeneralSettingsTab.tsx) and [types.ts](../../../Hoshino-Frontend/src/types.ts).
