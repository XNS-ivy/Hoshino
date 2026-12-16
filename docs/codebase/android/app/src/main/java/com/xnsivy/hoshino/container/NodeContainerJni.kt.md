---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-16
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt`

**Source**: [NodeContainerJni.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 90
- **Symbols**: 7

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `NodeContainerJni` | `object` | [L10-L89](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L10-L89) | JNI wrapper bridging ':container' service process with prebuilt Layer-1 'libnode.so' via 'libhoshino_node_bridge.so'. |
| `isBridgeLoaded` | `fun` | [L33-L39](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L33-L39) | `fun isBridgeLoaded(): Boolean = bridgeLoaded` |
| `hasNodeStartedInProcess` | `fun` | [L35-L39](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L35-L39) | `fun hasNodeStartedInProcess(): Boolean = nodeStartedInThisProcess` |
| `setLogSink` | `fun` | [L37-L39](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L37-L39) | `fun setLogSink(sink: ((isError: Boolean, line: String) -> Unit)?) {` |
| `onNativeLogLine` | `fun` | [L42-L47](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L42-L47) | `fun onNativeLogLine(isError: Boolean, line: String) {` |
| `isLibNodeAvailable` | `fun` | [L49-L55](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L49-L55) | `fun isLibNodeAvailable(context: Context): Boolean {` |
| `startNodeBlocking` | `fun` | [L61-L79](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt#L61-L79) | Starts Node.js synchronously on the calling background daemon thread inside ':container'. Enforces single-instance execution per OS process to uphold V8 platform guarantees. |
