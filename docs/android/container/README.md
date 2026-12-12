---
tags: [moc, android, container, supervisor]
aliases: [Android Container Package]
updated: 2026-12-02
---

# 📦 `container/` Package — Sandbox, Supervisor & Foreground Service

> [!NOTE]
> Houses all non-UI runtime management classes under [container/](../../../android/app/src/main/java/com/xnsivy/hoshino/container/), controlling Hoshino's sandboxed directories, configuration, observable state machine, child process runner, and Android `ForegroundService`.

---

## 📁 Module Index

| File | Memory Note | Role |
| :--- | :--- | :--- |
| [ContainerConfig.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt) | [[android/container/ContainerConfig\|ContainerConfig]] | Runtime mode (`LOCAL_CONTAINER` / `REMOTE_HOST`), theme mode (`DARK` / `LIGHT`), local LLM port (`8081`), GitHub release repo & URL helpers |
| [ContainerState.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt) | [[android/container/ContainerState\|ContainerState]] | Lifecycle phases, `ThemeMode`, `OtaSlot` (`A`/`B`), `OtaPhase`, `OtaState`, `LocalLlmUiState` & unified supervisor snapshot |
| [ContainerFilesystemLayout.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt) | [[android/container/ContainerFilesystemLayout\|ContainerFilesystemLayout]] | Persistent `pgdata/`, `data/`, `models/`, `logs/` layout + Layer-2 `slots/slot_a`, `slots/slot_b`, `ota_staging/`, `ota_state.json` & runtime env builder |
| [ContainerIpcContract.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerIpcContract.kt) | [[android/container/ContainerIpcContract\|ContainerIpcContract]] | Cross-process `Messenger` message codes & Bundle keys between UI process and `:container` service |
| [NodeContainerJni.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/NodeContainerJni.kt) | [[android/container/NodeContainerJni\|NodeContainerJni]] | Kotlin `external fun` JNI wrapper for `libhoshino_node_bridge.so` (`node_bridge.cpp` dynamic `dlopen("libnode.so")`) |
| [SlotManifest.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt) | [[android/container/SlotManifest\|SlotManifest]] | Layer-2 `manifest.json` / `ota_state.json` models + pure-JVM `TarGzExtractor` with SHA-256 verification & path-traversal guard |
| [OtaManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/OtaManager.kt) | [[android/container/OtaManager\|OtaManager]] | GitHub Releases Layer-2 updater, Layer-1 `minNativeVersion` gate, SHA-256 staging, atomic A/B slot swap & 30s health watchdog rollback |
| [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt) | [[android/container/HoshinoContainerManager\|HoshinoContainerManager]] | UI-process `StateFlow` supervisor, `:container` `ServiceConnection`/`Messenger` client, OTA triggers & `/api/system/version` probing |
| [HoshinoContainerService.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) | [[android/container/HoshinoContainerService\|HoshinoContainerService]] | Isolated `android:process=":container"` `dataSync` foreground `Service` running `NodeContainerJni`, stdout/stderr capture & `/api/system/shutdown` |

---

## 🔄 Runtime Lifecycle Flow

```mermaid
flowchart TD
    UI["[[android/ui/README|Compose UI]] / [[android/bridge/HoshinoWebBridge|HoshinoWebBridge]]"] -->|start| SVC["[[android/container/HoshinoContainerService|HoshinoContainerService]]"]
    SVC -->|promotes foreground + WakeLock| MGR["[[android/container/HoshinoContainerManager|HoshinoContainerManager]]"]
    MGR -->|ensures dirs| FS["[[android/container/ContainerFilesystemLayout|ContainerFilesystemLayout]]"]
    MGR -->|REMOTE_HOST?| PROBE["probeHttpHealth(baseUrl)"]
    MGR -->|LOCAL_CONTAINER + payload?| PROC["ProcessBuilder(runtime, backend)"]
    MGR -->|LOCAL_CONTAINER fallback| COMP["probeHttpHealth(127.0.0.1:backendPort)"]
    PROC -->|stdout/stderr + 2.5s health loop| STATE["StateFlow<ContainerState>"]
    PROBE --> STATE
    COMP --> STATE
```
