---
tags: [memory, backend, commands, utility, help]
aliases: [help command, menu command]
updated: 2026-12-09
---

# 📖 `help` (`help.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/help.ts](../../../../Hoshino-Backend/src/commands/utility/help.ts)

> [!NOTE]
> Dynamically renders a role-aware, group-policy-aware command menu or detailed single-command inspector mirroring the exact visibility rules of [[Hoshino-Backend/services/commandLoader|CommandLoader]].

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `help`, `menu`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `help`, `help all`, `help bluearchive`, `help sticker`, `menu gacha`

## ⚙️ Internal Helpers & Execution Logic
- **`getPrimaryName(cmd)`** & **`renderCommandDetail(cmd, prefix)`**: Renders aliases, access level, category, description, group requirements, allowed media types, cooldown, and usage examples.
- **`buildHelpMenuQuickButtons({ sortedCategories, prefix, isOwnerOrMaster })`**: Builds compact `nativeFlow` `quick_reply` category buttons + Full Text List + owner `.buttonmode` toggle capped at WhatsApp's `MAX_QUICK_REPLY_BUTTONS = 10` limit.
- **`renderFullHelpText(...)`** & **`renderCategoryHelpText(...)`**: Modular formatters for classic complete menu lists and per-category drilldowns.
- **Visibility Filtering (`canSee`)**: Runs in parallel against `commandRepository.getAllCommandToggles()` and `commandRepository.getGroupCommands()` (`max 2 DB queries`), hiding `owner`/`master` commands from non-owners, `inGroup` commands from DMs, `admin` commands from non-admins, globally disabled commands, and unregistered `needAdminRegisterThisCommand` / group-disabled commands.
- **Modes (`sendCommandMenu`, `flowKey: "help"`)**:
  - **Mode A (Root Hub `help`/`menu`)**: Sends an `interactive.nativeFlow` `quick_reply` category hub (`buildHelpMenuQuickButtons()`, replacing legacy `listMessage` rejected by WhatsApp with `479 smax-invalid`) when agent buttons are ON, defaulting directly to full Legacy text `renderFullHelpText()` when OFF (or on sync/async NACK fallback).
  - **Mode B (`help all` / `full` / `legacy`)**: Renders full role-aware text command list + optional "Category Menu" button.
  - **Mode C (`help <category>` / `cat:<category>`)**: Renders commands for that single category with quick return actions.
  - **Mode D (`help <command>`)**: Displays `renderCommandDetail()` if visible; treats unauthorized commands as not found so restricted commands are not leaked.
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|sendCommandMenu]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/commandLoader|commandLoader]], [[Hoshino-Backend/utils/logger|logger.ts]]
