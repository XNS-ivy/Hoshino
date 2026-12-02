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
| [ContainerConfig.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt) | [[android/container/ContainerConfig\|ContainerConfig]] | Runtime mode enum (`LOCAL_CONTAINER` vs `REMOTE_HOST`) and URL resolution |
| [ContainerState.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerState.kt) | [[android/container/ContainerState\|ContainerState]] | Lifecycle state enum, log model, directory readiness snapshot, and unified state holder |
| [ContainerFilesystemLayout.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerFilesystemLayout.kt) | [[android/container/ContainerFilesystemLayout\|ContainerFilesystemLayout]] | Internal `filesDir/hoshino-container` layout creation, executable resolution & env map builder |
| [HoshinoContainerManager.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerManager.kt) | [[android/container/HoshinoContainerManager\|HoshinoContainerManager]] | Coroutine/Mutex supervisor (`StateFlow`), `ProcessBuilder` spawner, stdio capture & HTTP health probe |
| [HoshinoContainerService.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/HoshinoContainerService.kt) | [[android/container/HoshinoContainerService\|HoshinoContainerService]] | `dataSync` Android `Service` holding `PARTIAL_WAKE_LOCK` and foreground notification |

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
