---
tags: [android, ota, manifest, tar, sha256]
aliases: [SlotManifest, OtaPersistedState, TarGzExtractor]
updated: 2026-12-11
---

# 📦 `SlotManifest.kt` — OTA Manifest Parser, Slot State & Pure-JVM `tar.gz` Extractor

> **Source**: [SlotManifest.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt)
> **Tests**: [OtaManagerTest.kt](../../../android/app/src/test/java/com/xnsivy/hoshino/container/OtaManagerTest.kt)

## Role & Scope
Parses Layer-2 GitHub Releases `manifest.json` (`bundleVersion`, `minNativeVersion`, `archiveUrl`, validated 64-hex `sha256`, `changelog`), serializes atomic slot pointers (`OtaPersistedState`), and unpacks `hoshino-ota-bundle.tar.gz` archives cleanly via `GZIPInputStream` POSIX ustar parsing with canonical path-traversal blocking.
