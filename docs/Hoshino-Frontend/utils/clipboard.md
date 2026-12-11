---
tags: [memory, frontend, utils, clipboard]
aliases: [clipboard.ts, copyTextToClipboard]
updated: 2026-12-11
---

# `clipboard.ts`

> **Source Code**: [clipboard.ts](../../../Hoshino-Frontend/src/utils/clipboard.ts)
> **Directory MOC**: [[Hoshino-Frontend/utils/README|Utils MOC]]

## Role & Architectural Scope
Provides a cross-origin-safe clipboard writer supporting both HTTPS/`localhost` (`navigator.clipboard.writeText`) and non-secure HTTP LAN origins (`http://<LAN-IP>:3041`) where browsers leave `navigator.clipboard` undefined.

## Functions

### `copyTextToClipboard(text: string): Promise<boolean>`
1. Checks `window.isSecureContext !== false && typeof navigator.clipboard?.writeText === "function"` and attempts `await navigator.clipboard.writeText(text)`; catches any permission rejection and falls through cleanly.
2. On plain HTTP LAN origins (`!window.isSecureContext`), runs `copyViaLegacySelection()` synchronously inside the user click activation stack using a temporary `readonly`, viewport-anchored `1px × 1px` transparent `<textarea>` (`user-select: text`), preserving and restoring active DOM focus (`activeElement`) and `window.getSelection()` ranges around `document.execCommand("copy")`.
3. Returns `true` if either copy strategy succeeds and `false` otherwise without throwing.

## Consumers
- [[Hoshino-Frontend/components/modals/PairingCodeGuide|PairingCodeGuide.tsx]]
- [[Hoshino-Frontend/components/analytics/AnalyticsSdkTab|AnalyticsSdkTab.tsx]]
- [[Hoshino-Frontend/components/modals/CrashlyticsModal|CrashlyticsModal.tsx]]
