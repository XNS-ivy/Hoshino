---
tags: [memory, backend, utils, anime, waifu, nekosapi]
aliases: [WaifuUtils, getRandomWaifu, resolveTag, buildWaifuCaption]
updated: 2026-12-01
---

# 🎨 Anime Artwork & NekosAPI Client (`waifu.ts`)

**Source Code**: [Hoshino-Backend/src/utils/waifu.ts](../../../Hoshino-Backend/src/utils/waifu.ts)

> [!NOTE]
> Wraps NekosAPI v4 (`https://api.nekosapi.com/v4` & `nekosapi` SDK) for SFW and NSFW anime artwork commands with tag classification (`SFW_TAGS` vs `NSFW_TAGS`), rating filters, and WhatsApp caption building.

---

## 🔗 Dependencies
- **Consumers**: [[Hoshino-Backend/commands/waifuImages/sfw|sfw command]], [[Hoshino-Backend/commands/waifuImages/nsfw|nsfw command]]

---

## 📦 Exports
- `nekos`: `new NekosAPI()` instance
- `NEKOS_API_BASE_URL = "https://api.nekosapi.com/v4"`
- `WaifuImage`, `Rating`, `TagNames` types
- `ALL_TAGS`, `NSFW_TAGS`, `SFW_TAGS` constants

---

## 🔧 Functions
- **`resolveTag(input: string): TagNames | undefined`**: Matches user tag input against NekosAPI tag names.
- **`tagToSlug(tag: TagNames | string): string`** & **`getImageUrl(img: WaifuImage): string`**
- **`downloadAndConvertImage(url: string): Promise<Buffer>`**: Fetches artwork and normalizes buffer for WhatsApp image delivery.
- **`fetchRandomImageFromApi(options: { tag?: TagNames | string; ratings?: Rating[] }): Promise<WaifuImage | null>`**: Queries NekosAPI v4 HTTP endpoint when a specific tag is supplied and picks a random array element.
- **`getRandomWaifu(options: { tag?: TagNames; ratings?: Rating[] }): Promise<WaifuImage | null>`**: Uses `fetchRandomImageFromApi` when `options.tag` is set; otherwise delegates to `nekos.getRandomImage(undefined, { rating: options.ratings })`.
- **`buildWaifuCaption(img: WaifuImage, title = "Waifu Image"): string`**: Formats rating icon (`🌸` / `🔞`), ID, artist, tags, and source URL.
