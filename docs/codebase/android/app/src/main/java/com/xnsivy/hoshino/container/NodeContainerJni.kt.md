---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt`

**Source**: [NodeContainerJni.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 74
- **Symbols**: 5

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NodeContainerJni` | `object` | [L10-L73](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L10-L73) | JNI wrapper bridging ':container' service process with prebuilt Layer-1 'libnode.so' via 'libhoshino_node_bridge.so'. |
| `isBridgeLoaded` | `fun` | [L29-L39](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L29-L39) | `fun isBridgeLoaded(): Boolean = bridgeLoaded` |
| `hasNodeStartedInProcess` | `fun` | [L31-L39](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L31-L39) | `fun hasNodeStartedInProcess(): Boolean = nodeStartedInThisProcess` |
| `isLibNodeAvailable` | `fun` | [L33-L39](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L33-L39) | `fun isLibNodeAvailable(context: Context): Boolean {` |
| `startNodeBlocking` | `fun` | [L45-L63](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L45-L63) | Starts Node.js synchronously on the calling background daemon thread inside ':container'. Enforces single-instance execution per OS process to uphold V8 platform guarantees. |
