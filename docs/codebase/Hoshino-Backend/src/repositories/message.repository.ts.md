---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-08
---

# `Hoshino-Backend/src/repositories/message.repository.ts`

**Source**: [message.repository.ts](../../../../../Hoshino-Backend/src/repositories/message.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 457
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MessageType` | `type` | [L4-L37](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L4-L37) | `export type MessageType =` |
| `MessageDeliveryStatus` | `type` | [L18-L37](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L18-L37) | `export type MessageDeliveryStatus =` |
| `MessageRecord` | `interface` | [L26-L37](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L26-L37) | `export interface MessageRecord {` |
| `ChatRecord` | `interface` | [L39-L51](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L39-L51) | `export interface ChatRecord {` |
| `ChatStatePatch` | `interface` | [L53-L59](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L53-L59) | `export interface ChatStatePatch {` |
| `normalizeStoredContent` | `function` | [L61-L77](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L61-L77) | `function normalizeStoredContent(raw: unknown): Record<string, unknown> {` |
| `normalizeMessageRow` | `function` | [L79-L80](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L79-L80) | `function normalizeMessageRow(` |
| `MessageRepository` | `class` | [L88-L454](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L88-L454) | `export class MessageRepository {` |
| `MessageRepository.constructor` | `method` | [L91-L91](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L91-L91) | `private constructor() {}` |
| `MessageRepository.getInstance` | `method` | [L93-L98](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L93-L98) | `public static getInstance(): MessageRepository {` |
| `MessageRepository.getChatsByAgent` | `method` | [L173-L198](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L173-L198) | Fetches all active chats for a given agent, keeping pinned threads first. |
| `MessageRepository.markChatAsRead` | `method` | [L330-L336](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L330-L336) | Reset unread count for a chat. |
