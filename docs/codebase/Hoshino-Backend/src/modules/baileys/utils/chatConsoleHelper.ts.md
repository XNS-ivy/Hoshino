---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts`

**Source**: [chatConsoleHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 517
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ComposerSendType` | `type` | [L22-L62](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L22-L62) | `export type ComposerSendType =` |
| `WebConsoleSendRequest` | `interface` | [L33-L62](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L33-L62) | `export interface WebConsoleSendRequest {` |
| `normalizeRecipientJid` | `function` | [L67-L80](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L67-L80) | Normalizes a WhatsApp recipient phone string or full JID cleanly. |
| `parseDataUrlOrBase64` | `function` | [L85-L88](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L85-L88) | Parses either a 'data:<mime>;base64,<payload>' URL or a raw base64 string into a bounded Buffer. |
| `validateHttpMediaUrl` | `function` | [L121-L137](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L121-L137) | Validates that an external media URL uses strictly HTTP/HTTPS and targets a public host. |
| `resolveMediaSource` | `function` | [L139-L142](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L139-L142) | `async function resolveMediaSource(` |
| `resolveMediaBuffer` | `function` | [L155-L158](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L155-L158) | `async function resolveMediaBuffer(` |
| `isAnimatedMediaInput` | `function` | [L177-L203](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L177-L203) | Detects whether an input media buffer should be routed through animated WebP sticker encoding. |
| `buildOutgoingMessageContent` | `function` | [L208-L372](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L208-L372) | Builds a complete Baileys AnyMessageContent payload from a Web Console request. |
| `buildQuotedWAMessage` | `function` | [L377-L412](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L377-L412) | Resolves a full quoted WAMessage from memory cache first, falling back to DB reconstruction. |
| `resolveTargetMessageKey` | `function` | [L417-L445](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L417-L445) | Resolves a Baileys WAMessageKey suitable for react, edit, delete, or pin-in-chat actions. |
| `buildLastMessageListForChat` | `function` | [L450-L475](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L450-L475) | Builds a strict MinimalMessage[] LastMessageList sorted oldest-to-newest for Baileys chatModify. |
| `resolveMuteSettings` | `function` | [L480-L483](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L480-L483) | Normalizes a requested mute duration in milliseconds into Baileys chatModify + DB muteUntil values. |
| `normalizeIncomingMuteEndTime` | `function` | [L500-L516](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L500-L516) | Normalizes incoming Baileys 'muteEndTime' sync action values into epoch milliseconds or null. |
