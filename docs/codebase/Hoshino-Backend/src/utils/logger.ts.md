---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/logger.ts`

**Source**: [logger.ts](../../../../../Hoshino-Backend/src/utils/logger.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 819
- **Symbols**: 31

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `LogLevel` | `type` | [L6-L13](../../../../../Hoshino-Backend/src/utils/logger.ts#L6-L13) | ─── Types ──────────────────────────────────────────────────────────────────── |
| `LogEntry` | `interface` | [L8-L13](../../../../../Hoshino-Backend/src/utils/logger.ts#L8-L13) | `export interface LogEntry {` |
| `LoggerCrashPayload` | `interface` | [L15-L21](../../../../../Hoshino-Backend/src/utils/logger.ts#L15-L21) | `export interface LoggerCrashPayload {` |
| `LoggerBreadcrumbPayload` | `interface` | [L23-L28](../../../../../Hoshino-Backend/src/utils/logger.ts#L23-L28) | `export interface LoggerBreadcrumbPayload {` |
| `LogFileInfo` | `interface` | [L30-L38](../../../../../Hoshino-Backend/src/utils/logger.ts#L30-L38) | `export interface LogFileInfo {` |
| `LogStats` | `interface` | [L40-L46](../../../../../Hoshino-Backend/src/utils/logger.ts#L40-L46) | `export interface LogStats {` |
| `FlushLogsResult` | `interface` | [L48-L53](../../../../../Hoshino-Backend/src/utils/logger.ts#L48-L53) | `export interface FlushLogsResult {` |
| `formatBytes` | `function` | [L55-L61](../../../../../Hoshino-Backend/src/utils/logger.ts#L55-L61) | `export function formatBytes(bytes: number): string {` |
| `redactSensitiveText` | `function` | [L69-L77](../../../../../Hoshino-Backend/src/utils/logger.ts#L69-L77) | Redacts API keys, bearer tokens, and secret query parameters from log and telemetry strings. |
| `cleanLoggerStackFrames` | `function` | [L82-L91](../../../../../Hoshino-Backend/src/utils/logger.ts#L82-L91) | Removes internal logger frames from synthetic stacks so Crashlytics groups by caller line. |
| `inferSemanticErrorName` | `function` | [L96-L196](../../../../../Hoshino-Backend/src/utils/logger.ts#L96-L196) | Infers a descriptive semantic error title from message context and source path. |
| `originalConsole` | `export` | [L222-L227](../../../../../Hoshino-Backend/src/utils/logger.ts#L222-L227) | ─── Original Console Functions ──────────────────────────────────────────────── |
| `getCallerLocation` | `function` | [L232-L266](../../../../../Hoshino-Backend/src/utils/logger.ts#L232-L266) | Automatically extracts the caller's relative file path and line number from the stack trace. |
| `Logger` | `class` | [L280-L808](../../../../../Hoshino-Backend/src/utils/logger.ts#L280-L808) | ─── Logger Class ───────────────────────────────────────────────────────────── |
| `Logger.constructor` | `method` | [L289-L293](../../../../../Hoshino-Backend/src/utils/logger.ts#L289-L293) | `private constructor() {` |
| `Logger.setCrashHook` | `method` | [L295-L297](../../../../../Hoshino-Backend/src/utils/logger.ts#L295-L297) | `public setCrashHook(cb: (payload: LoggerCrashPayload) => void): void {` |
| `Logger.setBreadcrumbHook` | `method` | [L299-L301](../../../../../Hoshino-Backend/src/utils/logger.ts#L299-L301) | `public setBreadcrumbHook(cb: (crumb: LoggerBreadcrumbPayload) => void): void {` |
| `Logger.getInstance` | `method` | [L303-L308](../../../../../Hoshino-Backend/src/utils/logger.ts#L303-L308) | `static getInstance(): Logger {` |
| `Logger.info` | `method` | [L432-L438](../../../../../Hoshino-Backend/src/utils/logger.ts#L432-L438) | `info(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.warn` | `method` | [L442-L448](../../../../../Hoshino-Backend/src/utils/logger.ts#L442-L448) | `warn(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.system` | `method` | [L466-L472](../../../../../Hoshino-Backend/src/utils/logger.ts#L466-L472) | `system(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.debug` | `method` | [L476-L482](../../../../../Hoshino-Backend/src/utils/logger.ts#L476-L482) | `debug(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.writeToFile` | `method` | [L539-L552](../../../../../Hoshino-Backend/src/utils/logger.ts#L539-L552) | `private writeToFile(dateKey: string, entry: LogEntry): void {` |
| `Logger.rotateStream` | `method` | [L554-L567](../../../../../Hoshino-Backend/src/utils/logger.ts#L554-L567) | `private rotateStream(dateKey: string): void {` |
| `Logger.ensureLogDir` | `method` | [L569-L573](../../../../../Hoshino-Backend/src/utils/logger.ts#L569-L573) | `private ensureLogDir(): void {` |
| `Logger.formatTimestamp` | `method` | [L575-L577](../../../../../Hoshino-Backend/src/utils/logger.ts#L575-L577) | `private formatTimestamp(date: Date): string {` |
| `Logger.formatDate` | `method` | [L579-L581](../../../../../Hoshino-Backend/src/utils/logger.ts#L579-L581) | `private formatDate(date: Date): string {` |
| `Logger.getActiveLogDirs` | `method` | [L586-L594](../../../../../Hoshino-Backend/src/utils/logger.ts#L586-L594) | Returns active log directories (both cwd/logs and workspace root logs if exists). |
| `Logger.getLogStats` | `method` | [L599-L656](../../../../../Hoshino-Backend/src/utils/logger.ts#L599-L656) | Scans log directories and returns comprehensive statistics and file inventory. |
| `Logger.registerGlobalHandlers` | `method` | [L755-L789](../../../../../Hoshino-Backend/src/utils/logger.ts#L755-L789) | ─── Global Error Handlers ───────────────────────────────────────────────── |
| `Logger.closeStream` | `method` | [L794-L807](../../../../../Hoshino-Backend/src/utils/logger.ts#L794-L807) | Flushes and closes the active file log stream gracefully on process exit. |
