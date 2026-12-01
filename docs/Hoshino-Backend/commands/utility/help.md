---
tags: [memory, backend, commands, utility, help]
aliases: [help command, menu command]
updated: 2026-12-01
---

# 📖 `help` (`help.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/help.ts](../../../../Hoshino-Backend/src/commands/utility/help.ts)

> [!NOTE]
> Dynamically renders a role-aware, group-policy-aware command menu or detailed single-command inspector mirroring the exact visibility rules of [[Hoshino-Backend/services/commandLoader|CommandLoader]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `help`, `menu`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `help`, `help sticker`, `menu gacha`, `help yt`

## ⚙️ Internal Helpers & Execution Logic
- **`getPrimaryName(cmd)`** & **`renderCommandDetail(cmd, prefix)`**: Renders aliases, access level, category, description, group requirements, allowed media types, cooldown, and usage examples.
- **Visibility Filtering (`canSee`)**: Runs in parallel against `commandRepository.getAllCommandToggles()` and `commandRepository.getGroupCommands()` (`max 2 DB queries`), hiding `owner`/`master` commands from non-owners, `inGroup` commands from DMs, `admin` commands from non-admins, globally disabled commands, and unregistered `needAdminRegisterThisCommand` / group-disabled commands.
- **Modes**:
  - **Mode A (Overview)**: Groups visible commands by `CATEGORY_METADATA` (`bluearchive`, `downloaders`, `waifuimages`, `utility`, `group`, `owner`) sorted by `order`.
  - **Mode B (`help <command>`)**: Displays `renderCommandDetail()` if visible; treats unauthorized commands as not found so restricted commands are not leaked.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/commandLoader|commandLoader]], [[Hoshino-Backend/utils/logger|logger.ts]]
