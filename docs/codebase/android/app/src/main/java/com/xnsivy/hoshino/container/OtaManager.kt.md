---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt`

**Source**: [OtaManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 375
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `OtaManager` | `object` | [L20-L374](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L20-L374) | Coordinates Layer-2 GitHub Releases OTA checks, SHA-256 verification, atomic Slot A/B unpacking, and 30-second '/api/system/version' health watchdog auto-rollback. |
| `checkLatestRelease` | `fun` | [L27-L84](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L27-L84) | `fun checkLatestRelease(context: Context) {` |
| `stageAndRolloutLatest` | `fun` | [L86-L261](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L86-L261) | `fun stageAndRolloutLatest(context: Context) {` |
| `rollbackToPreviousSlot` | `fun` | [L263-L278](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L263-L278) | `fun rollbackToPreviousSlot(context: Context) {` |
| `performRollback` | `fun` | [L280-L317](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L280-L317) | `private fun performRollback(` |
| `httpGetText` | `fun` | [L319-L336](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L319-L336) | `private fun httpGetText(rawUrl: String): String {` |
| `downloadFileWithProgress` | `fun` | [L338-L373](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L338-L373) | `private fun downloadFileWithProgress(` |
