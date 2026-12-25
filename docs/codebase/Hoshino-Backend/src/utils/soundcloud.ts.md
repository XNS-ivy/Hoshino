---
tags: [codebase-mirror, auto-generated, backend-source]
updated: 2026-12-25
---

# `Hoshino-Backend/src/utils/soundcloud.ts`

**Source**: [soundcloud.ts](../../../../../Hoshino-Backend/src/utils/soundcloud.ts) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Backend Source
- **Lines**: 294
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SoundcloudMetadata` | `interface` | [L10-L21](../../../../../Hoshino-Backend/src/utils/soundcloud.ts#L10-L21) | `export interface SoundcloudMetadata {` |
| `SoundcloudDownloadResult` | `interface` | [L23-L29](../../../../../Hoshino-Backend/src/utils/soundcloud.ts#L23-L29) | `export interface SoundcloudDownloadResult {` |
| `parseSoundcloudUrl` | `function` | [L71-L99](../../../../../Hoshino-Backend/src/utils/soundcloud.ts#L71-L99) | `function parseSoundcloudUrl(input: string): URL \| null {` |
| `isValidSoundcloudUrl` | `function` | [L104-L126](../../../../../Hoshino-Backend/src/utils/soundcloud.ts#L104-L126) | Checks whether the given string is a valid SoundCloud track or short-share URL. |
| `normalizeSoundcloudUrl` | `function` | [L131-L154](../../../../../Hoshino-Backend/src/utils/soundcloud.ts#L131-L154) | Normalizes a SoundCloud mobile/desktop/short URL to HTTPS and strips share tracking query parameters. |
| `fetchSoundcloudMetadata` | `function` | [L159-L222](../../../../../Hoshino-Backend/src/utils/soundcloud.ts#L159-L222) | Fetches SoundCloud track metadata via 'yt-dlp' (handles 'on.soundcloud.com', 'm.soundcloud.com', and desktop URLs). |
| `downloadSoundcloudTrack` | `function` | [L234-L293](../../../../../Hoshino-Backend/src/utils/soundcloud.ts#L234-L293) | Downloads a SoundCloud track as MP3 via 'yt-dlp' (with automatic temp directory cleanup). |
