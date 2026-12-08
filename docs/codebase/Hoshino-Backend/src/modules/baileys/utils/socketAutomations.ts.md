---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts`

**Source**: [socketAutomations.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 668
- **Symbols**: 11

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `getPresenceModeForCommand` | `function` | [L40-L46](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L40-L46) | Resolves the appropriate WhatsApp presence state ("recording" vs "composing") for a command trigger. |
| `withCommandPresence` | `function` | [L52-L86](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L52-L86) | Wraps command execution with automatic WhatsApp typing/recording presence updates when enabled for the agent. Refreshes presence every 8s to survive Baileys' ~10s presence timeout and clears with "paused" in finally. |
| `maybeAutoReadMessage` | `function` | [L91-L105](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L91-L105) | Automatically sends blue-tick read receipts for incoming non-self messages when agent autoRead is enabled. |
| `handleIncomingStatusBroadcast` | `function` | [L111-L113](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L111-L113) | Handles incoming WhatsApp Status ('status@broadcast') stories for auto-view and optional emoji auto-reaction. Returns true if the message belonged to 'status@broadcast' so the message handler skips saving Stories to chat history. |
| `handleIncomingCalls` | `function` | [L189-L191](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L189-L191) | Handles Baileys 'call' events: rejects incoming call offers when Anti-Call is enabled, sends a cooldown-gated warning, and optionally auto-blacklists & WA-blocks repeat callers. |
| `syncWhatsAppBlockStatus` | `function` | [L297-L332](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L297-L332) | Synchronizes block or unblock status against WhatsApp servers for canonical user JIDs. |
| `PrivacyActionResult` | `type` | [L355-L356](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L355-L356) | `export type PrivacyActionResult =` |
| `executePrivacyOrAutomationUpdate` | `function` | [L362-L543](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L362-L543) | Parses and applies either a WhatsApp account privacy change or an agent socket automation toggle. |
| `formatPrivacySummaryCard` | `function` | [L548-L559](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L548-L559) | Formats WhatsApp server privacy settings, blocklist count, and agent socket automations cleanly. |
| `resolveStatusAudienceJids` | `function` | [L588-L623](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L588-L623) | Collects unique known PN recipient JIDs ('@s.whatsapp.net') for publishing a 'status@broadcast' Story. |
| `publishWhatsAppStory` | `function` | [L628-L636](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/socketAutomations.ts#L628-L636) | Publishes a text, image, video, or audio WhatsApp Status (Story) to 'status@broadcast'. |
