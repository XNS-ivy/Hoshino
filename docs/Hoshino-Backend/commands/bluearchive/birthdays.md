---
tags: [memory, backend, command, bluearchive, birthday]
aliases: [birthdays command, upcomingbday command]
updated: 2027-01-01
---

# `birthdays.ts` — Today's & Upcoming Student Birthdays Command

> **Source**: [birthdays.ts](../../../../Hoshino-Backend/src/commands/bluearchive/birthdays.ts)
> **Parent MOC**: [[Hoshino-Backend/commands/bluearchive/README|commands/bluearchive/README]]

- **Triggers**: `["birthdays", "upcomingbday", "cekultah", "bdaylist"]`
- **Usage**: `birthdays`, `birthdays 14`, `birthdays 30`
- **Behavior**: Lists today's celebrating students (plus dynamic Sharp banner + quick-reply claim button if group announcement is enabled) and upcoming birthdays over the next `1..365` days (default `7`).
