---
tags: [memory, backend, repository, productivity, reminders, afk, notes]
aliases: [ProductivityRepository, agent_reminders, agent_afk, agent_group_notes]
updated: 2026-12-02
---

# 🗒️ Productivity Repository (`productivity.repository.ts`)

**Source Code**: [Hoshino-Backend/src/repositories/productivity.repository.ts](../../../Hoshino-Backend/src/repositories/productivity.repository.ts)

> [!NOTE]
> Singleton PostgreSQL repository managing persistent scheduled reminders (`agent_reminders`), cross-identity AFK states (`agent_afk`), and per-group notes/FAQs (`agent_group_notes`).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/db|db]] (`sql`), [[Hoshino-Backend/repositories/command.repository|commandRepository]] (`normalizeJid`, `normalizeJidList`, `expandUserJidVariants`)
- **Consumers**: [[Hoshino-Backend/services/reminderScheduler|reminderScheduler]], [[Hoshino-Backend/modules/baileys/utils/afkHelper|afkHelper]], [[Hoshino-Backend/commands/utility/remind|remind.ts]], [[Hoshino-Backend/commands/utility/afk|afk.ts]], [[Hoshino-Backend/commands/group/note|note.ts]], [[Hoshino-Backend/commands/group/addnote|addnote.ts]], [[Hoshino-Backend/commands/group/delnote|delnote.ts]]

---

## 🔧 Exported Functions & Methods
- **`normalizeNoteKey(rawKey: string): string`**: Converts note identifiers into safe lowercase slugs (`^[a-z0-9_-]{1,64}$`).
- **Reminders**: `createReminder()`, `listPendingReminders()`, `cancelReminder()` (creator OR admin/owner override), `claimDueReminders()` (atomic `FOR UPDATE SKIP LOCKED` batch claim scoped to active agents).
- **AFK Mode**: `setAfk()`, `getAfkForIdentities()`, `clearAfkForIdentities()` using expanded `@lid`/`@s.whatsapp.net` user identities.
- **Group Notes**: `upsertGroupNote()`, `getGroupNote()`, `listGroupNotes()`, `deleteGroupNote()`.
