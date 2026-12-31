---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-31
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt`

**Source**: [OtaManager.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 421
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `OtaManager` | `object` | [L20-L420](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L20-L420) | Coordinates Layer-2 GitHub Releases OTA checks, SHA-256 verification, atomic Slot A/B unpacking, and 120-second '/api/system/version' health watchdog auto-rollback. |
| `checkLatestRelease` | `fun` | [L28-L85](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L28-L85) | `fun checkLatestRelease(context: Context) {` |
| `stageAndRolloutLatest` | `fun` | [L87-L307](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L87-L307) | `fun stageAndRolloutLatest(context: Context) {` |
| `rollbackToPreviousSlot` | `fun` | [L309-L324](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L309-L324) | `fun rollbackToPreviousSlot(context: Context) {` |
| `performRollback` | `fun` | [L326-L363](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L326-L363) | `private suspend fun performRollback(` |
| `httpGetText` | `fun` | [L365-L382](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L365-L382) | `private fun httpGetText(rawUrl: String): String {` |
| `downloadFileWithProgress` | `fun` | [L384-L419](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt#L384-L419) | `private fun downloadFileWithProgress(` |
