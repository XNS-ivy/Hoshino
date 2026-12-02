---
tags: [memory, backend, commands, utility, ai, gemini]
aliases: [ai command, ask command, gemini command, gpt command]
updated: 2026-12-02
---

# 🤖 `ai` (`ai.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/ai.ts](../../../../Hoshino-Backend/src/commands/utility/ai.ts)

> [!NOTE]
> Interfaces with the strictly neutral, general-purpose Google Gemini AI assistant (isolated from the Takanashi Hoshino roleplay persona).

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `ai`, `ask`, `gemini`, `gpt`
- **Category**: `utility`
- **Flags**: `textOnly: true`, `executionTimeout: 60000`
- **Usage**: `ai <question>`, `ai jelaskan teori relativitas secara singkat`, `ai buatkan contoh REST API dengan Bun dan Elysia`, `ai reset`

## ⚙️ Execution Logic & Error Handling
1. **`reset` / `clear`**: Calls `resetGeneralAIMemory(ctx.senderJid, ctx.agentId)` without disturbing `hoshino` memory.
2. **Context Gathering (`resolveChatContext`)**: Collects sender display name & number, group/DM location, replied message snippet (`<=600` chars), and mentioned user nicknames from `messageRepository.getPushName()`.
3. **Model Call & In-Place Edit**: Sends an editable status bubble via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]], calls [[Hoshino-Backend/utils/ai|chatWithGeneralAI()]] with `{ agentId: ctx.agentId, prefix: ctx.prefix, contextInfo }`, and replaces the progress bubble with the generated reply via `progress.complete(reply)`.
4. **Error Handling**: Specifically flags missing `GEMINI_API_KEY` config errors vs transient API failures (`logger.error`, `progress.fail()`).
- **Dependencies**: [[Hoshino-Backend/modules/baileys/utils/progressMessage|progressMessage.ts]], [[Hoshino-Backend/utils/ai|ai.ts]], [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/utils/logger|logger.ts]]
