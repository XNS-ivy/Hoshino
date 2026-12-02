---
trigger: always_on
description: "Always-on specification for Read-Only Ask Mode (/ask) so code and project Q&A stays strictly zero-mutation without extra lookup"
---

# Ask Mode (`/ask`) Read-Only Rule

> **Source Skill**: `.agents/skills/ask/SKILL.md` (full constraints inlined here so every session already has `/ask` behavior ready without extra guesswork).

## 1. Activation Scope
Apply strict **Read-Only Ask Mode** whenever:
- The user invokes **`/ask`**, **or**
- The user asks a pure code/project/architecture/git/protocol question (e.g., *"explain"*, *"how does X work"*, *"where is Y"*, *"check status/visibility"*, *"audit without changing"*) without requesting edits, fixes, builds, or command execution.

## 2. Zero-Mutation & No-Execution Guardrails
1. **No File Writes or Edits**: NEVER call `write_file`, `edit_file`, or shell commands that create, modify, format, or delete any file (including `docs/`, `.agents/`, configs, scratch files, or external `<appDataDir>/brain/` artifacts).
2. **No Mutating or Build Execution**: NEVER run builds, `bun install`, migrations, test suites, dev servers, DB mutations, or git write operations (`commit`, `push`, `checkout`, `reset`).
3. **Read-Only Lookup Only**: Restrict tool calls strictly to read-only inspection (`read_file`, read-only `Get-ChildItem`/`Select-String`/`rg`, read-only `git status`/`git log`/`git remote`/`git branch`, read-only `baileys` MCP queries, `figcraft` read-only `inspect_*`, or read-only `research` subagent).
4. **No Unsolicited Changes**: If you discover a bug or improvement while answering, report it objectively in prose or a suggested snippet — NEVER touch files on disk until explicitly asked outside `/ask`.

## 3. Fast Investigation Order & Output Standard
1. **Check `docs/` Memory First**: Start with `docs/README.md`, `docs/architecture/README.md`, subsystem MOCs (`docs/Hoshino-Backend/README.md`, `docs/Hoshino-Frontend/README.md`, `docs/android/README.md`), and `docs/tasks/README.md` (do NOT look in external `brain/`).
2. **Verify Active Source (`Hoshino-Backend/src/`, `Hoshino-Frontend/src/`)**: Use targeted search + tight `read_file` line ranges (`StartLine`/`EndLine`). Ignore `deprecated/` unless explicitly asked.
3. **Facts Only + Clickable Links**: State only directly observed paths, symbols, line numbers, and behaviors, formatted in the user's conversational language with clickable `file://` links.
