---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/logger.ts`

**Source**: [logger.ts](../../../../../Hoshino-Backend/src/utils/logger.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 823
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
| `redactSensitiveText` | `function` | [L70-L78](../../../../../Hoshino-Backend/src/utils/logger.ts#L70-L78) | Redacts API keys, bearer tokens, and secret query parameters from log and telemetry strings. |
| `cleanLoggerStackFrames` | `function` | [L83-L92](../../../../../Hoshino-Backend/src/utils/logger.ts#L83-L92) | Removes internal logger frames from synthetic stacks so Crashlytics groups by caller line. |
| `inferSemanticErrorName` | `function` | [L97-L197](../../../../../Hoshino-Backend/src/utils/logger.ts#L97-L197) | Infers a descriptive semantic error title from message context and source path. |
| `originalConsole` | `export` | [L223-L228](../../../../../Hoshino-Backend/src/utils/logger.ts#L223-L228) | ─── Original Console Functions ──────────────────────────────────────────────── |
| `getCallerLocation` | `function` | [L233-L267](../../../../../Hoshino-Backend/src/utils/logger.ts#L233-L267) | Automatically extracts the caller's relative file path and line number from the stack trace. |
| `Logger` | `class` | [L281-L812](../../../../../Hoshino-Backend/src/utils/logger.ts#L281-L812) | ─── Logger Class ───────────────────────────────────────────────────────────── |
| `Logger.constructor` | `method` | [L290-L297](../../../../../Hoshino-Backend/src/utils/logger.ts#L290-L297) | `private constructor() {` |
| `Logger.setCrashHook` | `method` | [L299-L301](../../../../../Hoshino-Backend/src/utils/logger.ts#L299-L301) | `public setCrashHook(cb: (payload: LoggerCrashPayload) => void): void {` |
| `Logger.setBreadcrumbHook` | `method` | [L303-L305](../../../../../Hoshino-Backend/src/utils/logger.ts#L303-L305) | `public setBreadcrumbHook(cb: (crumb: LoggerBreadcrumbPayload) => void): void {` |
| `Logger.getInstance` | `method` | [L307-L312](../../../../../Hoshino-Backend/src/utils/logger.ts#L307-L312) | `static getInstance(): Logger {` |
| `Logger.info` | `method` | [L436-L442](../../../../../Hoshino-Backend/src/utils/logger.ts#L436-L442) | `info(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.warn` | `method` | [L446-L452](../../../../../Hoshino-Backend/src/utils/logger.ts#L446-L452) | `warn(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.system` | `method` | [L470-L476](../../../../../Hoshino-Backend/src/utils/logger.ts#L470-L476) | `system(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.debug` | `method` | [L480-L486](../../../../../Hoshino-Backend/src/utils/logger.ts#L480-L486) | `debug(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.writeToFile` | `method` | [L543-L556](../../../../../Hoshino-Backend/src/utils/logger.ts#L543-L556) | `private writeToFile(dateKey: string, entry: LogEntry): void {` |
| `Logger.rotateStream` | `method` | [L558-L571](../../../../../Hoshino-Backend/src/utils/logger.ts#L558-L571) | `private rotateStream(dateKey: string): void {` |
| `Logger.ensureLogDir` | `method` | [L573-L577](../../../../../Hoshino-Backend/src/utils/logger.ts#L573-L577) | `private ensureLogDir(): void {` |
| `Logger.formatTimestamp` | `method` | [L579-L581](../../../../../Hoshino-Backend/src/utils/logger.ts#L579-L581) | `private formatTimestamp(date: Date): string {` |
| `Logger.formatDate` | `method` | [L583-L585](../../../../../Hoshino-Backend/src/utils/logger.ts#L583-L585) | `private formatDate(date: Date): string {` |
| `Logger.getActiveLogDirs` | `method` | [L590-L598](../../../../../Hoshino-Backend/src/utils/logger.ts#L590-L598) | Returns active log directories (both cwd/logs and workspace root logs if exists). |
| `Logger.getLogStats` | `method` | [L603-L660](../../../../../Hoshino-Backend/src/utils/logger.ts#L603-L660) | Scans log directories and returns comprehensive statistics and file inventory. |
| `Logger.registerGlobalHandlers` | `method` | [L759-L793](../../../../../Hoshino-Backend/src/utils/logger.ts#L759-L793) | ─── Global Error Handlers ───────────────────────────────────────────────── |
| `Logger.closeStream` | `method` | [L798-L811](../../../../../Hoshino-Backend/src/utils/logger.ts#L798-L811) | Flushes and closes the active file log stream gracefully on process exit. |
