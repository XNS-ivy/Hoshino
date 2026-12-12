---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt`

**Source**: [HoshinoApplication.kt](../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 47
- **Symbols**: 4

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `HoshinoApplication` | `class` | [L14-L46](../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt#L14-L46) | Initializes persistent notification channels used by the Hoshino Container ForegroundService and releases resident local LLM GGUF weights gracefully under Android memory pressure. |
| `onCreate` | `fun` | [L15-L18](../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt#L15-L18) | `override fun onCreate() {` |
| `onTrimMemory` | `fun` | [L20-L25](../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt#L20-L25) | `override fun onTrimMemory(level: Int) {` |
| `createContainerNotificationChannel` | `fun` | [L27-L45](../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/HoshinoApplication.kt#L27-L45) | `private fun createContainerNotificationChannel() {` |
