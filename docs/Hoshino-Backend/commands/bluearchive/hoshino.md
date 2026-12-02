---
tags: [memory, backend, command, bluearchive, ai, hoshino]
aliases: [Hoshino AI Command, Ojisan Command]
updated: 2026-12-02
---

# `hoshino` Command

> **Source Code**: [hoshino.ts](../../../../Hoshino-Backend/src/commands/bluearchive/hoshino.ts) (357 lines)
> **Category**: [[Hoshino-Backend/commands/bluearchive/README|bluearchive]]

## Role & Architectural Scope
Acts as the primary conversational AI interface for Takanashi Hoshino, building live user/group/RPG telemetry and delegating natural-language action intents (gacha, kick, utility commands) to internal backend commands via [[Hoshino-Backend/services/commandLoader|CommandLoader]].

## Command Metadata (`ICommand`)
- **Names / Triggers**: `["hoshino", "ojisan", "oji-san", "takanashi"]`
- **Category**: `"bluearchive"`
- **Usage**:
  - `["hoshino <chat message / command instruction>", "hoshino siapa itu kisaki?", "hoshino gacha 10 kali dong", "hoshino kick @user", "hoshino reset"]`
- **Flags**: `textOnly: true`, `executionTimeout: 60000`

## Internal Constants & Helpers
- `RECURSIVE_AI_TRIGGERS = new Set(["hoshino", "ojisan", "oji-san", "takanashi", "ai", "ask", "gemini", "gpt"])`: Prevents infinite self-delegation loops when dispatching internal commands.
- `resolveFallbackCommandIntent(prompt, ctx)`: Deterministic heuristic intent matcher when the LLM response omits an explicit `[[EXECUTE_CMD]]` directive.
- `isFalsePositiveRefusal(reply)`: Detects overly cautious AI refusals so valid resolved intents can override them cleanly.
- `buildHoshinoTelemetry(ctx, prompt)`: Assembles caller telemetry including `ownerRole`, group admin and bot-admin flags, Sensei Pyroxenes/Credits/roster summary, `messageType`, `quoted` message info, and `@mentions` push names resolved via [[Hoshino-Backend/repositories/message.repository|Message Repository]] (`getPushName`).

## Exports & Interfaces
- Default export: `command: ICommand` (implements [[Hoshino-Backend/types/command|ICommand]]).

## Execution Logic (`execute(ctx)`)
1. Handles `"reset"` / `"clear"` subcommands by invoking `resetHoshinoMemory()` from [[Hoshino-Backend/utils/ai|AI Utility]].
2. Sends an in-place editable progress status bubble via [[Hoshino-Backend/modules/baileys/utils/progressMessage|createProgressReporter()]] and constructs contextual telemetry via `buildHoshinoTelemetry(ctx, prompt)`.
3. Sends prompt and telemetry to `chatWithHoshinoAgent()` ([[Hoshino-Backend/utils/ai|AI Utility]]).
4. Inspects returned reply for `[[EXECUTE_CMD]]` tag; if absent, runs `resolveFallbackCommandIntent(prompt, ctx)`.
5. If an actionable command intent is resolved and `isFalsePositiveRefusal(reply)` triggers, replaces refusal prose before replying.
6. Edits the progress bubble in place with Hoshino's conversational reply (`progress.complete(...)`), then dispatches any non-recursive command via `commandLoader.executeDelegatedCommand(ctx, command, args, { silentDeny })` ([[Hoshino-Backend/services/commandLoader|CommandLoader]]).

## Error Handling & Edge Cases
- Guards against recursive self-invocation using `RECURSIVE_AI_TRIGGERS`.
- Uses extended `executionTimeout: 60000` to accommodate LLM latency plus delegated media/command work.
