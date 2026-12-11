---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-11
---

# `Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts`

**Source**: [chatConsoleHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 527
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ComposerSendType` | `type` | [L26-L66](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L26-L66) | `export type ComposerSendType =` |
| `WebConsoleSendRequest` | `interface` | [L37-L66](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L37-L66) | `export interface WebConsoleSendRequest {` |
| `normalizeRecipientJid` | `function` | [L71-L84](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L71-L84) | Normalizes a WhatsApp recipient phone string or full JID cleanly. |
| `parseDataUrlOrBase64` | `function` | [L89-L92](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L89-L92) | Parses either a 'data:<mime>;base64,<payload>' URL or a raw base64 string into a bounded Buffer. |
| `validateHttpMediaUrl` | `function` | [L125-L141](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L125-L141) | Validates that an external media URL uses strictly HTTP/HTTPS and targets a public host. |
| `resolveMediaSource` | `function` | [L143-L146](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L143-L146) | `async function resolveMediaSource(` |
| `resolveMediaBuffer` | `function` | [L159-L162](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L159-L162) | `async function resolveMediaBuffer(` |
| `isAnimatedMediaInput` | `function` | [L181-L207](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L181-L207) | Detects whether an input media buffer should be routed through animated WebP sticker encoding. |
| `buildOutgoingMessageContent` | `function` | [L212-L382](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L212-L382) | Builds a complete Baileys AnyMessageContent payload from a Web Console request. |
| `buildQuotedWAMessage` | `function` | [L387-L422](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L387-L422) | Resolves a full quoted WAMessage from memory cache first, falling back to DB reconstruction. |
| `resolveTargetMessageKey` | `function` | [L427-L455](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L427-L455) | Resolves a Baileys WAMessageKey suitable for react, edit, delete, or pin-in-chat actions. |
| `buildLastMessageListForChat` | `function` | [L460-L485](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L460-L485) | Builds a strict MinimalMessage[] LastMessageList sorted oldest-to-newest for Baileys chatModify. |
| `resolveMuteSettings` | `function` | [L490-L493](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L490-L493) | Normalizes a requested mute duration in milliseconds into Baileys chatModify + DB muteUntil values. |
| `normalizeIncomingMuteEndTime` | `function` | [L510-L526](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L510-L526) | Normalizes incoming Baileys 'muteEndTime' sync action values into epoch milliseconds or null. |
