---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/privacyTriage.ts`

**Source**: [privacyTriage.ts](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 287
- **Symbols**: 10

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ChatUnreadSummaryResult` | `interface` | [L6-L15](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L6-L15) | `export interface ChatUnreadSummaryResult {` |
| `CrashTriageResult` | `interface` | [L17-L26](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L17-L26) | `export interface CrashTriageResult {` |
| `extractMessageSnippet` | `function` | [L37-L55](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L37-L55) | Extracts a compact, human-readable text preview from stored WhatsApp message JSONB payloads. |
| `formatSenderLabel` | `function` | [L57-L65](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L57-L65) | `function formatSenderLabel(msg: MessageRecord): string {` |
| `formatChatDigestMessages` | `function` | [L70-L74](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L70-L74) | Builds compact on-device chat summarization messages bounded for 0.5B-3B small LLMs. |
| `tryExtractJsonObject` | `function` | [L115-L140](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L115-L140) | Extracts a JSON object embedded anywhere in small-LLM output (raw or fenced Markdown). |
| `normalizeStringList` | `function` | [L142-L151](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L142-L151) | `function normalizeStringList(raw: unknown, maxItems = 4): string[] {` |
| `parseChatDigestResponse` | `function` | [L156-L191](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L156-L191) | Parses small-LLM chat summary output gracefully whether structured JSON or plain prose is returned. |
| `formatCrashTriageMessages` | `function` | [L196-L232](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L196-L232) | Builds privacy-redacted Crashlytics prompt payload from issue summary, stack trace, and recent breadcrumbs. |
| `parseCrashTriageResponse` | `function` | [L237-L286](../../../../../Hoshino-Backend/src/utils/privacyTriage.ts#L237-L286) | Parses small-LLM crash triage output into normalized UI card fields. |
