---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/utils/cookies.ts`

**Source**: [cookies.ts](../../../../../Hoshino-Backend/src/utils/cookies.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 618
- **Symbols**: 19

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `CookieValidationError` | `class` | [L26-L28](../../../../../Hoshino-Backend/src/utils/cookies.ts#L26-L28) | `export class CookieValidationError extends Error {` |
| `CookieNotFoundError` | `class` | [L30-L32](../../../../../Hoshino-Backend/src/utils/cookies.ts#L30-L32) | `export class CookieNotFoundError extends Error {` |
| `CookieConflictError` | `class` | [L34-L36](../../../../../Hoshino-Backend/src/utils/cookies.ts#L34-L36) | `export class CookieConflictError extends Error {` |
| `CookieSummary` | `interface` | [L38-L45](../../../../../Hoshino-Backend/src/utils/cookies.ts#L38-L45) | `export interface CookieSummary {` |
| `CookieDetail` | `interface` | [L47-L49](../../../../../Hoshino-Backend/src/utils/cookies.ts#L47-L49) | `export interface CookieDetail extends CookieSummary {` |
| `normalizeCookiePlatform` | `function` | [L54-L80](../../../../../Hoshino-Backend/src/utils/cookies.ts#L54-L80) | Normalizes a platform name or '*-cookie.txt' filename into a safe lowercase slug. |
| `toCookieFilename` | `function` | [L85-L87](../../../../../Hoshino-Backend/src/utils/cookies.ts#L85-L87) | Converts a platform slug or cookie filename into the canonical '<platform>-cookie.txt' filename. |
| `resolveSafeCookiePath` | `function` | [L89-L92](../../../../../Hoshino-Backend/src/utils/cookies.ts#L89-L92) | `function resolveSafeCookiePath(` |
| `JsonCookieEntry` | `interface` | [L105-L114](../../../../../Hoshino-Backend/src/utils/cookies.ts#L105-L114) | `interface JsonCookieEntry {` |
| `convertJsonCookiesToNetscape` | `function` | [L116-L181](../../../../../Hoshino-Backend/src/utils/cookies.ts#L116-L181) | `function convertJsonCookiesToNetscape(raw: string): string \| null {` |
| `parseAndNormalizeCookieContent` | `function` | [L186-L190](../../../../../Hoshino-Backend/src/utils/cookies.ts#L186-L190) | Parses, validates, and normalizes Netscape 'cookies.txt' or Cookie-Editor JSON cookie content. |
| `summarizeCookieText` | `function` | [L293-L296](../../../../../Hoshino-Backend/src/utils/cookies.ts#L293-L296) | `function summarizeCookieText(content: string): {` |
| `listCookies` | `function` | [L311-L346](../../../../../Hoshino-Backend/src/utils/cookies.ts#L311-L346) | Lists all '*-cookie.txt' files stored inside the cookies directory without exposing secret token values. |
| `readCookie` | `function` | [L351-L384](../../../../../Hoshino-Backend/src/utils/cookies.ts#L351-L384) | Reads a specific '<platform>-cookie.txt' file including raw normalized content for editing. |
| `createCookie` | `function` | [L389-L392](../../../../../Hoshino-Backend/src/utils/cookies.ts#L389-L392) | Creates a new '<platform>-cookie.txt' file after validating and normalizing its cookie entries. |
| `updateCookie` | `function` | [L432-L435](../../../../../Hoshino-Backend/src/utils/cookies.ts#L432-L435) | Updates an existing '<platform>-cookie.txt' file (and optionally renames it to a new platform slug). |
| `deleteCookie` | `function` | [L484-L487](../../../../../Hoshino-Backend/src/utils/cookies.ts#L484-L487) | Deletes '<platform>-cookie.txt' from disk cleanly. |
| `resolveCookieFile` | `function` | [L508-L536](../../../../../Hoshino-Backend/src/utils/cookies.ts#L508-L536) | Dynamically resolves the active '<platform>-cookie.txt' file path on disk for yt-dlp without requiring restarts. |
| `readHttpCookieHeader` | `function` | [L554-L617](../../../../../Hoshino-Backend/src/utils/cookies.ts#L554-L617) | Builds an HTTP 'Cookie' request header from '<platform>-cookie.txt' scoped strictly to matching target domains and non-expired entries. |
