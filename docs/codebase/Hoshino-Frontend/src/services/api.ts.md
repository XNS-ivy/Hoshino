---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2027-01-01
---

# `Hoshino-Frontend/src/services/api.ts`

**Source**: [api.ts](../../../../../Hoshino-Frontend/src/services/api.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 974
- **Symbols**: 63

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `resolveBackendHttpOrigin` | `function` | [L48-L71](../../../../../Hoshino-Frontend/src/services/api.ts#L48-L71) | `function resolveBackendHttpOrigin(): string {` |
| `resolveBackendWsUrl` | `function` | [L75-L80](../../../../../Hoshino-Frontend/src/services/api.ts#L75-L80) | `export function resolveBackendWsUrl(path: string): string {` |
| `fetchAgents` | `function` | [L82-L90](../../../../../Hoshino-Frontend/src/services/api.ts#L82-L90) | `export async function fetchAgents(): Promise<Agent[]> {` |
| `createAgent` | `function` | [L92-L106](../../../../../Hoshino-Frontend/src/services/api.ts#L92-L106) | `export async function createAgent(` |
| `reconnectAgent` | `function` | [L108-L118](../../../../../Hoshino-Frontend/src/services/api.ts#L108-L118) | `export async function reconnectAgent(` |
| `deleteAgent` | `function` | [L120-L125](../../../../../Hoshino-Frontend/src/services/api.ts#L120-L125) | `export async function deleteAgent(agentId: string): Promise<void> {` |
| `fetchDatabaseStats` | `function` | [L128-L136](../../../../../Hoshino-Frontend/src/services/api.ts#L128-L136) | ── Database Management APIs ── |
| `fetchDatabaseSettings` | `function` | [L138-L146](../../../../../Hoshino-Frontend/src/services/api.ts#L138-L146) | `export async function fetchDatabaseSettings(): Promise<DatabaseSettings> {` |
| `updateDatabaseSettings` | `function` | [L148-L161](../../../../../Hoshino-Frontend/src/services/api.ts#L148-L161) | `export async function updateDatabaseSettings(` |
| `cleanDatabaseMessages` | `function` | [L163-L167](../../../../../Hoshino-Frontend/src/services/api.ts#L163-L167) | `export async function cleanDatabaseMessages(options: {` |
| `runDatabaseVacuum` | `function` | [L180-L191](../../../../../Hoshino-Frontend/src/services/api.ts#L180-L191) | `export async function runDatabaseVacuum(table?: string): Promise<DatabaseVacuumResult> {` |
| `fetchLogStats` | `function` | [L194-L202](../../../../../Hoshino-Frontend/src/services/api.ts#L194-L202) | ── Log Management APIs ── |
| `flushLogs` | `function` | [L204-L207](../../../../../Hoshino-Frontend/src/services/api.ts#L204-L207) | `export async function flushLogs(options: {` |
| `fetchMigrationPreview` | `function` | [L221-L232](../../../../../Hoshino-Frontend/src/services/api.ts#L221-L232) | ── Agent Database Migration APIs ── |
| `migrateAgentDatabase` | `function` | [L234-L247](../../../../../Hoshino-Frontend/src/services/api.ts#L234-L247) | `export async function migrateAgentDatabase(` |
| `fetchCrashlyticsSummary` | `function` | [L250-L257](../../../../../Hoshino-Frontend/src/services/api.ts#L250-L257) | ── Self-Hosted Crashlytics APIs ── |
| `fetchCrashIssues` | `function` | [L259-L265](../../../../../Hoshino-Frontend/src/services/api.ts#L259-L265) | `export async function fetchCrashIssues(filters?: {` |
| `fetchCrashIssueDetail` | `function` | [L281-L288](../../../../../Hoshino-Frontend/src/services/api.ts#L281-L288) | `export async function fetchCrashIssueDetail(issueId: number): Promise<CrashIssueDetail> {` |
| `updateCrashIssueStatus` | `function` | [L290-L304](../../../../../Hoshino-Frontend/src/services/api.ts#L290-L304) | `export async function updateCrashIssueStatus(` |
| `deleteCrashIssue` | `function` | [L306-L311](../../../../../Hoshino-Frontend/src/services/api.ts#L306-L311) | `export async function deleteCrashIssue(issueId: number): Promise<void> {` |
| `clearCrashIssues` | `function` | [L313-L313](../../../../../Hoshino-Frontend/src/services/api.ts#L313-L313) | `export async function clearCrashIssues(scope: "resolved" \| "all"): Promise<{ deletedCount: number }> {` |
| `triggerTestCrash` | `function` | [L326-L331](../../../../../Hoshino-Frontend/src/services/api.ts#L326-L331) | `export async function triggerTestCrash(): Promise<void> {` |
| `buildAnalyticsQuery` | `function` | [L334-L345](../../../../../Hoshino-Frontend/src/services/api.ts#L334-L345) | ── Self-Hosted Hoshino Analytics APIs ── |
| `fetchAnalyticsOverview` | `function` | [L347-L356](../../../../../Hoshino-Frontend/src/services/api.ts#L347-L356) | `export async function fetchAnalyticsOverview(` |
| `fetchAnalyticsRealtime` | `function` | [L358-L367](../../../../../Hoshino-Frontend/src/services/api.ts#L358-L367) | `export async function fetchAnalyticsRealtime(` |
| `fetchAnalyticsEvents` | `function` | [L369-L378](../../../../../Hoshino-Frontend/src/services/api.ts#L369-L378) | `export async function fetchAnalyticsEvents(` |
| `fetchAnalyticsEventDetail` | `function` | [L380-L392](../../../../../Hoshino-Frontend/src/services/api.ts#L380-L392) | `export async function fetchAnalyticsEventDetail(` |
| `fetchAnalyticsCommands` | `function` | [L394-L403](../../../../../Hoshino-Frontend/src/services/api.ts#L394-L403) | `export async function fetchAnalyticsCommands(` |
| `fetchAnalyticsBlueArchive` | `function` | [L405-L414](../../../../../Hoshino-Frontend/src/services/api.ts#L405-L414) | `export async function fetchAnalyticsBlueArchive(` |
| `fetchAnalyticsUsers` | `function` | [L416-L425](../../../../../Hoshino-Frontend/src/services/api.ts#L416-L425) | `export async function fetchAnalyticsUsers(` |
| `fetchAnalyticsHttp` | `function` | [L427-L436](../../../../../Hoshino-Frontend/src/services/api.ts#L427-L436) | `export async function fetchAnalyticsHttp(` |
| `fetchAnalyticsApps` | `function` | [L438-L445](../../../../../Hoshino-Frontend/src/services/api.ts#L438-L445) | `export async function fetchAnalyticsApps(): Promise<AnalyticsAppRecord[]> {` |
| `createAnalyticsApp` | `function` | [L447-L461](../../../../../Hoshino-Frontend/src/services/api.ts#L447-L461) | `export async function createAnalyticsApp(` |
| `toggleAnalyticsApp` | `function` | [L463-L477](../../../../../Hoshino-Frontend/src/services/api.ts#L463-L477) | `export async function toggleAnalyticsApp(` |
| `deleteAnalyticsApp` | `function` | [L479-L484](../../../../../Hoshino-Frontend/src/services/api.ts#L479-L484) | `export async function deleteAnalyticsApp(appId: string): Promise<void> {` |
| `sendCustomAnalyticsEvent` | `function` | [L486-L496](../../../../../Hoshino-Frontend/src/services/api.ts#L486-L496) | `export async function sendCustomAnalyticsEvent(payload: {` |
| `triggerTestAnalytics` | `function` | [L514-L514](../../../../../Hoshino-Frontend/src/services/api.ts#L514-L514) | `export async function triggerTestAnalytics(): Promise<{ emitted: number }> {` |
| `clearAnalyticsEvents` | `function` | [L525-L528](../../../../../Hoshino-Frontend/src/services/api.ts#L525-L528) | `export async function clearAnalyticsEvents(` |
| `getAnalyticsExportUrl` | `function` | [L541-L548](../../../../../Hoshino-Frontend/src/services/api.ts#L541-L548) | `export function getAnalyticsExportUrl(` |
| `fetchAgentChats` | `function` | [L552-L559](../../../../../Hoshino-Frontend/src/services/api.ts#L552-L559) | ── Live Chat Console & WhatsApp Action APIs ── |
| `fetchChatMessages` | `function` | [L561-L573](../../../../../Hoshino-Frontend/src/services/api.ts#L561-L573) | `export async function fetchChatMessages(` |
| `sendAgentMessage` | `function` | [L575-L578](../../../../../Hoshino-Frontend/src/services/api.ts#L575-L578) | `export async function sendAgentMessage(` |
| `performMessageAction` | `function` | [L591-L609](../../../../../Hoshino-Frontend/src/services/api.ts#L591-L609) | `export async function performMessageAction(` |
| `modifyAgentChat` | `function` | [L611-L629](../../../../../Hoshino-Frontend/src/services/api.ts#L611-L629) | `export async function modifyAgentChat(` |
| `getMessageMediaUrl` | `function` | [L631-L638](../../../../../Hoshino-Frontend/src/services/api.ts#L631-L638) | `export function getMessageMediaUrl(` |
| `fetchCookies` | `function` | [L641-L649](../../../../../Hoshino-Frontend/src/services/api.ts#L641-L649) | ── Downloader Cookie Management APIs ── |
| `fetchCookieDetail` | `function` | [L651-L660](../../../../../Hoshino-Frontend/src/services/api.ts#L651-L660) | `export async function fetchCookieDetail(platform: string): Promise<CookieDetail> {` |
| `createCookieFile` | `function` | [L662-L666](../../../../../Hoshino-Frontend/src/services/api.ts#L662-L666) | `export async function createCookieFile(payload: {` |
| `updateCookieFile` | `function` | [L679-L681](../../../../../Hoshino-Frontend/src/services/api.ts#L679-L681) | `export async function updateCookieFile(` |
| `deleteCookieFile` | `function` | [L698-L700](../../../../../Hoshino-Frontend/src/services/api.ts#L698-L700) | `export async function deleteCookieFile(` |
| `fetchSystemVersion` | `function` | [L715-L722](../../../../../Hoshino-Frontend/src/services/api.ts#L715-L722) | ── On-Device Local AI & Android Container System APIs ── |
| `summarizeAgentChat` | `function` | [L724-L744](../../../../../Hoshino-Frontend/src/services/api.ts#L724-L744) | `export async function summarizeAgentChat(` |
| `triageCrashIssue` | `function` | [L746-L762](../../../../../Hoshino-Frontend/src/services/api.ts#L746-L762) | `export async function triageCrashIssue(` |
| `listAiProviders` | `function` | [L764-L771](../../../../../Hoshino-Frontend/src/services/api.ts#L764-L771) | `export async function listAiProviders(): Promise<AiProviderItem[]> {` |
| `saveAiProvider` | `function` | [L773-L788](../../../../../Hoshino-Frontend/src/services/api.ts#L773-L788) | `export async function saveAiProvider(` |
| `createCustomAiProvider` | `function` | [L805-L814](../../../../../Hoshino-Frontend/src/services/api.ts#L805-L814) | `export async function createCustomAiProvider(payload: {` |
| `deleteAiProvider` | `function` | [L827-L836](../../../../../Hoshino-Frontend/src/services/api.ts#L827-L836) | `export async function deleteAiProvider(id: string): Promise<void> {` |
| `fetchAiProviderModels` | `function` | [L838-L845](../../../../../Hoshino-Frontend/src/services/api.ts#L838-L845) | `export async function fetchAiProviderModels(` |
| `testAiProvider` | `function` | [L862-L871](../../../../../Hoshino-Frontend/src/services/api.ts#L862-L871) | `export async function testAiProvider(` |
| `compareAiProviders` | `function` | [L888-L892](../../../../../Hoshino-Frontend/src/services/api.ts#L888-L892) | `export async function compareAiProviders(payload: {` |
| `getAiRoutingSettings` | `function` | [L905-L912](../../../../../Hoshino-Frontend/src/services/api.ts#L905-L912) | `export async function getAiRoutingSettings(): Promise<AiRoutingSettings> {` |
| `saveAiRoutingSettings` | `function` | [L914-L927](../../../../../Hoshino-Frontend/src/services/api.ts#L914-L927) | `export async function saveAiRoutingSettings(` |
| `sendAiPlaygroundChat` | `function` | [L929-L936](../../../../../Hoshino-Frontend/src/services/api.ts#L929-L936) | `export async function sendAiPlaygroundChat(payload: {` |
