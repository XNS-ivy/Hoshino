---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/utils/momotalkScraper.ts`

**Source**: [momotalkScraper.ts](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 657
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ensureDirs` | `function` | [L15-L22](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L15-L22) | `function ensureDirs() {` |
| `ParsedMomoStep` | `interface` | [L24-L34](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L24-L34) | `export interface ParsedMomoStep {` |
| `ScrapedMomoEpisode` | `interface` | [L36-L48](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L36-L48) | `export interface ScrapedMomoEpisode {` |
| `parseWikiMomoTalkWikitext` | `function` | [L53-L241](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L53-L241) | Parses raw MediaWiki '{{MomoTalk ... }}' templates from bluearchive.wiki into structured MomoTalk episodes. |
| `FollowUpOrOpeningValid` | `function` | [L243-L245](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L243-L245) | `function FollowUpOrOpeningValid(openingBubbles: string[]): boolean {` |
| `getOrScrapeStudentMomoTalks` | `function` | [L250-L350](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L250-L350) | Scrapes authentic MomoTalk episodes for a student from 'bluearchive.wiki/w/api.php' with persistent local JSON caching. |
| `escapeXml` | `function` | [L352-L359](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L352-L359) | `function escapeXml(unsafe: string): string {` |
| `wrapTextLines` | `function` | [L361-L381](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L361-L381) | `function wrapTextLines(text: string, maxCharsPerLine: number): string[] {` |
| `getStudentCircularAvatarDataUri` | `function` | [L383-L417](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L383-L417) | `async function getStudentCircularAvatarDataUri(` |
| `resolveMomoAvatar` | `function` | [L419-L422](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L419-L422) | `async function resolveMomoAvatar(` |
| `renderMomoTalkCard` | `function` | [L437-L448](../../../../../Hoshino-Backend/src/utils/momotalkScraper.ts#L437-L448) | Renders an authentic Blue Archive MomoTalk Messenger UI Card as a PNG Buffer using 'sharp' SVG rendering. |
