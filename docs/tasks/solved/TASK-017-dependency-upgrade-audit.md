---
id: TASK-017
status: solved
tags: [task, solved, backend, frontend, dependencies, tooling]
aliases: [TASK-017, Dependency Upgrade and Baileys v7/v8 Audit]
created: 2026-12-04
updated: 2026-12-04
---

# ✅ `TASK-017`: Dependency Upgrades (Backend & Frontend) & Baileys v7/v8 MCP Audit

> **Status**: ✅ Solved — Ready for Runtime Verification & Baileys Decision
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Implemented Scope
1. **Backend Outdated Upgrades (`Hoshino-Backend/package.json`, `Hoshino-Backend/biome.json`)**:
   - Upgraded `ffmpeg` (`^0.0.4` → `^1.1.3`), `jimp` (`^1.6.1` → `^2.2.2`), `link-preview-js` (`^5.0.0` → `^6.0.1`), `@biomejs/biome` (`2.5.5` → `2.6.10` + `$schema` synced in `biome.json`), and `typescript` (`^5.9.3` → `^7.0.2` in `peerDependencies`).
   - Held `baileys` at `7.0.0-rc14` in `bun.lock` per user request pending review of the MCP comparison.
   - Resolved the single new Biome `2.6.10` `lint/complexity/useMathMinMax` warning in [[Hoshino-Backend/services/analytics|analytics.ts]] (`const sessionDelta = u.sessionIds.size`).
2. **Frontend Outdated Upgrades (`Hoshino-Frontend/package.json`)**:
   - Upgraded `lucide-react` (`^1.31.0` → `^1.87.0`), `@types/node` (`^24.13.3` → `^26.6.11`), `@vitejs/plugin-react` (`^6.0.4` → `^6.3.1`), `typescript` (`~6.0.2` → `~7.0.2`), and `vite` (`^8.2.0` → `^8.4.1`).
3. **Baileys MCP & Registry Comparison (`7.0.0-rc14` vs `7.0.1` vs `v8`)**:
   - Verified via `baileys` MCP (`/migration/v7.mdx`, `/migration/v8.mdx`, `/api-reference/functions/makeWASocket.mdx`, `/api-reference/classes/`) and `bun info baileys@7.0.1`:
     - **`baileys@7.0.1`** still uses the `makeWASocket(config)` factory function (`WASocket = ReturnType<typeof makeWASocket>`), with the same `dependencies` and `peerDependencies` as `7.0.0-rc14`.
     - **Class-based architecture** (replacing the factory pattern) plus `whatsmeow` integration and the new auth format belong to **Baileys v8** (still in active development per `/migration/v8.mdx`), not `7.0.0`/`7.0.1`.

## ✅ Verification
- `Hoshino-Backend`: `bun run typecheck` (`tsc 7.0.2`, exit 0), `bunx biome lint .` (165 files, 0 errors, 0 warnings), `bun test` (49 pass, 0 fail across 10 files). `bun outdated` shows only `baileys` (`7.0.0-rc14` → `7.0.1`).
- `Hoshino-Frontend`: `bun run typecheck` (`tsc 7.0.2`, exit 0), `bun run lint` (`oxlint`, 0 errors, 9 preexisting React hook warnings), `bun run build` (`tsc -b && vite build`, `vite 8.4.1`, exit 0). `bun outdated` returns empty.
- Docs vault link audit via `resolve-path.ts --audit`.
