---
id: TASK-008
status: solved
tags: [task, solved, backend, frontend, baileys, group, moderation]
aliases: [TASK-008, Group Management & Auto-Moderation]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-008`: WhatsApp Group Management & Auto-Moderation Expansion

> **Status**: ✅ Solved (Typecheck, lint, unit tests, frontend build & `path-resolver --audit` passed; live WhatsApp group runtime test pending)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Expand Hoshino's `group` module beyond basic `kick` / `delete` / `welcome` / `goodbye` / `bot` / `cooldown` to cover full WhatsApp group administration and passive group moderation:
  1. Participant role & membership actions (`promote`, `demote`, `add`).
  2. Group chat & invite settings (`opengroup`, `closegroup`, `linkgroup`, `revokelink`, `ephemeral`).
  3. Join request management (`joinrequests`, `approve`, `reject`).
  4. Group broadcast mentions (`hidetag`, `tagall`).
  5. Passive per-group auto-moderation (`antilink`, `antiviewonce`), persisted in PostgreSQL and manageable from both WhatsApp commands and Frontend `GroupSettingsTab`.

## 🧩 Related Modules
- [[Hoshino-Backend/commands/group/README|Group Commands MOC (27)]]
- [[Hoshino-Backend/modules/baileys/utils/groupHelper|Group Helper (`groupHelper.ts`)]]
- [[Hoshino-Backend/modules/baileys/utils/groupModeration|Group Auto-Moderation (`groupModeration.ts`)]]
- Retired `viewOnceHelper.ts` (see [[tasks/solved/TASK-032-remove-viewonce-and-antiviewonce|TASK-032]])
- [[Hoshino-Backend/modules/baileys/handlers/group.handler|Group Handler (`group.handler.ts`)]]
- [[Hoshino-Backend/repositories/command.repository|Command Repository]] & [[Hoshino-Backend/repositories/migration.repository|Migration Repository]]
- [[Hoshino-Backend/services/commandLoader|Command Loader]] & [[Hoshino-Backend/routes/agents|Agent Routes]]
- [[Hoshino-Frontend/components/settings/GroupSettingsTab|GroupSettingsTab]]

## 🧠 Architecture & Implementation Plan
- **Baileys APIs (`baileys ^7.0.0-rc14`)**:
  - `sock.groupParticipantsUpdate(jid, participants, "promote" | "demote" | "add")` — inspects returned per-participant `status` codes (`"200"`, `"403"`, `"404"`, `"409"`).
  - `sock.groupSettingUpdate(jid, "announcement" | "not_announcement")`.
  - `ctx.getGroupInviteCode()` (`sock.groupInviteCode`) & `sock.groupRevokeInvite(jid)`.
  - `sock.groupToggleEphemeral(jid, 0 | 86400 | 604800 | 7776000)` paired with `GroupMetadata.ephemeralDuration`.
  - `sock.groupRequestParticipantsList(jid)` & `sock.groupRequestParticipantsUpdate(jid, participants, "approve" | "reject")`.
- **Database Schema Changes (`Hoshino-Backend/src/utils/db.ts`)**:
  - Added `anti_link_enabled BOOLEAN DEFAULT false` and `anti_viewonce_enabled BOOLEAN DEFAULT false` to `public.agent_group_settings` (with idempotent `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`).
  - Synchronized `command.repository.ts`, `migration.repository.ts`, and `routes/agents.ts` (`PATCH /api/agents/:id/groups/:jid`).
- **Shared Utilities & Handlers**:
  - Extracted reusable `extractTargetJidsFromContext`, `resolveGroupTarget`, `updateParticipantWithFallback`, `parseToggleFlag`, `extractInviteCode`, `executeJoinRequestDecision` into `groupHelper.ts` (reused by refactored `kick.ts` and new participant/join commands).
  - Extracted `viewOnceHelper.ts` reused cleanly by both `commands/utility/viewonce.ts` and passive `antiViewOnce`.
  - Added `groupModeration.ts` invoked from `commandLoader.executeMessage()` when `isGroup && groupSettings.botEnabled`.
  - Updated `group.handler.ts` to keep `groupCache` synced and emit analytics for `promote` / `demote` without duplicate announcements.
- **15 New Single-Responsibility Group Commands**:
  - `promote`, `demote`, `add`, `opengroup`, `closegroup`, `linkgroup`, `revokelink`, `ephemeral`, `joinrequests`, `approve`, `reject`, `hidetag`, `tagall`, `antilink`, `antiviewonce` (plus `utils/ai.ts` catalog sync).
- **Frontend UI Sync**:
  - Extended `GroupSettingsItem` and toggle controls in `GroupSettingsTab.tsx` + `AgentSettingsModal.tsx` with `Anti-Link` and `Anti-ViewOnce`.

## 🛡️ Edge Cases & Guardrails
- Protect Bot account (`resolveBotIdentities`), Bot Owners (`commandRepository.isOwner`), and Group Creator (`superadmin`) from `demote` and exempt Group Admins + Bot Owners from `antiLink` deletion.
- Require `isBotAdmin` before calling `{ delete }` in `antiLink`; avoid silent error spam when bot is not admin.
- Strictly enforce `strictViewOnceOnly: true` for passive `antiViewOnce` so normal images/videos are never re-sent.
- Cap link-inspection string length (`<= 4000` chars) with bounded regex to prevent ReDoS.

## 🔍 Verification
- Backend `bun run typecheck`, `bunx biome lint .`, `bunx biome check` on touched files, and `bun test` (`7 pass, 0 fail` across `tests/groupModeration.test.ts` and `tests/soundSticker.test.ts`).
- Frontend `bun run typecheck`, `bun run lint`, and `bun run build`.
- Vault `path-resolver --audit` (`0` broken links). Live WhatsApp group runtime execution pending.
