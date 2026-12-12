---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/expressions.ts`

**Source**: [expressions.ts](../../../../../Hoshino-Backend/src/utils/expressions.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 977
- **Symbols**: 21

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `StudentMood` | `type` | [L16-L47](../../../../../Hoshino-Backend/src/utils/expressions.ts#L16-L47) | `export type StudentMood =` |
| `VALID_STUDENT_MOODS` | `export` | [L28-L47](../../../../../Hoshino-Backend/src/utils/expressions.ts#L28-L47) | `export const VALID_STUDENT_MOODS: StudentMood[] = [` |
| `CatalogCreator` | `interface` | [L41-L47](../../../../../Hoshino-Backend/src/utils/expressions.ts#L41-L47) | `export interface CatalogCreator {` |
| `CatalogSet` | `interface` | [L49-L56](../../../../../Hoshino-Backend/src/utils/expressions.ts#L49-L56) | `export interface CatalogSet {` |
| `CatalogCharacter` | `interface` | [L58-L72](../../../../../Hoshino-Backend/src/utils/expressions.ts#L58-L72) | `export interface CatalogCharacter {` |
| `ExpressionsCatalog` | `interface` | [L74-L78](../../../../../Hoshino-Backend/src/utils/expressions.ts#L74-L78) | `export interface ExpressionsCatalog {` |
| `CuratedSpriteSpec` | `interface` | [L80-L85](../../../../../Hoshino-Backend/src/utils/expressions.ts#L80-L85) | `interface CuratedSpriteSpec {` |
| `ensureDir` | `function` | [L393-L397](../../../../../Hoshino-Backend/src/utils/expressions.ts#L393-L397) | `function ensureDir(dir: string) {` |
| `normalizeStudentMood` | `function` | [L402-L409](../../../../../Hoshino-Backend/src/utils/expressions.ts#L402-L409) | Normalizes any mood string or Indonesian/English synonym into a canonical StudentMood. |
| `inferMoodFromReplyText` | `function` | [L414-L461](../../../../../Hoshino-Backend/src/utils/expressions.ts#L414-L461) | Deterministically infers Hoshino's facial mood from conversational reply text when '[ [MOOD] ]' tag is absent. |
| `inferMomoChoiceMood` | `function` | [L466-L471](../../../../../Hoshino-Backend/src/utils/expressions.ts#L466-L471) | Derives an appropriate student avatar mood from a MomoTalk dialogue outcome. |
| `getExpressionsCatalog` | `function` | [L496-L544](../../../../../Hoshino-Backend/src/utils/expressions.ts#L496-L544) | Loads and caches the Kivotos Expression Archive catalog JSON (7-day disk + memory TTL). |
| `normalizeCharacterLookupToken` | `function` | [L546-L553](../../../../../Hoshino-Backend/src/utils/expressions.ts#L546-L553) | `function normalizeCharacterLookupToken(name: string): string {` |
| `matchStudentCatalogEntry` | `function` | [L558-L609](../../../../../Hoshino-Backend/src/utils/expressions.ts#L558-L609) | Matches any SchaleStudent against the 145 students indexed inside 'catalog.json'. |
| `pickIndexFromLabeledSet` | `function` | [L622-L649](../../../../../Hoshino-Backend/src/utils/expressions.ts#L622-L649) | `function pickIndexFromLabeledSet(` |
| `pickCanonicalIndexFromSet` | `function` | [L651-L668](../../../../../Hoshino-Backend/src/utils/expressions.ts#L651-L668) | `function pickCanonicalIndexFromSet(set: CatalogSet, mood: StudentMood): number {` |
| `fetchExpressionSpriteBuffer` | `function` | [L673-L717](../../../../../Hoshino-Backend/src/utils/expressions.ts#L673-L717) | Downloads and caches a single WebP sprite from Archive CDN mirrors with SSRF/timeout safety. |
| `resolveCuratedHoshinoSprite` | `function` | [L722-L727](../../../../../Hoshino-Backend/src/utils/expressions.ts#L722-L727) | Resolves a visually curated Hoshino expression sprite matching 'mood'. |
| `getHoshinoReactionSticker` | `function` | [L759-L761](../../../../../Hoshino-Backend/src/utils/expressions.ts#L759-L761) | Resolves a mood-appropriate WhatsApp 512x512 WebP EXIF sticker for Takanashi Hoshino. |
| `getStudentExpressionFaceDataUri` | `function` | [L824-L827](../../../../../Hoshino-Backend/src/utils/expressions.ts#L824-L827) | Resolves a face-focused circular or rounded PNG 'data:' URI and artist credit for ANY student in MomoTalk or Quote Cards. |
| `getHoshinoExpressionAvatarBuffer` | `function` | [L966-L968](../../../../../Hoshino-Backend/src/utils/expressions.ts#L966-L968) | Helper to fetch the raw buffer of a curated Hoshino expression (e.g., for Quote Cards '.qc'). |
