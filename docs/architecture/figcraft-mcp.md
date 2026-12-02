---
tags: [memory, architecture, figcraft, mcp, design]
aliases: [FigCraft MCP Reference, figcraft-cli v0.18.1]
updated: 2026-12-02
---

# 🎨 FigCraft MCP Server & Tooling Reference (`figcraft-cli` v0.18.1)

> **Parent Hub**: [[architecture/README|Architecture Blueprints]] · **Rule**: [figcraft-rule.md](../../.agents/rules/figcraft-rule.md) · **Skill**: [SKILL.md](../../.agents/skills/figcraft-design/SKILL.md) · **Config**: [mcp_config.json](../../.agents/mcp_config.json)

> [!NOTE]
> Reference summary of the `figcraft` stdio MCP server capabilities (`figcraft-cli.exe` v0.18.1) configured for Hoshino UI design, prototyping, inspection, and asset export.

---

## 🔒 Runtime & Sandbox Characteristics

- **Server**: `figcraft` (`version: 0.18.1`, protocol `2024-11-05`)
- **Backend Mode**: Headless in-process engine session by default; optionally attaches to FigCraft Desktop (e.g. via [start_figcraft_with_mcp.ps1](../../.agents/skills/figcraft-design/scripts/start_figcraft_with_mcp.ps1) or live collaboration `collab.join` / `collab.leave`).
- **Workspace Sandbox Confinement**: File reads and writes are strictly confined to `c:\Project\Programming\Nodejs\Hoshino`.
- **Coordinate System**: Page units (`1` unit = `1` px at 100% zoom), `+x` right, `+y` down; `create_node` / `set_properties` coordinates are relative to parent frame (groups do not introduce a coordinate frame), while `inspect_document` reports both parent-relative `x`/`y` and `absoluteBounds` in page coordinates.

---

## 🧰 Exposed MCP Tools (`18`) & Resources (`3`)

### Tools
- **Discovery & Execution**: `list_commands` (discover exact command IDs & parameter schemas), `run_command` (execute any single command ID), `batch` (atomic multi-command transaction as one undo step with `"as"` / `"$ref"` / `"$step"` chaining and `onError: "abort" | "continue"`).
- **Canvas Creation & Styling**: `create_node` (`frame`, `rectangle`, `ellipse`, `polygon`, `star`, `line`, `arrow`, `text`, `vector`, `section`, `component`, `slice`), `set_properties` (fills, gradients, strokes, effects, corner radii, auto-layout `horizontal`/`vertical`/`grid`, `gap`, `padding`, `sizingH`/`sizingV`, text properties), `select`.
- **Inspection & Visual Verification**: `inspect_document` (JSON layer tree, selection, styles, variables, undo history), `get_node` (targeted subtree with `depth` / `offset` pagination), `inspect_ui`, `screenshot` (PNG render of layers/page or attached window), `wait_for_changes` (comment polling).
- **Interactive Input**: `pointer` (`click`, `double`, `drag`, `down`, `move`, `up`, `hover`), `key`, `type_text`.
- **Documents, History & Export**: `open_file` (`.figcraft`, `.json`, `.fig`, `.sketch`, `.svg`, images), `save_file` (`.figcraft` or `.fig`), `export` (`png`, `jpg`, `svg`, `webp`, `pdf`, Android Vector Drawable `xml`, `fig`), `undo`, `redo`.

### Resources
- `figcraft://document` — Active document JSON (layer tree, pages, styles, selection, history).
- `figcraft://commands` — Full catalog of FigCraft command IDs, labels, menu paths, shortcuts, and parameter docs.
- `figcraft://comments` — Open comment threads across all pages.

---

## 🗂️ Command Categories (`list_commands`)

Common command families available through `run_command` / `batch`:
- **Creation & Editing (`node.*`, `frame.*`, `shape.*`, `text.*`, `vector.*`, `image.*`, `edit.*`)**: Layer/frame/SVG/image creation, `edit.duplicate`, `edit.findReplace`, `edit.pasteDesignLayers`.
- **Selection & Navigation (`select.*`, `transform.*`, `align.*`, `distribute.*`)**: Type/fill/stroke/effect/name matching, nudge, align/distribute, sizing.
- **Auto-Layout, Styles & Variables (`layout.*`, `style.*`, `variable.*`, `component.*`)**: Auto-layout wrap/grid/constraints, paint/text/effect styles, CSS/JSON variable export (`variable.export`), component/instance/variant overrides.
- **File, Comments & Collaboration (`file.*`, `doc.*`, `comment.*`, `collab.*`)**: Document switching (`doc.list`), exports, comment thread resolution, and live collaboration (`collab.join`, `collab.cursor`, `collab.leave`).

---

## 🎨 Hoshino Token Alignment

Always mirror Hoshino's active tokens from [index.css](../../Hoshino-Frontend/src/index.css) when generating FigCraft screens (`#07090e` main bg, `#0f1420` card bg, `#161d2f` hover, `rgba(255,255,255,0.08)` borders, `#00f2fe` / `#4facfe` / `#8b5cf6` accents, `#10b981` / `#f59e0b` / `#ef4444` semantic states, `Outfit` & `JetBrains Mono` typography, and native `vector` icons with zero Unicode emojis).
