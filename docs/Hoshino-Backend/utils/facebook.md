---
tags: [memory, backend, utils, downloader, facebook]
aliases: [FacebookDownloader, downloadFacebookMedia, isValidFacebookUrl]
updated: 2026-12-11
---

# 📘 Facebook Downloader (`facebook.ts`)

**Source Code**: [Hoshino-Backend/src/utils/facebook.ts](../../../Hoshino-Backend/src/utils/facebook.ts)

> [!NOTE]
> Downloads public Facebook videos, Reels, single photos, and multi-photo albums using SSRF validation, crawler/cookie-authenticated photo extraction, placeholder icon filtering, `normalizeImageForWhatsapp()`, and `transcodeForWhatsapp()`.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/utils/cookies|cookies.ts]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/media|media.ts]], [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]], [[Hoshino-Backend/utils/ytdlp|ytdlp.ts]]
- **External**: `btch-downloader` (`fbdown`, `aio`), `link-preview-js` (`getLinkPreview`), `yt-dlp`, `node:fs/promises`, `node:os`, `node:path`
- **Consumers**: [[Hoshino-Backend/commands/downloaders/facebook|facebook command]]

---

## 📦 Exports & Interfaces

### `FacebookMediaResult`
`{ type: "video" | "image" | "images"; buffer?: Buffer; mimetype?: string; images?: string[]; title: string; uploader: string; duration?: string; url: string; fileName: string; sizeBytes?: number }`

---

## 🔧 Functions

### `isValidFacebookUrl(input: string): boolean`
Validates Facebook URLs (`facebook.com`, `fb.watch`, `fb.com` across `www.`, `web.`, `m.`, `mbasic.`, `mobile.`), supporting `/watch/?v=`, `/reel/`, `/share/(v|r|p)/`, `/permalink.php`, `/story.php`, `/posts/`, `/photos/`, and `photo.php?fbid=`.

### `isFacebookPlaceholderImageUrl(rawUrl: string): boolean`
Filters out Facebook static UI icons, logos, favicons, sprites, `rsrc.php`, `fb_icon`, `safe_image.php`, `data:` URLs, and tiny avatar dimensions (`?w=32`, `?h=32`) so Facebook brand icons are never mistakenly delivered as post photos.

### `extractFacebookPhotoCandidatesFromHtml(html: string): { images: string[]; title?: string }`
Parses `og:image`, `twitter:image`, and escaped JSON payloads (`photo_image.uri`, `full_size_src`, `image.uri`) from HTML responses, unescaping `&amp;`/`\/`, deduplicating candidates, and discarding placeholder URLs.

### `downloadFacebookMedia(url: string): Promise<FacebookMediaResult>`
1. **SSRF Validation**: Validates input via `assertSafeExternalUrl`.
2. **Photo-First & Crawler Cascade**: For `/photo`, `/photos/`, `fbid=`, `/share/p/`, or post URLs without direct video, fetches public HTML across crawler (`facebookexternalhit/1.1`, `WhatsApp/2.23.20.0`) and browser+`readHttpCookieHeader("facebook", ...)` User-Agents without stopping early on `lookaside.fbsbx.com` crawler traps (only `scontent` / `*.fbcdn.net` are trusted directly; `lookaside` URLs are validated or skipped when real `scontent` images are present), `getLinkPreview` (filtering placeholders), and `aio()` image extraction. Validates single photo buffers via `normalizeImageForWhatsapp()` (rejecting `< 120px` assets and default `325x325` icons).
3. **Video Cascade**: Falls back across `yt-dlp` (`withYtdlpCookies("facebook", ...)`, re-encoded via `transcodeForWhatsapp()`), `fbdown()`, and `aio()`, propagating clean errors instead of falling back to icon placeholders.
