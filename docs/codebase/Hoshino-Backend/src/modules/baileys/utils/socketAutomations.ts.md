---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-09
---

# `Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts`

**Source**: [socketAutomations.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 688
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `getPresenceModeForCommand` | `function` | [L41-L47](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L41-L47) | Resolves the appropriate WhatsApp presence state ("recording" vs "composing") for a command trigger. |
| `withCommandPresence` | `function` | [L53-L87](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L53-L87) | Wraps command execution with automatic WhatsApp typing/recording presence updates when enabled for the agent. Refreshes presence every 8s to survive Baileys' ~10s presence timeout and clears with "paused" in finally. |
| `maybeAutoReadMessage` | `function` | [L92-L106](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L92-L106) | Automatically sends blue-tick read receipts for incoming non-self messages when agent autoRead is enabled. |
| `handleIncomingStatusBroadcast` | `function` | [L112-L114](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L112-L114) | Handles incoming WhatsApp Status ('status@broadcast') and Group Status posts ('isGroupStatus' / 'groupStatusMessageV2'). Returns true if the message belonged to status updates so the message handler skips saving Stories to chat history or triggering commands. |
| `handleIncomingCalls` | `function` | [L209-L211](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L209-L211) | Handles Baileys 'call' events: rejects incoming call offers when Anti-Call is enabled, sends a cooldown-gated warning, and optionally auto-blacklists & WA-blocks repeat callers. |
| `syncWhatsAppBlockStatus` | `function` | [L317-L352](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L317-L352) | Synchronizes block or unblock status against WhatsApp servers for canonical user JIDs. |
| `PrivacyActionResult` | `type` | [L375-L376](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L375-L376) | `export type PrivacyActionResult =` |
| `executePrivacyOrAutomationUpdate` | `function` | [L382-L563](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L382-L563) | Parses and applies either a WhatsApp account privacy change or an agent socket automation toggle. |
| `formatPrivacySummaryCard` | `function` | [L568-L579](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L568-L579) | Formats WhatsApp server privacy settings, blocklist count, and agent socket automations cleanly. |
| `resolveStatusAudienceJids` | `function` | [L608-L643](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L608-L643) | Collects unique known PN recipient JIDs ('@s.whatsapp.net') for publishing a 'status@broadcast' Story. |
| `publishWhatsAppStory` | `function` | [L648-L656](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L648-L656) | Publishes a text, image, video, or audio WhatsApp Status (Story) to 'status@broadcast'. |
