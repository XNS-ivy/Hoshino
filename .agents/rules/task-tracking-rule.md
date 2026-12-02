---
trigger: always_on
description: "Task Tracking & Pre-Implementation Thinking Rule for managing per-task notes across docs/tasks/ (pending/, in-progress/, solved/) and pruning verified tasks"
---

# Task Tracking & Thinking Rule (Obsidian Style)

## 1. Core Principle
To maintain persistent visibility and structured engineering across sessions **without relying on Antigravity's external `brain/` directory** and **without bloating a single monolithic markdown file**, the AI Agent MUST:
1. Manage all ongoing, pending, and awaiting-verification tasks inside **`docs/tasks/`** using **one dedicated `.md` file per task** (`TASK-NNN-<kebab-slug>.md`) organized by status subfolder:
   - `docs/tasks/pending/` — Queued tasks with Pre-Implementation Thinking & Architecture Plans awaiting confirmation/start.
   - `docs/tasks/in-progress/` — Tasks actively being implemented in the current session.
   - `docs/tasks/solved/` — Completed tasks (code + `docs/` + checks done), awaiting user runtime verification.
   - `docs/tasks/README.md` — Lightweight central ledger indexing all active and awaiting-verification tasks across the three stage folders.
2. Perform a **Pre-Implementation Thinking (Initial Architecture Plan)** step inside the task's dedicated file (`pending/` or `in-progress/`) **before** writing or modifying production source code for new features or complex tasks.
3. **Never write `implementation_plan.md`, `walkthrough.md`, or task reports into `<appDataDir>/brain/<conversation-id>/`**: store task plans in `docs/tasks/`, promote permanent cross-cutting blueprints and verification logs to `docs/architecture/`, and summarize implementation results directly in chat with clickable links to `docs/` and source files.

---

## 2. Language & Formatting Requirement
- **Strict English**: In compliance with `language-rule.md` and `internal-docs-memory.md`, all task filenames/slugs, titles, descriptions, thinking blueprints, technical notes, and status updates inside `docs/tasks/` MUST be written in English.
- **Obsidian Conventions**:
  - Maintain valid YAML frontmatter (`id`, `status`, `tags`, `aliases`, `created`, `updated`).
  - Use vault-root Obsidian Wikilinks (`[[Path/To/Note|Label]]`) when referencing `docs/` notes and folder MOCs.
  - Use Obsidian Callouts (`> [!NOTE]`, `> [!TIP]`, `> [!IMPORTANT]`, `> [!WARNING]`) and Mermaid diagrams where appropriate.

---

## 3. Task Lifecycle & Stage Transitions

Every task progresses cleanly through four lifecycle stages:
1. **⏳ Pending (`docs/tasks/pending/TASK-NNN-<slug>.md`, `status: pending`)**:
   - Registered and analyzed with a Pre-Implementation Thinking plan, awaiting user approval or execution start.
2. **🔄 In Progress (`docs/tasks/in-progress/TASK-NNN-<slug>.md`, `status: in_progress`)**:
   - Move the task file from `pending/` to `in-progress/` (or create directly in `in-progress/` when starting immediately) and update `docs/tasks/README.md`, `pending/README.md`, and `in-progress/README.md`.
3. **✅ Solved (`docs/tasks/solved/TASK-NNN-<slug>.md`, `status: solved`)**:
   - Once implementation, verification checks, and 1:1 `docs/` synchronization complete, move the file to `docs/tasks/solved/`, record verification details, and update `docs/tasks/README.md`, `in-progress/README.md`, and `solved/README.md`.
4. **🗑️ Pruned / Deleted (Post-Verification Cleanup)**:
   - Once the user confirms a `solved/` task (or all `solved/` tasks) has been tested and is running cleanly in production/runtime, **delete the task file from `docs/tasks/solved/`** and remove its entry from `docs/tasks/solved/README.md` and `docs/tasks/README.md`.
   - Permanent architecture/API/component documentation stays preserved in `docs/Hoshino-Backend/`, `docs/Hoshino-Frontend/`, `docs/android/`, and `docs/architecture/`.

---

## 4. AI Agent Workflow Rules

1. **Check `docs/tasks/` on Session Start / New Request**:
   - Read `docs/tasks/README.md` (and any relevant files inside `pending/`, `in-progress/`, `solved/`) to see queued blueprints and unverified work.
2. **Create Task File Before Coding**:
   - For every new feature, bugfix, or multi-step task, determine the next `TASK-NNN` ID from `docs/tasks/README.md` and write its dedicated note in `docs/tasks/pending/` (or `in-progress/`) with:
     - **Objective & Scope**
     - **Related Modules** (`[[...]]`)
     - **Architecture & Implementation Plan** (Data sources/APIs, Database schema changes, Module/Command design)
     - **Edge Cases & Guardrails**
3. **Keep Stage Indexes Synchronized**:
   - Whenever moving or pruning a task file, update `docs/tasks/README.md` and the affected stage subfolder `README.md` (`pending/README.md`, `in-progress/README.md`, `solved/README.md`), then run `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit` so zero broken wikilinks remain.

---

## 5. Standard Per-Task File Template (`docs/tasks/<stage>/TASK-NNN-<slug>.md`)

```markdown
---
id: TASK-NNN
status: pending # pending | in_progress | solved
tags: [task, pending, backend]
aliases: [TASK-NNN, Concise Task Title]
created: YYYY-MM-DD
updated: YYYY-MM-DD
---

# ⏳ `TASK-NNN`: Feature or Fix Title

> **Status**: ⏳ Pending
> **Stage Hub**: [[tasks/pending/README|Pending Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- ...

## 🧩 Related Modules
- [[Hoshino-Backend/README|Backend MOC]]

## 🧠 Architecture & Implementation Plan
- **Data Sources / APIs**: ...
- **Database Schema Changes**: ...
- **Module & Command Design**: ...

## 🛡️ Edge Cases & Guardrails
- ...
```
