---
tags: [memory, backend, services, commands, security, analytics]
aliases: [CommandLoader, commandLoader.ts, Command Pipeline]
updated: 2026-12-02
---

# ⚡ Dynamic Command Loader & Execution Pipeline (`src/services/commandLoader.ts`)

**Source Code**: [Hoshino-Backend/src/services/commandLoader.ts](../../../Hoshino-Backend/src/services/commandLoader.ts)

> [!NOTE]
> This file acts as the **Bot Command Router and Orchestrator**. It implements dynamic filesystem command discovery and a **3-Layer Security Pipeline** equipped with 5 Security Shields (Anti-Spam, Cooldown, Deduplication, ReDoS Guard, and Execution Timeout).

---

## 📋 Class Overview: `CommandLoader` (Singleton)

- **Workspace Path**: `Hoshino-Backend/src/services/commandLoader.ts`
- **Global Instance**: `commandLoader = CommandLoader.getInstance()`
- **Command Directory**: `Hoshino-Backend/src/commands/`

---

## 🛡️ 5 Security Shields Architecture

```mermaid
flowchart TD
    MSG[Incoming Message] --> S1[Shield 1: Message Deduplication Cache 60s]
    S1 --> L0[Layer 0: Blacklist & Auto-Delete Check]
    L0 --> S4_1[Shield 4A: Body Length Guard <= 4000 chars]
    S4_1 --> L1[Layer 1: Custom Prefix & Bot Enabled Check]
    L1 --> S4_2[Shield 4B: Args Limit <= 50 args]
    S4_2 --> L2[Layer 2: Registered Command, Media & Global Toggle]
    L2 --> L3[Layer 3: Group Register & ICommand Access Rules]
    L3 --> S3[Shield 3: Per-User Cooldown Limiter]
    S3 --> S5[Shield 5: 30s Execution Timeout Guard]
    S5 --> EXEC[Execute Command Handler]
```

1. **Shield 1 (Deduplication Cache)**: Drops duplicate incoming messages with identical IDs within 60 seconds using `NodeCache`.
2. **Shield 2 & 3 (Sliding-Window Anti-Spam Rate Limiter, Auto-Blacklist & Per-Command Burst Cooldown)**:
   - **Shield 3a (Sliding Window Quota)**: Configurable per agent (`public.agents`) and overridable per group (`public.agent_group_settings`) — defaults to `3` commands per `5` minutes, warning on `warningThreshold` (default `5`), and permanent **auto-blacklist** (`commandRepository.addBlacklist`) across all resolved LID/PN identities upon reaching `blacklistThreshold` (default `5`). Emits `command_rate_limited`, `command_spam_warning`, and `user_auto_blacklisted` analytics events.
   - **Shield 3b (Per-Command Burst Cooldown)**: Fast per-command cooldown (default `2s`, key: `agentId:senderJid:commandName`). Owners and Masters bypass all cooldowns.
3. **Shield 4 (Input Overflow & ReDoS Guard)**:
   - Truncates body length to 4000 characters (`body.slice(0, 4000)`).
   - Limits argument count to 50 (`args.slice(0, 50)`).
4. **Shield 5 (Execution Timeout Guard & Latency Telemetry)**: Uses `Promise.race()` to enforce a cancellation threshold (defaults to 60s for `downloaders`, 30s for standard commands, or custom `command.executionTimeout`). Measures execution duration with `performance.now()` and emits `command_executed`, `command_timeout`, or `command_failed` to [[Hoshino-Backend/services/analytics|AnalyticsService]] for both direct and AI-delegated commands.

---

## 🛠️ Complete Method Reference

### 0. Anti-Spam & Cooldown Helpers
- **`getAgentCooldownConfig(agentId: string): Promise<AgentDbRecord | null>`**: Returns 30s-cached agent cooldown settings from `agentRepository.findAgentById()`.
- **`resetUserRateLimit(agentId: string, scopeJid: string, targetJid: string): void`**: Clears a user's sliding-window timestamps (used by `.cooldown reset`).
- **`getRateLimitStatus(agentId: string, scopeJid: string, targetJid: string, windowMinutes = 5): { count: number; timestamps: number[] }`**: Inspects active timestamps in the current rolling window (used by `.cooldown`).

### 1. `init(): Promise<void>`
- **Signature**: `public async init(): Promise<void>`
- **Description**: Traverses subfolders in `src/commands/` recursively, dynamically importing command modules via `import()`, and registers triggers in `this.commands`.

### 2. `loadCommandsFromDir(dir: string): Promise<void>`
- **Signature**: `private async loadCommandsFromDir(dir: string): Promise<void>`
- **Description**: Recursively scans directories, automatically deriving `command.category` from folder names (e.g., `bluearchive`, `downloaders`, `group`, `owner`, `utility`, `waifuImages`).

### 3. `getAllCommands(): ICommand[]` & `getCommand(triggerName: string): ICommand | undefined`
- **`getAllCommands()`**: Returns all distinct `ICommand` instances (deduplicating aliases) for help menu generation and API command matrices.
- **`getCommand(triggerName)`**: Case-insensitive trigger lookup across `this.commands` (`triggerName.trim().toLowerCase()`).

### 4. `executeMessage(agentId: string, sock: WASocket, rawMsg: WAMessage): Promise<void>`
- **Signature**: `public async executeMessage(agentId: string, sock: WASocket, rawMsg: WAMessage): Promise<void>`
- **Execution Stages**:
  1. **Shield 1 - Deduplication**: Ignores duplicate decrypted `WAMessage` payloads with identical `key.id` within 60s (after verifying `rawMsg.message` exists so `CIPHERTEXT` stub upserts do not block decrypted retry messages).
  2. **Layer 0 - Blacklist**: Resolves all sender identities (`@lid` and `@s.whatsapp.net` via `extractSenderIdentities` & `resolveUserIdentities`) and checks `commandRepository.isBlacklisted(agentId, senderIdentities)` (with `lidMapping` cross-sync via [[Hoshino-Backend/repositories/command.repository|Command Repository]]). Drops message if true.
  3. **Layer 0 - Auto-Delete**: Checks `commandRepository.isAutoDelete(agentId, jid, senderIdentities)` across group JID or wildcard `'*'`, with bidirectional `lidMapping` PN/LID auto-persistence. Deletes message and exits if true.
  4. **Layer 1 - Group Listening & Passive Moderation**: Reads settings via `commandRepository.getGroupSettings()`. When `botEnabled: true`, runs `handleGroupModeration()` (`antiLinkEnabled` URL deletion & `antiToxicEnabled` word filter via [[Hoshino-Backend/modules/baileys/utils/groupModeration|groupModeration.ts]]). If `botEnabled: false`, only permits activation triggers (`enablebot`, `disablebot`, `bot`, `listen`).
  5. **Layer 1 - Prefix Match**: Extracts text/caption via `extractMessageText()`, falling back to `extractInteractiveCommandInput(rawMsg)` for incoming button/list/template/native-flow replies, and checks whether trimmed body (max 4000 chars) begins with custom group prefix or default prefixes (`.`, `!`, `/`, `#`), slicing args to max 50 tokens.
  6. **Layer 2 - Command Lookup**: Matches trigger against registered commands.
  7. **Layer 2 - Text & Media Validation**: Validates `textOnly` and `allowedMediaTypes` across message and quoted message types.
  8. **Layer 2 - Global Toggle**: Verifies global active status via `commandRepository.isCommandEnabledGlobally(agentId, allCommandNames)` across all aliases so disabling cannot be bypassed via aliases.
  9. **Layer 3 - Group Policy & Registration**: If in group, verifies `commandRepository.isCommandAllowedInGroup(agentId, jid, allCommandNames, !!command.needAdminRegisterThisCommand)` (exempting `enablecmd`, `disablecmd`, `enablebot`, `disablebot`, `bot`, `listen`).
  10. **Layer 3 - Role & Environment Controls**:
     - `inGroup`: Must be in group chat (`@g.us`).
     - `access: "owner" | "master"`: Must have owner role in `public.agent_owners`.
     - `inGroupAccess: "admin"`: Sender must be group admin or bot owner.
     - `botAdminRequired`: Bot must be group admin.
  11. **Shield 3a & 3b - Anti-Spam & Burst Cooldown**: Sliding-window quota (`userRateLimitMap`, auto-blacklist at `blacklistThreshold`) + per-command burst cooldown (`cooldownCache`, default `2s`). Owners/masters exempt. Emits `command_rate_limited`, `command_spam_warning`, `user_auto_blacklisted`.
  12. **Shield 5 - Presence & Timeout Execution**: Wraps `command.execute(args, ctx)` inside `withCommandPresence()` (`"composing"` / `"recording"`, 8s refresh, `"paused"` cleanup) and `Promise.race` (60s downloaders / 30s standard / custom `executionTimeout`), logging latency & emitting `command_executed`, `command_timeout`, or `command_failed` to [[Hoshino-Backend/services/analytics|AnalyticsService]].

### 5. `executeDelegatedCommand(parentCtx: CommandContext, rawTargetCommand: string, rawTargetArgs: string[], options?: { silentDeny?: boolean }): Promise<{ executed: boolean; deniedReason?: string }>`
- **Description**: Safely executes a sub-command autonomously delegated by the [[Hoshino-Backend/commands/bluearchive/hoshino|Hoshino AI Command (`hoshino.ts`)]].
- **Security & Guardrails**:
  - Blocks recursive AI self-calls (`hoshino`, `ojisan`, `oji-san`, `takanashi`, `ai`, `ask`, `gemini`, `gpt` -> `RECURSIVE_AI_COMMAND_BLOCKED`).
  - Enforces Global Command Toggle (`COMMAND_GLOBALLY_DISABLED`) and Group Command Policy (`COMMAND_DISABLED_IN_GROUP`).
  - Enforces hard cryptographic RBAC checks on `parentCtx` (`GROUP_ONLY_COMMAND`, `OWNER_REQUIRED`, `GROUP_ADMIN_REQUIRED`, `BOT_ADMIN_REQUIRED`, `MEDIA_TYPE_MISMATCH`) with optional `silentDeny` suppression when fallback AI replies already answered.
  - Preserves original quoted message & media buffers while extracting numeric `@digits` targets from delegated `args` into `getMentions()`.
  - Emits delegated analytics telemetry (`delegatedByAi: true`).
