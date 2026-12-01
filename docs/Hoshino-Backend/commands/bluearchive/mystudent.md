---
tags: [memory, backend, command, bluearchive, mystudent]
aliases: [MyStudent Command, Roster Command]
updated: 2026-12-01
---

# `mystudent` Command

> **Source Code**: [mystudent.ts](../../../../Hoshino-Backend/src/commands/bluearchive/mystudent.ts) (544 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Displays Sensei's recruited student roster overview, star-rarity filters, or a detailed individual student dossier combining progression stats, Eleph exchange yield, and Bond / Memorial Lobby unlock status.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["mystudent", "students", "pyroxene"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["mystudent", "mystudent 5", "mystudent 4", "mystudent 3", "mystudent 2", "mystudent 1", 'mystudent "Mari"', "mystudent Hoshino"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Resolves canonical Sensei identity via `resolveCanonicalSensei(ctx)`.
2. Parses query arguments to select one of three modes:
   - **Star Filter (`1`..`5`)**: Lists owned students matching the requested star grade.
   - **Empty / `"all"` / `"profile"`**: Displays global Sensei profile overview including `collection.length/274` total roster progress and owned counts grouped by `1★`–`5★`.
   - **`<studentName>` Inspection**:
     - Applies `getStudentMatchScore` anti-hijack matching against Sensei's owned roster and SchaleDB.
     - If present in SchaleDB but not yet recruited, replies with `"MURID BELUM DIREKRUT"` along with student reference info.
     - If owned, renders full progression details, duplicate Eleph exchange yield, and `momoRepository.getBond()` status (`Rank / 20`, plus Memorial Lobby Rank 5 lock status), paired with student artwork.

## Error Handling & Edge Cases
- Prevents ambiguous short substring matches from hijacking an unowned student lookup into a false match via `getStudentMatchScore`.
- Handles students without prior Bond records by displaying default initial rank status.
