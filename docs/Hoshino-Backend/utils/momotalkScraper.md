---
tags: [memory, backend, utils, bluearchive, momotalk, scraper, sharp]
aliases: [MomoTalkScraper, parseWikiMomoTalkWikitext, getOrScrapeStudentMomoTalks, renderMomoTalkCard]
updated: 2026-12-01
---

# 💌 MomoTalk Wiki Scraper & UI Renderer (`momotalkScraper.ts`)

**Source Code**: [Hoshino-Backend/src/utils/momotalkScraper.ts](../../../Hoshino-Backend/src/utils/momotalkScraper.ts)

> [!NOTE]
> Scrapes authentic Blue Archive student MomoTalk scripts from `bluearchive.wiki` MediaWiki wikitext with persistent local JSON caching, and renders PNG messenger cards using SVG compositing in `sharp`.

---

## 🔗 Dependencies
- **Internal**: [[Hoshino-Backend/repositories/momo.repository|MomoDialogue]], [[Hoshino-Backend/utils/logger|logger]], [[Hoshino-Backend/utils/schaledb|getStudentImageUrl & SchaleStudent]]
- **External**: `node:fs`, `node:path`, `sharp`
- **Local Cache Paths**: `data/schaledb/momotalk/{studentId}.json` and `data/schaledb/icons/{studentId}.png`

---

## 📦 Exported Interfaces

- **`ParsedMomoStep`**:
  `{ index: number; type: "student-text" | "student-image" | "reply" | "sensei" | "relationship"; name?: string; text?: string; option1?: string; option2?: string; option3?: string; favorRank?: number; sequence?: number }`
- **`ScrapedMomoEpisode`**:
  `{ episodeNumber: number; favorRequired: number; steps: ParsedMomoStep[]; openingBubbles: string[]; choices: Array<{ text: string; replyBubbles: string[]; triggersRelationshipEvent: boolean; favorRank: number; exp: number }> }`

---

## 🔧 Functions

### `parseWikiMomoTalkWikitext(wikitext: string, student: SchaleStudent): ScrapedMomoEpisode[]`
Parses `{{MomoTalk ... }}` wikitext blocks into structured episodes, splitting opening student bubbles before the first Sensei `reply`/`sensei` prompt and extracting follow-up bubbles and relationship story triggers.

### `getOrScrapeStudentMomoTalks(student: SchaleStudent): Promise<MomoDialogue[]>`
1. Checks `data/schaledb/momotalk/${student.Id}.json` cache first.
2. Otherwise queries `https://bluearchive.wiki/w/api.php?action=parse&page=<Title>&prop=wikitext&format=json` across candidate page titles (`Name/MomoTalk`, underscore variant, `PersonalName/MomoTalk`).
3. Parses episodes into `MomoDialogue[]` (with 3 choices giving `95`, `85`, and `100` EXP), persists JSON to disk, and returns `[]` cleanly if unavailable (never throws).

### `renderMomoTalkCard(options): Promise<Buffer | null>`
- **Input**: `{ student, bondLevel, episodeNumber?, studentBubbles, choices?, senseiChosenText?, followUpBubbles?, triggersRelationshipEvent?, openingMood?, reactionMood? }`
- **Internal Logic**:
  1. Resolves circular face-cropped community expression portraits (`getStudentExpressionFaceDataUri` for `openingMood` & `reactionMood`), falling back seamlessly to SchaleDB `getStudentCircularAvatarDataUri` (`icon`).
  2. Composes a 760px-wide SVG scene with pink MomoTalk top bar (`#FF85A1`), Bond Rank badge, XML-escaped & word-wrapped dark student bubbles (`#465362`), either an interactive `#E6F0FA` Reply Option Box (`[1]`/`[2]`/`[3]`) or right-aligned `#4A90E2` Sensei bubble + follow-up bubbles (using distinct `reactionMood` avatar) + pink `#FFF0F5` `♥ Relationship Event` card (embedding a rounded `72x72` reaction sprite) and creator attribution footer.
  3. Rasterizes SVG via `sharp(Buffer.from(fullSvg)).png().toBuffer()`. Returns `null` on rendering error.
