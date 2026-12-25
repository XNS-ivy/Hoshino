---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts`

**Source**: [chatConsoleHelper.ts](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 529
- **Symbols**: 14

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `ComposerSendType` | `type` | [L27-L67](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L27-L67) | `export type ComposerSendType =` |
| `WebConsoleSendRequest` | `interface` | [L38-L67](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L38-L67) | `export interface WebConsoleSendRequest {` |
| `normalizeRecipientJid` | `function` | [L72-L85](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L72-L85) | Normalizes a WhatsApp recipient phone string or full JID cleanly. |
| `parseDataUrlOrBase64` | `function` | [L90-L93](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L90-L93) | Parses either a 'data:<mime>;base64,<payload>' URL or a raw base64 string into a bounded Buffer. |
| `validateHttpMediaUrl` | `function` | [L126-L142](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L126-L142) | Validates that an external media URL uses strictly HTTP/HTTPS and targets a public host. |
| `resolveMediaSource` | `function` | [L144-L147](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L144-L147) | `async function resolveMediaSource(` |
| `resolveMediaBuffer` | `function` | [L160-L163](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L160-L163) | `async function resolveMediaBuffer(` |
| `isAnimatedMediaInput` | `function` | [L182-L208](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L182-L208) | Detects whether an input media buffer should be routed through animated WebP sticker encoding. |
| `buildOutgoingMessageContent` | `function` | [L213-L384](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L213-L384) | Builds a complete Baileys AnyMessageContent payload from a Web Console request. |
| `buildQuotedWAMessage` | `function` | [L389-L424](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L389-L424) | Resolves a full quoted WAMessage from memory cache first, falling back to DB reconstruction. |
| `resolveTargetMessageKey` | `function` | [L429-L457](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L429-L457) | Resolves a Baileys WAMessageKey suitable for react, edit, delete, or pin-in-chat actions. |
| `buildLastMessageListForChat` | `function` | [L462-L487](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L462-L487) | Builds a strict MinimalMessage[] LastMessageList sorted oldest-to-newest for Baileys chatModify. |
| `resolveMuteSettings` | `function` | [L492-L495](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L492-L495) | Normalizes a requested mute duration in milliseconds into Baileys chatModify + DB muteUntil values. |
| `normalizeIncomingMuteEndTime` | `function` | [L512-L528](../../../../../../../Hoshino-Backend/src/modules/baileys/utils/chatConsoleHelper.ts#L512-L528) | Normalizes incoming Baileys 'muteEndTime' sync action values into epoch milliseconds or null. |
