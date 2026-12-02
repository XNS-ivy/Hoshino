---
tags: [memory, backend, commands, group, settings, moderation]
aliases: [antiviewonce command, antivo]
updated: 2026-12-02
---

# 🔓 `antiviewonce` (`antiviewonce.ts`)

**Source Code**: [Hoshino-Backend/src/commands/group/antiviewonce.ts](../../../../Hoshino-Backend/src/commands/group/antiviewonce.ts)

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `antiviewonce`, `antivo`
- **Category**: `group`
- **Flags**: `inGroup: true`, `inGroupAccess: "admin"`, `textOnly: true`
- **Usage**: `antiviewonce on`, `antiviewonce off`, `antiviewonce`

## ⚙️ Execution Logic
Queries or updates `antiViewOnceEnabled` in `public.agent_group_settings`, controlling automatic group ViewOnce media unwrapping in [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]].
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/groupHelper|groupHelper.ts]], [[Hoshino-Backend/repositories/command.repository|commandRepository]]
