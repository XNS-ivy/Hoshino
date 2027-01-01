---
tags: [memory, backend, command, group, birthday]
aliases: [birthday command, bday command, ultah command]
updated: 2027-01-01
---

# `birthday.ts` — Group Admin Student Birthday Toggle

> **Source**: [birthday.ts](../../../../Hoshino-Backend/src/commands/group/birthday.ts)
> **Parent MOC**: [[Hoshino-Backend/commands/group/README|commands/group/README]]

- **Triggers**: `["birthday", "bday", "ultah", "birthdayannounce"]`
- **Access**: `inGroup: true`, `inGroupAccess: "admin"` (group admins & bot owners only)
- **Behavior**: Enables/disables `birthday_announce_enabled` in `public.agent_group_settings`, or reports status + slots (`06:00, 12:00, 18:00`) + today's birthday + next upcoming student.
