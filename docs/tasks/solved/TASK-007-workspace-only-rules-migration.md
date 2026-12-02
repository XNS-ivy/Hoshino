---
id: TASK-007
status: solved
tags: [task, solved, rules, skills, docs]
aliases: [TASK-007, Workspace-Only Rules Migration]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-007`: Migrate AI Rules & Skills to Workspace-Only `docs/` Memory

> **Status**: ✅ Solved (Verified via `path-resolver --audit`)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
- Update workspace `.agents/rules/` and `.agents/skills/` to strictly prohibit writing project artifacts, plans, or notes into external `<appDataDir>/brain/` directories and enforce `docs/` as the sole persistent memory.

## 🧩 Related Modules
- [[README|Memory Hub]]
- [[architecture/README|Architecture Blueprints]]

## 📋 Delivered Summary
- Updated `.agents/rules/` (`internal-docs-memory.md`, `task-tracking-rule.md`, `project-architecture-rule.md`, `ask-mode-rule.md`), `.agents/skills/` (`ask`, `path-resolver`, `figcraft-design`), and `docs/README.md`.
