---
tags: [memory, backend, command, bluearchive, momotalk, bond]
aliases: [MomoTalk Command, Bond Command]
updated: 2026-12-09
---

# `momotalk` Command

> **Source Code**: [momotalk.ts](../../../../Hoshino-Backend/src/commands/bluearchive/momotalk.ts) (749 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Provides interactive student MomoTalk chat episodes, Sensei reply choices, Bond Rank progression (`Rank 1..20`), live Wiki scraping + fallback dialogue scenarios, canvas-rendered MomoTalk chat PNG cards, and Memorial Lobby unlocks at Bond Rank 5.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["momotalk", "momo", "talk", "bond", "affection"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["momo", "momo 1", "momo 2", "momo 3", "momo hoshino", "momo shiroko", "bond"]`
- **Flags**: `textOnly: true`

## Internal Constants & Helpers
- `MOMO_DIALOGUES`: Curated fallback dialogue scripts for signature students (`hoshino`, `shiroko`, `serika`, `nonomi`, `ayane`, `mika`, `mari`, `himari`).
- `renderProgressBar(current, max)`: Formats a text-based Bond EXP progress bar.

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)`.
2. **`bond` trigger or `list` / `profile` arg**:
   - Queries `momoRepository.getAllBonds()` from [[Hoshino-Backend/repositories/momo.repository|Momo Repository]] and renders Sensei's student affection overview.
3. **Active Session + Reply Choice (`1`..`3`)**:
   - Clears the pending session (`momoRepository.clearSession()`) and awards Bond EXP (`momoRepository.addBondExp()`).
   - If the student reaches or has `unlockedMemorialLobby` at Rank 5, prioritizes sending the Memorial Lobby artwork.
   - Otherwise renders a MomoTalk reply PNG card via `renderMomoTalkCard()` from [[Hoshino-Backend/utils/momotalkScraper|MomoTalk Scraper]].
4. **Starting a New MomoTalk Episode (`momo <student>` or default)**:
   - Resolves owned student via `getStudentMatchScore(...) >= 5000` to prevent short substring hijacks.
   - Fetches episode scenarios via `getOrScrapeStudentMomoTalks()` (Wiki scraper), falling back to `MOMO_DIALOGUES` or procedural scenario prompts when unavailable.
   - Persists active interactive session (`momoRepository.setSession()` with 5-minute lifetime).
   - Dispatches via [[Hoshino-Backend/modules/baileys/utils/commandMenuPanel|sendCommandMenu]] (`flowKey: "momotalk"`, `cleanupPreviousOnReplace: false`): attaches the rendered MomoTalk PNG card (or portrait fallback) as `interactive.header` with quick-reply buttons `[1]`, `[2]`, `[3]` (`momo 1`..`3`) when interactive buttons are enabled, seamlessly falling back to `{ image, caption }` in Legacy mode or on send rejection.

## Error Handling & Edge Cases
- Guards against unintended substring matches on student names via `getStudentMatchScore >= 5000`.
- Gracefully degrades from Wiki scrape -> curated `MOMO_DIALOGUES` -> procedural dialogue, and from PNG card rendering -> portrait artwork if canvas rendering fails.
