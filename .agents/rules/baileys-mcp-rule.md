---
trigger: always_on
description: "Reference catalog of Baileys MCP tools, resources, virtual filesystem paths, and pre-mapped query patterns (https://baileys.wiki/mcp) so the AI never needs to rediscover schemas or paths"
---

# Baileys MCP Server Query & Usage Rule

> **Configured Endpoint**: `https://baileys.wiki/mcp` (`baileys` in `.agents/mcp_config.json`, Streamable HTTP, MCP `2025-03-26`, Server `Baileys v1.0.0`).
> Whenever implementing, debugging, or upgrading WhatsApp features in `Hoshino-Backend/` (`baileys ^7.0.0-rc14`), query the **`baileys`** MCP server directly instead of guessing Baileys APIs from memory.

---

## 1. Registered MCP Tools (`tools/list`)

### A. `search_baileys` (Semantic / Keyword Docs Search)
- **Flags**: `readOnlyHint: true`, `idempotentHint: true`
- **Arguments** (`additionalProperties: false`):
  - `query: string` **(required)** — Search query (e.g. `"pairing code"`, `"LID mapping"`, `"DisconnectReason"`, `"groupMetadata"`).
  - `language?: string` *(optional)* — Language code filter (e.g. `'zh'`, `'es'`; defaults to `'en'`).
- **Return & Next Step**: Returns matching snippets with URL paths (e.g. `/concepts/events`). To read a full page, append `.mdx` and pass `/concepts/events.mdx` to `query_docs_filesystem_baileys`.

### B. `query_docs_filesystem_baileys` (Virtualized Read-Only Docs FS)
- **Flags**: `readOnlyHint: true`, `idempotentHint: true`
- **Arguments** (`additionalProperties: false`):
  - `command: string` **(required)** — Stateless command rooted at `/` (output truncated at `30KB`; working directory resets to `/` on every call).
- **Supported Commands**: `rg`, `grep`, `find`, `tree`, `ls`, `cat`, `head`, `tail`, `stat`, `wc`, `sort`, `uniq`, `cut`, `sed`, `jq`.
- **Execution Rules**:
  - Chain multi-step inspection with `&&` or pass absolute paths (e.g. `/concepts/socket-config.mdx`).
  - Prefer `rg -C 3 "<pattern>" <file>.mdx` or `head -120 <file1>.mdx <file2>.mdx` in one batched call instead of broad `cat` or blind `tree`.
  - When citing public URLs to users, strip `.mdx` (e.g. `https://baileys.wiki/docs/concepts/events`).

### C. `submit_feedback` (Docs Team Issue Reporter Only)
- **Flags**: `readOnlyHint: false`, `openWorldHint: true`
- **Arguments** (`additionalProperties: false`):
  - `path: string` **(required, minLength: 1)** — Page URL path without `.mdx`.
  - `feedback: string` **(required, minLength: 1)** — Description of inaccurate/outdated/confusing documentation.
- *Never invoke during normal development unless specifically reporting an upstream documentation defect.*

---

## 2. Registered MCP Resources (`resources/list`)

- **`mintlify://skills/whiskeysockets`** (`mimeType: text/markdown`):
  - Canonical Baileys skill cheat-sheet covering `makeWASocket`, `SocketConfig` defaults (`auth`, `browser`, `markOnlineOnConnect`, `syncFullHistory`, `getMessage`, `msgRetryCounterCache`, `cachedGroupMetadata`, `shouldIgnoreJid`, `connectTimeoutMs`, `defaultQueryTimeoutMs`), `sock.ev.on` vs `sock.ev.process`, message payload shapes, JID formats, QR vs Pairing Code selection, caching strategy, browser presets, and common gotchas.

---

## 3. Pre-Indexed Virtual Documentation Tree (`/`)

Skip running `ls /` or `tree /` — jump straight to these verified `.mdx` paths with `query_docs_filesystem_baileys`:

| Directory / Root | Exact `.mdx` Paths |
| :--- | :--- |
| **Root Pages** | `/introduction.mdx`, `/installation.mdx`, `/quickstart.mdx`, `/faq.mdx` *(localized copy under `/pt-BR/`)* |
| **Authentication (`/authentication/`)** | `/authentication/pairing-code.mdx`, `/authentication/qr-code.mdx`, `/authentication/session-management.mdx` |
| **Core Concepts (`/concepts/`)** | `/concepts/data-store.mdx`, `/concepts/events.mdx`, `/concepts/jids.mdx`, `/concepts/socket-config.mdx` |
| **Features (`/features/`)** | `/features/broadcasts-stories.mdx`, `/features/groups.mdx`, `/features/presence.mdx`, `/features/privacy.mdx` |
| **Messaging (`/messaging/`)** | `/messaging/chat-management.mdx`, `/messaging/media-messages.mdx`, `/messaging/message-actions.mdx`, `/messaging/sending-messages.mdx` |
| **Migrations (`/migration/`)** | `/migration/v7.mdx` *(active Hoshino baseline: `baileys ^7.0.0-rc14`)*, `/migration/v8.mdx` |
| **Advanced (`/advanced/`)** | `/advanced/calls.mdx`, `/advanced/custom-functionality.mdx`, `/advanced/history-sync.mdx`, `/advanced/troubleshooting.mdx`, `/advanced/usync.mdx` |
| **Community (`/community/`)** | `/community/contributing.mdx`, `/community/sponsor.mdx`, `/community/translations.mdx` |
| **API Reference (`/api-reference/`)** | `/api-reference/overview.mdx` plus subfolders: `classes/`, `enumerations/`, `functions/`, `interfaces/`, `type-aliases/`, `variables/` |
| **Protobuf Reference (`/proto-reference/`)** | Auto-generated protobuf docs (large subtree — always query with `rg -il "<MessageOrEnum>" /proto-reference/` instead of `tree`) |

### High-Value API Reference `.mdx` Paths (Frequently Used in Hoshino)
- **Classes**: `/api-reference/classes/MessageRetryManager.mdx`, `/api-reference/classes/USyncQuery.mdx`, `/api-reference/classes/BinaryInfo.mdx`
- **Enumerations**: `/api-reference/enumerations/DisconnectReason.mdx`, `/api-reference/enumerations/RetryReason.mdx`, `/api-reference/enumerations/WAJIDDomains.mdx`, `/api-reference/enumerations/WAMessageAddressingMode.mdx`, `/api-reference/enumerations/SyncState.mdx`
- **Functions**:
  - Socket & Version: `makeWASocket.mdx`, `fetchLatestBaileysVersion.mdx`, `fetchLatestWaWebVersion.mdx`, `makeCacheableSignalKeyStore.mdx`, `initAuthCreds.mdx`, `useMultiFileAuthState.mdx`, `makeEventBuffer.mdx`
  - JID & LID Helpers: `jidNormalizedUser.mdx`, `jidDecode.mdx`, `jidEncode.mdx`, `areJidsSameUser.mdx`, `isLidUser.mdx`, `isPnUser.mdx`, `isHostedLidUser.mdx`, `isHostedPnUser.mdx`, `isJidGroup.mdx`, `isJidNewsletter.mdx`, `getDecryptionJid.mdx`, `extractAddressingContext.mdx`
  - Messaging & Media: `generateWAMessage.mdx`, `generateWAMessageFromContent.mdx`, `prepareWAMessageMedia.mdx`, `downloadMediaMessage.mdx`, `downloadContentFromMessage.mdx`, `getContentType.mdx`, `extractMessageContent.mdx`, `normalizeMessageContent.mdx`, `cleanMessage.mdx`, `extractUrlFromText.mdx`, `getUrlInfo.mdx`
  - Errors & Retries: `getCodeFromWSError.mdx`, `getErrorCodeFromStreamError.mdx`, `isMissingKeyError.mdx`
- **Interfaces & Type Aliases**: `/api-reference/interfaces/BaileysEventEmitter.mdx`, `/api-reference/interfaces/GroupMetadata.mdx`, `/api-reference/interfaces/Contact.mdx`, `/api-reference/interfaces/SignalRepositoryWithLIDStore.mdx`, `/api-reference/type-aliases/SocketConfig.mdx`, `/api-reference/type-aliases/UserFacingSocketConfig.mdx`, `/api-reference/type-aliases/WASocket.mdx`, `/api-reference/type-aliases/WAMessage.mdx`, `/api-reference/type-aliases/AnyMessageContent.mdx`, `/api-reference/type-aliases/BaileysEventMap.mdx`, `/api-reference/type-aliases/AuthenticationState.mdx`, `/api-reference/type-aliases/LIDMapping.mdx`
- **Variables**: `/api-reference/variables/Browsers.mdx`, `/api-reference/variables/BufferJSON.mdx`, `/api-reference/variables/DEFAULT_CONNECTION_CONFIG.mdx`, `/api-reference/variables/S_WHATSAPP_NET.mdx`, `/api-reference/variables/WAMessageStatus.mdx`, `/api-reference/variables/WAMessageStubType.mdx`

---

## 4. Pre-Built Query Recipes for Common Hoshino Tasks

Use these exact commands cleanly when working on `Hoshino-Backend/src/modules/baileys/`:

1. **Socket & Auth / Pairing / Session Migration**:
   - `head -120 /concepts/socket-config.mdx /authentication/session-management.mdx`
   - `cat /authentication/pairing-code.mdx`
   - `cat /migration/v7.mdx`
2. **JID / `@lid` / Phone Number Mapping & Addressing**:
   - `cat /concepts/jids.mdx`
   - `rg -n "lid|pn|mapping" /api-reference/interfaces/SignalRepositoryWithLIDStore.mdx /api-reference/type-aliases/LIDMapping.mdx /migration/v7.mdx`
3. **Events, Retries & Decryption Errors (`connection.update`, `messages.upsert`, `group-participants.update`)**:
   - `head -150 /concepts/events.mdx /advanced/troubleshooting.mdx`
   - `rg -n "405|401|515|loggedOut|restartRequired" /api-reference/enumerations/DisconnectReason.mdx /advanced/troubleshooting.mdx`
4. **Sending Messages, Quoted Replies, Mentions & Media (Ogg/Opus, Stickers, Re-upload)**:
   - `head -150 /messaging/sending-messages.mdx /messaging/media-messages.mdx`
   - `cat /messaging/message-actions.mdx`
5. **Group Metadata, Cache & Admin Actions**:
   - `cat /features/groups.mdx`
   - `cat /api-reference/interfaces/GroupMetadata.mdx`
6. **Protobuf Field Discovery**:
   - `rg -il "<FieldOrType>" /proto-reference/` -> then `head -120 /proto-reference/<match>.mdx`

---

## 5. Verified Baileys Production Guardrails (`mintlify://skills/whiskeysockets`)

- Always filter incoming `messages.upsert` by `event.type === 'notify'` and ignore `msg.key.fromMe` unless intentionally inspecting own traffic (`'append'` fires during history sync).
- Always handle `creds.update` and check `DisconnectReason.loggedOut` before reconnecting to avoid infinite loops.
- Always supply `getMessage`, `msgRetryCounterCache`, and `cachedGroupMetadata` to `makeWASocket` in production bots to prevent message retry failures, poll decryption issues, and group send throttling.
- Audio voice notes must be **Ogg/Opus** (`mimetype: 'audio/ogg; codecs=opus'`) for iOS compatibility; do **not** rely on deprecated `printQRInTerminal` (consume `qr` from `connection.update` instead).
