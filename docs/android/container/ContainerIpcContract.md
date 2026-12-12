---
tags: [android, container, ipc, messenger]
aliases: [ContainerIpcContract]
updated: 2026-12-11
---

# 🔌 `ContainerIpcContract.kt` — Multi-Process `Messenger` IPC Constants

> **Source**: [ContainerIpcContract.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerIpcContract.kt)
> **Directory MOC**: [[android/container/README|Container Runtime MOC]]

## Role & Scope
Defines typed Android `Message` identifiers (`MSG_REGISTER_CLIENT`, `MSG_UNREGISTER_CLIENT`, `MSG_CONTAINER_STATUS`, `MSG_CONTAINER_LOG`) and `Bundle`/`Intent` extra keys used between the main UI process (`HoshinoContainerManager`) and isolated `android:process=":container"` (`HoshinoContainerService`).
