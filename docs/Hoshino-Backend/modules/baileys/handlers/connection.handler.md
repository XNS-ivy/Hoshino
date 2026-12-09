---
tags: [memory, backend, baileys, handlers, connection]
aliases: [ConnectionHandler, handleConnectionUpdate, handleConnectionClose, requestPairingCode, syncAgentOwnerLids]
updated: 2026-12-09
---

# 🔌 Baileys Connection Handler (`connection.handler.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts](../../../../../Hoshino-Backend/src/modules/baileys/handlers/connection.handler.ts)

> [!NOTE]
> Manages the WhatsApp Web connection lifecycle (`qr`, `pairing_code`, `open`, `close`), HTTP 405 protocol-mismatch circuit breaking, exponential reconnect backoff, logged-out session cleanup, and bidirectional PN (`@s.whatsapp.net`) ↔ LID (`@lid`) synchronization for owners and blacklists.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/agent.repository|agentRepository]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/services/wsManager|wsManager]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/modules/baileys/types|types]], [[Hoshino-Backend/modules/baileys/utils/waVersion|waVersion]]
- **External**: `baileys` (`ConnectionState`, `DisconnectReason`, `WASocket`), `@hapi/boom` (`Boom`)
- **Invoked By**: [[Hoshino-Backend/modules/baileys/socket|SocketManager]] (`startSock` event loop)

---

## 📦 Constants & Interfaces

- `MAX_CONSECUTIVE_405_ATTEMPTS = 5`: Circuit breaker threshold for consecutive HTTP 405 rejections before halting automatic reconnection.

### `ConnectionHandlerContext`
| Field | Type | Description |
| :--- | :--- | :--- |
| `sock` | `WASocket` | Active Baileys socket instance. |
| `safeAgentId` | `string` | Sanitized agent ID. |
| `agentName` | `string` | Display agent name. |
| `agentPhoneNumber` | `string \| undefined` | Pairing phone number (suppresses QR updates when present). |
| `sessionInfo` | `AgentSession` | Mutable runtime session object from `SocketManager`. |
| `sessions` | `Map<string, WASocket>` | Active socket registry (`deleted` on close). |
| `isStopping` | `Set<string>` | Manual stop flags (skips reconnect when present). |
| `reconnectAttempts` | `Map<string, number>` | Exponential backoff counter per agent. |
| `consecutive405Attempts` | `Map<string, number>` | Consecutive HTTP 405 failure counter per agent. |
| `waVersion` | `WAVersionTuple` | Active `[major, minor, patch]` Web client tuple. |
| `clearSession` | `() => Promise<void>` | Callback clearing PostgreSQL `auth.credentials` & `auth.keys`. |
| `onReconnect` | `() => Promise<void>` | Reconnection trigger (`socketManager.startSock`). |
| `onVersionMismatch` | `() => void` *(optional)* | Invalidates in-memory WA version cache on HTTP 405. |
| `onVersionVerified` | `(version: WAVersionTuple) => void` *(optional)* | Persists verified WA version tuple on QR or open. |

---

## 🔧 Functions

### `requestPairingCode(sock, safeAgentId, agentName, agentPhoneNumber, sessionInfo, isStopping): Promise<void>`
- **Purpose**: Requests a phone pairing code when credentials are unregistered and a phone number is supplied.
- **Logic**:
  1. Returns immediately if `isStopping.has(safeAgentId)`.
  2. Strips non-digits from `agentPhoneNumber` and calls `sock.requestPairingCode(cleanPhone)`.
  3. Updates `sessionInfo.pairingCode`, sets `status = "pairing_code"`, persists via `agentRepository.upsertAgentStatus()`, and broadcasts `wsManager` `"pairing_code"` event.
  4. Tracks `agent_pairing_code_generated` (`category: "system"`, `platform: "backend"`).
- **Error Handling**: Logs `"Cancelled"` / `"Connection Closed"` at `warn` level without error escalation; for all other failures (including Baileys `7.2.0` server rejections such as `rate-overlimit`), logs via `logger.error`, resets `sessionInfo` to `"disconnected"` (clearing QR/pairing codes), persists status via `agentRepository.upsertAgentStatus()`, and broadcasts `status_change` (`{ status: "disconnected", reason }`).

### `handleQrUpdate(qr, ctx): Promise<void>` *(internal)*
- **Logic**: Clears `consecutive405Attempts`, invokes `onVersionVerified?.(waVersion)`, sets `sessionInfo.qrCode = qr` and `status = "qr_code"`, upserts DB status, broadcasts `"qr_code"` WebSocket event, and tracks `agent_qr_generated`.

### `handleConnectionClose(lastDisconnect, ctx): Promise<void>`
- **Logic**:
  1. Checks `sessions.get(safeAgentId)`: if a newer socket instance already superseded `ctx.sock` (`activeSock && activeSock !== ctx.sock`), logs a warning and returns immediately so late stale close events never delete or tear down the live socket. Otherwise removes `safeAgentId` when `activeSock === ctx.sock`.
  2. If `isStopping.has(safeAgentId)`: clears stopping/attempt maps and returns without reconnecting (manual stop).
  3. Extracts `statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode`.
  4. **`440 connectionReplaced` Guard**: When `statusCode === DisconnectReason.connectionReplaced` (`440`), stops reconnection immediately without calling `clearSession()`, resets `sessionInfo` to `"disconnected"`, broadcasts `"status_change"` (`reason: "connection_replaced"`), logs an error explaining another client replaced the session, and tracks `agent_disconnected`.
  5. **HTTP 405 Handling**: Calls `onVersionMismatch?.()` and increments `consecutive405Attempts`. Once `>= 5` (`MAX_CONSECUTIVE_405_ATTEMPTS`), clears attempt maps, resets socket/qr/pairing fields, sets DB status `"disconnected"`, broadcasts `"status_change"`, logs an actionable protocol-mismatch error advising `bun update baileys`, and stops reconnecting. Any non-405 close clears `consecutive405Attempts`.
  6. **Reconnectable Close** (`statusCode !== DisconnectReason.loggedOut && !connectionReplaced`): Increments `reconnectAttempts`, computes exponential backoff `Math.min(1000 * 2 ** (attempts - 1), 30000)` (1s up to 30s), updates status to `"connecting"`, broadcasts `"status_change"`, and schedules `onReconnect()` after `delay` unless `isStopping` is set.
  7. **Logged Out (`DisconnectReason.loggedOut`)**: Sets status `"disconnected"`, clears DB credentials via `clearSession()`, broadcasts `"status_change"`, and tracks `agent_disconnected` (`reason: "logged_out"`).

### `handleConnectionOpen(ctx): Promise<void>` *(internal)*
- **Logic**:
  1. Resets `reconnectAttempts` and `consecutive405Attempts`, calls `onVersionVerified?.(waVersion)`.
  2. Sets `status = "connected"`, clears `qrCode` & `pairingCode`, persists status in DB, broadcasts `"status_change"`, and tracks `agent_connected` (with `waVersion`).
  3. Auto-registers both `sock.user?.id` and `sock.user?.lid` (normalized) as `"master"` owners in `commandRepository.addOwner()`.
  4. Fires non-blocking `syncAgentOwnerLids(safeAgentId, sock)` catching failures as warnings.

### `syncAgentOwnerLids(agentId: string, sock: WASocket): Promise<void>`
- **Purpose**: Cross-populates `@lid` and `@s.whatsapp.net` entries in `public.agent_owners` and `public.agent_blacklists`.
- **Logic**: Iterates `commandRepository.getOwners(agentId)` and `commandRepository.getBlacklist(agentId)`, querying `sock.signalRepository?.lidMapping` (`getLIDForPN` / `getPNForLID`) and persisting counterparts to PostgreSQL. Individual lookup errors are swallowed; outer errors log at `warn`.

### `handleConnectionUpdate(update: Partial<ConnectionState>, ctx: ConnectionHandlerContext): Promise<void>`
- **Purpose**: Main dispatcher invoked on `connection.update` Baileys events.
- **Logic**: Dispatches `handleQrUpdate` when `qr && !agentPhoneNumber && !sock.authState.creds.registered`; routes `connection === "close"` to `handleConnectionClose` (early return); routes `connection === "open"` to `handleConnectionOpen`.
