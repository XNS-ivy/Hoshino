---
tags: [memory, backend, baileys, utils, logger, telemetry]
aliases: [BaileysLogger, createBaileysLogger, forwardBaileysPinoRecord]
updated: 2026-12-08
---

# 📝 Baileys Logger Bridge (`baileysLogger.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/baileysLogger.ts)

> [!NOTE]
> Bridges Baileys internal Pino `warn` and `error` events (`MessageCounterError`, `Bad MAC`, `Invalid patch mac`, `Buffer timeout reached`, sync/decrypt errors) into Hoshino's operational [[Hoshino-Backend/utils/logger|logger]] and Crashlytics pipeline instead of dropping diagnostics silently.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/logger|logger (`utils/logger.ts`)]]
- **External**: `node:stream` (`Writable`), `pino` (`P`, `Logger`)

---

## 📦 Interfaces & Exports

- `BaileysLogSink`: Logger injection interface `{ log(source, message, level?, extraError?) }` enabling isolated unit tests without writing to console/files.
- `forwardBaileysPinoRecord(agentId, record, sink?)`: Parses one Baileys Pino JSON object (`class`, `msg`, `err`/`error`, scalar/key context fields), reconstructs `Error` metadata (`type`, `message`, `stack`), downgrades benign stream-closure messages (`Connection Closed`, `Connection Terminated`, `not connected`, `Stream Errored (restart required)`) from `"error"` to `"warn"`, and dispatches to `/modules/baileys/<class>`.
- `createBaileysLogger(agentId, sink?, level?)`: Creates a real `pino.Logger` writing NDJSON lines into a buffered `Writable` stream (`BAILEYS_LOG_LEVEL` override, default `"warn"`) attributed to `[${agentId}]`.
