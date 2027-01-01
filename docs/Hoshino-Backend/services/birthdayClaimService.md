---
tags: [memory, backend, service, bluearchive, birthday]
aliases: [birthdayClaimService, Passive Birthday Wish]
updated: 2027-01-01
---

# `birthdayClaimService.ts` — Shared Birthday Claim & Passive Wish Router

> **Source**: [birthdayClaimService.ts](../../../Hoshino-Backend/src/services/birthdayClaimService.ts)
> **Parent MOC**: [[Hoshino-Backend/services/README|services/README]] · **Task**: [[tasks/solved/TASK-057-student-birthday-announcements|TASK-057]]

## Role & Architectural Scope
Shared claim orchestration consumed by:
1. Interactive quick-reply button clicks (`claimSource: "button"`).
2. Explicit `.birthdayclaim` command (`claimSource: "command"`).
3. Non-prefix group chat wishes (`claimSource: "manual_wish"`) invoked from [[Hoshino-Backend/services/commandLoader|commandLoader.ts]].

Uses `hasBirthdayWishKeyword(body)` before any DB or SchaleDB access so normal chat messages incur near-zero overhead.

## Key Exports
- `getTodayBirthdaySnapshot(agentId, now?)`
- `claimBirthdayCharacters(params)` — supports 1 or multiple birthday students on the same day.
- `formatBirthdayClaimReply(result, prefix)`
- `maybeHandlePassiveBirthdayWish(params)`
