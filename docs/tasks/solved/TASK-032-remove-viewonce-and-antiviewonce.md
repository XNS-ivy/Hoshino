---
id: TASK-032
status: solved
tags: [task, solved, backend, frontend, moderation, viewonce]
aliases: [TASK-032, Remove ViewOnce and Anti-ViewOnce]
created: 2026-12-09
updated: 2026-12-09
---

# ✅ `TASK-032`: Remove `.rvo` (`viewonce`) & Anti-ViewOnce Features

> **Status**: ✅ Solved (Backend, Frontend & Docs Verified)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

> [!IMPORTANT]
> WhatsApp server-side enforcement (`view_once_unavailable_fanout`) withholds ViewOnce media encryption keys and locators from linked companion devices across WhatsApp Web / Baileys sessions, making both manual `.rvo` unwrapping and passive group Anti-ViewOnce non-functional in live environments.
> Per user confirmation, remove both commands (`viewonce.ts`, `antiviewonce.ts`), `viewOnceHelper.ts`, runtime Anti-ViewOnce moderation, API validation, and Frontend settings UI toggle while preserving the PostgreSQL `anti_viewonce_enabled` column in [db.ts](../../../Hoshino-Backend/src/utils/db.ts) and [migration.repository.ts](../../../Hoshino-Backend/src/repositories/migration.repository.ts) for backward database compatibility.

---

## 🎯 Objective & Scope

1. Remove `src/commands/utility/viewonce.ts`, `src/commands/group/antiviewonce.ts`, and `src/modules/baileys/utils/viewOnceHelper.ts`.
2. Remove passive Anti-ViewOnce logic from [groupModeration.ts](../../../Hoshino-Backend/src/modules/baileys/utils/groupModeration.ts), [interactiveMessages.ts](../../../Hoshino-Backend/src/modules/baileys/utils/interactiveMessages.ts), [command.repository.ts](../../../Hoshino-Backend/src/repositories/command.repository.ts), [agents.ts](../../../Hoshino-Backend/src/routes/agents.ts), [commandLoader.ts](../../../Hoshino-Backend/src/services/commandLoader.ts), and [ai.ts](../../../Hoshino-Backend/src/utils/ai.ts).
3. Remove the `Anti-ViewOnce` toggle from [GroupSettingsTab.tsx](../../../Hoshino-Frontend/src/components/settings/GroupSettingsTab.tsx) and `antiViewOnceEnabled` from [settingsTypes.ts](../../../Hoshino-Frontend/src/components/settings/settingsTypes.ts).
4. Keep `anti_viewonce_enabled BOOLEAN DEFAULT false` in [db.ts](../../../Hoshino-Backend/src/utils/db.ts) & [migration.repository.ts](../../../Hoshino-Backend/src/repositories/migration.repository.ts), and keep quiet `isViewOnce` stub debug logging in [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts) so withheld stubs do not spam warnings.
5. Update unit tests ([groupModeration.test.ts](../../../Hoshino-Backend/tests/groupModeration.test.ts), [urgentCrashlyticsFixes.test.ts](../../../Hoshino-Backend/tests/urgentCrashlyticsFixes.test.ts)), verify Backend + Frontend builds/tests/linters, and synchronize `docs/`.

---

## ✅ Verification Summary (`2026-12-09`)
- **Backend (`Hoshino-Backend/`)**: `bun run typecheck` (`0` errors), `bunx biome lint .` (`169` files, `0` errors/warnings), and `bun test` (`72 pass`, `0 fail`, `509 expect()`).
- **Frontend (`Hoshino-Frontend/`)**: `bun run typecheck` (`0` errors), `bun run lint` (`86` files, `0` warnings/errors), and `bun run build` (`vite build` succeeded cleanly).
- **Database Compatibility**: Retained `anti_viewonce_enabled BOOLEAN DEFAULT false` DDL in [db.ts](../../../Hoshino-Backend/src/utils/db.ts) and [migration.repository.ts](../../../Hoshino-Backend/src/repositories/migration.repository.ts), plus quiet `msg.key.isViewOnce` `logger.debug` guard in [message.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/message.handler.ts).
