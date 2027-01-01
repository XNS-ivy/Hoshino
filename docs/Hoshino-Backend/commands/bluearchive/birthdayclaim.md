---
tags: [memory, backend, command, bluearchive, birthday]
aliases: [birthdayclaim command, bdayclaim command]
updated: 2027-01-01
---

# `birthdayclaim.ts` — Student Birthday Pyroxene Claim Command

> **Source**: [birthdayclaim.ts](../../../../Hoshino-Backend/src/commands/bluearchive/birthdayclaim.ts)
> **Parent MOC**: [[Hoshino-Backend/commands/bluearchive/README|commands/bluearchive/README]]

- **Triggers**: `["birthdayclaim", "bdayclaim", "hbclaim"]`
- **Access**: `inGroup: true` (requires `birthday_announce_enabled = true`)
- **Behavior**: Target of both interactive quick-reply buttons and manual commands (`birthdayclaim`, `birthdayclaim all`, `birthdayclaim <name>`). Awards configured `birthdayRewardPyroxenes` (default `600`) per owned birthday student once per day via [[Hoshino-Backend/services/birthdayClaimService|birthdayClaimService.ts]].
