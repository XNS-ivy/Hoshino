---
tags: [memory, backend, commands, utility, interactive, buttons]
aliases: [btntest command, testbutton, testbtn, buttontest]
updated: 2026-12-09
---

# 🧪 `btntest` (`btntest.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/btntest.ts](../../../../Hoshino-Backend/src/commands/utility/btntest.ts)

- **Triggers**: `btntest`, `testbutton`, `testbtn`, `buttontest`
- **Category**: `utility`
- **Access**: `user` · **Execution Timeout**: `45000ms`
- **Usage**: `btntest`, `btntest quick`, `btntest cta`, `btntest list`, `btntest singleselect`, `btntest legacy`, `btntest carousel`, `btntest all`

---

## 🎯 Behavior & Purpose
Diagnostic and compatibility probe preparing Hoshino for full interactive button commands using `baileys@7.2.0` `<biz>` interactive messaging and `getInteractiveResponse()` callback routing, routed through [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|sendCommandMenu]] (`flowKey: "btntest"`) so single-variant probes respect per-agent Legacy mode toggle, automatic fallback, and Hybrid panel replacement (while `btntest all` keeps `trackPanel: false` so all 4 suite probes display together):
- **`quick` (default)**: Sends `interactive.nativeFlow` `quick_reply` buttons invoking prefixed callback commands (`.btntest ack quick_alpha`, `.ping`, `.btntest help`).
- **`cta`**: Sends up to 3 `nativeFlow` CTA actions (`cta_url`, `cta_copy`, `cta_call`).
- **`list`**: Sends classic `listMessage` sections/rows routing `listResponseMessage` selections.
- **`singleselect`**: Sends `nativeFlow` `single_select` sheet rows (`interactiveResponseMessage`).
- **`legacy`**: Sends classic `replyButtons` (`buttonsMessage`).
- **`carousel`**: Generates two in-memory `640x320` PNG card headers via `sharp` (zero network fetches) and sends a 2-card `interactive.carousel`.
- **`all`**: Dispatches `quick`, `cta`, `list`, and `legacy` sequentially with 350ms pacing.
- **`ack <tag>`**: Executed automatically when test buttons are clicked; reads `ctx.interactiveResponse` via `formatInteractiveAckCard()` and echoes `type`, `id`, label, `quotedId`, `carouselCardIndex`, or `name`.

---

## 📦 Exported Helpers
- `parseButtonTestVariant(rawArg?: string): ButtonTestVariant`
- `formatInteractiveAckCard(params: { tag: string; prefix: string; interactiveResponse?: InteractiveResponse }): string`
