---
id: TASK-049
status: solved
tags: [task, solved, backend, frontend, baileys, upgrade]
aliases: [TASK-049, Upgrade Baileys 7.2.3 and Dependencies]
created: 2026-12-16
updated: 2026-12-16
---

# ✅ `TASK-049`: Upgrade `baileys` (`7.2.0` → `7.2.3`) & Critical/Outdated Dependencies

> **Status**: ✅ Solved
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

---

## 🎯 Objective & Scope

1. Confirmed `git pull --ff-only` alignment (`main` at `6609517`, `private` at `be7bcd6`) and noticed local `Hoshino-Backend/node_modules/baileys` was still at `7.2.0` (`package.json` had `7.2.2` without refreshed `bun.lock`/`node_modules`).
2. Upgraded `baileys` to **`7.2.3`** (latest release `2026-12-15`, including `GHSA-gr39-hf76-ppfv` security patch from `7.2.2` plus `7.2.3` stability fixes for keep-alive `408` detection, `1:1 fromMe` receipts, offline queue error isolation, bounded retry/placeholder resend guards, edge routing, status/channel reactions, and `fetchAgent` media proxy support).
3. Updated outdated Backend and Frontend dependencies and aligned `biome.json` schema.

---

## 🧩 Related Modules

- [[Hoshino-Backend/modules/baileys/README|Baileys Module MOC]]
- [[Hoshino-Backend/modules/baileys/socket|SocketManager]] — [socket.ts](../../../Hoshino-Backend/src/modules/baileys/socket.ts)
- [[Hoshino-Backend/modules/baileys/utils/soundSticker|SoundSticker Codec]] — [soundSticker.ts](../../../Hoshino-Backend/src/modules/baileys/utils/soundSticker.ts)
- [[Hoshino-Backend/modules/baileys/handlers/group.handler|Group Handler]] — [group.handler.ts](../../../Hoshino-Backend/src/modules/baileys/handlers/group.handler.ts)
- [[memory/02_TOOLCHAIN_CI_AND_GOTCHAS|Toolchain, CI & Gotchas]]

---

## 🛠️ Implemented Changes

1. **Backend (`Hoshino-Backend/package.json`, `Hoshino-Backend/biome.json`, `Hoshino-Backend/bun.lock`)**:
   - `baileys`: `7.2.0` (on-disk) / `7.2.2` (`package.json`) → **`7.2.3`**
   - `jimp`: `2.2.2` → **`^2.3.1`**
   - `@biomejs/biome`: `2.6.10` → **`2.6.11`** (and updated `$schema` in [biome.json](../../../Hoshino-Backend/biome.json))
   - `@types/node`: `^26.6.11` → **`^26.6.12`**
   - Inspected `baileys@7.2.3` (`protococktail 3.1058448691.0`, `sticker-sound.js`, `socket.js`, `GroupMetadata.d.ts`) confirming compatibility with `soundSticker.ts` (`audioStickerMessage` & field `134`) and `group.handler.ts` (`action !== "add" && action !== "remove"` cleanly skips `"modify"`).
2. **Frontend (`Hoshino-Frontend/package.json`, `Hoshino-Frontend/bun.lock`)**:
   - `vite`: `^8.4.1` → **`^8.4.4`**
   - `lucide-react`: `^1.87.0` → **`^1.92.0`**
   - `oxlint`: `^1.75.0` (`1.96.0` locked) → **`^1.98.0`**
   - `@types/node`: `^26.6.11` → **`^26.6.12`**
   - `@types/react`: `^19.2.17` (`19.3.3` locked) → **`^19.3.4`**

---

## ✅ Verification

- `Hoshino-Backend`:
  - `bun run typecheck`: passed (`0` errors)
  - `bunx biome lint .`: passed (`184` files, `0` errors, `0` info)
  - `bun test`: **`108 pass, 0 fail`** (`768` assertions across `17` test files)
  - `bun run build:android --skip-frontend`: compiled cleanly (`9,851,316` bytes, `93` commands bundled for `node18`)
- `Hoshino-Frontend`:
  - `bun run typecheck`: passed (`0` errors)
  - `bun run lint` (`oxlint`): passed (`0` warnings, `0` errors across `89` files)
  - `bun run build`: `vite v8.4.4` production build succeeded
- **Audit Note (`bun audit`)**: Frontend reported `0` vulnerabilities. Backend reported `18` transitive advisories solely under `btch-downloader` (`brace-expansion`, `esbuild@0.27.7`, `glob`, `markdown-it`, `minimatch`, `showdown`) and `link-preview-js > cheerio` (`css-what`).
