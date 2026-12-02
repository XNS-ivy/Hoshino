---
tags: [memory, backend, commands, group, mention]
aliases: [hidetag command, ht]
updated: 2026-12-02
---

# 👻 `hidetag` (`hidetag.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/hidetag.ts](../../../../Hoshino-Backend/src/commands/group/hidetag.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `hidetag`, `ht`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`
- **Usage**: `hidetag Meeting starts in 10 minutes!`, `hidetag (replying to message or media)`

## ⚙️ Execution Logic
Reads `groupMeta.participants` via `ctx.getGroupMetadata()` and broadcasts text, attached image/video, or quoted image/video with silent `mentions` across every participant.
- **Dependencies**: [[Hoshino-Backend/repositories/command.repository|commandRepository]]
