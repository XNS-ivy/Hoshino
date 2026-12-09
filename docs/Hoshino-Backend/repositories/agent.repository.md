---
tags: [memory, backend, repositories, database, agent]
aliases: [AgentRepository, agent.repository.ts]
updated: 2026-12-09
---

# 🗄️ Agent Repository (`src/repositories/agent.repository.ts`)

**Source Code**: [Hoshino-Backend/src/repositories/agent.repository.ts](../../../Hoshino-Backend/src/repositories/agent.repository.ts)

> [!NOTE]
> This file manages PostgreSQL database access for agent metadata in `public.agents`, authentication schema initialization, and multi-tenant cascade data purging.

---

## 📋 Class Overview: `AgentRepository` (Singleton)

- **Workspace Path**: `Hoshino-Backend/src/repositories/agent.repository.ts`
- **Global Instance**: `agentRepository = AgentRepository.getInstance()`
- **Primary Table**: `public.agents`

---

## 🏗️ Interface Definition: `AgentDbRecord`

```typescript
export interface AgentDbRecord {
    id: string;
    name: string;
    phoneNumber: string | null;
    status: AgentStatus;
    prefix?: string;
    welcomeMessage?: string | null;
    goodbyeMessage?: string | null;
    autoRead?: boolean;
    typingIndicator?: boolean;
    interactiveButtonsEnabled?: boolean;
    panelUpdateMode?: "hybrid" | "new";
    cooldownEnabled?: boolean;
    cooldownWindowMinutes?: number;
    cooldownQuota?: number;
    cooldownWarningThreshold?: number;
    cooldownBlacklistThreshold?: number;
    antiCallEnabled?: boolean;
    antiCallAutoBlacklist?: boolean;
    autoReadStatus?: boolean;
    autoReactStatusEmoji?: string | null;
    createdAt: Date;
    updatedAt: Date;
}
```

---

## 🛠️ Complete Method Reference

### 1. `initDatabase(): Promise<void>`
- Ensures [[Hoshino-Backend/utils/db#Exports|initAuthDatabase()]] is executed idempotently on server startup.

### 2. `upsertAgentStatus(agentId, agentName, status, phoneNumber?): Promise<void>`
- Performs an `INSERT ... ON CONFLICT (id) DO UPDATE` query on `public.agents` to update connection state (`connecting`, `connected`, `disconnected`, `qr_code`, `pairing_code`).

### 3. `updateAgent(agentId, data): Promise<AgentDbRecord | null>`
- Updates agent behavior & anti-spam cooldown settings:
  - `prefix`: Default command prefix (default: `.`)
  - `welcomeMessage`: Welcome message template for group joiners
  - `goodbyeMessage`: Farewell message template for group departures
  - `autoRead`: Automatically marks incoming messages as read (blue ticks)
  - `typingIndicator`: Simulates typing state prior to sending replies
  - `interactiveButtonsEnabled`: Enables WhatsApp interactive button/list menus with automatic Legacy text fallback (`true` by default)
  - `panelUpdateMode`: Anti-clutter panel update mode (`"hybrid"` auto-replaces stale interactive panels and edits plain-text Legacy panels in-place `< 14m`; `"new"` appends new messages)
  - `cooldownEnabled`: Master toggle for sliding-window anti-spam command rate limiting (default: `true`)
  - `cooldownWindowMinutes`: Rolling window duration in minutes (default: `5`)
  - `cooldownQuota`: Maximum commands allowed per window before cooldown reply (default: `3`)
  - `cooldownWarningThreshold`: Request threshold triggering final spam warning (default: `5`)
  - `cooldownBlacklistThreshold`: Request threshold triggering automatic permanent blacklist (default: `5`)
  - `antiCallEnabled`: Reject incoming calls (`call.status === "offer"`) automatically (default: `false`)
  - `antiCallAutoBlacklist`: Auto-blacklist & WA-block repeat callers (default: `false`)
  - `autoReadStatus`: Automatically mark incoming `status@broadcast` Stories viewed (default: `false`)
  - `autoReactStatusEmoji`: Optional emoji used to react to incoming Stories (`null` disables)

### 4. `findAllAgents(): Promise<AgentDbRecord[]>`
- Retrieves all registered agents from PostgreSQL ordered by creation time (`ORDER BY created_at DESC`).

### 5. `findAgentById(agentId: string): Promise<AgentDbRecord | null>` & `findAgentByIdCached(agentId: string)`
- Retrieves a single agent record by ID (`findAgentByIdCached` uses a 15-second `NodeCache` automatically invalidated by `upsertAgentStatus`, `updateAgent`, and `deleteAgentRecord`).

### 6. `deleteAgentRecord(agentIdOrName: string): Promise<void>`
- **Cascade Purge Execution**:
  Permanently purges all data belonging to this agent across 14 PostgreSQL tables (including `public.interactive_messages` alongside `chats`, `messages`, RBAC/settings, Blue Archive profiles/raids, `auth.*`, and `public.agents`).
