---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt`

**Source**: [OtaManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 393
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `OtaManager` | `object` | [L20-L392](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L20-L392) | Coordinates Layer-2 GitHub Releases OTA checks, SHA-256 verification, atomic Slot A/B unpacking, and 60-second '/api/system/version' health watchdog auto-rollback. |
| `checkLatestRelease` | `fun` | [L27-L84](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L27-L84) | `fun checkLatestRelease(context: Context) {` |
| `stageAndRolloutLatest` | `fun` | [L86-L279](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L86-L279) | `fun stageAndRolloutLatest(context: Context) {` |
| `rollbackToPreviousSlot` | `fun` | [L281-L296](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L281-L296) | `fun rollbackToPreviousSlot(context: Context) {` |
| `performRollback` | `fun` | [L298-L335](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L298-L335) | `private fun performRollback(` |
| `httpGetText` | `fun` | [L337-L354](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L337-L354) | `private fun httpGetText(rawUrl: String): String {` |
| `downloadFileWithProgress` | `fun` | [L356-L391](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L356-L391) | `private fun downloadFileWithProgress(` |
