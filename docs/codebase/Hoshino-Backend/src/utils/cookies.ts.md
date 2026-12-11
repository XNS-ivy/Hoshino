---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/utils/cookies.ts`

**Source**: [cookies.ts](../../../../../Hoshino-Backend/src/utils/cookies.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 611
- **Symbols**: 19

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CookieValidationError` | `class` | [L18-L20](../../../../../Hoshino-Backend/src/utils/cookies.ts#L18-L20) | `export class CookieValidationError extends Error {` |
| `CookieNotFoundError` | `class` | [L22-L24](../../../../../Hoshino-Backend/src/utils/cookies.ts#L22-L24) | `export class CookieNotFoundError extends Error {` |
| `CookieConflictError` | `class` | [L26-L28](../../../../../Hoshino-Backend/src/utils/cookies.ts#L26-L28) | `export class CookieConflictError extends Error {` |
| `CookieSummary` | `interface` | [L30-L37](../../../../../Hoshino-Backend/src/utils/cookies.ts#L30-L37) | `export interface CookieSummary {` |
| `CookieDetail` | `interface` | [L39-L41](../../../../../Hoshino-Backend/src/utils/cookies.ts#L39-L41) | `export interface CookieDetail extends CookieSummary {` |
| `normalizeCookiePlatform` | `function` | [L46-L72](../../../../../Hoshino-Backend/src/utils/cookies.ts#L46-L72) | Normalizes a platform name or '*-cookie.txt' filename into a safe lowercase slug. |
| `toCookieFilename` | `function` | [L77-L79](../../../../../Hoshino-Backend/src/utils/cookies.ts#L77-L79) | Converts a platform slug or cookie filename into the canonical '<platform>-cookie.txt' filename. |
| `resolveSafeCookiePath` | `function` | [L81-L84](../../../../../Hoshino-Backend/src/utils/cookies.ts#L81-L84) | `function resolveSafeCookiePath(` |
| `JsonCookieEntry` | `interface` | [L97-L106](../../../../../Hoshino-Backend/src/utils/cookies.ts#L97-L106) | `interface JsonCookieEntry {` |
| `convertJsonCookiesToNetscape` | `function` | [L108-L175](../../../../../Hoshino-Backend/src/utils/cookies.ts#L108-L175) | `function convertJsonCookiesToNetscape(raw: string): string \| null {` |
| `parseAndNormalizeCookieContent` | `function` | [L180-L184](../../../../../Hoshino-Backend/src/utils/cookies.ts#L180-L184) | Parses, validates, and normalizes Netscape 'cookies.txt' or Cookie-Editor JSON cookie content. |
| `summarizeCookieText` | `function` | [L287-L289](../../../../../Hoshino-Backend/src/utils/cookies.ts#L287-L289) | `function summarizeCookieText(` |
| `listCookies` | `function` | [L304-L339](../../../../../Hoshino-Backend/src/utils/cookies.ts#L304-L339) | Lists all '*-cookie.txt' files stored inside the cookies directory without exposing secret token values. |
| `readCookie` | `function` | [L344-L377](../../../../../Hoshino-Backend/src/utils/cookies.ts#L344-L377) | Reads a specific '<platform>-cookie.txt' file including raw normalized content for editing. |
| `createCookie` | `function` | [L382-L385](../../../../../Hoshino-Backend/src/utils/cookies.ts#L382-L385) | Creates a new '<platform>-cookie.txt' file after validating and normalizing its cookie entries. |
| `updateCookie` | `function` | [L425-L428](../../../../../Hoshino-Backend/src/utils/cookies.ts#L425-L428) | Updates an existing '<platform>-cookie.txt' file (and optionally renames it to a new platform slug). |
| `deleteCookie` | `function` | [L477-L480](../../../../../Hoshino-Backend/src/utils/cookies.ts#L477-L480) | Deletes '<platform>-cookie.txt' from disk cleanly. |
| `resolveCookieFile` | `function` | [L501-L529](../../../../../Hoshino-Backend/src/utils/cookies.ts#L501-L529) | Dynamically resolves the active '<platform>-cookie.txt' file path on disk for yt-dlp without requiring restarts. |
| `readHttpCookieHeader` | `function` | [L547-L610](../../../../../Hoshino-Backend/src/utils/cookies.ts#L547-L610) | Builds an HTTP 'Cookie' request header from '<platform>-cookie.txt' scoped strictly to matching target domains and non-expired entries. |
