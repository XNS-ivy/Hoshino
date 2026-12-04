---
tags: [memory, frontend, components, modals, cookies, crud]
aliases: [CookiesModal]
updated: 2026-12-04
---

# `CookiesModal`

> **Source Code**: [CookiesModal.tsx](../../../../Hoshino-Frontend/src/components/modals/CookiesModal.tsx)
> **Directory MOC**: [[Hoshino-Frontend/components/modals/README|Modals MOC]]

## Role & Architectural Scope
Modal dialog providing full CRUD management for dynamic `Hoshino-Backend/cookies/*-cookie.txt` files consumed by `yt-dlp` downloaders (Instagram, YouTube, Facebook, Twitter/X, TikTok, or custom platforms).

## Props & Exports
- `CookiesModalProps`: `{ isOpen: boolean; onClose: () => void; onCountChanged?: (count: number) => void }`
- `export const CookiesModal: React.FC<CookiesModalProps>`

## Behavior
- **Left Inventory Pane**: Lists active `*-cookie.txt` files (`fetchCookies()`), showing entry count, file size, and parsed domains; supports **Edit** (`fetchCookieDetail()`) and inline two-step **Delete** confirmation (`deleteCookieFile()`).
- **Right Editor Form**: Offers platform preset chips (`instagram`, `youtube`, `facebook`, `twitter`, `tiktok`), live `<slug>-cookie.txt` filename preview, `.txt`/`.json` local file upload (`inferPlatformFromFilename`), Netscape/JSON textarea, and Create/Update (`createCookieFile()` / `updateCookieFile()`).
