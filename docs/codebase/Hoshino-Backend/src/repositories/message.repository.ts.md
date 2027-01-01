---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2027-01-01
---

# `Hoshino-Backend/src/repositories/message.repository.ts`

**Source**: [message.repository.ts](../../../../../Hoshino-Backend/src/repositories/message.repository.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 523
- **Symbols**: 12

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `MessageType` | `type` | [L4-L32](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L4-L32) | `export type MessageType =` |
| `MessageDeliveryStatus` | `type` | [L18-L32](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L18-L32) | `export type MessageDeliveryStatus =` |
| `MessageRecord` | `interface` | [L21-L32](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L21-L32) | `export interface MessageRecord {` |
| `ChatRecord` | `interface` | [L34-L46](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L34-L46) | `export interface ChatRecord {` |
| `ChatStatePatch` | `interface` | [L48-L54](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L48-L54) | `export interface ChatStatePatch {` |
| `normalizeStoredContent` | `function` | [L56-L72](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L56-L72) | `function normalizeStoredContent(raw: unknown): Record<string, unknown> {` |
| `normalizeMessageRow` | `function` | [L74-L75](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L74-L75) | `function normalizeMessageRow(` |
| `MessageRepository` | `class` | [L83-L520](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L83-L520) | `export class MessageRepository {` |
| `MessageRepository.constructor` | `method` | [L86-L86](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L86-L86) | `private constructor() {}` |
| `MessageRepository.getInstance` | `method` | [L88-L93](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L88-L93) | `public static getInstance(): MessageRepository {` |
| `MessageRepository.getChatsByAgent` | `method` | [L168-L193](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L168-L193) | Fetches all active chats for a given agent, keeping pinned threads first. |
| `MessageRepository.markChatAsRead` | `method` | [L361-L367](../../../../../Hoshino-Backend/src/repositories/message.repository.ts#L361-L367) | Reset unread count for a chat. |
