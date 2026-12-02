---
name: path-resolver
description: >-
  Deterministic path resolver and link validator for the Hoshino workspace.
  Use whenever translating between Obsidian vault wikilinks ([[Subfolder/Note]]),
  relative local Markdown links (./ or ../), workspace-relative paths, or Windows
  absolute paths (C:/ or C:\), and when validating docs/ coverage and links.
---

# Hoshino Path Resolver Skill

Eliminates path confusion across Windows absolute paths (`C:\...` / `C:/...`), workspace-relative paths (`Hoshino-Backend/src/...`), Obsidian vault wikilinks (`[[Hoshino-Backend/services/analytics|Analytics]]`), and file-relative Markdown source links (`../../../Hoshino-Backend/src/...`).

## Path Rules in Hoshino

1. **Workspace Root**: Repository root containing `Hoshino-Backend/`, `Hoshino-Frontend/`, `android/`, `docs/`, and `.agents/`.
2. **Obsidian Vault Root (Sole Persistent Memory)**: `docs/` directory (`docs/.obsidian/`, `docs/architecture/`, `docs/tasks/`, and mirrored subsystem folders). Project plans, blueprints, and verification notes belong inside `docs/` — never in Antigravity's external `brain/` folder.
   - **Note-to-Note links inside `docs/`** use **Obsidian Wikilinks** (`[[Subfolder/Note|Label]]` or `[[Subfolder/Note#Heading|Label]]`), **without** `./` and **without** the `docs/` prefix.
   - **Doc-to-Source-Code links** use **relative local Markdown links** from the `.md` file's directory to the `.ts`/`.tsx` file (e.g., `[socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts)`). **Never** hardcode `C:/`, `C:\`, `file:///`, or external `brain/` paths inside repository documentation!
3. **Agent Tool Calls**: `read_file`, `write_file`, and `edit_file` require OS absolute paths; compute them via the resolver script below rather than guessing `../` depth or mixing `C://` slashes.

## Steps

### 1. Resolve Any Path or Link
Run the Bun helper script [resolve-path.ts](./scripts/resolve-path.ts) from anywhere in the workspace:

```bash
# Resolve an Obsidian wikilink from docs/
bun run .agents/skills/path-resolver/scripts/resolve-path.ts --resolve "[[Hoshino-Backend/services/analytics]]"

# Resolve a relative Markdown link given its containing file
bun run .agents/skills/path-resolver/scripts/resolve-path.ts --from "docs/Hoshino-Backend/modules/baileys/socket.md" --resolve "../../../Hoshino-Backend/src/modules/baileys/socket.ts"

# Compute the exact relative Markdown link from a doc file to a source file
bun run .agents/skills/path-resolver/scripts/resolve-path.ts --link --from "docs/Hoshino-Backend/commands/bluearchive/gacha.md" --to "Hoshino-Backend/src/commands/bluearchive/gacha.ts"

# Convert a Windows C:\ or file:/// URI into workspace-relative + Obsidian wikilink
bun run .agents/skills/path-resolver/scripts/resolve-path.ts --resolve "file:///C:/Project/Programming/Nodejs/Hoshino/Hoshino-Backend/src/index.ts"
```

### 2. Audit All Links & Source Coverage in `docs/`
After editing any file in `docs/`, validate that every Obsidian wikilink (`[[...]]`), every relative local path link (`./`, `../`), and every source file reference actually resolves on disk:

```bash
bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit
```

Exit code is `0` when zero broken wikilinks and zero broken relative local links exist; non-zero otherwise.
