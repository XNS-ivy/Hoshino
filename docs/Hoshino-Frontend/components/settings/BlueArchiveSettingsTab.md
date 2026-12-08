---
tags: [memory, frontend, components, settings, bluearchive]
aliases: [BlueArchiveSettingsTab]
updated: 2026-12-09
---

# `BlueArchiveSettingsTab`

> **Source Code**: [BlueArchiveSettingsTab.tsx](../../../../Hoshino-Frontend/src/components/settings/BlueArchiveSettingsTab.tsx) (572 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/settings/README|Settings Tabs MOC]]

## Role & Architectural Scope
Fetches, validates, edits, and resets per-agent `AgentBlueArchiveSettings` governing Gacha rates/costs, Daily rewards/tickets, PvP Duel wagering rules, and Raid/Bounty/Bond multipliers using declarative `NumericFieldConfig[]` groups and skewed tactical switches.

## Props, Defaults & API Operations
- `BlueArchiveSettingsTabProps`: `{ agentId: string; onShowToast: (type: "success" | "error", message: string) => void }`
- `DEFAULT_SETTINGS`: `gacha3StarRate: 3.0`, `gacha2StarRate: 18.5`, `gacha1StarRate: 78.5`, `gachaSingleCost: 120`, `gachaTenCost: 1200`, `sparkCost: 200`, `dailyPyroxenes: 1200`, `dailyCredits: 250000`, `dailyResetHour: 6`, `dailyRaidTickets: 3`, `dailyBountyTickets: 3`, `duelEnabled: true`, `duelMinBet: 10`, `duelMaxBet: 5000000`, `duelFeePercent: 0`, `raidTicketsMax: 3`, `bountyTicketsMax: 3`, `raidCreditMultiplier: 1.0`, `bountyDropMultiplier: 1.0`, `bondXpMultiplier: 1.0`, `relationshipRewardPyroxenes: 20`.
- Endpoints: `GET` / `PATCH /api/agents/:agentId/bluearchive/settings` and `POST /api/agents/:agentId/bluearchive/settings/reset` (with confirmation prompt).
- Computes live `totalRates` sum (`gacha3StarRate + gacha2StarRate + gacha1StarRate`) for rate sanity inspection.
