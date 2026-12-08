---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/logger.ts`

**Source**: [logger.ts](../../../../../Hoshino-Backend/src/utils/logger.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 796
- **Symbols**: 30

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
| `inferSemanticErrorName` | `function` | [L96-L180](../../../../../Hoshino-Backend/src/utils/logger.ts#L96-L180) | Infers a descriptive semantic error title from message context and source path. |
| `originalConsole` | `export` | [L206-L211](../../../../../Hoshino-Backend/src/utils/logger.ts#L206-L211) | ─── Original Console Functions ──────────────────────────────────────────────── |
| `getCallerLocation` | `function` | [L216-L250](../../../../../Hoshino-Backend/src/utils/logger.ts#L216-L250) | Automatically extracts the caller's relative file path and line number from the stack trace. |
| `Logger` | `class` | [L264-L785](../../../../../Hoshino-Backend/src/utils/logger.ts#L264-L785) | ─── Logger Class ───────────────────────────────────────────────────────────── |
| `Logger.constructor` | `method` | [L273-L277](../../../../../Hoshino-Backend/src/utils/logger.ts#L273-L277) | `private constructor() {` |
| `Logger.setCrashHook` | `method` | [L279-L281](../../../../../Hoshino-Backend/src/utils/logger.ts#L279-L281) | `public setCrashHook(cb: (payload: LoggerCrashPayload) => void): void {` |
| `Logger.setBreadcrumbHook` | `method` | [L283-L285](../../../../../Hoshino-Backend/src/utils/logger.ts#L283-L285) | `public setBreadcrumbHook(cb: (crumb: LoggerBreadcrumbPayload) => void): void {` |
| `Logger.getInstance` | `method` | [L287-L292](../../../../../Hoshino-Backend/src/utils/logger.ts#L287-L292) | `static getInstance(): Logger {` |
| `Logger.info` | `method` | [L416-L422](../../../../../Hoshino-Backend/src/utils/logger.ts#L416-L422) | `info(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.warn` | `method` | [L426-L432](../../../../../Hoshino-Backend/src/utils/logger.ts#L426-L432) | `warn(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.system` | `method` | [L450-L456](../../../../../Hoshino-Backend/src/utils/logger.ts#L450-L456) | `system(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.debug` | `method` | [L460-L466](../../../../../Hoshino-Backend/src/utils/logger.ts#L460-L466) | `debug(arg1: string \| object, arg2?: string \| object): void {` |
| `Logger.writeToFile` | `method` | [L523-L536](../../../../../Hoshino-Backend/src/utils/logger.ts#L523-L536) | `private writeToFile(dateKey: string, entry: LogEntry): void {` |
| `Logger.rotateStream` | `method` | [L538-L551](../../../../../Hoshino-Backend/src/utils/logger.ts#L538-L551) | `private rotateStream(dateKey: string): void {` |
| `Logger.ensureLogDir` | `method` | [L553-L557](../../../../../Hoshino-Backend/src/utils/logger.ts#L553-L557) | `private ensureLogDir(): void {` |
| `Logger.formatTimestamp` | `method` | [L559-L561](../../../../../Hoshino-Backend/src/utils/logger.ts#L559-L561) | `private formatTimestamp(date: Date): string {` |
| `Logger.formatDate` | `method` | [L563-L565](../../../../../Hoshino-Backend/src/utils/logger.ts#L563-L565) | `private formatDate(date: Date): string {` |
| `Logger.getActiveLogDirs` | `method` | [L570-L578](../../../../../Hoshino-Backend/src/utils/logger.ts#L570-L578) | Returns active log directories (both cwd/logs and workspace root logs if exists). |
| `Logger.getLogStats` | `method` | [L583-L640](../../../../../Hoshino-Backend/src/utils/logger.ts#L583-L640) | Scans log directories and returns comprehensive statistics and file inventory. |
| `Logger.registerGlobalHandlers` | `method` | [L739-L784](../../../../../Hoshino-Backend/src/utils/logger.ts#L739-L784) | ─── Global Error Handlers ───────────────────────────────────────────────── |
