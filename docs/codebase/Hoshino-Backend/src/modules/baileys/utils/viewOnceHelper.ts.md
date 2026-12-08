---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts`

**Source**: [viewOnceHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 247
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `UnwrappedViewOnceMedia` | `interface` | [L5-L11](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L5-L11) | `export interface UnwrappedViewOnceMedia {` |
| `RevealViewOnceOptions` | `interface` | [L13-L24](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L13-L24) | `export interface RevealViewOnceOptions {` |
| `isExpectedUnavailableViewOnceError` | `function` | [L31-L45](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L31-L45) | Identifies expected WhatsApp server-side ViewOnce media absence/expiry errors (stripped 'url'/'directPath', expired CDN stream, HTTP 404/410) so commands can warn gracefully without polluting Crashlytics error KPIs. |
| `unwrapViewOnceContainer` | `function` | [L50-L101](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L50-L101) | Unwraps ephemeral and ViewOnce containers from a WhatsApp message payload. |
| `revealViewOnceMedia` | `function` | [L107-L246](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L107-L246) | Downloads and re-sends unwrapped ViewOnce media (image, video, or audio). Returns true if media was revealed and forwarded, false if message is not eligible. |
