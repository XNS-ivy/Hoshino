---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/momotalkScraper.ts`

**Source**: [momotalkScraper.ts](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 658
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ensureDirs` | `function` | [L16-L23](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L16-L23) | `function ensureDirs() {` |
| `ParsedMomoStep` | `interface` | [L25-L35](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L25-L35) | `export interface ParsedMomoStep {` |
| `ScrapedMomoEpisode` | `interface` | [L37-L49](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L37-L49) | `export interface ScrapedMomoEpisode {` |
| `parseWikiMomoTalkWikitext` | `function` | [L54-L242](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L54-L242) | Parses raw MediaWiki '{{MomoTalk ... }}' templates from bluearchive.wiki into structured MomoTalk episodes. |
| `FollowUpOrOpeningValid` | `function` | [L244-L246](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L244-L246) | `function FollowUpOrOpeningValid(openingBubbles: string[]): boolean {` |
| `getOrScrapeStudentMomoTalks` | `function` | [L251-L351](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L251-L351) | Scrapes authentic MomoTalk episodes for a student from 'bluearchive.wiki/w/api.php' with persistent local JSON caching. |
| `escapeXml` | `function` | [L353-L360](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L353-L360) | `function escapeXml(unsafe: string): string {` |
| `wrapTextLines` | `function` | [L362-L382](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L362-L382) | `function wrapTextLines(text: string, maxCharsPerLine: number): string[] {` |
| `getStudentCircularAvatarDataUri` | `function` | [L384-L418](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L384-L418) | `async function getStudentCircularAvatarDataUri(` |
| `resolveMomoAvatar` | `function` | [L420-L423](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L420-L423) | `async function resolveMomoAvatar(` |
| `renderMomoTalkCard` | `function` | [L438-L449](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L438-L449) | Renders an authentic Blue Archive MomoTalk Messenger UI Card as a PNG Buffer using 'sharp' SVG rendering. |
