---
tags: [memory, backend, types, command]
aliases: [ICommand, CommandContext, Command Types]
updated: 2026-12-09
---

# 📜 Command System Types (`command.ts`)

**Source Code**: [Hoshino-Backend/src/types/command.ts](../../../Hoshino-Backend/src/types/command.ts)

> [!NOTE]
> Defines the core TypeScript contracts consumed by every command module under [[Hoshino-Backend/commands/commands|src/commands]], the [[Hoshino-Backend/services/commandLoader|CommandLoader]] pipeline, and the [[Hoshino-Backend/services/contextBuilder|ContextBuilder]] factory.

---

## 🔗 Dependencies
- **External**: `baileys` (`AnyMessageContent`, `GroupMetadata`, `InteractiveResponse`, `WAMessage`, `WASocket`)
- **Consumers**: [[Hoshino-Backend/services/commandLoader|CommandLoader]], [[Hoshino-Backend/services/contextBuilder|ContextBuilder]], and all 45 modules under [[Hoshino-Backend/commands/README|Commands MOC]]

---

## 📦 Exported Types & Interfaces

### `MessageKind`
Union representing normalized incoming WhatsApp message content types:
```ts
export type MessageKind =
	| "text"
	| "image"
	| "video"
	| "audio"
	| "document"
	| "sticker"
	| "other"
```

### `ParsedQuotedMessage`
Represents a lazily unwrapped reply target returned by `ctx.getQuotedMessage()`:

| Property | Type | Description |
| :--- | :--- | :--- |
| `key` | `WAMessage["key"]` | Message key constructed for the quoted payload (`remoteJid`, `fromMe`, `id`, `participant`). |
| `message` | `WAMessage["message"]` | Quoted `proto.IMessage` payload. |
| `rawQuoted` | `WAMessage["message"] \| WAMessage` *(optional)* | Direct reference to the unwrapped `quotedMessage` payload. |
| `senderJid` | `string` | Normalized JID/PN of the original author (`@s.whatsapp.net` preferred when resolvable from LID). |
| `text` | `string \| null` *(optional)* | Extracted conversation, extended text, or media caption. |
| `caption` | `string \| null` *(optional)* | Alias of `text` for media replies. |
| `getMediaBuffer` | `() => Promise<Buffer \| null>` *(optional)* | Downloads and decrypts the quoted media buffer via Baileys `downloadMediaMessage`. |

### `CommandContext`
Execution context built per command invocation by `buildCommandContext()` in [[Hoshino-Backend/services/contextBuilder|contextBuilder.ts]].

#### 1. Instant In-Memory Fields (Zero-Cost)
| Field | Type | Description |
| :--- | :--- | :--- |
| `agentId` | `string` | Sanitized agent identifier running the command. |
| `sock` | `WASocket` | Active Baileys socket instance. |
| `rawMsg` | `WAMessage` | Raw Baileys message envelope. |
| `jid` | `string` | Chat JID (group `@g.us` or direct `@s.whatsapp.net` / `@lid`). |
| `senderJid` | `string` | Canonical normalized sender JID extracted by `extractSenderIdentities()`. |
| `pushName` | `string \| undefined` | WhatsApp push name if present on `rawMsg`. |
| `isGroup` | `boolean` | `true` when `jid.endsWith("@g.us")`. |
| `body` | `string` | Extracted and trimmed text/caption payload. |
| `prefix` | `string` | Matched prefix character (e.g., `.`, `!`, `/`, `#`, or custom group prefix). |
| `commandName` | `string` | Lowercase trigger alias invoked by the user. |
| `args` | `string[]` | Whitespace-split argument tokens (capped at 50 by [[Hoshino-Backend/services/commandLoader|CommandLoader]]). |
| `messageType` | `MessageKind` | Detected content kind of the incoming message. |
| `interactiveResponse` | `InteractiveResponse \| undefined` | Parsed button, list, template, or native-flow response payload when triggered via interactive tap. |

#### 2. Shortcut & Lazy Resolver Methods
Resolvers execute on demand and memoize results per invocation inside `buildCommandContext`:
- `reply(content: string | AnyMessageContent): Promise<WAMessage>` — Sends quoted reply via `sock.sendMessage(jid, payload, { quoted: rawMsg })`. Throws `"Failed to send reply message via Baileys"` if `sock.sendMessage` returns falsy.
- `getOwnerRole(): Promise<"master" | "owner" | null>` — Multi-tier owner check (DB + LID/PN resolution + auto-persistence).
- `getGroupMetadata(): Promise<GroupMetadata | null>` — Reads 5-minute TTL cache or queries `sock.groupMetadata(jid)` (group chats only).
- `getSenderAdminStatus(): Promise<{ isAdmin: boolean; isBotAdmin: boolean }>` — Evaluates admin/superadmin/owner flags across `@lid` and `@s.whatsapp.net`.
- `getQuotedMessage(): Promise<ParsedQuotedMessage | null>` — Unwraps quoted `contextInfo` and provides lazy `getMediaBuffer()`.
- `getMediaBuffer(): Promise<Buffer | null>` — Downloads attached image/video/sticker/audio/document buffer once per invocation.
- `getGroupInviteCode(): Promise<string | null>` — Calls `sock.groupInviteCode(jid)`.
- `getProfilePicUrl(targetJid?: string): Promise<string | null>` — Calls `sock.profilePictureUrl(target, "image")`.
- `getMentions(): Promise<string[]>` — Extracts `contextInfo.mentionedJid` plus inline `@digits` mentions matched against group participants.
- `getBusinessProfile(targetJid?: string): Promise<unknown | null>` — Fetches WhatsApp Business profile metadata.
- `getNewsletterMetadata(channelJid: string): Promise<unknown | null>` — Calls `sock.newsletterMetadata("jid", channelJid)`.
- `getPollVotes(): Promise<unknown | null>` — Returns `rawMsg.message?.pollUpdateMessage || null`.

### `ICommand`
Standard metadata and execution interface exported as `default` by every command file:

| Property | Type | Required | Description |
| :--- | :--- | :--- | :--- |
| `name` | `string \| string[]` | Yes | Primary trigger (`name[0]` if array) and lowercase aliases registered in `CommandLoader`. |
| `category` | `string` | No | Automatically overwritten by folder name (`bluearchive`, `downloaders`, `group`, `owner`, `utility`, `waifuImages`, or `general`) during `loadCommandsFromDir`. |
| `description` | `string` | No | Human-readable summary displayed in `.help` and dashboard command toggles. |
| `access` | `"user" \| "owner" \| "master"` | No | Global RBAC restriction (`"user"` default). |
| `inGroup` | `boolean` | No | Restricts command execution strictly to `@g.us` chats. |
| `inGroupAccess` | `"admin" \| "member"` | No | Required group role when `inGroup` is enabled (`owner`/`master` bypasses). |
| `botAdminRequired` | `boolean` | No | Verifies `isBotAdmin === true` before invoking `execute`. |
| `needAdminRegisterThisCommand` | `boolean` | No | When `true`, command is **disabled by default** in groups unless explicitly enabled by an admin via `enablecmd` / Dashboard. |
| `textOnly` | `boolean` | No | Requires a non-empty text body/caption (`CommandLoader` check). |
| `allowedMediaTypes` | `MessageKind[]` | No | Validates that either the incoming message or its quoted message matches one of the listed `MessageKind` values. |
| `usage` | `string[]` | No | Example invocations rendered by `.help <command>`. |
| `cooldown` | `number` | No | Optional per-command cooldown hint in seconds. |
| `executionTimeout` | `number` | No | Timeout ceiling in ms (default enforced by `CommandLoader`, overridden to `60000` by AI commands). |
| `execute` | `(args: string[], ctx: CommandContext) => Promise<void> \| void` | Yes | Command handler function. |
