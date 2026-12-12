---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/cookies.ts`

**Source**: [cookies.ts](../../../../../Hoshino-Backend/src/utils/cookies.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 617
- **Symbols**: 19

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CookieValidationError` | `class` | [L25-L27](../../../../../Hoshino-Backend/src/utils/cookies.ts#L25-L27) | `export class CookieValidationError extends Error {` |
| `CookieNotFoundError` | `class` | [L29-L31](../../../../../Hoshino-Backend/src/utils/cookies.ts#L29-L31) | `export class CookieNotFoundError extends Error {` |
| `CookieConflictError` | `class` | [L33-L35](../../../../../Hoshino-Backend/src/utils/cookies.ts#L33-L35) | `export class CookieConflictError extends Error {` |
| `CookieSummary` | `interface` | [L37-L44](../../../../../Hoshino-Backend/src/utils/cookies.ts#L37-L44) | `export interface CookieSummary {` |
| `CookieDetail` | `interface` | [L46-L48](../../../../../Hoshino-Backend/src/utils/cookies.ts#L46-L48) | `export interface CookieDetail extends CookieSummary {` |
| `normalizeCookiePlatform` | `function` | [L53-L79](../../../../../Hoshino-Backend/src/utils/cookies.ts#L53-L79) | Normalizes a platform name or '*-cookie.txt' filename into a safe lowercase slug. |
| `toCookieFilename` | `function` | [L84-L86](../../../../../Hoshino-Backend/src/utils/cookies.ts#L84-L86) | Converts a platform slug or cookie filename into the canonical '<platform>-cookie.txt' filename. |
| `resolveSafeCookiePath` | `function` | [L88-L91](../../../../../Hoshino-Backend/src/utils/cookies.ts#L88-L91) | `function resolveSafeCookiePath(` |
| `JsonCookieEntry` | `interface` | [L104-L113](../../../../../Hoshino-Backend/src/utils/cookies.ts#L104-L113) | `interface JsonCookieEntry {` |
| `convertJsonCookiesToNetscape` | `function` | [L115-L180](../../../../../Hoshino-Backend/src/utils/cookies.ts#L115-L180) | `function convertJsonCookiesToNetscape(raw: string): string \| null {` |
| `parseAndNormalizeCookieContent` | `function` | [L185-L189](../../../../../Hoshino-Backend/src/utils/cookies.ts#L185-L189) | Parses, validates, and normalizes Netscape 'cookies.txt' or Cookie-Editor JSON cookie content. |
| `summarizeCookieText` | `function` | [L292-L295](../../../../../Hoshino-Backend/src/utils/cookies.ts#L292-L295) | `function summarizeCookieText(content: string): {` |
| `listCookies` | `function` | [L310-L345](../../../../../Hoshino-Backend/src/utils/cookies.ts#L310-L345) | Lists all '*-cookie.txt' files stored inside the cookies directory without exposing secret token values. |
| `readCookie` | `function` | [L350-L383](../../../../../Hoshino-Backend/src/utils/cookies.ts#L350-L383) | Reads a specific '<platform>-cookie.txt' file including raw normalized content for editing. |
| `createCookie` | `function` | [L388-L391](../../../../../Hoshino-Backend/src/utils/cookies.ts#L388-L391) | Creates a new '<platform>-cookie.txt' file after validating and normalizing its cookie entries. |
| `updateCookie` | `function` | [L431-L434](../../../../../Hoshino-Backend/src/utils/cookies.ts#L431-L434) | Updates an existing '<platform>-cookie.txt' file (and optionally renames it to a new platform slug). |
| `deleteCookie` | `function` | [L483-L486](../../../../../Hoshino-Backend/src/utils/cookies.ts#L483-L486) | Deletes '<platform>-cookie.txt' from disk cleanly. |
| `resolveCookieFile` | `function` | [L507-L535](../../../../../Hoshino-Backend/src/utils/cookies.ts#L507-L535) | Dynamically resolves the active '<platform>-cookie.txt' file path on disk for yt-dlp without requiring restarts. |
| `readHttpCookieHeader` | `function` | [L553-L616](../../../../../Hoshino-Backend/src/utils/cookies.ts#L553-L616) | Builds an HTTP 'Cookie' request header from '<platform>-cookie.txt' scoped strictly to matching target domains and non-expired entries. |
