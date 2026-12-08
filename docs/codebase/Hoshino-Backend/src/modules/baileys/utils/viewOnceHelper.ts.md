---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts`

**Source**: [viewOnceHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 226
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `UnwrappedViewOnceMedia` | `interface` | [L5-L11](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L5-L11) | `export interface UnwrappedViewOnceMedia {` |
| `RevealViewOnceOptions` | `interface` | [L13-L24](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L13-L24) | `export interface RevealViewOnceOptions {` |
| `unwrapViewOnceContainer` | `function` | [L29-L80](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L29-L80) | Unwraps ephemeral and ViewOnce containers from a WhatsApp message payload. |
| `revealViewOnceMedia` | `function` | [L86-L225](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L86-L225) | Downloads and re-sends unwrapped ViewOnce media (image, video, or audio). Returns true if media was revealed and forwarded, false if message is not eligible. |
