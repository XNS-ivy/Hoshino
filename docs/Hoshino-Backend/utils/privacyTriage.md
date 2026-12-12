---
tags: [memory, backend, utils, privacy, triage, local-llm]
aliases: [PrivacyTriage, privacyTriage.ts]
updated: 2026-12-11
---

# 🛡️ Privacy Chat Digest & Crash Triage Helpers (`src/utils/privacyTriage.ts`)

> **Source Code**: [privacyTriage.ts](../../../Hoshino-Backend/src/utils/privacyTriage.ts)
> **Directory MOC**: [[Hoshino-Backend/utils/README|Backend Utilities MOC]]

## Role & Architectural Scope
Builds compact, secret-redacted prompt payloads bounded for small quantized models (`0.5B–3B`) and parses structured JSON or fallback plain prose for WhatsApp unread chat digests and Crashlytics issue triage.

## Exports & Functions
- `ChatUnreadSummaryResult`, `CrashTriageResult`
- `extractMessageSnippet(msg)`: Extracts safe text/caption/title/poll preview strings from stored JSONB `MessageRecord.content`.
- `formatChatDigestMessages(chatName, unreadCount, messages)`: Bounds up to 40 recent messages (`~5,500` chars) with sender label masking and `redactSensitiveText()`.
- `parseChatDigestResponse(rawText, analyzedCount, unreadCount, model, durationMs)`: Extracts `{ summary, keyTopics, actionItems }` from JSON or fenced code blocks, falling back cleanly to plain prose.
- `formatCrashTriageMessages(issue, latestEvent)`: Passes redacted error message, truncated top 18 stack lines, and last 8 breadcrumbs into a concise diagnostic prompt.
- `parseCrashTriageResponse(rawText, model, durationMs, fallbackSource)`: Extracts `{ rootCause, impactedModule, severityAssessment, suggestedFix, confidence }` with low-confidence fallback if small model outputs prose.
