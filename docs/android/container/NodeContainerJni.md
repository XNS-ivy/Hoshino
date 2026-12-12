---
tags: [android, container, jni, cpp, libnode]
aliases: [NodeContainerJni, node_bridge.cpp]
updated: 2026-12-11
---

# ⚙️ `NodeContainerJni.kt` & `node_bridge.cpp` — Isolated `libnode.so` JNI Bridge

> **Kotlin Bridge**: [NodeContainerJni.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt)
> **Native C++**: [node_bridge.cpp](../../../android/app/src/main/cpp/node_bridge.cpp) · [CMakeLists.txt](../../../android/app/src/main/cpp/CMakeLists.txt)

## Role & Architectural Scope
Bridges the `:container` Android process with prebuilt Layer-1 `libnode.so` via `dlopen()` / `dlsym()` symbol resolution (`_ZN4node5StartEiPPc`, `node_start`, `StartNode`) so `hoshino_node_bridge` compiles cleanly even before dropping `libnode.so` into `jniLibs/`. Enforces V8 single-instance execution per OS process (`nodeStartedInThisProcess`).
