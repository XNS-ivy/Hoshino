---
tags: [memory, backend, command, bluearchive, student, schaledb]
aliases: [Student Command, Schale Encyclopedia Command]
updated: 2026-12-01
---

# `student` Command

> **Source Code**: [student.ts](../../../../Hoshino-Backend/src/commands/bluearchive/student.ts) (114 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Queries the SchaleDB student encyclopedia to display canonical character metadata, combat classifications, voice actor, biography, up to 3 alternative variants, and official artwork.

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["student", "ba", "murid", "schale"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["student hoshino", "ba shiroko", "student mika", "student aru", "ba hoshino swimsuit"]`
- **Flags**: `textOnly: true`

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Validates non-empty student search query.
2. Calls `searchSchaleStudent(query)` from [[Hoshino-Backend/utils/schaledb|SchaleDB Utility]].
3. Formats returned SchaleDB record: school, club, squad role, bullet/armor types, weapon, voice actor (CV), birthday/age, character bio, and up to 3 alternative outfit variants.
4. Fetches collection/portrait image buffer via `fetchSchaleImageBuffer()` and replies with artwork + formatted profile caption.

## Error Handling & Edge Cases
- Reports a clear "student not found" message when `searchSchaleStudent()` yields no match.
- Falls back to text reply if remote artwork download fails.
