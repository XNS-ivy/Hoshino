---
tags: [memory, backend, commands, utility, qrcode]
aliases: [qrcode command, qr command]
updated: 2026-12-01
---

# 🔳 `qrcode` (`qrcode.ts`)

**Source Code**: [Hoshino-Backend/src/commands/utility/qrcode.ts](../../../../Hoshino-Backend/src/commands/utility/qrcode.ts)

> [!NOTE]
> Generates a 512px PNG QR Code image from arbitrary text or URLs (up to 500 characters) using the `qrcode` package.

## 📋 Command Metadata (`ICommand`)
- **Triggers**: `qrcode`, `qr`
- **Category**: `utility`
- **Flags**: `textOnly: true`
- **Usage**: `qr https://google.com`, `qrcode Hello World`

## ⚙️ Execution Logic & Guards
Rejects empty strings and inputs `> 500` characters, renders PNG via `QRCode.toBuffer(text, { width: 512, margin: 2, ... })`, and replies with `{ image: qrBuffer, caption }`.
