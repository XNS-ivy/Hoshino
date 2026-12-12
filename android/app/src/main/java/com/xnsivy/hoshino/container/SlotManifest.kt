package com.xnsivy.hoshino.container

import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedInputStream
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream
import java.io.InputStream
import java.security.MessageDigest
import java.util.zip.GZIPInputStream

/**
 * Layer-2 OTA release descriptor published alongside `hoshino-ota-bundle.tar.gz` on GitHub Releases.
 */
data class SlotManifest(
    val bundleVersion: String,
    val minNativeVersion: Int,
    val releasedAt: String,
    val archiveUrl: String,
    val sha256: String,
    val sizeBytes: Long,
    val commandCount: Int = 0,
    val changelog: List<String> = emptyList(),
) {
    fun requiresApkUpgrade(currentVersionCode: Int): Boolean {
        return minNativeVersion > currentVersionCode
    }

    fun toJson(): JSONObject = JSONObject().apply {
        put("bundleVersion", bundleVersion)
        put("minNativeVersion", minNativeVersion)
        put("releasedAt", releasedAt)
        put("archiveUrl", archiveUrl)
        put("sha256", sha256)
        put("sizeBytes", sizeBytes)
        put("commandCount", commandCount)
        put("changelog", JSONArray(changelog))
    }

    companion object {
        fun parseFromJson(raw: String): SlotManifest {
            val obj = JSONObject(raw)
            val version = obj.optString("bundleVersion", "").trim()
            val archiveUrl = obj.optString("archiveUrl", "").trim()
            val sha = obj.optString("sha256", "").trim().lowercase()
            require(version.isNotEmpty()) { "Manifest missing bundleVersion" }
            require(archiveUrl.startsWith("https://") || archiveUrl.startsWith("http://")) {
                "Manifest archiveUrl must be HTTP(S)"
            }
            require(sha.length == 64 && sha.all { it in '0'..'9' || it in 'a'..'f' }) {
                "Manifest sha256 must be a valid 64-character hex digest"
            }

            val changelogArr = obj.optJSONArray("changelog")
            val notes = buildList {
                if (changelogArr != null) {
                    for (i in 0 until changelogArr.length()) {
                        val line = changelogArr.optString(i, "").trim()
                        if (line.isNotEmpty()) add(line)
                    }
                }
            }

            return SlotManifest(
                bundleVersion = version,
                minNativeVersion = obj.optInt("minNativeVersion", 1).coerceAtLeast(1),
                releasedAt = obj.optString("releasedAt", ""),
                archiveUrl = archiveUrl,
                sha256 = sha,
                sizeBytes = obj.optLong("sizeBytes", 0L).coerceAtLeast(0L),
                commandCount = obj.optInt("commandCount", 0).coerceAtLeast(0),
                changelog = notes,
            )
        }

        /**
         * Resolves the `manifest.json` browser_download_url from a GitHub Releases API response JSON.
         */
        fun extractManifestAssetUrlFromReleaseJson(releaseJson: String): String? {
            val obj = JSONObject(releaseJson)
            val assets = obj.optJSONArray("assets") ?: return null
            for (i in 0 until assets.length()) {
                val asset = assets.optJSONObject(i) ?: continue
                if (asset.optString("name") == "manifest.json") {
                    val url = asset.optString("browser_download_url", "").trim()
                    if (url.isNotEmpty()) return url
                }
            }
            return null
        }
    }
}

/**
 * Persisted Slot A/B pointer saved atomically in `filesDir/hoshino-container/ota_state.json`.
 */
data class OtaPersistedState(
    val activeSlot: OtaSlot = OtaSlot.SLOT_A,
    val pendingSlot: OtaSlot? = null,
    val previousSlot: OtaSlot? = null,
    val installedVersion: String = "0.1.0",
    val installedSha256: String = "",
    val pendingVersion: String? = null,
) {
    fun toJsonString(): String = JSONObject().apply {
        put("activeSlot", activeSlot.name)
        put("pendingSlot", pendingSlot?.name ?: JSONObject.NULL)
        put("previousSlot", previousSlot?.name ?: JSONObject.NULL)
        put("installedVersion", installedVersion)
        put("installedSha256", installedSha256)
        put("pendingVersion", pendingVersion ?: JSONObject.NULL)
    }.toString(2)

    companion object {
        fun fromJsonString(raw: String): OtaPersistedState {
            val obj = JSONObject(raw)
            fun parseSlot(key: String): OtaSlot? {
                if (obj.isNull(key)) return null
                return runCatching { OtaSlot.valueOf(obj.getString(key)) }.getOrNull()
            }
            return OtaPersistedState(
                activeSlot = parseSlot("activeSlot") ?: OtaSlot.SLOT_A,
                pendingSlot = parseSlot("pendingSlot"),
                previousSlot = parseSlot("previousSlot"),
                installedVersion = obj.optString("installedVersion", "0.1.0"),
                installedSha256 = obj.optString("installedSha256", ""),
                pendingVersion = if (obj.isNull("pendingVersion")) null else obj.optString("pendingVersion", ""),
            )
        }
    }
}

/**
 * Pure JVM GZIP + POSIX ustar TAR extractor & SHA-256 verifier with path-traversal protection.
 */
object TarGzExtractor {
    fun sha256Hex(file: File): String {
        val digest = MessageDigest.getInstance("SHA-256")
        FileInputStream(file).use { input ->
            val buf = ByteArray(16 * 1024)
            while (true) {
                val read = input.read(buf)
                if (read <= 0) break
                digest.update(buf, 0, read)
            }
        }
        return digest.digest().joinToString("") { "%02x".format(it) }
    }

    fun extractTarGz(tarGzFile: File, targetDir: File) {
        FileInputStream(tarGzFile).use { fis ->
            extractTarGzStream(fis, targetDir)
        }
    }

    fun extractTarGzStream(rawStream: InputStream, targetDir: File) {
        if (!targetDir.exists()) {
            targetDir.mkdirs()
        }
        val canonicalTarget = targetDir.canonicalFile
        val canonicalPrefix = canonicalTarget.path + File.separator

        GZIPInputStream(BufferedInputStream(rawStream)).use { tarIn ->
            val header = ByteArray(512)
            while (true) {
                val readBytes = readFullyOrEof(tarIn, header)
                if (readBytes == 0 || header.all { it == 0.toByte() }) {
                    break
                }
                require(readBytes == 512) { "Truncated tar header ($readBytes bytes)" }

                val rawName = readTarString(header, 0, 100)
                val prefix = readTarString(header, 345, 155)
                val fullEntryName = if (prefix.isNotEmpty()) "$prefix/$rawName" else rawName
                val typeFlag = header[156].toInt().toChar()
                val sizeStr = readTarString(header, 124, 12).trim()
                val entrySize = if (sizeStr.isEmpty()) 0L else sizeStr.toLong(8)

                if (fullEntryName.isEmpty()) {
                    skipFully(tarIn, paddedSize(entrySize))
                    continue
                }

                require(!fullEntryName.startsWith("/") && !fullEntryName.contains("..")) {
                    "Rejected unsafe archive entry path: $fullEntryName"
                }

                val outFile = File(canonicalTarget, fullEntryName).canonicalFile
                require(outFile.path == canonicalTarget.path || outFile.path.startsWith(canonicalPrefix)) {
                    "Archive entry escapes target slot directory: $fullEntryName"
                }

                if (typeFlag == '5' || fullEntryName.endsWith("/")) {
                    outFile.mkdirs()
                } else if (typeFlag == '0' || typeFlag == '\u0000') {
                    outFile.parentFile?.mkdirs()
                    FileOutputStream(outFile).use { fos ->
                        var remaining = entrySize
                        val buf = ByteArray(8192)
                        while (remaining > 0) {
                            val toRead = minOf(remaining, buf.size.toLong()).toInt()
                            val n = tarIn.read(buf, 0, toRead)
                            require(n > 0) { "Unexpected EOF while reading archive entry $fullEntryName" }
                            fos.write(buf, 0, n)
                            remaining -= n
                        }
                    }
                    val padding = (512L - (entrySize % 512L)) % 512L
                    if (padding > 0) {
                        skipFully(tarIn, padding)
                    }
                } else {
                    skipFully(tarIn, paddedSize(entrySize))
                }
            }
        }
    }

    private fun paddedSize(size: Long): Long {
        val rem = size % 512L
        return if (rem == 0L) size else size + (512L - rem)
    }

    private fun readTarString(buf: ByteArray, offset: Int, length: Int): String {
        var end = offset
        val limit = offset + length
        while (end < limit && buf[end] != 0.toByte()) {
            end++
        }
        return String(buf, offset, end - offset, Charsets.UTF_8)
    }

    private fun readFullyOrEof(input: InputStream, target: ByteArray): Int {
        var total = 0
        while (total < target.size) {
            val n = input.read(target, total, target.size - total)
            if (n < 0) break
            total += n
        }
        return total
    }

    private fun skipFully(input: InputStream, bytes: Long) {
        var remaining = bytes
        val discard = ByteArray(4096)
        while (remaining > 0) {
            val chunk = minOf(remaining, discard.size.toLong()).toInt()
            val n = input.read(discard, 0, chunk)
            if (n <= 0) break
            remaining -= n
        }
    }

    fun sha256HexBytes(bytes: ByteArray): String {
        val digest = MessageDigest.getInstance("SHA-256").digest(bytes)
        return digest.joinToString("") { "%02x".format(it) }
    }
}
