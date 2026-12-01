---
tags: [memory, backend, utils, logger, telemetry]
aliases: [Logger, logger, getCallerLocation, formatBytes]
updated: 2026-12-01
---

# 📋 Global Logger & Log Retention (`logger.ts`)

**Source Code**: [Hoshino-Backend/src/utils/logger.ts](../../../Hoshino-Backend/src/utils/logger.ts)

> [!NOTE]
> Singleton logging utility providing caller-location stack inspection, ANSI-formatted console output, daily rotating JSON-lines `.log` files, global `console.log` augmentation, Crashlytics breadcrumb/error hooks, and safe log storage inspection/flushing. Also assigned to `globalThis.logger`.

---

## 🔗 Dependencies
- **External**: `node:fs`, `node:path`
- **Hook Consumers**: [[Hoshino-Backend/index|src/index.ts]] -> [[Hoshino-Backend/services/crashlytics|CrashlyticsService]], [[Hoshino-Backend/services/databaseMaintenance|DatabaseMaintenanceService]], [[Hoshino-Backend/repositories/database.repository|DatabaseRepository]]

---

## 📦 Exports & Interfaces

- **`LogLevel`**: `"info" | "warn" | "error" | "system" | "debug"`
- **`LogEntry`**: `{ timestamp: string; level: LogLevel; source: string; message: string | object }`
- **`LoggerCrashPayload`**: `{ severity: "fatal" | "error" | "warning"; errorName: string; message: string; stack?: string; source: string }`
- **`LoggerBreadcrumbPayload`**: `{ timestamp: string; level: LogLevel; source: string; message: string }`
- **`LogFileInfo`**: `{ filename: string; filePath: string; date: string; sizeBytes: number; size: string; modifiedAt: string; isCurrent: boolean }`
- **`LogStats`**: `{ totalFiles: number; totalSizeBytes: number; totalSize: string; logDirs: string[]; files: LogFileInfo[] }`
- **`FlushLogsResult`**: `{ deletedFiles: number; freedBytes: number; freedSize: string; remainingFiles: number }`
- **`originalConsole`**: Preserved native `{ log, error, warn, info }` references before overriding `console.log`.
- **`logger`**: Singleton `Logger.getInstance()` bound onto `globalThis.logger`.

---

## 🔧 Functions & Class Methods

### Free Functions
- **`formatBytes(bytes: number): string`**: Formats byte counts (`B`, `KB`, `MB`, `GB`, `TB`) to 2 decimal places (`"0 B"` for zero).
- **`getCallerLocation(): string`**: Walks `new Error().stack` skipping `logger.ts`/`node_modules`/`node:internal`/`bun:main` frames, extracting `relativePath:lineNumber` (normalizing `file://` URLs and Windows `\` separators).

### `Logger` Singleton Methods
- **`setCrashHook(cb)` / `setBreadcrumbHook(cb)`**: Registers non-blocking Crashlytics callbacks invoked inside `log()`. Skips recursion whenever `source.includes("crashlytics")`.
- **`log(message, level?)` / `log(source, message, level?)`**:
  1. Resolves string, pretty object JSON, or `Error` (`message + stack`).
  2. Prints ANSI-colored header & multi-line indented body via `originalConsole.log`.
  3. Appends JSON line to rotating daily stream (`./${LOGS_FOLDER_NAME ?? "logs"}/YYYY-MM-DD.log`).
  4. Emits breadcrumb payload and triggers `crashHook` for `level === "error"` (marking `process/uncaughtException` as `"fatal"`).
- **Level Shorthands**: `info()`, `warn()`, `error()`, `system()`, `debug()` (each supporting both `(msg)` and `(source, msg)` overloads).
- **`getActiveLogDirs(): string[]`**: Returns `[this.logDir]` plus `../${LOGS_FOLDER_NAME ?? "logs"}` if that parent folder exists.
- **`getLogStats(): LogStats`**: Scans all `.log` files across active log directories, aggregates `totalSizeBytes`, extracts `YYYY-MM-DD` date metadata, marks today's/current stream file (`isCurrent`), and sorts newest first.
- **`flushLogs(options: { retentionDays?: number; flushAll?: boolean } = {}): FlushLogsResult`**:
  - Default `retentionDays = 7`. Deletes non-current files older than `retentionDays`.
  - With `flushAll: true`: deletes non-current files and safely truncates today's active log file (`logStream.end()` -> `fs.truncateSync(filePath, 0)` -> `rotateStream(todayKey)`), preventing Windows file-lock crashes.
- **`private registerGlobalHandlers(): void`**:
  - `process.on("uncaughtException")`: Logs `"fatal"` crash then exits cleanly after `200ms`.
  - `process.on("unhandledRejection")`: Downgrades expected Baileys background network events (`Connection Closed`, `Stream Errored`, `Connection Terminated`, `Cancelled`, `Timed Out`, `QR refs attempts ended`, `rate-overlimit`) to `"warn"`; logs unexpected rejections as `"error"`.
  - `SIGINT` / `SIGTERM`: Flushes `this.logStream` before exiting `0`.
