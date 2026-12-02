---
tags: [memory, backend, utils, sticker, svg, sharp]
aliases: [QuoteSticker, BratSticker, renderQuoteBubbleSticker, renderBratSticker]
updated: 2026-12-02
---

# 💬 Quote Bubble & Brat Sticker Generator (`quoteSticker.ts`)

**Source Code**: [Hoshino-Backend/src/utils/quoteSticker.ts](../../../Hoshino-Backend/src/utils/quoteSticker.ts)

> [!NOTE]
> Headless SVG + `sharp` typography and chat-bubble sticker rendering engine converting text and WhatsApp sender profiles into 512x512 EXIF-tagged WebP stickers without Chromium dependencies.

---

## 🔗 Dependencies
- **External**: `sharp`
- **Internal**: [[Hoshino-Backend/utils/sticker|sticker]] (`makeSticker`), [[Hoshino-Backend/utils/logger|logger]]
- **Consumers**: [[Hoshino-Backend/commands/utility/qc|qc.ts]], [[Hoshino-Backend/commands/utility/brat|brat.ts]]

---

## 🔧 Functions
- **`escapeXml(input: string): string`**: Strips unsafe ASCII C0 control characters and escapes `&`, `<`, `>`, `"`, `'`.
- **`wrapTextLines(text: string, maxCharsPerLine: number, maxLines: number): string[]`**: Word-wraps paragraphs cleanly, splits unbroken long strings, and appends `"..."` when overflowing `maxLines`.
- **`renderQuoteBubbleSticker(options: QuoteBubbleOptions): Promise<Buffer>`**: Composites a rounded WhatsApp chat bubble (`dark` `#1f2c34` or `light` `#ffffff`), message tail, circular cropped avatar (or colored initials badge fallback), author header, and timestamp into a 512x512 WebP EXIF sticker.
- **`renderBratSticker(options: BratStickerOptions): Promise<Buffer>`**: Generates square monochrome Brat-cover typography (`white` or `--dark` inverted) with adaptive font sizing and subtle Gaussian antialiasing.
