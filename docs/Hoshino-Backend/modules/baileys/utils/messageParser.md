---
tags: [memory, backend, baileys, utils, parser]
aliases: [MessageParser, parseIncomingMessage, extractQuotedContext, parseOutgoingContent]
updated: 2026-12-11
---

# 📝 Baileys Message Parser (`messageParser.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/messageParser.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts)

> [!NOTE]
> Normalizes Baileys `proto.IMessage` and `AnyMessageContent` envelopes into unified `MessageType` identifiers and structured JSON `contentData` payloads stored in `public.messages`.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/message.repository|MessageType]]
- **External**: `baileys` (`AnyMessageContent`, `getInteractiveResponse`, `normalizeMessageContent`, `proto`)

---

## 🔧 Functions

### `parseIncomingMessage(message: proto.IMessage): { messageType: MessageType; contentData: Record<string, unknown> }`
Extracts normalized `messageType` and structured metadata via guard clauses:
- `editedMessage.message` / `protocolMessage.editedMessage` (inspected both before and after `normalizeMessageContent()`) -> recurses and sets `edited: true`
- `conversation` / `extendedTextMessage.text` -> `"text"` (`{ text }`)
- `imageMessage` -> `"image"` (`{ caption, mimetype }`)
- `videoMessage` / `ptvMessage` -> `"video"` (`{ caption, mimetype, ptv? }`)
- `audioMessage` -> `"audio"` (`{ mimetype }`)
- `documentMessage` -> `"document"` (`{ fileName, mimetype }`)
- `locationMessage` -> `"location"` (`{ degreesLatitude, degreesLongitude, name, address }`)
- `stickerMessage` / `audioStickerMessage.message.stickerMessage` -> `"sticker"` (`{ mimetype }`, defaults `"image/webp"`)
- `contactMessage` -> `"contact"` (`{ displayName, vcard }`)
- `reactionMessage` -> `"reaction"` (`{ text }`)
- `pollCreationMessage*` -> `"poll"` (`{ text, name, options }`)
- `eventMessage` -> `"event"` (`{ text, name, description }`)
- `albumMessage` -> `"other"` (`{ text: "🖼️ Media Album (...)" }`)
- `pinInChatMessage` -> `"other"` (`{ text: "📌 Pinned / Unpinned a message" }`)
- `buttonsResponseMessage` / `templateButtonReplyMessage` / `listResponseMessage` / `interactiveResponseMessage` (via `getInteractiveResponse`) -> `"text"` (`{ text, interactiveType, buttonId? }`)
- `interactiveMessage` / `buttonsMessage` / `listMessage` -> `"text"` (`{ text, interactive: true }`)
- Fallback -> `"other"` (`{}`)

### `extractQuotedContext(message: proto.IMessage): Record<string, unknown> | undefined`
Checks `contextInfo` across `extendedTextMessage`, `imageMessage`, `videoMessage`, `audioMessage`, `documentMessage`, `stickerMessage`, and `audioStickerMessage.message.stickerMessage`. Normalizes inner content and returns `{ id: contextInfo.stanzaId, participant: contextInfo.participant, text }` with readable placeholders (`📊 Poll: ...`, `📅 Event: ...`, `🧩 Sticker`, `🎵 Audio`, `📄 Document`, `📍 Location`, or `"Quoted Message"`).

### `parseOutgoingContent(content: AnyMessageContent): { messageType: MessageType; contentData: Record<string, unknown> }`
Normalizes outgoing dashboard/API payloads (`text` including `edited: true` for `{ text, edit }`, `image`, `video`, `audio` including `seconds` & `ptt`, `sticker`, `document`, `location`, `contacts`, `react` including `targetMsgId`, `poll` including `selectableCount`, `event`, `album`, `pin`, `delete` including `deleted: true`, `interactive` / `replyButtons` / `list` / `buttonReply` / `nativeFlowResponse`, or fallback `"other"`) before saving to [[Hoshino-Backend/repositories/message.repository|messageRepository]].
