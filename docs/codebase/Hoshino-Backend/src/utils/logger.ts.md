---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/utils/logger.ts`

**Source**: [logger.ts](../../../../../Hoshino-Backend/src/utils/logger.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 826
- **Symbols**: 31

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `LogLevel` | `type` | [L7-L14](../../../../../Hoshino-Backend/src/utils/logger.ts#L7-L14) | ─── Types ──────────────────────────────────────────────────────────────────── |
| `LogEntry` | `interface` | [L9-L14](../../../../../Hoshino-Backend/src/utils/logger.ts#L9-L14) | `export interface LogEntry {` |
| `LoggerCrashPayload` | `interface` | [L16-L22](../../../../../Hoshino-Backend/src/utils/logger.ts#L16-L22) | `export interface LoggerCrashPayload {` |
| `LoggerBreadcrumbPayload` | `interface` | [L24-L29](../../../../../Hoshino-Backend/src/utils/logger.ts#L24-L29) | `export interface LoggerBreadcrumbPayload {` |
| `LogFileInfo` | `interface` | [L31-L39](../../../../../Hoshino-Backend/src/utils/logger.ts#L31-L39) | `export interface LogFileInfo {` |
| `LogStats` | `interface` | [L41-L47](../../../../../Hoshino-Backend/src/utils/logger.ts#L41-L47) | `export interface LogStats {` |
| `FlushLogsResult` | `interface` | [L49-L54](../../../../../Hoshino-Backend/src/utils/logger.ts#L49-L54) | `export interface FlushLogsResult {` |
| `formatBytes` | `function` | [L56-L62](../../../../../Hoshino-Backend/src/utils/logger.ts#L56-L62) | `export function formatBytes(bytes: number): string {` |
| `redactSensitiveText` | `function` | [L70-L79](../../../../../Hoshino-Backend/src/utils/logger.ts#L70-L79) | Redacts API keys, bearer tokens, and secret query parameters from log and telemetry strings. |
| `cleanLoggerStackFrames` | `function` | [L86-L95](../../../../../Hoshino-Backend/src/utils/logger.ts#L86-L95) | Removes internal logger frames from synthetic stacks so Crashlytics groups by caller line. |
| `inferSemanticErrorName` | `function` | [L100-L200](../../../../../Hoshino-Backend/src/utils/logger.ts#L100-L200) | Infers a descriptive semantic error title from message context and source path. |
| `originalConsole` | `export` | [L226-L231](../../../../../Hoshino-Backend/src/utils/logger.ts#L226-L231) | ─── Original Console Functions ──────────────────────────────────────────────── |
| `getCallerLocation` | `function` | [L236-L270](../../../../../Hoshino-Backend/src/utils/logger.ts#L236-L270) | Automatically extracts the caller's relative file path and line number from the stack trace. |
| `Logger` | `class` | [L284-L815](../../../../../Hoshino-Backend/src/utils/logger.ts#L284-L815) | ─── Logger Class ───────────────────────────────────────────────────────────── |
| `Logger.constructor` | `method` | [L293-L300](../../../../../Hoshino-Backend/src/utils/logger.ts#L293-L300) | `private constructor() {` |
| `Logger.setCrashHook` | `method` | [L302-L304](../../../../../Hoshino-Backend/src/utils/logger.ts#L302-L304) | `public setCrashHook(cb: (payload: LoggerCrashPayload) => void): void {` |
| `Logger.setBreadcrumbHook` | `method` | [L306-L308](../../../../../Hoshino-Backend/src/utils/logger.ts#L306-L308) | `public setBreadcrumbHook(cb: (crumb: LoggerBreadcrumbPayload) => void): void {` |
| `Logger.getInstance` | `method` | [L310-L315](../../../../../Hoshino-Backend/src/utils/logger.ts#L310-L315) | `static getInstance(): Logger {` |
| `Logger.info` | `method` | [L439-L445](../../../../../Hoshino-Backend/src/utils/logger.ts#L439-L445) | `info(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.warn` | `method` | [L449-L455](../../../../../Hoshino-Backend/src/utils/logger.ts#L449-L455) | `warn(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.system` | `method` | [L473-L479](../../../../../Hoshino-Backend/src/utils/logger.ts#L473-L479) | `system(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.debug` | `method` | [L483-L489](../../../../../Hoshino-Backend/src/utils/logger.ts#L483-L489) | `debug(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.writeToFile` | `method` | [L546-L559](../../../../../Hoshino-Backend/src/utils/logger.ts#L546-L559) | `private writeToFile(dateKey: string, entry: LogEntry): void {` |
| `Logger.rotateStream` | `method` | [L561-L574](../../../../../Hoshino-Backend/src/utils/logger.ts#L561-L574) | `private rotateStream(dateKey: string): void {` |
| `Logger.ensureLogDir` | `method` | [L576-L580](../../../../../Hoshino-Backend/src/utils/logger.ts#L576-L580) | `private ensureLogDir(): void {` |
| `Logger.formatTimestamp` | `method` | [L582-L584](../../../../../Hoshino-Backend/src/utils/logger.ts#L582-L584) | `private formatTimestamp(date: Date): string {` |
| `Logger.formatDate` | `method` | [L586-L588](../../../../../Hoshino-Backend/src/utils/logger.ts#L586-L588) | `private formatDate(date: Date): string {` |
| `Logger.getActiveLogDirs` | `method` | [L593-L601](../../../../../Hoshino-Backend/src/utils/logger.ts#L593-L601) | Returns active log directories (both cwd/logs and workspace root logs if exists). |
| `Logger.getLogStats` | `method` | [L606-L663](../../../../../Hoshino-Backend/src/utils/logger.ts#L606-L663) | Scans log directories and returns comprehensive statistics and file inventory. |
| `Logger.registerGlobalHandlers` | `method` | [L762-L796](../../../../../Hoshino-Backend/src/utils/logger.ts#L762-L796) | ─── Global Error Handlers ───────────────────────────────────────────────── |
| `Logger.closeStream` | `method` | [L801-L814](../../../../../Hoshino-Backend/src/utils/logger.ts#L801-L814) | Flushes and closes the active file log stream gracefully on process exit. |
