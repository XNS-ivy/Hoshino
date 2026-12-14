---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-14
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt`

**Source**: [NodeContainerJni.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 89
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NodeContainerJni` | `object` | [L10-L88](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L10-L88) | JNI wrapper bridging ':container' service process with prebuilt Layer-1 'libnode.so' via 'libhoshino_node_bridge.so'. |
| `isBridgeLoaded` | `fun` | [L32-L38](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L32-L38) | `fun isBridgeLoaded(): Boolean = bridgeLoaded` |
| `hasNodeStartedInProcess` | `fun` | [L34-L38](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L34-L38) | `fun hasNodeStartedInProcess(): Boolean = nodeStartedInThisProcess` |
| `setLogSink` | `fun` | [L36-L38](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L36-L38) | `fun setLogSink(sink: ((isError: Boolean, line: String) -> Unit)?) {` |
| `onNativeLogLine` | `fun` | [L41-L46](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L41-L46) | `fun onNativeLogLine(isError: Boolean, line: String) {` |
| `isLibNodeAvailable` | `fun` | [L48-L54](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L48-L54) | `fun isLibNodeAvailable(context: Context): Boolean {` |
| `startNodeBlocking` | `fun` | [L60-L78](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L60-L78) | Starts Node.js synchronously on the calling background daemon thread inside ':container'. Enforces single-instance execution per OS process to uphold V8 platform guarantees. |
