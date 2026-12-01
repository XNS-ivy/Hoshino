---
tags: [memory, backend, baileys, utils, parser]
aliases: [MessageParser, parseIncomingMessage, extractQuotedContext, parseOutgoingContent]
updated: 2026-12-01
---

# 📝 Baileys Message Parser (`messageParser.ts`)

**Source Code**: [Hoshino-Backend/src/modules/baileys/utils/messageParser.ts](../../../../../Hoshino-Backend/src/modules/baileys/utils/messageParser.ts)

> [!NOTE]
> Normalizes Baileys `proto.IMessage` and `AnyMessageContent` envelopes into unified `MessageType` identifiers and structured JSON `contentData` payloads stored in `public.messages`.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/message.repository|MessageType]]
- **External**: `baileys` (`AnyMessageContent`, `proto`)

---

## 🔧 Functions

### `parseIncomingMessage(message: proto.IMessage): { messageType: MessageType; contentData: Record<string, unknown> }`
Extracts normalized `messageType` and structured metadata via guard clauses in priority order:
- `conversation` / `extendedTextMessage.text` -> `"text"` (`{ text }`)
- `imageMessage` -> `"image"` (`{ caption, mimetype }`)
- `videoMessage` -> `"video"` (`{ caption, mimetype }`)
- `audioMessage` -> `"audio"` (`{ mimetype }`)
- `documentMessage` -> `"document"` (`{ fileName, mimetype }`)
- `locationMessage` -> `"location"` (`{ degreesLatitude, degreesLongitude, name, address }`)
- `stickerMessage` -> `"sticker"` (`{ mimetype }`, defaults `"image/webp"`)
- `contactMessage` -> `"contact"` (`{ displayName, vcard }`)
- `reactionMessage` -> `"reaction"` (`{ text }`)
- Fallback -> `"other"` (`{}`)

### `extractQuotedContext(message: proto.IMessage): Record<string, unknown> | undefined`
Checks `contextInfo` across `extendedTextMessage`, `imageMessage`, `videoMessage`, `audioMessage`, `documentMessage`, and `stickerMessage`. When `quotedMessage` exists, returns `{ id: contextInfo.stanzaId, participant: contextInfo.participant, text }` with readable placeholders (`🧩 Sticker`, `🎵 Audio`, `📄 Document`, `📍 Location`, or `"Quoted Message"`).

### `parseOutgoingContent(content: AnyMessageContent): { messageType: MessageType; contentData: Record<string, unknown> }`
Normalizes outgoing dashboard/API payloads (`text`, `image`, `document`, `location`, `contacts`, or fallback `"other"`) before saving to [[Hoshino-Backend/repositories/message.repository|messageRepository]].
