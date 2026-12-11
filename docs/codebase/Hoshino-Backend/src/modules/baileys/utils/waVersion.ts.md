---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/modules/baileys/utils/waVersion.ts`

**Source**: [waVersion.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 200
- **Symbols**: 8

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `WAVersionTuple` | `type` | [L5-L13](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L5-L13) | `export type WAVersionTuple = [number, number, number]` |
| `isValidVersionTuple` | `function` | [L19-L25](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L19-L25) | `function isValidVersionTuple(v: unknown): v is WAVersionTuple {` |
| `compareVersions` | `function` | [L27-L33](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L27-L33) | `function compareVersions(a: WAVersionTuple, b: WAVersionTuple): number {` |
| `invalidateWaVersionCache` | `function` | [L38-L41](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L38-L41) | Clears the in-memory WA Web version cache so the next connection fetches live sources. |
| `loadLastKnownGoodVersion` | `function` | [L46-L61](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L46-L61) | Loads the last-known-good WhatsApp Web version persisted in PostgreSQL. |
| `persistVerifiedWaVersion` | `function` | [L66-L90](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L66-L90) | Persists a verified working WhatsApp Web version in PostgreSQL as last-known-good fallback. |
| `fetchWaWebVersionFromHtml` | `function` | [L95-L108](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L95-L108) | Secondary live fallback: extracts 'client_revision' directly from https://web.whatsapp.com/ HTML. |
| `resolveWaWebVersion` | `function` | [L119-L199](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/waVersion.ts#L119-L199) | Automatically resolves the latest WhatsApp Web protocol version using a multi-source cascade: 1. Live 'https://web.whatsapp.com/sw.js' via 'fetchLatestWaWebVersion' 2. Live 'https://web.whatsapp.com/' HTML 'client_revision' 3. Highest of GitHub 'fetchLatestBai |
