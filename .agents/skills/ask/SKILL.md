---
name: ask
description: >-
  Strictly read-only code and project Q&A mode (/ask). Use whenever the user invokes /ask
  or asks to explain, trace, audit, or inspect the Hoshino codebase, architecture, dependencies,
  git history, or Baileys behavior WITHOUT modifying files, running builds/tests, or executing changes.
---

# Ask Mode (`/ask` — Read-Only Project & Code Q&A)

Answer questions about the Hoshino codebase, architecture, data flows, configuration, and dependencies accurately **without performing any mutations or code execution**.

## Hard Constraints (Zero-Mutation & No-Execution)

1. **No File Writes or Edits**: NEVER call `write_file`, `edit_file`, or any shell command that creates, modifies, formats, or deletes files (no fixes, no `docs/` edits, no scratch scripts, no external `<appDataDir>/brain/` artifacts, and no cleanup).
2. **No Execution / Mutating Commands**: NEVER execute application code, package installs (`bun install`), builds (`vite build`), linters/typechecks unless inspecting config files by reading them, tests, DB migrations/writes, dev servers, or git write operations (`commit`, `push`, `checkout`, `reset`).
3. **Read-Only Lookup Only**: Only use read tools (`read_file`, read-only directory/grep inspection such as `Get-ChildItem`, `Select-String`, `rg`, `git status`/`git log`/`git diff` read-only inspection, `search_baileys`, `query_docs_filesystem_baileys`, or the read-only `research` subagent).
4. **Strict Factuality**: Base every statement solely on files, docs, or tool outputs directly inspected in the current turn. Cite exact clickable workspace file links (`file:///...`) and exact line ranges/symbol names; explicitly mark anything inferred as inferred.
5. **No Unsolicited Changes**: If you spot a bug, smell, or potential improvement while answering, report it objectively without editing anything. Wait for the user's explicit instruction outside `/ask` before making changes.

## Investigation Workflow (Memory-First)

1. **Start in `docs/` (Obsidian Memory Hub — Sole Project Memory)**:
   - Read [docs/README.md](../../../docs/README.md), [Architecture Blueprints](../../../docs/architecture/README.md), or the relevant subsystem MOC ([Backend MOC](../../../docs/Hoshino-Backend/README.md), [Frontend MOC](../../../docs/Hoshino-Frontend/README.md), [Android MOC](../../../docs/android/README.md), [Task Tracker](../../../docs/tasks/README.md)) to locate exact modules, signatures, routes, commands, or UI components without scanning the whole repo or relying on external `brain/` artifacts.
2. **Verify Directly in Active Source (`Hoshino-Backend/src/` & `Hoshino-Frontend/src/`)**:
   - Locate exact definitions or call sites via targeted grep/search, then inspect only relevant slices with `read_file` (`StartLine` / `EndLine`).
   - Ignore `deprecated/` unless the user specifically asks about archived legacy code.
3. **Consult Connected Knowledge Tools When Relevant (Read-Only)**:
   - For WhatsApp / Baileys protocol, events, JIDs, or `SocketConfig` questions, query the `baileys` MCP server (`search_baileys`, `query_docs_filesystem_baileys`, `mintlify://skills/whiskeysockets`) following `.agents/rules/baileys-mcp-rule.md`.
   - For database schema or query flows, inspect `Hoshino-Backend/src/utils/db.ts` and the corresponding repository file in `Hoshino-Backend/src/repositories/`.

## Output Format

- Match the user's conversational language (e.g., Indonesian or English).
- Give a direct, structured explanation backed by clickable `file://` links (with line ranges where verified) and concise trace/flow summaries or small read-only snippets.
- If the user asks "what should I change" or "how do I fix this", provide the concrete analysis or proposed snippet in your reply **without** applying it to disk.
