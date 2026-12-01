---
tags: [memory, backend, command, bluearchive, duel, pvp]
aliases: [Duel Command, Tactical PvP Command]
updated: 2026-12-01
---

# `duel` Command

> **Source Code**: [duel.ts](../../../../Hoshino-Backend/src/commands/bluearchive/duel.ts) (721 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Implements multi-user Tactical Challenge PvP duels with wagered Pyroxenes or Credits, 3-phase terrain battle simulation (`Street`, `Outdoor`, `Indoor`), transient challenge caching (`NodeCache`), and a PvP win/loss leaderboard.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["duel", "pvp", "tactical", "bet", "taruhan"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["duel @sensei 500", "duel @sensei 100000 credit", "duel 500 (replying to a Sensei's message)", "duel accept", "duel decline", "duel rank"]`
- **Flags**: `textOnly: true`

## Internal Structures & Helpers
- `PendingDuelChallenge` (internal interface): Tracks pending challenger/defender JIDs, chat context, wager amount, and wager currency (`"pyroxene" | "credit"`).
- `duelCache = new NodeCache({ stdTTL: 120, checkperiod: 30 })`: Stores pending duel invites for 120 seconds.
- `findPendingChallengeForSensei(agentId, chatJid, senseiIdentities)`: Looks up an active pending challenge matching any canonical/alias JID of the responder.
- `clearPendingChallenge(challenge)`: Deletes the resolved or declined challenge entry from `duelCache`.
- `extractTargetCandidateJids(args, ctx)`: Extracts candidate target JIDs from `@mentions` or quoted replies.

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity and full identity set via `resolveCanonicalSensei(ctx)`.
2. Inspects subcommands in `ctx.args`:
   - **`rank` / `leaderboard` / `top` / `stats`**: Renders top 10 Senseis ordered by PvP win/loss record.
   - **`decline` / `reject` / `tolak` / `cancel` / `batal`**: Finds and clears the pending challenge and notifies participants.
   - **`accept` / `terima` / `gas` / `yes` / `start`**:
     - Resolves both challenger and defender squads via `resolveSenseiSquad()` from [[Hoshino-Backend/commands/bluearchive/upgrade|upgrade]].
     - Runs a 3-phase combat simulation across `["Street", "Outdoor", "Indoor"]` terrains.
     - Computes elemental/armor matchups via `calculateArmorMultiplier` and `calculateTerrainMultiplier` ([[Hoshino-Backend/utils/schaledb|SchaleDB Utility]]), hit/crit rolls, `+20%` Special ATK support, and `+45%` HEAL support.
     - Atomically settles wagers and records stats via `gachaRepository.settlePvpDuel()`.
   - **Default (Challenge Creation)**:
     - Validates `baSettings.duelEnabled`, `duelMinBet`, and `duelMaxBet`.
     - Parses optional wager (default bet `200`, supports `"pyroxene"` or `"credit"` currency).
     - Stores challenge in `duelCache` (2-minute TTL) and sends an invite message mentioning the target Sensei.

## Error Handling & Edge Cases
- Rejects duels when `baSettings.duelEnabled` is disabled or wager falls outside `[duelMinBet, duelMaxBet]`.
- Supports quoted message replies as an alternative to `@mention` targets and clears stale cache entries on decline or acceptance.
