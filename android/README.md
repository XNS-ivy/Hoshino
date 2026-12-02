# Hoshino Android Container (`com.xnsivy.hoshino`)

Self-hosted **Kotlin + Jetpack Compose** Android container shell designed to isolate, manage, and display the Hoshino WhatsApp Agent Platform natively on Android without requiring external wrapper apps (Termux / Capacitor) or a remote server once ARM64 runtime payloads are bundled.

---

## Architecture Overview (Phase 1 Skeleton)

```text
android/
├── gradle/
│   ├── libs.versions.toml                  # AGP 8.7.2, Kotlin 2.1.0, Compose BOM 2025.04.00
│   └── wrapper/gradle-wrapper.properties   # Gradle 8.9-bin
├── build.gradle.kts
├── settings.gradle.kts
├── gradle.properties
└── app/
    ├── build.gradle.kts                    # compileSdk 35, minSdk 26, targetSdk 35, JVM 17
    └── src/
        ├── main/
        │   ├── AndroidManifest.xml         # Permissions & dataSync ForegroundService
        │   ├── java/com/xnsivy/hoshino/
        │   │   ├── HoshinoApplication.kt   # Notification channel bootstrap
        │   │   ├── MainActivity.kt         # Edge-to-edge host + runtime permissions
        │   │   ├── container/              # Sandbox layout, supervisor, config, ForegroundService
        │   │   ├── bridge/                 # WebView @JavascriptInterface (`window.HoshinoAndroid`)
        │   │   └── ui/                     # Dark-glassmorphism Material 3 Compose shell & screens
        │   └── res/                        # XML network security, launcher icons, theme, strings
        └── test/java/com/xnsivy/hoshino/
            └── container/ContainerConfigTest.kt
```

---

## Dual-Mode Execution Support

| Mode | Purpose | Default Target |
| :--- | :--- | :--- |
| **`LOCAL_CONTAINER`** | Boots an executable runtime (`runtime/bun` or `runtime/node`) against `backend/dist/index.js` inside app-private `filesDir/hoshino-container/`, or attaches to a local daemon listening on `127.0.0.1:3040` | API `http://127.0.0.1:3040` / Console `http://127.0.0.1:3041` (or `:3040` when static `frontend/index.html` is bundled) |
| **`REMOTE_HOST`** | Bridges the embedded Compose `WebView` + `@JavascriptInterface` telemetry shell directly to a LAN workstation or VPS URL | User-configured `http://<host>:<port>` |

---

## Isolated App-Private Container Layout

Managed by `ContainerFilesystemLayout` inside `context.filesDir/hoshino-container/`:

```text
files/hoshino-container/
├── rootfs/       # HOME / HOSHINO_ROOTFS sandbox working directory
├── runtime/      # Bundled ARM64 JS runtime executable (`bun`, `node`, or `libnode_runtime.so`)
├── backend/      # Staged Hoshino backend bundle (`dist/index.js` / `index.js`)
├── frontend/     # Staged Vite static build (`index.html` + assets)
├── pgdata/       # Embedded PostgreSQL / PGlite storage (`HOSHINO_PGDATA`)
├── tmp/          # Sandbox temporary files (`TMPDIR`)
└── logs/         # Persistent runtime diagnostic directory
```

---

## Building & Running in Android Studio

> **Note**: Gradle Wrapper (`gradle/wrapper/gradle-wrapper.properties`) targets Gradle `8.9`. Open the `android/` directory directly in **Android Studio Ladybug / Meerkat** (JDK 17+ and Android SDK Platform 35 required).

1. Open `Hoshino/android` in Android Studio and let Gradle sync + download the wrapper/dependencies.
2. Connect an Android 8.0+ (`minSdk 26`) ARM64 device or start an emulator.
3. Run the `app` configuration.
4. For Phase 1 testing before bundling ARM64 binaries, either run a companion backend + Vite server on the device/host and select **Remote / LAN** (`http://10.0.2.2:3041` on Android Emulator or LAN IP on physical phone), or forward ports via `adb reverse tcp:3040 tcp:3040` and `adb reverse tcp:3041 tcp:3041`.

---

## Security Note (`network_security_config.xml`)

Phase 1 sets `cleartextTrafficPermitted="true"` on `<base-config>` alongside localhost/`10.0.2.2` exceptions so local HTTP/WS debugging on LAN servers works seamlessly. Tighten `<base-config cleartextTrafficPermitted="false">` before shipping public release builds once all backend/frontend traffic stays confined to loopback `127.0.0.1` or TLS endpoints.

---

## Roadmap Next Phases

- **Phase 2 (Embedded Runtime Packaging)**: Bundle ARM64 Node.js/Bun binary, FFmpeg static binary (for Ogg/Opus WhatsApp stickers & voice notes), and compiled `Hoshino-Backend` output into `jniLibs` / compressed APK assets extracted on boot into `runtime/` + `backend/`.
- **Phase 3 (Embedded PostgreSQL / PGlite)**: Replace external PostgreSQL socket expectations inside the mobile bundle with embedded PGlite/PostgreSQL stored inside `pgdata/`.
- **Phase 4 (WorkManager Auto-Recovery & Battery Optimization Exemptions)**: Schedule persistent watchdog checks alongside `HoshinoContainerService`.
