---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/commands/bluearchive/duel.ts`

**Source**: [duel.ts](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 722
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `PendingDuelChallenge` | `interface` | [L15-L30](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L15-L30) | `interface PendingDuelChallenge {` |
| `findPendingChallengeForSensei` | `function` | [L34-L56](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L34-L56) | `function findPendingChallengeForSensei(` |
| `clearPendingChallenge` | `function` | [L58-L62](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L58-L62) | `function clearPendingChallenge(challenge: PendingDuelChallenge): void {` |
| `extractTargetCandidateJids` | `function` | [L67-L147](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L67-L147) | Extracts all candidate target JIDs from mentions, quoted message, raw contextInfo, or group participant matching. |
| `command` | `command` | [L149-L719](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L149-L719) | `const command: ICommand = {` |
