---
tags: [memory, backend, commands, owner, ui, buttons]
aliases: [buttonmode command, btnmode, uimode]
updated: 2026-12-09
---

# 🎛️ `buttonmode` (`buttonmode.ts`)

**Source Code**: [Hoshino-Backend/src/commands/owner/buttonmode.ts](../../../../Hoshino-Backend/src/commands/owner/buttonmode.ts)

- **Triggers**: `buttonmode`, `btnmode`, `uimode`
- **Category**: `owner` · **Access**: `owner` · **Flags**: `textOnly: true`
- **Usage**: `buttonmode`, `buttonmode on`, `buttonmode off`, `buttonmode legacy`, `buttonmode hybrid`, `buttonmode new`, `buttonmode reset`

---

## 🎯 Behavior & Purpose
Allows Bot Owners to inspect and update per-agent command UI & anti-clutter panel settings directly from WhatsApp (synchronized in real time with `public.agents` and Frontend [[Hoshino-Frontend/components/settings/GeneralSettingsTab|GeneralSettingsTab]]):
- `on` / `interactive` / `buttons`: Sets `interactiveButtonsEnabled: true` (with automatic Legacy text fallback on send failure).
- `off` / `legacy` / `text`: Forces classic plain-text Legacy commands (`interactiveButtonsEnabled: false`) even if `<biz>` button messages fail or stop rendering.
- `hybrid` / `edit` / `replace`: Sets `panelUpdateMode: "hybrid"` (edits plain-text menus in-place within 14 minutes in Legacy mode and deletes superseded bot interactive panels).
- `new` / `normal`: Sets `panelUpdateMode: "new"` (always appends new messages without editing or deleting).
- `reset`: Restores defaults (`interactiveButtonsEnabled: true`, `panelUpdateMode: "hybrid"`).

## 📦 Exported Helpers
- `parseButtonModeAction(rawArg?: string): ButtonModeMutation`
