---
tags: [memory, backend, command, bluearchive, daily]
aliases: [Daily Command]
updated: 2026-12-01
---

# `daily` Command

> **Source Code**: [daily.ts](../../../../Hoshino-Backend/src/commands/bluearchive/daily.ts) (40 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Handles Sensei's daily login/work bonus claim (`+1,200 Pyroxenes`, `+250,000 Credits`, Activity Reports, and Raid/Bounty ticket refresh) gated by the daily `06:00 WIB` reset schedule.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["daily"]`
- **Category**: `"bluearchive"`
- **Description**: `"Claim Arona's daily Sensei work bonus (+1,200 Pyroxenes, +250,000 Credits, Activity Reports, and Raid/Bounty ticket refresh)"`
- **Usage**: `["daily"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)` from [[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]].
2. Calls `gachaRepository.claimDaily(ctx.agentId, senseiJid)` from [[Hoshino-Backend/repositories/gacha.repository|Gacha Repository]].
3. **Branching**:
   - If `res.success` is truthy: replies with a confirmation message detailing granted Pyroxenes, Credits, Activity Reports, ticket refresh, and updated balance.
   - If `res.success` is falsy: replies with remaining cooldown hours/minutes and notes `Daily reset at 06:00 WIB`.

## Error Handling & Edge Cases
- Wraps database execution in `try/catch`, logs failures with [[Hoshino-Backend/utils/logger|Logger]] (`logger.error`), and sends an error notice back to the chat on failure.
