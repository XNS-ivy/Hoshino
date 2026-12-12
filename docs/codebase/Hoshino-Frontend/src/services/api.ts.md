---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-12
---

# `Hoshino-Frontend/src/services/api.ts`

**Source**: [api.ts](../../../../../Hoshino-Frontend/src/services/api.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 758
- **Symbols**: 53

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `resolveBackendHttpOrigin` | `function` | [L41-L64](../../../../../Hoshino-Frontend/src/services/api.ts#L41-L64) | `function resolveBackendHttpOrigin(): string {` |
| `resolveBackendWsUrl` | `function` | [L68-L73](../../../../../Hoshino-Frontend/src/services/api.ts#L68-L73) | `export function resolveBackendWsUrl(path: string): string {` |
| `fetchAgents` | `function` | [L75-L83](../../../../../Hoshino-Frontend/src/services/api.ts#L75-L83) | `export async function fetchAgents(): Promise<Agent[]> {` |
| `createAgent` | `function` | [L85-L99](../../../../../Hoshino-Frontend/src/services/api.ts#L85-L99) | `export async function createAgent(` |
| `reconnectAgent` | `function` | [L101-L111](../../../../../Hoshino-Frontend/src/services/api.ts#L101-L111) | `export async function reconnectAgent(` |
| `deleteAgent` | `function` | [L113-L118](../../../../../Hoshino-Frontend/src/services/api.ts#L113-L118) | `export async function deleteAgent(agentId: string): Promise<void> {` |
| `fetchDatabaseStats` | `function` | [L121-L129](../../../../../Hoshino-Frontend/src/services/api.ts#L121-L129) | ── Database Management APIs ── |
| `fetchDatabaseSettings` | `function` | [L131-L139](../../../../../Hoshino-Frontend/src/services/api.ts#L131-L139) | `export async function fetchDatabaseSettings(): Promise<DatabaseSettings> {` |
| `updateDatabaseSettings` | `function` | [L141-L154](../../../../../Hoshino-Frontend/src/services/api.ts#L141-L154) | `export async function updateDatabaseSettings(` |
| `cleanDatabaseMessages` | `function` | [L156-L160](../../../../../Hoshino-Frontend/src/services/api.ts#L156-L160) | `export async function cleanDatabaseMessages(options: {` |
| `runDatabaseVacuum` | `function` | [L173-L184](../../../../../Hoshino-Frontend/src/services/api.ts#L173-L184) | `export async function runDatabaseVacuum(table?: string): Promise<DatabaseVacuumResult> {` |
| `fetchLogStats` | `function` | [L187-L195](../../../../../Hoshino-Frontend/src/services/api.ts#L187-L195) | ── Log Management APIs ── |
| `flushLogs` | `function` | [L197-L200](../../../../../Hoshino-Frontend/src/services/api.ts#L197-L200) | `export async function flushLogs(options: {` |
| `fetchMigrationPreview` | `function` | [L214-L225](../../../../../Hoshino-Frontend/src/services/api.ts#L214-L225) | ── Agent Database Migration APIs ── |
| `migrateAgentDatabase` | `function` | [L227-L240](../../../../../Hoshino-Frontend/src/services/api.ts#L227-L240) | `export async function migrateAgentDatabase(` |
| `fetchCrashlyticsSummary` | `function` | [L243-L250](../../../../../Hoshino-Frontend/src/services/api.ts#L243-L250) | ── Self-Hosted Crashlytics APIs ── |
| `fetchCrashIssues` | `function` | [L252-L258](../../../../../Hoshino-Frontend/src/services/api.ts#L252-L258) | `export async function fetchCrashIssues(filters?: {` |
| `fetchCrashIssueDetail` | `function` | [L274-L281](../../../../../Hoshino-Frontend/src/services/api.ts#L274-L281) | `export async function fetchCrashIssueDetail(issueId: number): Promise<CrashIssueDetail> {` |
| `updateCrashIssueStatus` | `function` | [L283-L297](../../../../../Hoshino-Frontend/src/services/api.ts#L283-L297) | `export async function updateCrashIssueStatus(` |
| `deleteCrashIssue` | `function` | [L299-L304](../../../../../Hoshino-Frontend/src/services/api.ts#L299-L304) | `export async function deleteCrashIssue(issueId: number): Promise<void> {` |
| `clearCrashIssues` | `function` | [L306-L306](../../../../../Hoshino-Frontend/src/services/api.ts#L306-L306) | `export async function clearCrashIssues(scope: "resolved" \| "all"): Promise<{ deletedCount: number }> {` |
| `triggerTestCrash` | `function` | [L319-L324](../../../../../Hoshino-Frontend/src/services/api.ts#L319-L324) | `export async function triggerTestCrash(): Promise<void> {` |
| `buildAnalyticsQuery` | `function` | [L327-L338](../../../../../Hoshino-Frontend/src/services/api.ts#L327-L338) | ── Self-Hosted Hoshino Analytics APIs ── |
| `fetchAnalyticsOverview` | `function` | [L340-L349](../../../../../Hoshino-Frontend/src/services/api.ts#L340-L349) | `export async function fetchAnalyticsOverview(` |
| `fetchAnalyticsRealtime` | `function` | [L351-L360](../../../../../Hoshino-Frontend/src/services/api.ts#L351-L360) | `export async function fetchAnalyticsRealtime(` |
| `fetchAnalyticsEvents` | `function` | [L362-L371](../../../../../Hoshino-Frontend/src/services/api.ts#L362-L371) | `export async function fetchAnalyticsEvents(` |
| `fetchAnalyticsEventDetail` | `function` | [L373-L385](../../../../../Hoshino-Frontend/src/services/api.ts#L373-L385) | `export async function fetchAnalyticsEventDetail(` |
| `fetchAnalyticsCommands` | `function` | [L387-L396](../../../../../Hoshino-Frontend/src/services/api.ts#L387-L396) | `export async function fetchAnalyticsCommands(` |
| `fetchAnalyticsBlueArchive` | `function` | [L398-L407](../../../../../Hoshino-Frontend/src/services/api.ts#L398-L407) | `export async function fetchAnalyticsBlueArchive(` |
| `fetchAnalyticsUsers` | `function` | [L409-L418](../../../../../Hoshino-Frontend/src/services/api.ts#L409-L418) | `export async function fetchAnalyticsUsers(` |
| `fetchAnalyticsHttp` | `function` | [L420-L429](../../../../../Hoshino-Frontend/src/services/api.ts#L420-L429) | `export async function fetchAnalyticsHttp(` |
| `fetchAnalyticsApps` | `function` | [L431-L438](../../../../../Hoshino-Frontend/src/services/api.ts#L431-L438) | `export async function fetchAnalyticsApps(): Promise<AnalyticsAppRecord[]> {` |
| `createAnalyticsApp` | `function` | [L440-L454](../../../../../Hoshino-Frontend/src/services/api.ts#L440-L454) | `export async function createAnalyticsApp(` |
| `toggleAnalyticsApp` | `function` | [L456-L470](../../../../../Hoshino-Frontend/src/services/api.ts#L456-L470) | `export async function toggleAnalyticsApp(` |
| `deleteAnalyticsApp` | `function` | [L472-L477](../../../../../Hoshino-Frontend/src/services/api.ts#L472-L477) | `export async function deleteAnalyticsApp(appId: string): Promise<void> {` |
| `sendCustomAnalyticsEvent` | `function` | [L479-L489](../../../../../Hoshino-Frontend/src/services/api.ts#L479-L489) | `export async function sendCustomAnalyticsEvent(payload: {` |
| `triggerTestAnalytics` | `function` | [L507-L507](../../../../../Hoshino-Frontend/src/services/api.ts#L507-L507) | `export async function triggerTestAnalytics(): Promise<{ emitted: number }> {` |
| `clearAnalyticsEvents` | `function` | [L518-L521](../../../../../Hoshino-Frontend/src/services/api.ts#L518-L521) | `export async function clearAnalyticsEvents(` |
| `getAnalyticsExportUrl` | `function` | [L534-L541](../../../../../Hoshino-Frontend/src/services/api.ts#L534-L541) | `export function getAnalyticsExportUrl(` |
| `fetchAgentChats` | `function` | [L545-L552](../../../../../Hoshino-Frontend/src/services/api.ts#L545-L552) | ── Live Chat Console & WhatsApp Action APIs ── |
| `fetchChatMessages` | `function` | [L554-L566](../../../../../Hoshino-Frontend/src/services/api.ts#L554-L566) | `export async function fetchChatMessages(` |
| `sendAgentMessage` | `function` | [L568-L571](../../../../../Hoshino-Frontend/src/services/api.ts#L568-L571) | `export async function sendAgentMessage(` |
| `performMessageAction` | `function` | [L584-L602](../../../../../Hoshino-Frontend/src/services/api.ts#L584-L602) | `export async function performMessageAction(` |
| `modifyAgentChat` | `function` | [L604-L622](../../../../../Hoshino-Frontend/src/services/api.ts#L604-L622) | `export async function modifyAgentChat(` |
| `getMessageMediaUrl` | `function` | [L624-L631](../../../../../Hoshino-Frontend/src/services/api.ts#L624-L631) | `export function getMessageMediaUrl(` |
| `fetchCookies` | `function` | [L634-L642](../../../../../Hoshino-Frontend/src/services/api.ts#L634-L642) | ── Downloader Cookie Management APIs ── |
| `fetchCookieDetail` | `function` | [L644-L653](../../../../../Hoshino-Frontend/src/services/api.ts#L644-L653) | `export async function fetchCookieDetail(platform: string): Promise<CookieDetail> {` |
| `createCookieFile` | `function` | [L655-L659](../../../../../Hoshino-Frontend/src/services/api.ts#L655-L659) | `export async function createCookieFile(payload: {` |
| `updateCookieFile` | `function` | [L672-L674](../../../../../Hoshino-Frontend/src/services/api.ts#L672-L674) | `export async function updateCookieFile(` |
| `deleteCookieFile` | `function` | [L691-L693](../../../../../Hoshino-Frontend/src/services/api.ts#L691-L693) | `export async function deleteCookieFile(` |
| `fetchSystemVersion` | `function` | [L708-L715](../../../../../Hoshino-Frontend/src/services/api.ts#L708-L715) | ── On-Device Local AI & Android Container System APIs ── |
| `summarizeAgentChat` | `function` | [L717-L737](../../../../../Hoshino-Frontend/src/services/api.ts#L717-L737) | `export async function summarizeAgentChat(` |
| `triageCrashIssue` | `function` | [L739-L755](../../../../../Hoshino-Frontend/src/services/api.ts#L739-L755) | `export async function triageCrashIssue(` |
