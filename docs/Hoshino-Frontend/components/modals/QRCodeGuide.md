---
tags: [memory, frontend, components, modals, auth, qr]
aliases: [QRCodeGuide]
updated: 2026-12-01
---

# `QRCodeGuide`

> **Source Code**: [QRCodeGuide.tsx](../../../../Hoshino-Frontend/src/components/modals/QRCodeGuide.tsx) (47 lines)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Renders the scannable WhatsApp Linked Devices QR SVG (`QRCodeSVG` at `size={220}` from `qrcode.react`) inside [[Hoshino-Frontend/components/modals/AuthModal|AuthModal]].

## Props & Behavior
- `QRCodeGuideProps`: `{ qrCode: string }`
- Frames the white-background SVG block above step-by-step instructions (`Settings ➔ Linked Devices`).
