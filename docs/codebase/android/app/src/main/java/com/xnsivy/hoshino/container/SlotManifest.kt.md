---
tags: [codebase-mirror, auto-generated, android-source]
updated: 2026-12-12
---

# `android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt`

**Source**: [SlotManifest.kt](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt) · **Index**: [[codebase/INDEX|Codebase Symbol Index]] · **Hub**: [[README|Internal Memory Hub]]

- **Category**: Android Source
- **Lines**: 261
- **Symbols**: 18

| Symbol | Kind | Lines | Summary / Signature |
| :--- | :--- | :--- | :--- |
| `SlotManifest` | `class` | [L17-L93](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L17-L93) | Layer-2 OTA release descriptor published alongside 'hoshino-ota-bundle.tar.gz' on GitHub Releases. |
| `requiresApkUpgrade` | `fun` | [L27-L29](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L27-L29) | `fun requiresApkUpgrade(currentVersionCode: Int): Boolean {` |
| `toJson` | `fun` | [L31-L40](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L31-L40) | `fun toJson(): JSONObject = JSONObject().apply {` |
| `parseFromJson` | `fun` | [L43-L51](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L43-L51) | `fun parseFromJson(raw: String): SlotManifest {` |
| `extractManifestAssetUrlFromReleaseJson` | `fun` | [L81-L92](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L81-L92) | Resolves the 'manifest.json' browser_download_url from a GitHub Releases API response JSON. |
| `OtaPersistedState` | `class` | [L99-L133](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L99-L133) | Persisted Slot A/B pointer saved atomically in 'filesDir/hoshino-container/ota_state.json'. |
| `toJsonString` | `fun` | [L107-L114](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L107-L114) | `fun toJsonString(): String = JSONObject().apply {` |
| `fromJsonString` | `fun` | [L117-L131](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L117-L131) | `fun fromJsonString(raw: String): OtaPersistedState {` |
| `parseSlot` | `fun` | [L119-L122](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L119-L122) | `fun parseSlot(key: String): OtaSlot? {` |
| `TarGzExtractor` | `object` | [L138-L260](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L138-L260) | Pure JVM GZIP + POSIX ustar TAR extractor & SHA-256 verifier with path-traversal protection. |
| `sha256Hex` | `fun` | [L139-L150](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L139-L150) | `fun sha256Hex(file: File): String {` |
| `extractTarGz` | `fun` | [L152-L156](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L152-L156) | `fun extractTarGz(tarGzFile: File, targetDir: File) {` |
| `extractTarGzStream` | `fun` | [L158-L219](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L158-L219) | `fun extractTarGzStream(rawStream: InputStream, targetDir: File) {` |
| `paddedSize` | `fun` | [L221-L224](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L221-L224) | `private fun paddedSize(size: Long): Long {` |
| `readTarString` | `fun` | [L226-L233](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L226-L233) | `private fun readTarString(buf: ByteArray, offset: Int, length: Int): String {` |
| `readFullyOrEof` | `fun` | [L235-L243](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L235-L243) | `private fun readFullyOrEof(input: InputStream, target: ByteArray): Int {` |
| `skipFully` | `fun` | [L245-L254](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L245-L254) | `private fun skipFully(input: InputStream, bytes: Long) {` |
| `sha256HexBytes` | `fun` | [L256-L259](../../../../../../../../../../../android/app/src/main/java/com/xnsivy/hoshino/container/SlotManifest.kt#L256-L259) | `fun sha256HexBytes(bytes: ByteArray): String {` |
