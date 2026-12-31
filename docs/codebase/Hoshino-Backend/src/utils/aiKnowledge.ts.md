---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/utils/aiKnowledge.ts`

**Source**: [aiKnowledge.ts](../../../../../Hoshino-Backend/src/utils/aiKnowledge.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 516
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `KnowledgeQueryOptions` | `interface` | [L199-L202](../../../../../Hoshino-Backend/src/utils/aiKnowledge.ts#L199-L202) | `export interface KnowledgeQueryOptions {` |
| `tokenizeQuery` | `function` | [L204-L204](../../../../../Hoshino-Backend/src/utils/aiKnowledge.ts#L204-L204) | `function tokenizeQuery(text: string): { clean: string; words: string[] } {` |
| `scoreNamedRecord` | `function` | [L217-L237](../../../../../Hoshino-Backend/src/utils/aiKnowledge.ts#L217-L237) | `function scoreNamedRecord(` |
| `buildLocalSchaleContext` | `function` | [L244-L456](../../../../../Hoshino-Backend/src/utils/aiKnowledge.ts#L244-L456) | Queries local SchaleDB JSON caches ('students.json', 'raids.json', 'items.json', and 'equipment.json') using selective top-K matching across both the active prompt and optional quoted message text. |
| `CommandSummaryEntry` | `interface` | [L458-L465](../../../../../Hoshino-Backend/src/utils/aiKnowledge.ts#L458-L465) | `export interface CommandSummaryEntry {` |
| `buildCompactCommandCatalog` | `function` | [L482-L515](../../../../../Hoshino-Backend/src/utils/aiKnowledge.ts#L482-L515) | Generates a compact dynamic command catalog string from registered bot commands so Hoshino automatically recognizes newly added commands without hardcoded lists. |
