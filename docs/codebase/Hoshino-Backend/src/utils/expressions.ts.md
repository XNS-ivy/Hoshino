---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/utils/expressions.ts`

**Source**: [expressions.ts](../../../../../Hoshino-Backend/src/utils/expressions.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 976
- **Symbols**: 21

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `StudentMood` | `type` | [L15-L46](../../../../../Hoshino-Backend/src/utils/expressions.ts#L15-L46) | `export type StudentMood =` |
| `VALID_STUDENT_MOODS` | `export` | [L27-L46](../../../../../Hoshino-Backend/src/utils/expressions.ts#L27-L46) | `export const VALID_STUDENT_MOODS: StudentMood[] = [` |
| `CatalogCreator` | `interface` | [L40-L46](../../../../../Hoshino-Backend/src/utils/expressions.ts#L40-L46) | `export interface CatalogCreator {` |
| `CatalogSet` | `interface` | [L48-L55](../../../../../Hoshino-Backend/src/utils/expressions.ts#L48-L55) | `export interface CatalogSet {` |
| `CatalogCharacter` | `interface` | [L57-L71](../../../../../Hoshino-Backend/src/utils/expressions.ts#L57-L71) | `export interface CatalogCharacter {` |
| `ExpressionsCatalog` | `interface` | [L73-L77](../../../../../Hoshino-Backend/src/utils/expressions.ts#L73-L77) | `export interface ExpressionsCatalog {` |
| `CuratedSpriteSpec` | `interface` | [L79-L84](../../../../../Hoshino-Backend/src/utils/expressions.ts#L79-L84) | `interface CuratedSpriteSpec {` |
| `ensureDir` | `function` | [L392-L396](../../../../../Hoshino-Backend/src/utils/expressions.ts#L392-L396) | `function ensureDir(dir: string) {` |
| `normalizeStudentMood` | `function` | [L401-L408](../../../../../Hoshino-Backend/src/utils/expressions.ts#L401-L408) | Normalizes any mood string or Indonesian/English synonym into a canonical StudentMood. |
| `inferMoodFromReplyText` | `function` | [L413-L460](../../../../../Hoshino-Backend/src/utils/expressions.ts#L413-L460) | Deterministically infers Hoshino's facial mood from conversational reply text when '[ [MOOD] ]' tag is absent. |
| `inferMomoChoiceMood` | `function` | [L465-L470](../../../../../Hoshino-Backend/src/utils/expressions.ts#L465-L470) | Derives an appropriate student avatar mood from a MomoTalk dialogue outcome. |
| `getExpressionsCatalog` | `function` | [L495-L543](../../../../../Hoshino-Backend/src/utils/expressions.ts#L495-L543) | Loads and caches the Kivotos Expression Archive catalog JSON (7-day disk + memory TTL). |
| `normalizeCharacterLookupToken` | `function` | [L545-L552](../../../../../Hoshino-Backend/src/utils/expressions.ts#L545-L552) | `function normalizeCharacterLookupToken(name: string): string {` |
| `matchStudentCatalogEntry` | `function` | [L557-L608](../../../../../Hoshino-Backend/src/utils/expressions.ts#L557-L608) | Matches any SchaleStudent against the 145 students indexed inside 'catalog.json'. |
| `pickIndexFromLabeledSet` | `function` | [L621-L648](../../../../../Hoshino-Backend/src/utils/expressions.ts#L621-L648) | `function pickIndexFromLabeledSet(` |
| `pickCanonicalIndexFromSet` | `function` | [L650-L667](../../../../../Hoshino-Backend/src/utils/expressions.ts#L650-L667) | `function pickCanonicalIndexFromSet(set: CatalogSet, mood: StudentMood): number {` |
| `fetchExpressionSpriteBuffer` | `function` | [L672-L716](../../../../../Hoshino-Backend/src/utils/expressions.ts#L672-L716) | Downloads and caches a single WebP sprite from Archive CDN mirrors with SSRF/timeout safety. |
| `resolveCuratedHoshinoSprite` | `function` | [L721-L726](../../../../../Hoshino-Backend/src/utils/expressions.ts#L721-L726) | Resolves a visually curated Hoshino expression sprite matching 'mood'. |
| `getHoshinoReactionSticker` | `function` | [L758-L760](../../../../../Hoshino-Backend/src/utils/expressions.ts#L758-L760) | Resolves a mood-appropriate WhatsApp 512x512 WebP EXIF sticker for Takanashi Hoshino. |
| `getStudentExpressionFaceDataUri` | `function` | [L823-L826](../../../../../Hoshino-Backend/src/utils/expressions.ts#L823-L826) | Resolves a face-focused circular or rounded PNG 'data:' URI and artist credit for ANY student in MomoTalk or Quote Cards. |
| `getHoshinoExpressionAvatarBuffer` | `function` | [L965-L967](../../../../../Hoshino-Backend/src/utils/expressions.ts#L965-L967) | Helper to fetch the raw buffer of a curated Hoshino expression (e.g., for Quote Cards '.qc'). |
