---
id: TASK-015
status: solved
tags: [task, solved, backend, frontend, group, productivity, moderation]
aliases: [TASK-015, Group Productivity Moderation and Broadcast]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-015`: Group Productivity, Advanced Moderation & Safe Owner Broadcast

> **Status**: ✅ Solved — Ready for Runtime Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Implemented Scope
1. **Persistent Reminders & AFK Mode**:
   - Added `public.agent_reminders` and `public.agent_afk` in [[Hoshino-Backend/utils/db|db.ts]], backed by [[Hoshino-Backend/repositories/productivity.repository|productivity.repository.ts]].
   - Added 15s persistent delivery loop [[Hoshino-Backend/services/reminderScheduler|reminderScheduler.ts]] integrated into [[Hoshino-Backend/index|index.ts]], passive AFK hook [[Hoshino-Backend/modules/baileys/utils/afkHelper|afkHelper.ts]] in [[Hoshino-Backend/services/commandLoader|commandLoader.ts]], and commands [[Hoshino-Backend/commands/utility/remind|remind.ts]] & [[Hoshino-Backend/commands/utility/afk|afk.ts]].
2. **Group Notes / FAQ Repository**:
   - Added `public.agent_group_notes` and single-purpose commands [[Hoshino-Backend/commands/group/note|note.ts]], [[Hoshino-Backend/commands/group/addnote|addnote.ts]], and [[Hoshino-Backend/commands/group/delnote|delnote.ts]].
3. **Anti-Toxic Filter & Custom Welcome/Goodbye Templates**:
   - Extended `public.agent_group_settings` (`anti_toxic_enabled`, `toxic_words`, `welcome_template`, `goodbye_template`), [[Hoshino-Backend/repositories/command.repository|command.repository.ts]], [[Hoshino-Backend/routes/agents|agents.ts]], [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]], [[Hoshino-Backend/modules/baileys/handlers/group.handler|group.handler.ts]], and Frontend [[Hoshino-Frontend/components/settings/GroupSettingsTab|GroupSettingsTab.tsx]].
   - Added dedicated group admin commands [[Hoshino-Backend/commands/group/antitoxic|antitoxic.ts]], [[Hoshino-Backend/commands/group/setwelcome|setwelcome.ts]], and [[Hoshino-Backend/commands/group/setgoodbye|setgoodbye.ts]].
4. **Rate-Limited Owner Broadcast**:
   - Added [[Hoshino-Backend/commands/owner/broadcast|broadcast.ts]] (`.broadcast` / `.bc` / `.bcgc` / `.bcall`) with scope filters, dry-run `--preview`, clamped delay `--delay=2..30`, random jitter, and media caption support.

## ✅ Verification
- Unit tests in `tests/productivityBroadcast.test.ts` (6/6 passing) + full backend suite (44 pass, 0 fail), `bun run typecheck`, `bunx biome lint .`, and Frontend `typecheck` + `oxlint` + `vite build` all passed cleanly.
