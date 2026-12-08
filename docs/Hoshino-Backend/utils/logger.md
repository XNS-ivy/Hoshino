---
tags: [memory, backend, utils, logger, telemetry]
aliases: [Logger, logger, getCallerLocation, formatBytes]
updated: 2026-12-08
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
- **`redactSensitiveText(text: string): string`**: Masks API keys (`?key=...`, `AIza...`) and `Bearer` tokens before console, file log, or Crashlytics emission.
- **`cleanLoggerStackFrames(stack?: string): string | undefined`**: Strips internal `logger.ts` stack frames so Crashlytics top-frame fingerprinting targets the actual caller line.
- **`inferSemanticErrorName(messageText: string, source?: string): string`**: Classifies string-logged or generic errors into descriptive error titles (`SignalSessionError`, `AppStateSyncError`, `CommandTimeoutError`, `MediaDecryptionError`, `MediaConversionError`, `DownloaderError`, `AIServiceError`, `DatabaseError`, `WhatsAppSocketError`, `CommandExecutionError`, `RouteHandlerError`, etc.) rather than `"LoggedError"`. Recognizes explicit Signal classes (`MessageCounterError`, `SessionError`, `PreKeyError`, `UntrustedIdentityKeyError`) and preserves `MediaDecryptionError` for media/viewonce flows.
- **`getCallerLocation(): string`**: Walks `new Error().stack` skipping `logger.ts`/`node_modules`/`node:internal`/`bun:main` frames, extracting `relativePath:lineNumber` (normalizing `file://` URLs and Windows `\` separators).

### `Logger` Singleton Methods
- **`setCrashHook(cb)` / `setBreadcrumbHook(cb)`**: Registers non-blocking Crashlytics callbacks invoked inside `log()`. Skips recursion whenever `source.includes("crashlytics")`.
- **`log(source, message, level?, extraError?)`**:
  1. Resolves string, pretty object JSON, or `Error` and redacts sensitive secrets via `redactSensitiveText()`.
  2. Prints ANSI-colored header & multi-line indented body via `originalConsole.log`.
  3. Appends JSON line to rotating daily stream (`./${LOGS_FOLDER_NAME ?? "logs"}/YYYY-MM-DD.log`).
  4. Emits redacted breadcrumb payload and triggers `crashHook` with semantic `errorName` (`inferSemanticErrorName` / explicit `Error.name`), cleaned caller stack (`cleanLoggerStackFrames`), and `extraError` context.
- **Level Shorthands**: `info()`, `warn()`, `error(msg)` / `error(source, msg, err?)`, `system()`, `debug()`.
- **`getActiveLogDirs(): string[]`**: Returns `[this.logDir]` plus `../${LOGS_FOLDER_NAME ?? "logs"}` if that parent folder exists.
- **`getLogStats(): LogStats`**: Scans all `.log` files across active log directories, aggregates `totalSizeBytes`, extracts `YYYY-MM-DD` date metadata, marks today's/current stream file (`isCurrent`), and sorts newest first.
- **`flushLogs(options: { retentionDays?: number; flushAll?: boolean } = {}): FlushLogsResult`**:
  - Default `retentionDays = 7`. Deletes non-current files older than `retentionDays`.
  - With `flushAll: true`: deletes non-current files and safely truncates today's active log file (`logStream.end()` -> `fs.truncateSync(filePath, 0)` -> `rotateStream(todayKey)`), preventing Windows file-lock crashes.
- **`async closeStream(): Promise<void>`**: Logs `"Shutting down — flushing log stream"` and awaits `this.logStream.end(...)` cleanly for coordinated shutdown from [[Hoshino-Backend/index|src/index.ts]].
- **`private registerGlobalHandlers(): void`**:
  - `process.on("uncaughtException")`: Logs `"fatal"` crash then exits cleanly after `200ms`.
  - `process.on("unhandledRejection")`: Downgrades expected Baileys background network events (`Connection Closed`, `Stream Errored`, `Connection Terminated`, `Cancelled`, `Timed Out`, `QR refs attempts ended`, `rate-overlimit`) to `"warn"`; logs unexpected rejections as `"error"`.
  - *(Shutdown hooks `SIGINT` / `SIGTERM` moved to [[Hoshino-Backend/index|src/index.ts]] so sockets and `PostgresAuth` flush before `logger.closeStream()` and `process.exit(0)`.)*
