---
id: TASK-021
status: solved
tags: [task, solved, ci-cd, workflows, ytdlp]
aliases: [TASK-021, Fix CI/CD youtube-dl-exec Postinstall Rate Limit]
created: 2026-12-04
updated: 2026-12-04
---

# ✅ `TASK-021`: Fix CI/CD `youtube-dl-exec` Postinstall GitHub Rate Limit

> **Status**: ✅ Solved — Ready for Runtime / Actions Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Implemented Scope
1. **Skip `yt-dlp` Postinstall Download in CI ([ci.yml](../../../.github/workflows/ci.yml))**:
   - Added `env: YOUTUBE_DL_SKIP_DOWNLOAD: "true"` to the `Install dependencies` step of `backend` (`Hoshino Backend (Typecheck & Lint)`) so `bun install` skips fetching `yt-dlp` releases from `api.github.com` during `typecheck` and `biome lint`.
2. **Authenticate VPS `bun install` in CD ([deploy.yml](../../../.github/workflows/deploy.yml))**:
   - Scoped `GITHUB_TOKEN="${{ secrets.GITHUB_TOKEN }}"` strictly to `bun install` inside `${APP_DIR}/Hoshino-Backend` so `youtube-dl-exec`'s postinstall authenticates with GitHub REST API on the self-hosted runner without passing the workflow token into `pm2 startOrReload --update-env`.

## ✅ Verification
- `youtube-dl-exec/scripts/postinstall.js`: Verified locally with `YOUTUBE_DL_SKIP_DOWNLOAD="true"` (`youtube-dl-exec:install status=skipped`).
- Backend: `bun run typecheck` (exit 0), `bunx biome lint .` (`168` files, 0 errors, 0 warnings).
- Frontend: `bun run typecheck` (exit 0), `bun run lint` (`oxlint`, `54` files, 0 errors, `9` preexisting warnings), `bun run build` (verified pre-commit).
- Docs Vault Audit: `resolve-path.ts --audit` (`0` broken wikilinks / markdown links).
