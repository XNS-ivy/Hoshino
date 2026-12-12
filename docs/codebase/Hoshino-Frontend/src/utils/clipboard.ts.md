---
tags: [codebase-mirror, auto-generated, frontend-source]
updated: 2026-12-12
---

# `Hoshino-Frontend/src/utils/clipboard.ts`

**Source**: [clipboard.ts](../../../../../Hoshino-Frontend/src/utils/clipboard.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Frontend Source
- **Lines**: 77
- **Symbols**: 2

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `copyViaLegacySelection` | `function` | [L1-L53](../../../../../Hoshino-Frontend/src/utils/clipboard.ts#L1-L53) | `function copyViaLegacySelection(text: string): boolean {` |
| `copyTextToClipboard` | `function` | [L59-L76](../../../../../Hoshino-Frontend/src/utils/clipboard.ts#L59-L76) | Copies text to the system clipboard across both HTTPS/localhost ('navigator.clipboard') and plain HTTP LAN origins (synchronous '<textarea>' + 'document.execCommand("copy")' fallback). |
