---
name: figcraft-design
description: >-
  Use when designing, inspecting, prototyping, exporting, or live-streaming UI screens in FigCraft
  using ArtCraft figcraft-cli MCP tools, Hoshino's dark-glassmorphism design tokens, native SVG vectors,
  and auto-layout verification. Triggers: "figcraft", "design page", "ui mockup", "canvas", "export figcraft".
---

# FigCraft UI Design & Prototyping Skill (`figcraft-cli` v0.18.1)

Design, inspect, verify, and export FigCraft `.figcraft` / `.svg` / `.png` layouts cleanly using the native **`figcraft`** MCP server configured in [mcp_config.json](../../mcp_config.json).

---

## Native MCP Tooling Quick Reference

| Goal | Native MCP Tool / Command | Notes |
| :--- | :--- | :--- |
| Discover any menu/engine action | `list_commands({ filter })` | Always verify exact params before calling `run_command` |
| Execute atomic multi-layer UI build | `batch({ commands, onError: "abort" })` | Chain IDs using `"as": "card"` and `{"$ref": "card"}` (`$step` also supported) |
| Create frame / rect / text / SVG vector | `create_node({ type, x, y, width, height, parent, path, text, props })` | `x`/`y` are relative to parent frame (groups don't count); inside auto-layout, layout positions children |
| Apply styling & auto-layout | `set_properties({ ids, props })` | Supports `fills`, `strokes`, `cornerRadius`, `effects`, `layout` (`horizontal\|vertical\|grid`), `gap`, `padding`, `sizingH`/`sizingV` (`fixed\|hug\|fill`) |
| Drive mouse / interactive tools | `pointer({ x, y, to, kind, tool, steps })`, `type_text`, `key` | Simulates real drag/draw gestures directly in page coordinates |
| Visual & structural QA | `inspect_document`, `get_node`, `screenshot({ maxSize })` | Verify bounds, alignment, overlaps, clipping, and visual polish |
| Export design tokens or assets | `export({ format, path })`, `run_command("variable.export", { format: "css" })` | Export `.png`, `.svg`, `.webp`, `.pdf`, or CSS/JSON variables |
| Save / open workspace files | `open_file({ path })`, `save_file({ path })` | Confined strictly to `c:\Project\Programming\Nodejs\Hoshino` |

---

## Standard Workflow

### 1. Load Active Workspace Design Tokens First
Before drawing any screen for **Hoshino**, inspect [Hoshino-Frontend/src/index.css](../../../Hoshino-Frontend/src/index.css) (and target page/component docs under `docs/Hoshino-Frontend/`) so colors, radii, typography (`Outfit`, `JetBrains Mono`), and panel structures match the live React app instead of outdated templates:
- Surfaces: `#07090e` (`--bg-main`), `#0f1420` (`--bg-card`), `#161d2f` (`--bg-card-hover`), `rgba(255, 255, 255, 0.08)` border
- Accents: `#00f2fe` (`--primary-cyan`), `#4facfe` (`--primary-blue`), `#8b5cf6` (`--accent-purple`)
- Semantic: `#10b981` (online/success), `#f59e0b` (warning), `#ef4444` (error/danger), `#f8fafc` (primary text), `#94a3b8` (muted)

### 2. Build With Auto-Layout & `batch` Transactions
- Open or create the target `.figcraft` file (e.g. under `designs/`) via `open_file` or `run_command("file.new", { name })`.
- Structure screens using parent frames with `layout` (`"vertical"` / `"horizontal"` / `"grid"`), explicit `gap`, `padding`, and `sizingH`/`sizingV` (`"fixed"`, `"hug"`, `"fill"`) so cards and tables resize cleanly without manual coordinate drift.
- Prefer single `batch` calls with `"as"` and `"$ref"` so related headers, cards, badges, and actions are grouped into **one undo step**.
- **Vector Icons (No Emojis)**: Render crisp icons via `create_node` with `type: "vector"` and explicit SVG `path` (`d` attribute) or `open_file` on an `.svg` file. Never place Unicode emojis in mockups.

### 3. Optional Live Desktop Sync / Attached Mode
- By default, `figcraft-cli.exe mcp` runs cleanly headless scoped to the workspace.
- If the user wants to watch or collaborate live in **FigCraft Desktop**:
  - Either ask for their live share code/link and join via `run_command("collab.join", { link | code })` (always calling `run_command("collab.leave")` cleanly when done),
  - Or launch FigCraft Desktop with control port `7979` + matching workspace roots using [start_figcraft_with_mcp.ps1](./scripts/start_figcraft_with_mcp.ps1):
    ```powershell
    powershell -ExecutionPolicy Bypass -File .agents/skills/figcraft-design/scripts/start_figcraft_with_mcp.ps1
    ```

### 4. Verify & Save
1. Call `inspect_document` (or `get_node` on large documents) to confirm zero unintended overlaps, overflow, or truncated labels.
2. Call `screenshot` (`{ maxSize: 1600 }`) to visually review spacing, contrast, and alignment.
3. Persist design documents and exported assets inside the workspace (e.g., `designs/` or `docs/` when documenting architecture; never store project artifacts in Antigravity's external `brain/` folder) and never leave stray peer cursors active.
