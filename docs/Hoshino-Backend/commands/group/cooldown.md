---
tags: [memory, backend, commands, group, cooldown, antispam]
aliases: [cooldown command, antispam command]
updated: 2026-12-01
---

# 🛡️ `cooldown` (`cooldown.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/cooldown.ts](../../../../Hoshino-Backend/src/commands/group/cooldown.ts)

> [!NOTE]
> Views personal/group anti-spam quota usage (accessible to all group members) or lets Group Admins / Bot Owners configure group sliding-window cooldown limits (`quota`, `windowMinutes`, enable/disable, reset to agent defaults, or reset a specific user's timer).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `cooldown`, `antispam`
- **Category**: `group`
- **Flags**: `inGroup: true`, `textOnly: true`
- **Usage**: `cooldown`, `cooldown on`, `cooldown off`, `cooldown set <quota> <minutes>`, `cooldown default`, `cooldown reset [@user]`

## ⚙️ Subcommands & Role Guards
1. **Default / `status` / `info`** *(All members)*: Displays effective `cooldownEnabled`, `quota` (default `3`), `windowMinutes` (default `5`), `warningThreshold`, `blacklistThreshold`, plus live `commandLoader.getRateLimitStatus()` count.
2. **Admin Guard (`!isAdmin && !isOwnerOrMaster`)**: All mutating subcommands below verify sender is Group Admin or Bot Owner:
   - `on` / `enable` / `1` -> enables `cooldownEnabled: true` in `agent_group_settings`.
   - `off` / `disable` / `0` -> disables `cooldownEnabled: false` for this group.
   - `set <quota> <minutes>` -> validates integers (`1 <= quota <= 100`, `1 <= minutes <= 1440`) and updates `cooldownQuota`, `cooldownWindowMinutes`, `cooldownEnabled: true`.
   - `default` / `resetdefault` -> clears per-group overrides (`null`) back to agent defaults.
   - `reset [@user]` -> resolves target from mention/digits/quoted/`ctx.senderJid` and calls `commandLoader.resetUserRateLimit()`.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/commandLoader|CommandLoader]]
