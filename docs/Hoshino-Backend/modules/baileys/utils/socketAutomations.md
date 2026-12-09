---
tags: [memory, backend, baileys, utils, socket, call, privacy, presence, status]
aliases: [SocketAutomations, socketAutomations.ts, handleIncomingCalls, withCommandPresence, publishWhatsAppStory]
updated: 2026-12-09
---

# 🤖 Socket, Call, Privacy, Presence & Status Automations (`socketAutomations.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts)

> [!NOTE]
> Central runtime automation suite wiring Anti-Call rejection & auto-blacklist, `status@broadcast` Story auto-view/auto-react & publishing, `autoRead` blue ticks, `typingIndicator` presence lifecycles, WhatsApp block sync, and account privacy controls.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/agent.repository|agentRepository]], [[Hoshino-Backend/repositories/command.repository|commandRepository]], [[Hoshino-Backend/repositories/message.repository|messageRepository]], [[Hoshino-Backend/services/analytics|analytics]], [[Hoshino-Backend/utils/logger|logger]]
- **External**: `baileys` (`WACallEvent`, `WAMessage`, `WAPrivacy*`, `WASocket`, `isGroupStatusMessage`, `jidNormalizedUser`), `node-cache`
- **Consumers**: [[Hoshino-Backend/modules/baileys/socket|SocketManager]], [[Hoshino-Backend/modules/baileys/handlers/message.handler|message.handler.ts]], [[Hoshino-Backend/services/commandLoader|commandLoader.ts]], [[Hoshino-Backend/routes/agents|agents.ts]], [[Hoshino-Backend/commands/owner/blacklist|blacklist.ts]], [[Hoshino-Backend/commands/owner/whitelist|whitelist.ts]], [[Hoshino-Backend/commands/owner/privacy|privacy.ts]], [[Hoshino-Backend/commands/owner/story|story.ts]]

---

## 🔧 Functions

### `getPresenceModeForCommand(commandName: string): "composing" | "recording"`
Selects `"recording"` for audio-heavy commands (`soundsticker`, `tovn`, `ptt`, `voicenote`, `toaudio`, `tomp3`, `extractaudio`, `spotify`, `sp`, `spdl`) and `"composing"` otherwise.

### `withCommandPresence(agentId, sock, jid, commandName, task)`
Reads cached `agentRepository.findAgentByIdCached(agentId)`; when `typingIndicator !== false`, sends initial `sendPresenceUpdate()`, refreshes every `8s` with `.unref()` timer (surviving WhatsApp's ~10s expiration), and sends `"paused"` inside `finally`.

### `maybeAutoReadMessage(agentId, sock, msg): Promise<void>`
Sends `sock.readMessages([msg.key])` for incoming non-self non-status messages when `agent.autoRead` is `true`.

### `handleIncomingStatusBroadcast(msg, ctx): Promise<boolean>`
Processes incoming `status@broadcast` Stories and `isGroupStatus` / `groupStatusMessageV2` group status posts (`baileys@7.2.0`): optionally marks viewed when `autoReadStatus` is enabled, reacts on `status@broadcast` via `{ react: { key, text }, { statusJidList: [participant, mappedPn] } }`, and returns `true` so Stories never hit `public.messages` or trigger commands.

### `handleIncomingCalls(calls: WACallEvent[], ctx): Promise<void>`
When `antiCallEnabled` is `true`, rejects `"offer"` calls (deduplicated per call ID, skipping Bot Owners), sends a 5-minute cooldown-gated warning notice, and if `antiCallAutoBlacklist` is `true`, blacklists & WA-blocks callers upon 2+ call attempts within 10 minutes.

### `syncWhatsAppBlockStatus(sock, candidateJids, action: "block" | "unblock"): Promise<string[]>`
Resolves PN/LID JIDs cleanly and calls `sock.updateBlockStatus(target, action)` cleanly per user JID.

### `executePrivacyOrAutomationUpdate(sock, settingRaw, valueRaw)` & `formatPrivacySummaryCard(...)`
Applies live WhatsApp account privacy updates (`lastseen`, `online`, `pp`, `status`, `readreceipts`, `groups`, `call`, `disappearing`) or agent DB toggles (`anticall`, `anticallban`, `autoread`, `typing`, `readstatus`, `reactstatus`).

### `resolveStatusAudienceJids(...)` & `publishWhatsAppStory(...)`
Aggregates unique `@s.whatsapp.net` contacts, owners, and bot PN, then publishes text (`backgroundColor`, `font`), image, video, or audio Status Stories to `status@broadcast` with `{ broadcast: true, statusJidList }`.
