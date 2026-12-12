---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts`

**Source**: [baileysLogger.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 198
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `BaileysLogSink` | `interface` | [L6-L13](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts#L6-L13) | `export interface BaileysLogSink {` |
| `extractErrorObject` | `function` | [L32-L73](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts#L32-L73) | `function extractErrorObject(` |
| `summarizeRecordContext` | `function` | [L75-L96](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts#L75-L96) | `function summarizeRecordContext(record: Record<string, unknown>): string {` |
| `forwardBaileysPinoRecord` | `function` | [L102-L141](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts#L102-L141) | Routes a single parsed Pino JSON record emitted by Baileys into Hoshino's operational logger and Crashlytics telemetry pipeline. |
| `createBaileysLogger` | `function` | [L148-L197](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts#L148-L197) | Creates a Pino-compatible logger for Baileys sockets that forwards 'warn' and 'error' events (decryption errors, buffer timeouts, patch failures) directly to Hoshino's logger and Crashlytics without console spam. |
