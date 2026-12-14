---
id: TASK-045
status: solved
tags: [task, solved, android, ci-cd, backend]
aliases: [TASK-045, Android Consistent Signing & Backend FFmpeg Fix]
created: 2026-12-14
updated: 2026-12-14
---

# ✅ `TASK-045`: Persistent Android APK Signing, FFmpeg 9.1 `fps_mode` Fix & Release `ota-v2.5.0` Rebuild

> **Status**: ✅ Solved (Awaiting User Runtime Verification)
> **Stage Hub**: [[tasks/solved/README|Solved Tasks]] · **Tracker**: [[tasks/README|Task Tracker Hub]]

## 🎯 Objective & Scope
1. Eliminate `INSTALL_FAILED_UPDATE_INCOMPATIBLE` signing mismatches between local builds and GitHub Releases by introducing a persistent `hoshinoRelease` keystore (`~/.android/hoshino-release.jks` locally + `ANDROID_KEYSTORE_*` GitHub Actions Secrets) in [build.gradle.kts](../../../android/app/build.gradle.kts) and [release-android-ota.yml](../../../.github/workflows/release-android-ota.yml).
2. Fix the FFmpeg 9.1 regression (`Unrecognized option 'vsync'`) in [sticker.ts](../../../Hoshino-Backend/src/utils/sticker.ts) introduced by `834667c` (`-vsync vfr` -> `-fps_mode vfr`).
3. Make the `extractInstagramOrThreadsMedia` OpenGraph HTML fallback test in [downloaderAlbums.test.ts](../../../Hoshino-Backend/tests/downloaderAlbums.test.ts) deterministic offline without changing production behavior (`deps?: InstagramExtractorDeps` in [instagram.ts](../../../Hoshino-Backend/src/utils/instagram.ts)).
4. Recreate GitHub Release `ota-v2.5.0` cleanly on the verified commit so it attaches a persistently signed `hoshino-android-v2.5.0.apk`, `hoshino-ota-bundle.tar.gz`, and `manifest.json`.

## ✅ Completed Changes
- Generated PKCS12 keystore (`alias: hoshino`, outside Git) and uploaded `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD` to GitHub Repository Secrets.
- Added conditional `hoshinoRelease` `signingConfig` + `-PhoshinoVersionName` / `-PhoshinoVersionCode` / `-PhoshinoRequireReleaseSigning` properties to `android/app/build.gradle.kts` and updated `.github/workflows/release-android-ota.yml` to build & upload signed `assembleRelease` APK (`isMinifyEnabled = false`), plus excluded `*.jks`, `*.keystore`, `keystore.properties` in `.gitignore`.
- Replaced deprecated `"-vsync", "vfr"` with `"-fps_mode", "vfr"` in `Hoshino-Backend/src/utils/sticker.ts`.
- Exported `InstagramExtractorDeps` and added optional `deps?: InstagramExtractorDeps` to `extractInstagramOrThreadsMedia()` in `Hoshino-Backend/src/utils/instagram.ts`, updated `downloaderAlbums.test.ts` to mock offline extractor failures deterministically.
- Synchronized `docs/Hoshino-Backend/utils/sticker.md`, `docs/Hoshino-Backend/utils/instagram.md`, `docs/file_registry/02_DESIGNS_CI_AND_CONFIGS.md`, `docs/android/README.md`, and `docs/memory/02_TOOLCHAIN_CI_AND_GOTCHAS.md`.
