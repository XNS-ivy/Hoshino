---
id: TASK-033
status: solved
tags: [task, solved, backend, baileys, interactive, buttons]
aliases: [TASK-033, Interactive Button Test Command and Dispatch Readiness]
created: 2026-12-09
updated: 2026-12-09
---

# ✅ `TASK-033`: Interactive Button Dispatch Readiness & `.btntest` Command

> **Status**: ✅ Solved (Awaiting Live WhatsApp Button Rendering & Tap Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

> [!NOTE]
> Prepares Hoshino's command dispatch pipeline (`commandLoader.ts`, `contextBuilder.ts`, `messageParser.ts`, `interactiveMessages.ts`) to receive WhatsApp interactive button taps cleanly using `baileys@7.2.0`'s `<biz>` interactive messaging and `getInteractiveResponse()`, and adds `.btntest` ([btntest.ts](../../../Hoshino-Backend/src/commands/utility/btntest.ts)) so all button variants (`nativeFlow` quick replies, CTAs, `list`, `single_select`, `replyButtons`, and `carousel`) can be tested live across WhatsApp Web, Android, and iOS.

---

## 🎯 Objective & Scope

1. Add `interactiveResponse?: InteractiveResponse` to `CommandContext` ([command.ts](../../../Hoshino-Backend/src/types/command.ts)) and resolve it inside [contextBuilder.ts](../../../Hoshino-Backend/src/services/contextBuilder.ts), updating `detectMessageType()` to treat button/list/template/native-flow replies as `"text"` for `textOnly` / `allowedMediaTypes` command gates.
2. Add `extractInteractiveCommandInput()` in [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts) backed by Baileys `getInteractiveResponse()` and route prefixed button IDs cleanly inside [commandLoader.ts](../../../Hoshino-Backend/src/services/commandLoader.ts) without exposing passive group moderation to spurious button payloads.
3. Update [messageParser.ts](../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts) (`parseIncomingMessage` and `parseOutgoingContent`) so interactive menus and button tap replies serialize cleanly in PostgreSQL and Web Console.
4. Implement dedicated command [btntest.ts](../../../Hoshino-Backend/src/commands/utility/btntest.ts) (`btntest`, `testbutton`, `testbtn`, `buttontest`) covering `quick`, `cta`, `list`, `singleselect`, `legacy`, `carousel` (in-memory PNG via `sharp`), `all`, `ack`, and `help` variants.
5. Add unit tests in [interactiveMessages.test.ts](../../../Hoshino-Backend/tests/interactiveMessages.test.ts), run Backend verification gates, and synchronize `docs/`.

---

## ✅ Verification Summary (`2026-12-09`)
- **Backend (`Hoshino-Backend/`)**: `bun run typecheck` (`0` errors), `bunx biome lint .` (`170` files, `0` errors/warnings), and `bun test` (`73 pass`, `0` fail, `535 expect()`).
- **Ready for Full Command Buttons**: `commandLoader.ts` now dispatches prefixed button IDs cleanly via `extractInteractiveCommandInput()` (`getInteractiveResponse()`), `detectMessageType()` treats interactive replies as `"text"`, `ctx.interactiveResponse` exposes full reply metadata (`type`, `id`, `text`/`title`, `quotedId`, `carouselCardIndex`, `params`), and `messageParser.ts` serializes both interactive menus and tap replies into PostgreSQL cleanly.
