---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-11
---

# `Hoshino-Frontend/src/services/api.ts`

**Source**: [api.ts](../../../../../Hoshino-Frontend/src/services/api.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 675
- **Symbols**: 48

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `fetchAgents` | `function` | [L43-L51](../../../../../Hoshino-Frontend/src/services/api.ts#L43-L51) | `export async function fetchAgents(): Promise<Agent[]> {` |
| `createAgent` | `function` | [L53-L67](../../../../../Hoshino-Frontend/src/services/api.ts#L53-L67) | `export async function createAgent(` |
| `reconnectAgent` | `function` | [L69-L79](../../../../../Hoshino-Frontend/src/services/api.ts#L69-L79) | `export async function reconnectAgent(` |
| `deleteAgent` | `function` | [L81-L86](../../../../../Hoshino-Frontend/src/services/api.ts#L81-L86) | `export async function deleteAgent(agentId: string): Promise<void> {` |
| `fetchDatabaseStats` | `function` | [L89-L97](../../../../../Hoshino-Frontend/src/services/api.ts#L89-L97) | ── Database Management APIs ── |
| `fetchDatabaseSettings` | `function` | [L99-L107](../../../../../Hoshino-Frontend/src/services/api.ts#L99-L107) | `export async function fetchDatabaseSettings(): Promise<DatabaseSettings> {` |
| `updateDatabaseSettings` | `function` | [L109-L122](../../../../../Hoshino-Frontend/src/services/api.ts#L109-L122) | `export async function updateDatabaseSettings(` |
| `cleanDatabaseMessages` | `function` | [L124-L128](../../../../../Hoshino-Frontend/src/services/api.ts#L124-L128) | `export async function cleanDatabaseMessages(options: {` |
| `runDatabaseVacuum` | `function` | [L141-L152](../../../../../Hoshino-Frontend/src/services/api.ts#L141-L152) | `export async function runDatabaseVacuum(table?: string): Promise<DatabaseVacuumResult> {` |
| `fetchLogStats` | `function` | [L155-L163](../../../../../Hoshino-Frontend/src/services/api.ts#L155-L163) | ── Log Management APIs ── |
| `flushLogs` | `function` | [L165-L168](../../../../../Hoshino-Frontend/src/services/api.ts#L165-L168) | `export async function flushLogs(options: {` |
| `fetchMigrationPreview` | `function` | [L182-L193](../../../../../Hoshino-Frontend/src/services/api.ts#L182-L193) | ── Agent Database Migration APIs ── |
| `migrateAgentDatabase` | `function` | [L195-L208](../../../../../Hoshino-Frontend/src/services/api.ts#L195-L208) | `export async function migrateAgentDatabase(` |
| `fetchCrashlyticsSummary` | `function` | [L211-L218](../../../../../Hoshino-Frontend/src/services/api.ts#L211-L218) | ── Self-Hosted Crashlytics APIs ── |
| `fetchCrashIssues` | `function` | [L220-L226](../../../../../Hoshino-Frontend/src/services/api.ts#L220-L226) | `export async function fetchCrashIssues(filters?: {` |
| `fetchCrashIssueDetail` | `function` | [L242-L249](../../../../../Hoshino-Frontend/src/services/api.ts#L242-L249) | `export async function fetchCrashIssueDetail(issueId: number): Promise<CrashIssueDetail> {` |
| `updateCrashIssueStatus` | `function` | [L251-L265](../../../../../Hoshino-Frontend/src/services/api.ts#L251-L265) | `export async function updateCrashIssueStatus(` |
| `deleteCrashIssue` | `function` | [L267-L272](../../../../../Hoshino-Frontend/src/services/api.ts#L267-L272) | `export async function deleteCrashIssue(issueId: number): Promise<void> {` |
| `clearCrashIssues` | `function` | [L274-L274](../../../../../Hoshino-Frontend/src/services/api.ts#L274-L274) | `export async function clearCrashIssues(scope: "resolved" \| "all"): Promise<{ deletedCount: number }> {` |
| `triggerTestCrash` | `function` | [L287-L292](../../../../../Hoshino-Frontend/src/services/api.ts#L287-L292) | `export async function triggerTestCrash(): Promise<void> {` |
| `buildAnalyticsQuery` | `function` | [L295-L306](../../../../../Hoshino-Frontend/src/services/api.ts#L295-L306) | ── Self-Hosted Hoshino Analytics APIs ── |
| `fetchAnalyticsOverview` | `function` | [L308-L317](../../../../../Hoshino-Frontend/src/services/api.ts#L308-L317) | `export async function fetchAnalyticsOverview(` |
| `fetchAnalyticsRealtime` | `function` | [L319-L328](../../../../../Hoshino-Frontend/src/services/api.ts#L319-L328) | `export async function fetchAnalyticsRealtime(` |
| `fetchAnalyticsEvents` | `function` | [L330-L339](../../../../../Hoshino-Frontend/src/services/api.ts#L330-L339) | `export async function fetchAnalyticsEvents(` |
| `fetchAnalyticsEventDetail` | `function` | [L341-L353](../../../../../Hoshino-Frontend/src/services/api.ts#L341-L353) | `export async function fetchAnalyticsEventDetail(` |
| `fetchAnalyticsCommands` | `function` | [L355-L364](../../../../../Hoshino-Frontend/src/services/api.ts#L355-L364) | `export async function fetchAnalyticsCommands(` |
| `fetchAnalyticsBlueArchive` | `function` | [L366-L375](../../../../../Hoshino-Frontend/src/services/api.ts#L366-L375) | `export async function fetchAnalyticsBlueArchive(` |
| `fetchAnalyticsUsers` | `function` | [L377-L386](../../../../../Hoshino-Frontend/src/services/api.ts#L377-L386) | `export async function fetchAnalyticsUsers(` |
| `fetchAnalyticsHttp` | `function` | [L388-L397](../../../../../Hoshino-Frontend/src/services/api.ts#L388-L397) | `export async function fetchAnalyticsHttp(` |
| `fetchAnalyticsApps` | `function` | [L399-L406](../../../../../Hoshino-Frontend/src/services/api.ts#L399-L406) | `export async function fetchAnalyticsApps(): Promise<AnalyticsAppRecord[]> {` |
| `createAnalyticsApp` | `function` | [L408-L422](../../../../../Hoshino-Frontend/src/services/api.ts#L408-L422) | `export async function createAnalyticsApp(` |
| `toggleAnalyticsApp` | `function` | [L424-L438](../../../../../Hoshino-Frontend/src/services/api.ts#L424-L438) | `export async function toggleAnalyticsApp(` |
| `deleteAnalyticsApp` | `function` | [L440-L445](../../../../../Hoshino-Frontend/src/services/api.ts#L440-L445) | `export async function deleteAnalyticsApp(appId: string): Promise<void> {` |
| `sendCustomAnalyticsEvent` | `function` | [L447-L457](../../../../../Hoshino-Frontend/src/services/api.ts#L447-L457) | `export async function sendCustomAnalyticsEvent(payload: {` |
| `triggerTestAnalytics` | `function` | [L475-L475](../../../../../Hoshino-Frontend/src/services/api.ts#L475-L475) | `export async function triggerTestAnalytics(): Promise<{ emitted: number }> {` |
| `clearAnalyticsEvents` | `function` | [L486-L489](../../../../../Hoshino-Frontend/src/services/api.ts#L486-L489) | `export async function clearAnalyticsEvents(` |
| `getAnalyticsExportUrl` | `function` | [L502-L509](../../../../../Hoshino-Frontend/src/services/api.ts#L502-L509) | `export function getAnalyticsExportUrl(` |
| `fetchAgentChats` | `function` | [L513-L520](../../../../../Hoshino-Frontend/src/services/api.ts#L513-L520) | ── Live Chat Console & WhatsApp Action APIs ── |
| `fetchChatMessages` | `function` | [L522-L534](../../../../../Hoshino-Frontend/src/services/api.ts#L522-L534) | `export async function fetchChatMessages(` |
| `sendAgentMessage` | `function` | [L536-L539](../../../../../Hoshino-Frontend/src/services/api.ts#L536-L539) | `export async function sendAgentMessage(` |
| `performMessageAction` | `function` | [L552-L570](../../../../../Hoshino-Frontend/src/services/api.ts#L552-L570) | `export async function performMessageAction(` |
| `modifyAgentChat` | `function` | [L572-L590](../../../../../Hoshino-Frontend/src/services/api.ts#L572-L590) | `export async function modifyAgentChat(` |
| `getMessageMediaUrl` | `function` | [L592-L599](../../../../../Hoshino-Frontend/src/services/api.ts#L592-L599) | `export function getMessageMediaUrl(` |
| `fetchCookies` | `function` | [L602-L610](../../../../../Hoshino-Frontend/src/services/api.ts#L602-L610) | ── Downloader Cookie Management APIs ── |
| `fetchCookieDetail` | `function` | [L612-L621](../../../../../Hoshino-Frontend/src/services/api.ts#L612-L621) | `export async function fetchCookieDetail(platform: string): Promise<CookieDetail> {` |
| `createCookieFile` | `function` | [L623-L627](../../../../../Hoshino-Frontend/src/services/api.ts#L623-L627) | `export async function createCookieFile(payload: {` |
| `updateCookieFile` | `function` | [L640-L642](../../../../../Hoshino-Frontend/src/services/api.ts#L640-L642) | `export async function updateCookieFile(` |
| `deleteCookieFile` | `function` | [L659-L661](../../../../../Hoshino-Frontend/src/services/api.ts#L659-L661) | `export async function deleteCookieFile(` |
