---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-14
---

# `Hoshino-Backend/src/commands/bluearchive/duel.ts`

**Source**: [duel.ts](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 725
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `PendingDuelChallenge` | `interface` | [L15-L30](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L15-L30) | `interface PendingDuelChallenge {` |
| `findPendingChallengeForSensei` | `function` | [L34-L55](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L34-L55) | `function findPendingChallengeForSensei(` |
| `clearPendingChallenge` | `function` | [L57-L61](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L57-L61) | `function clearPendingChallenge(challenge: PendingDuelChallenge): void {` |
| `extractTargetCandidateJids` | `function` | [L66-L146](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L66-L146) | Extracts all candidate target JIDs from mentions, quoted message, raw contextInfo, or group participant matching. |
| `command` | `command` | [L148-L722](../../../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts#L148-L722) | `const command: ICommand = {` |
