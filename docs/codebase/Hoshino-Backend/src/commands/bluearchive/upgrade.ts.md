---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/commands/bluearchive/upgrade.ts`

**Source**: [upgrade.ts](../../../../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 875
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `resolveCanonicalSensei` | `function` | [L32-L35](../../../../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts#L32-L35) | Resolves all known '@lid' and '@s.whatsapp.net' identities for a Sensei in a group or DM, and returns the canonical 'user_jid' that owns their students in PostgreSQL. |
| `findOwnedStudentByQuery` | `function` | [L89-L96](../../../../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts#L89-L96) | Resolves the best matching owned student from Sensei's roster using deterministic scoring. |
| `resolveSenseiSquad` | `function` | [L151-L168](../../../../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts#L151-L168) | Resolves Sensei's active 4 Strikers + 2 Specials squad (custom or auto-picked highest CP). |
| `command` | `command` | [L231-L872](../../../../../../Hoshino-Backend/src/commands/bluearchive/upgrade.ts#L231-L872) | `const command: ICommand = {` |
