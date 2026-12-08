---
tags: [memory, backend, baileys, utils, offline, sync]
aliases: [OfflineBatchDrain, attachOfflineBatchDrainer, OfflineBatchSocket]
updated: 2026-12-09
---

# 🔄 Baileys Offline Batch Drainer (`offlineBatchDrain.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/offlineBatchDrain.ts)

> [!NOTE]
> Automatically drains multi-batch WhatsApp offline catch-up queues (`> 100` stanzas) on Baileys v7.0.2 sockets until `CB:ib,,offline` arrives, preventing the 30s `Buffer timeout reached, auto-flushing` stall (`URGENT-002`).

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/logger|logger (`utils/logger.ts`)]]
- **External**: `baileys` (`BinaryNode`, `getBinaryNodeChild`)
- **Consumers**: [[Hoshino-Backend/modules/baileys/socket|socket.ts]]

---

## 📦 Interfaces & Exports

- **`OfflineBatchDrainOptions`**: `{ batchSize?, maxExtraBatches?, pacingMs?, idleProbeMs?, maxIdleProbes? }` configuring batch chunk size (`100`), cap (`100` extra batches), pacing (`200ms`), and idle stall probing (`3500ms`, max `2` probes).
- **`OfflineBatchWs`**: Typed socket WebSocket surface (`isOpen`, overloaded `on`/`off` listeners returning `unknown`) compatible with both Baileys' `WebSocketClient` (`EventEmitter`) and test doubles.
- **`OfflineBatchSocket`**: Minimal socket contract (`ws: OfflineBatchWs`, `sendNode`, optional `registerSocketEndHandler`) supporting both live `WASocket` instances and unit test EventEmitter mocks.
- **`attachOfflineBatchDrainer(sock, safeAgentId, options?): () => void`**:
  1. Listens to `CB:ib,,offline_preview` and reads `getBinaryNodeChild(node, "offline_preview")?.attrs.count` (protocol stores attributes on the child tag, not root `<ib>`). Leaves queues `<= batchSize` untouched so Baileys' single initial request completes normally.
  2. For queues `> batchSize`, tracks incoming binary frames on `ws.on("frame")` carrying `frame.attrs?.offline`. Once `batchSize` frames arrive, schedules one `<ib><offline_batch count="100"/></ib>` node after `pacingMs`.
  3. Arms an unref'd `idleTimer` (`idleProbeMs`) reset on every offline frame so mid-batch server stalls trigger bounded follow-up `offline_batch` probes (capped by `maxIdleProbes` and `maxExtraBatches`).
  4. Cleans up timers and detaches listeners immediately when `CB:ib,,offline`, `ws` `"close"`, or `sock.registerSocketEndHandler` fires.
