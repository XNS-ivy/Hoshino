---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-12
---

# `Hoshino-Backend/src/utils/quoteSticker.ts`

**Source**: [quoteSticker.ts](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 339
- **Symbols**: 9

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `QuoteBubbleOptions` | `interface` | [L5-L13](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L5-L13) | `export interface QuoteBubbleOptions {` |
| `BratStickerOptions` | `interface` | [L15-L20](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L15-L20) | `export interface BratStickerOptions {` |
| `escapeXml` | `function` | [L36-L51](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L36-L51) | Strips XML-illegal control characters and escapes special XML/SVG entities cleanly. |
| `wrapTextLines` | `function` | [L56-L145](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L56-L145) | Wraps multi-line input text to bounded character columns and line count for clean SVG layout. |
| `pickAvatarAccentColor` | `function` | [L147-L153](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L147-L153) | `function pickAvatarAccentColor(name: string): string {` |
| `extractInitials` | `function` | [L155-L165](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L155-L165) | `function extractInitials(name: string): string {` |
| `buildCircularAvatarPng` | `function` | [L167-L187](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L167-L187) | `async function buildCircularAvatarPng(` |
| `renderQuoteBubbleSticker` | `function` | [L192-L290](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L192-L290) | Generates a WhatsApp-style Quote Chat Bubble WebP sticker using headless SVG + Sharp. |
| `renderBratSticker` | `function` | [L295-L338](../../../../../Hoshino-Backend/src/utils/quoteSticker.ts#L295-L338) | Generates an iconic Brat-style minimalist typography WebP sticker via headless SVG + Sharp. |
