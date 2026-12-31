---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-31
---

# `Hoshino-Backend/src/commands/bluearchive/quiz.ts`

**Source**: [quiz.ts](../../../../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 194
- **Symbols**: 6

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ActiveQuizSession` | `interface` | [L21-L25](../../../../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts#L21-L25) | `interface ActiveQuizSession {` |
| `sessionKey` | `function` | [L29-L35](../../../../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts#L29-L35) | `function sessionKey(` |
| `maskStudentName` | `function` | [L40-L49](../../../../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts#L40-L49) | Masks a student's name into a fair hangman-style hint (reveals first letter of each word). |
| `normalizeAnswer` | `function` | [L51-L57](../../../../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts#L51-L57) | `function normalizeAnswer(raw: string): string {` |
| `isQuizAnswerCorrect` | `function` | [L62-L86](../../../../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts#L62-L86) | Matches a user's guess against the student's full name, base name (without alt suffix), or surname/given name. |
| `command` | `command` | [L88-L191](../../../../../../Hoshino-Backend/src/commands/bluearchive/quiz.ts#L88-L191) | `const command: ICommand = {` |
