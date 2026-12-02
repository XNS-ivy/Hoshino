---
id: TASK-013
status: solved
tags: [task, solved, security, crashlytics, telemetry, reliability]
aliases: [TASK-013, Security Telemetry Fallback Hardening]
created: 2026-12-02
updated: 2026-12-02
---

# ✅ `TASK-013`: Whole-Codebase Security, Fallback & Crashlytics Telemetry Hardening

> **Status**: ✅ Solved — Pending User Live Verification
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Summary of Changes
Audited and resolved security vulnerabilities, silent failure swallows lacking user fallbacks/telemetry, subprocess/network timeout gaps causing 60s hangs, and generic `"LoggedError"` Crashlytics issue titles across the repository:
1. **Crashlytics `"LoggedError"` Overhaul, Redaction & Global HTTP Telemetry**:
   - Upgraded [[Hoshino-Backend/utils/logger|logger.ts]] with `inferSemanticErrorName()` (replacing generic `"LoggedError"` with semantic titles like `CommandTimeoutError`, `MediaDecryptionError`, `MediaConversionError`, `DownloaderError`, `AIServiceError`, `DatabaseError`, `CommandExecutionError`, `RouteHandlerError`), `cleanLoggerStackFrames()` (stripping `logger.ts` internal stack frames for accurate top-frame grouping), `redactSensitiveText()` (masking `?key=`, `AIza...`, and `Bearer` secrets), and 3-arg `logger.error(source, msg, err?)`.
   - Upgraded [[Hoshino-Backend/services/crashlytics|crashlytics.ts]] to normalize generic `"LoggedError"` / `"Error"` titles, clean/redact payloads, and migrate existing open legacy `"LoggedError"` database rows once per boot.
   - Updated [[Hoshino-Backend/index|src/index.ts]] to fix `agentId` matching (`[agent_id]`), automatically emit Crashlytics issues for all HTTP `>= 500` `{ success: false }` responses via `.onAfterHandle()`, apply HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`), and support optional `CORS_ORIGINS` allowlisting.
   - Updated [[Hoshino-Backend/services/commandLoader|commandLoader.ts]] to attach typed `CommandTimeoutError` and raw exceptions via 3-arg `logger.error()`.
2. **Security Hardening**:
   - Created [[Hoshino-Backend/utils/networkGuard|networkGuard.ts]] blocking SSRF hosts (loopback, RFC1918, cloud metadata `169.254.169.254`, IPv6 link-local/ULA) across `chatConsoleHelper.ts`, `albumHelper.ts`, `facebook.ts`, `twitter.ts`, `tiktok.ts`, `pinterest.ts`, and `spotify.ts`.
   - Enforced an explicit `ALLOWED_VACUUM_TABLES` allowlist before `sql.unsafe()` in [[Hoshino-Backend/repositories/database.repository|database.repository.ts]].
   - Disabled `allowFileAccess` / `allowContentAccess` / universal file URL flags in Android [WebConsoleScreen.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/ui/screens/WebConsoleScreen.kt).
3. **Timeouts & Silent-Failure Fallbacks**:
   - Added bounded child-process timeouts (`runCommandWithTimeout`) to FFmpeg/FFprobe in `media.ts` and `sticker.ts`, `withTimeout` around `youtubedl` (`facebook.ts`, `twitter.ts`, `youtube.ts`) and Baileys `downloadMediaMessage` (`viewOnceHelper.ts`, `stickerMediaHelper.ts`), plus `AbortSignal.timeout` on downloader/AI HTTP calls (`tiktok.ts`, `pinterest.ts`, `spotify.ts`, `whatanime.ts`, `ai.ts`, `raid.ts`).
   - Added error logging/fallbacks in `sticker.ts`, `album.ts`, `momotalk.ts`, and [[Hoshino-Frontend/pages/AgentDetailPage|AgentDetailPage]].

## 🧪 Automated Verification
- **Backend Unit Tests (`bun test`)**: 33 pass, 0 fail across 7 test files (including 6 new tests in `tests/securityTelemetry.test.ts`).
- **Backend Typecheck & Lint**: `bun run typecheck` (`bun tsc --noEmit`) & `bunx biome lint .` passed with 0 errors across 142 files.
- **Frontend Typecheck, Lint & Build**: `bun run typecheck`, `bun run lint` (`oxlint`), and `bun run build` (`vite build`) passed with 0 errors.
- **Docs Link Audit**: `bun run .agents/skills/path-resolver/scripts/resolve-path.ts --audit` passed cleanly.
