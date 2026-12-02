---
tags: [memory, backend, command, downloaders, instagram, threads]
aliases: [instagram, ig, igdl, reels, threads]
updated: 2026-12-02
---

# 📸 `instagram` Command

**Source Code**: [Hoshino-Backend/src/commands/downloaders/instagram.ts](../../../../Hoshino-Backend/src/commands/downloaders/instagram.ts)

> [!NOTE]
> Downloads public Instagram Posts, Reels, Carousels, and Meta Threads media via [[Hoshino-Backend/utils/instagram|instagram.ts]].

---

## 📋 Command Metadata
- **Triggers**: `instagram`, `ig`, `igdl`, `reels`, `threads`
- **Category**: `downloaders`
- **Access**: All users (`textOnly: true`, `executionTimeout: 90000`)

## 🔧 Execution Flow
1. Resolves candidate URL from `args[0]` or quoted message text (`instagram.com`, `instagr.am`, `threads.net`, `threads.com`).
2. Validates format via `isValidInstagramOrThreadsUrl(candidate)`.
3. Calls `extractInstagramOrThreadsMedia(candidate)` and dispatches carousels or single videos/photos with `deliverInstagramOrThreadsMedia(...)`.
