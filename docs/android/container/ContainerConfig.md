---
tags: [android, container, config]
aliases: [ContainerConfig, ContainerRuntimeMode]
updated: 2026-12-02
---

# ⚙️ `ContainerConfig.kt` — Runtime Configuration & Endpoint Resolution

> **Source**: [ContainerConfig.kt](../../../android/app/src/main/java/com/xnsivy/hoshino/container/ContainerConfig.kt)
> **Unit Tests**: [ContainerConfigTest.kt](../../../android/app/src/test/java/com/xnsivy/hoshino/container/ContainerConfigTest.kt)

---

## 📋 Exports & Contracts

### `enum class ContainerRuntimeMode`
- **`LOCAL_CONTAINER`**: Runs or attaches to an on-device local container bound to `127.0.0.1`.
- **`REMOTE_HOST`**: Connects the Web Console shell directly to a user-specified LAN or remote server URL.

### `data class ContainerConfig`
| Property | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `runtimeMode` | `ContainerRuntimeMode` | `LOCAL_CONTAINER` | Execution mode toggle |
| `backendPort` | `Int` | `3040` (`DEFAULT_BACKEND_PORT`) | Local Hoshino Backend HTTP/WS port |
| `frontendPort` | `Int` | `3041` (`DEFAULT_FRONTEND_PORT`) | Local Vite dev frontend port fallback |
| `remoteFrontendUrl` | `String` | `"http://127.0.0.1:3041"` (`DEFAULT_REMOTE_URL`) | Target URL when using `REMOTE_HOST` mode |
| `acquireWakeLock` | `Boolean` | `true` | Controls `PARTIAL_WAKE_LOCK` acquisition in [[android/container/HoshinoContainerService\|HoshinoContainerService]] |

---

## 🔧 Functions

### `resolveBackendBaseUrl(): String`
- In `LOCAL_CONTAINER` mode, returns `"http://127.0.0.1:$backendPort"`.
- In `REMOTE_HOST` mode, returns `remoteFrontendUrl.trim().trimEnd('/')`.

### `resolveConsoleUrl(hasLocalFrontendBundle: Boolean): String`
- In `LOCAL_CONTAINER` mode:
  - Returns `"http://127.0.0.1:$backendPort/"` when `hasLocalFrontendBundle` is `true` (static UI served directly by the backend).
  - Returns `"http://127.0.0.1:$frontendPort/"` when `hasLocalFrontendBundle` is `false`.
- In `REMOTE_HOST` mode:
  - Trims `remoteFrontendUrl`, preserving explicit `http://` or `https://` scheme or prepending `"http://"` otherwise.
