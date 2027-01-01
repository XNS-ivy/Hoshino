---
tags: [memory, backend, repository, postgresql, bluearchive, birthday]
aliases: [BirthdayRepository, birthday.repository]
updated: 2027-01-01
---

# `birthday.repository.ts` — Student Birthday SQL Repository

> **Source**: [birthday.repository.ts](../../../Hoshino-Backend/src/repositories/birthday.repository.ts)
> **Parent MOC**: [[Hoshino-Backend/repositories/README|repositories/README]] · **Task**: [[tasks/solved/TASK-057-student-birthday-announcements|TASK-057]]

## Role & Architectural Scope
Owns all PostgreSQL queries for `public.student_birthday_announcements` (slot idempotency across restarts) and `public.student_birthday_claims` (atomic `1×` per user per birthday character per day across all 3 daily slots and all enabled groups).

## Key Methods
- `getEnabledBirthdayGroups(agentIds)` — groups where `bot_enabled = true` and `birthday_announce_enabled = true`.
- `tryClaimAnnouncementSlot(params)` — atomic `INSERT ... ON CONFLICT DO NOTHING`.
- `releaseAnnouncementSlot(agentId, groupJid, dayKey, slotHour)` — allows retry on transient send error inside grace window.
- `recordAnnouncementMessageId(agentId, groupJid, dayKey, slotHour, messageId)`.
- `findOwnedVariant(agentId, userJid, variantIds)` — checks `public.sensei_students` across base and alt outfits.
- `hasClaimedToday(agentId, userJid, characterKey, dayKey)`.
- `tryClaimBirthdayReward(params)` — atomic claim insert + `gachaRepository.addPyroxenes()` payout.
