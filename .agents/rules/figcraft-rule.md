---
trigger: always_on
description: "Rules and native tool reference for using ArtCraft FigCraft MCP (figcraft-cli.exe) cleanly in the Hoshino workspace"
---

# FigCraft MCP & UI Design Rule

> **Configured Binary**: `C:\Program Files\ArtCraft\FigCraft\figcraft-cli.exe` (`figcraft` in `.agents/mcp_config.json`, `v0.18.1` stdio MCP confined to the Hoshino workspace root).
> **Companion Skill**: Activate `.agents/skills/figcraft-design/SKILL.md` (`figcraft-design`) whenever creating, editing, exporting, or visually verifying UI screens in FigCraft.

---

## 1. Native MCP First (No Legacy Python Wrappers)
- Always use the native **`figcraft`** MCP tools exposed by `figcraft-cli.exe` (`create_node`, `set_properties`, `batch`, `run_command`, `list_commands`, `inspect_document`, `get_node`, `select`, `pointer`, `key`, `type_text`, `open_file`, `save_file`, `export`, `screenshot`, `undo`, `redo`, `inspect_ui`, `wait_for_changes`).
- **Never** assume external Python packages (`figcraft-mcp.exe`, `figcraft_mcp.icons`), fake tools (`place_lucide_icon`), or `.figcraft-script/` helper scripts exist.
- Discover command parameters at runtime via `list_commands({ filter })` instead of guessing command argument schemas.

---

## 2. Live Collaboration & Cursor Discipline
- **Standalone / Headless Mode (Default)**: Edit documents directly with `open_file`, `create_node`, `set_properties`, `batch`, `screenshot`, and `save_file` within the workspace root.
- **Live Collaboration Mode (Only When Joining a User Room)**:
  - Use `run_command("collab.join", { link | code })` only when an explicit join link (`figcraft://join?...`) or code is provided by the user or active desktop session.
  - Keep cursor state clean (`run_command("collab.cursor", { x, y })` to show, `run_command("collab.cursor", {})` to hide) and **always** leave cleanly (`run_command("collab.leave")`) once design edits finish so no ghost peer lingers.
  - Never open duplicate tabs or run mutating commands from two conflicting sessions on the same live canvas simultaneously.

---

## 3. Vector Icons & Zero-Emoji UI Rule
- **Zero Unicode Emojis in UI Canvas**: Never embed Unicode emojis (`✨`, `📊`, `⚙️`, etc.) in FigCraft UI components, labels, badges, or navigation bars; use ASCII separators (`|`, `-`, `x`) and vector icons instead.
- **Native Vector Icons**: Create icons natively via `create_node` (`{ type: "vector", path: "<SVG path d data>", width, height, props }`), `run_command("vector.create", ...)`, or `open_file` on `.svg` assets — matching the `lucide-react` icon aesthetic used in `Hoshino-Frontend`.

---

## 4. Hoshino Design System Alignment
- Read the active repository's actual design tokens before styling a screen rather than assuming another project's palette:
  - **CSS Tokens Source**: [index.css](../../Hoshino-Frontend/src/index.css)
  - **Palette**: Dark backdrop `--bg-main: #07090e`, card surface `--bg-card: #0f1420`, hover `--bg-card-hover: #161d2f`, borders `rgba(255, 255, 255, 0.08)`, accents `--primary-cyan: #00f2fe`, `--primary-blue: #4facfe`, `--accent-purple: #8b5cf6`, statuses (`#10b981` green, `#f59e0b` amber, `#ef4444` red), text (`#f8fafc` main, `#94a3b8` muted).
  - **Typography**: `Outfit` (UI) and `JetBrains Mono` (monospace / IDs / metrics).
- **Mandatory Visual Verification**: After building or updating a frame, always inspect the result with `inspect_document` (or `get_node`) and `screenshot` before concluding.
