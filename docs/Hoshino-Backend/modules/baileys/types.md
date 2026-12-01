---
tags: [memory, backend, baileys, types]
aliases: [Baileys Types, AgentSession, AgentStatus, CreateAgentDTO]
updated: 2026-12-01
---

# 🧩 Baileys Session Types (`types.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/types.ts](../../../../Hoshino-Backend/src/modules/baileys/types.ts)

> [!NOTE]
> Defines runtime WhatsApp socket session state models and agent creation DTOs shared across [[Hoshino-Backend/modules/baileys/socket|SocketManager]], handlers, repositories, and Elysia API routes.

---

## 📦 Exported Types & Interfaces

### `AgentStatus`
Union of valid lifecycle states for a WhatsApp Web agent session:
```ts
export type AgentStatus =
	| "connecting"
	| "connected"
	| "disconnected"
	| "qr_code"
	| "pairing_code"
```

### `AgentSession`
In-memory runtime representation of a single Baileys socket session held in `SocketManager.sessionStates`:

| Field | Type | Description |
| :--- | :--- | :--- |
| `agentId` | `string` | Sanitized alphanumeric/underscore/hyphen agent identifier. |
| `agentName` | `string` | Original human-readable agent name. |
| `phoneNumber` | `string \| undefined` | Optional target phone number used for Pairing Code authentication. |
| `socket` | `WASocket \| undefined` | Active Baileys socket reference (cleared on disconnect). |
| `status` | `AgentStatus` | Current connection state. |
| `qrCode` | `string \| undefined` | Latest raw QR string when `status === "qr_code"`. |
| `pairingCode` | `string \| undefined` | Latest 8-character WhatsApp link code when `status === "pairing_code"`. |
| `updatedAt` | `Date` | Timestamp of last state transition. |

### `CreateAgentDTO`
Input contract accepted when provisioning a new agent via `POST /api/agents`:
```ts
export interface CreateAgentDTO {
	name: string
	phoneNumber?: string
}
```

---

## 🧭 Navigation
- **Parent MOC**: [[Hoshino-Backend/modules/baileys/README|Baileys Module MOC]]
- **Used By**: [[Hoshino-Backend/modules/baileys/socket|SocketManager]], [[Hoshino-Backend/modules/baileys/handlers/connection.handler|Connection Handler]], [[Hoshino-Backend/repositories/agent.repository|Agent Repository]]
