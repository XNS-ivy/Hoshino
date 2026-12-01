---
tags: [memory, frontend, components, chat]
aliases: [ChatInputFooter]
updated: 2026-12-01
---

# `ChatInputFooter`

> **Source Code**: [ChatInputFooter.tsx](../../../../Hoshino-Frontend/src/components/chat/ChatInputFooter.tsx) (176 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/chat/README|Chat Components MOC]]

## Role & Architectural Scope
Provides the multi-type outgoing WhatsApp message composer embedded in [[Hoshino-Frontend/components/ChatConsoleModal|ChatConsoleModal]].

## Props & Behavior
- `ChatInputFooterProps`: `{ isSending: boolean; quotedTarget: QuotedTarget | null; onCancelReply: () => void; onSendMessage: (payload: Record<string, unknown>) => Promise<void> }`
- Supports four selectable payload modes (`sendType`):
  - `"text"`: Sends `{ type: "text", text, quotedMsgId? }`.
  - `"image"`: Sends `{ type: "image", mediaUrl, text?, quotedMsgId? }`.
  - `"location"`: Sends `{ type: "location", location: { degreesLatitude, degreesLongitude }, quotedMsgId? }` (defaults `-6.2`, `106.81`).
  - `"contact"`: Sends `{ type: "contact", contact: { displayName, phoneNumber }, quotedMsgId? }`.
- Embeds [[Hoshino-Frontend/components/chat/QuotedPreviewBar|QuotedPreviewBar]] and clears input + reply target after successful `onSendMessage`.
