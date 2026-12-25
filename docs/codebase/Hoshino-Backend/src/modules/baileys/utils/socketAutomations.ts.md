---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts`

**Source**: [socketAutomations.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 691
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `getPresenceModeForCommand` | `function` | [L44-L50](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L44-L50) | Resolves the appropriate WhatsApp presence state ("recording" vs "composing") for a command trigger. |
| `withCommandPresence` | `function` | [L56-L90](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L56-L90) | Wraps command execution with automatic WhatsApp typing/recording presence updates when enabled for the agent. Refreshes presence every 8s to survive Baileys' ~10s presence timeout and clears with "paused" in finally. |
| `maybeAutoReadMessage` | `function` | [L95-L109](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L95-L109) | Automatically sends blue-tick read receipts for incoming non-self messages when agent autoRead is enabled. |
| `handleIncomingStatusBroadcast` | `function` | [L115-L117](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L115-L117) | Handles incoming WhatsApp Status ('status@broadcast') and Group Status posts ('isGroupStatus' / 'groupStatusMessageV2'). Returns true if the message belonged to status updates so the message handler skips saving Stories to chat history or triggering commands. |
| `handleIncomingCalls` | `function` | [L212-L214](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L212-L214) | Handles Baileys 'call' events: rejects incoming call offers when Anti-Call is enabled, sends a cooldown-gated warning, and optionally auto-blacklists & WA-blocks repeat callers. |
| `syncWhatsAppBlockStatus` | `function` | [L320-L355](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L320-L355) | Synchronizes block or unblock status against WhatsApp servers for canonical user JIDs. |
| `PrivacyActionResult` | `type` | [L378-L379](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L378-L379) | `export type PrivacyActionResult =` |
| `executePrivacyOrAutomationUpdate` | `function` | [L385-L566](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L385-L566) | Parses and applies either a WhatsApp account privacy change or an agent socket automation toggle. |
| `formatPrivacySummaryCard` | `function` | [L571-L582](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L571-L582) | Formats WhatsApp server privacy settings, blocklist count, and agent socket automations cleanly. |
| `resolveStatusAudienceJids` | `function` | [L611-L646](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L611-L646) | Collects unique known PN recipient JIDs ('@s.whatsapp.net') for publishing a 'status@broadcast' Story. |
| `publishWhatsAppStory` | `function` | [L651-L659](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L651-L659) | Publishes a text, image, video, or audio WhatsApp Status (Story) to 'status@broadcast'. |
