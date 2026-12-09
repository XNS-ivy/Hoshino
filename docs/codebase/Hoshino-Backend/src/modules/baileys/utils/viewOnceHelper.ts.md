---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts`

**Source**: [viewOnceHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 431
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `UnwrappedViewOnceMedia` | `interface` | [L10-L18](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L10-L18) | `export interface UnwrappedViewOnceMedia {` |
| `RevealViewOnceOptions` | `interface` | [L20-L31](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L20-L31) | `export interface RevealViewOnceOptions {` |
| `isExpectedUnavailableViewOnceError` | `function` | [L57-L77](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L57-L77) | Identifies expected WhatsApp server-side ViewOnce media absence, privacy-block ('view_once_unavailable_fanout'), or CDN expiry errors so commands can warn gracefully without polluting Crashlytics error KPIs. |
| `hasValidMediaKey` | `function` | [L82-L102](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L82-L102) | Checks whether a WhatsApp mediaKey field contains usable non-empty cryptographic bytes. |
| `unwrapViewOnceContainer` | `function` | [L108-L171](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L108-L171) | Unwraps nested ephemeral, deviceSent, associatedChild, groupStatus, and ViewOnce containers (up to 6 wrapper layers) from a WhatsApp message payload. |
| `selectBestViewOnceCandidate` | `function` | [L178-L182](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L178-L182) | Selects the richest downloadable ViewOnce payload between the quoted context and cached messageStore. Newer WhatsApp clients often strip 'url', 'directPath', or 'mediaKey' from 'contextInfo.quotedMessage' while the full 'WAMessage' may already exist in RAM 'me |
| `resolveMediaTargetKind` | `function` | [L219-L222](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L219-L222) | `function resolveMediaTargetKind(unwrapped: UnwrappedViewOnceMedia): {` |
| `revealViewOnceMedia` | `function` | [L242-L430](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/viewOnceHelper.ts#L242-L430) | Downloads and re-sends unwrapped ViewOnce media (image, video, PTV video note, audio, or document). Returns true if media was revealed and forwarded, false if message is not eligible. |
