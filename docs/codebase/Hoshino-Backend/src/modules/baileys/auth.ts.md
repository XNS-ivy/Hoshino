---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/auth.ts`

**Source**: [auth.ts](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 404
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ImprovedAuth` | `class` | [L14-L174](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L14-L174) | `export class ImprovedAuth {` |
| `ImprovedAuth.constructor` | `method` | [L22-L35](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L22-L35) | `constructor(baseDir: './${string}' \| string = "./auth") {` |
| `ImprovedAuth.sanitizeFileName` | `method` | [L41-L43](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L41-L43) | `private sanitizeFileName(name: string) {` |
| `ImprovedAuth.loadAuth` | `method` | [L45-L58](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L45-L58) | `private loadAuth(file: string) {` |
| `ImprovedAuth.saveJSON` | `method` | [L60-L67](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L60-L67) | `private saveJSON(file: string, data: unknown) {` |
| `ImprovedAuth.saveAuth` | `method` | [L69-L81](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L69-L81) | `private saveAuth(file: string, data: unknown) {` |
| `ImprovedAuth.deleteFile` | `method` | [L83-L89](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L83-L89) | `private deleteFile(file: string) {` |
| `ImprovedAuth.isNullLike` | `method` | [L91-L93](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L91-L93) | `private isNullLike(v: unknown) {` |
| `PostgresAuth` | `class` | [L179-L292](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L179-L292) | PostgreSQL-backed Auth state implementation for Baileys multi-instance support. |
| `PostgresAuth.constructor` | `method` | [L186-L195](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L186-L195) | `constructor(agentId: string, initialCreds: AuthenticationCreds) {` |
| `PostgresAuth.init` | `method` | [L197-L225](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L197-L225) | `static async init(agentId: string): Promise<PostgresAuth> {` |
| `usePostgresAuthState` | `function` | [L395-L403](../../../../../../Hoshino-Backend/src/modules/baileys/auth.ts#L395-L403) | Helper function to create PostgreSQL Auth state for a Baileys session. |
