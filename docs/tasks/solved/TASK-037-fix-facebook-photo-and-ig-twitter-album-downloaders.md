---
id: TASK-037
status: solved
tags: [task, solved, backend, downloaders, baileys]
aliases: [TASK-037, Fix Facebook Photo & IG/Twitter Album Downloaders]
created: 2026-12-11
updated: 2026-12-11
---

# ✅ `TASK-037`: Fix Facebook Photo Icon Bug & Instagram/Twitter Multi-Media Album Downloaders

> **Status**: ✅ Solved *(awaiting live runtime verification)*
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
1. Fix **Facebook** downloader (`facebook.ts`) returning Facebook's brand icon (`fb_icon_325x325.png` / `rsrc.php`) instead of the actual public post photo(s), and fail clearly instead of delivering placeholder icons.
2. Fix **Twitter / X** (`twitter.ts`) & **Instagram** (`instagram.ts`) downloaders silently dropping multi-photo or mixed photo+video carousels (sending only 1 item or failing album dispatch).
3. Upgrade **WhatsApp album helper** (`albumHelper.ts`) and image/cookie utilities (`media.ts`, `cookies.ts`) for Baileys `7.2.0` `MEDIA_ALBUM` associations, JPEG normalization, bounded video transcoding, and deduplicated sequential fallback.

---

## 🧩 Related Modules
- [[Hoshino-Backend/utils/facebook|facebook.ts]] & [[Hoshino-Backend/commands/downloaders/facebook|facebook command]]
- [[Hoshino-Backend/utils/twitter|twitter.ts]] & [[Hoshino-Backend/commands/downloaders/twitter|twitter command]]
- [[Hoshino-Backend/utils/instagram|instagram.ts]] & [[Hoshino-Backend/commands/downloaders/instagram|instagram command]]
- [[Hoshino-Backend/modules/baileys/utils/albumHelper|albumHelper.ts]]
- [[Hoshino-Backend/utils/media|media.ts]] & [[Hoshino-Backend/utils/cookies|cookies.ts]]

---

## 🔧 Implemented Changes
1. **Scoped HTTP Cookie Header (`cookies.ts`)**: Added `readHttpCookieHeader(platform, targetUrl, cookiesDir?)` to filter Netscape cookies cleanly by target host/subdomain, `Secure` HTTPS flag, `#HttpOnly_`, and expiry epoch.
2. **WhatsApp Image Normalization (`media.ts`)**: Added `normalizeImageForWhatsapp(inputBuffer, fallbackMimetype?)` converting WebP/AVIF/HEIC and raw photos to WhatsApp-compatible JPEG (`image/jpeg`) with dimension metadata (`width`, `height`).
3. **Baileys `7.2.0` Album Helper (`albumHelper.ts`)**: Migrated child media messages from deprecated `albumParentKey` to `association: { type: "MEDIA_ALBUM", parent }`, tracked `sentIndices` so mid-album relay failures fall back sequentially ONLY for unsent slides, added bounded HTTP retries + `normalizeImageForWhatsapp()` for image slides, and serialized video transcodes after parallel HTTP fetching.
4. **Facebook Photo Extraction & Placeholder Guard (`facebook.ts`, command)**: Expanded `FB_REGEX` (`/share/p/`, `/share/r/`, `/posts/pfbid...`, `/permalink.php`), added `isFacebookPlaceholderImageUrl()` and `extractFacebookPhotoCandidatesFromHtml()`, cascaded crawler (`facebookexternalhit/1.1`, `WhatsApp/2.23.20.0`) and cookie-authenticated HTML extraction -> `getLinkPreview` -> `aio()`, rejected `< 120px` and `325x325` icons, and reported failure cleanly if `sentCount === 0`.
5. **Twitter / X Multi-Media Albums (`twitter.ts`, command)**: Added `TwitterMediaItem` + `type: "album"`, FixTweet (`api.fxtwitter.com`) and VxTwitter (`api.vxtwitter.com`) structured parsers with highest-bitrate MP4 selection and `pbs.twimg.com` `?format=jpg&name=large` upscaling before `yt-dlp`/`aio()`/`btchTwitter()`. Updated `twitter` command to dispatch `album` and `images` via `sendMediaAlbumFromUrls()`.
6. **Instagram Multi-Slide Carousels (`instagram.ts`)**: Expanded `INSTAGRAM_OR_THREADS_REGEX` (`/share/p|reel/`, `/<user>/p|reel/`), preserved image carousel entries via `pickYtdlpEntryOrImage()`, continued into `igdl()`/`aio()` whenever `/p/` or `/share/` carousels return `<= 1` item from `yt-dlp`, added `Referer` headers and `yt-dlp` fallback retry if carousel delivery sends `0` slides, and normalized single images to JPEG.
7. **Regression Suite**: Added [downloaderAlbums.test.ts](../../../Hoshino-Backend/tests/downloaderAlbums.test.ts) (`9` tests covering Facebook icon filtering, HTML extraction, FxTwitter/VxTwitter album parsing, `downloadTwitterMedia` `type: "album"`, IG share URLs, `MEDIA_ALBUM` associations + deduplicated fallback, WebP-to-JPEG album normalization, and `readHttpCookieHeader`).

---

## ✅ Verification
- `bun run typecheck` (`Hoshino-Backend/`): Passed (`0` errors).
- `bunx biome lint .` (`Hoshino-Backend/`): Passed (`Checked 174 files`, `0` issues).
- `bun test` (`Hoshino-Backend/`): `93 pass`, `0 fail`, `676 expect() calls` across `15` test files (`9/9` passing in `tests/downloaderAlbums.test.ts`).
