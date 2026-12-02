---
id: TASK-012
status: solved
tags: [task, solved, backend, frontend, baileys, web-console]
aliases: [TASK-012, Web Console Chat Sync]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-012`: Web Console Chat Synchronization (`messages.ts` & Chat Components)

> **Status**: ✅ Solved — Pending User Live Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Summary of Changes
Synchronized Hoshino's Web Console messaging experience (`Hoshino-Backend` & `Hoshino-Frontend`) with WhatsApp Web / Baileys (`^7.0.0-rc14`):
1. **PostgreSQL & Repository Layer (`db.ts`, `message.repository.ts`)**:
   - Added idempotent columns `is_archived`, `is_pinned`, `pinned_at`, and `mute_until` to `public.chats`.
   - Updated `getChatsByAgent` sorting (pinned chats first) and added `getChatByJid`, `updateChatState`, `getRecentMessagesForChat`, `patchMessageContent`, and `recordReactionOnMessage`.
2. **Real-Time Baileys Sync (`wsManager.ts`, `socket.ts`, `message.handler.ts`, `interactiveMessages.ts`, `messageParser.ts`)**:
   - Added `"message_update"` and `"chat_update"` `WSEvent` channels.
   - Wired `events["messages.reaction"]`, `events["messages.delete"]`, `events["chats.update"]`, `WAMessageStubType.REVOKE`, and `editedMessage` updates into PostgreSQL and WebSocket broadcasts; deduplicated noisy protocol/reaction timeline inserts.
   - Fixed `SocketManager.downloadMessageMedia()` via `findStoredMessage()` composite/suffix lookup.
   - Extended `parseOutgoingContent()` with `delete`, `audio.seconds`, `poll.selectableCount`, and `react.targetMsgId`.
3. **REST API & Composer/Bubble/Thread Sync (`chatConsoleHelper.ts`, `routes/messages.ts`, Frontend chat UI)**:
   - Expanded `POST /api/agents/:id/messages` to all 9 types (`text`, `image`, `video`, `document`, `sticker`, `audio`/Voice Note PTT with `getAudioWaveform`, `poll`, `location`, `contact`) accepting `mediaUrl` or 25 MB `mediaBase64`.
   - Added `POST /api/agents/:id/messages/:msgId/action` (`react`, `edit`, `delete`, `pin`, `unpin`) and `PATCH /api/agents/:id/chats/:jid` (`sock.chatModify` with verified `LastMessageList`).
   - Upgraded [[Hoshino-Frontend/components/chat/ChatInputFooter|ChatInputFooter]], [[Hoshino-Frontend/components/chat/ChatMessageBubble|ChatMessageBubble]], [[Hoshino-Frontend/components/chat/ChatSidebar|ChatSidebar]], [[Hoshino-Frontend/components/chat/ChatItem|ChatItem]], [[Hoshino-Frontend/components/chat/QuotedPreviewBar|QuotedPreviewBar]], and [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]] with full composer controls, microphone recorder, hover action toolbar, reaction chips, Inbox/Archived tabs, and active thread management buttons.

## 🧪 Automated Verification
- **Backend Unit Tests (`bun test`)**: 27 pass, 0 fail across 6 test files (including 8 new tests in `tests/webConsoleChat.test.ts`).
- **Backend Static Checks**: `bun run typecheck` (`bun tsc --noEmit`) & `bunx biome lint .` passed with 0 errors across 140 files.
- **Frontend Checks**: `bun run typecheck`, `bun run lint` (`oxlint`), and `bun run build` (`vite build`) passed with 0 errors.
- **Docs Link Audit**: `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit` passed cleanly.
