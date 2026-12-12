package com.xnsivy.hoshino.container

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.ByteArrayInputStream
import java.io.ByteArrayOutputStream
import java.io.File
import java.nio.file.Files
import java.util.zip.GZIPOutputStream

class OtaManagerTest {

    @Test
    fun parseFromJson_validatesManifestAndNativeApkGate() {
        val fakeSha = "a".repeat(64)
        val raw = """
            {
              "bundleVersion": "2.5.0",
              "minNativeVersion": 2,
              "releasedAt": "2026-12-11T12:00:00Z",
              "archiveUrl": "https://github.com/XNS-ivy/Hoshino/releases/download/ota-v2.5.0/hoshino-ota-bundle.tar.gz",
              "sha256": "$fakeSha",
              "sizeBytes": 10896973,
              "commandCount": 93,
              "changelog": ["Added Local AI", "Atomic Slot A/B"]
            }
        """.trimIndent()

        val manifest = SlotManifest.parseFromJson(raw)
        assertEquals("2.5.0", manifest.bundleVersion)
        assertEquals(2, manifest.minNativeVersion)
        assertEquals(93, manifest.commandCount)
        assertEquals(2, manifest.changelog.size)
        assertTrue(manifest.requiresApkUpgrade(currentVersionCode = 1))
        assertFalse(manifest.requiresApkUpgrade(currentVersionCode = 2))
    }

    @Test(expected = IllegalArgumentException::class)
    fun parseFromJson_rejectsInvalidSha256() {
        val raw = """
            {
              "bundleVersion": "2.5.0",
              "archiveUrl": "https://example.com/bundle.tar.gz",
              "sha256": "short-hex"
            }
        """.trimIndent()
        SlotManifest.parseFromJson(raw)
    }

    @Test
    fun extractManifestAssetUrlFromReleaseJson_findsManifestAsset() {
        val ghJson = """
            {
              "tag_name": "ota-v2.5.0",
              "assets": [
                {
                  "name": "hoshino-ota-bundle.tar.gz",
                  "browser_download_url": "https://example.com/bundle.tar.gz"
                },
                {
                  "name": "manifest.json",
                  "browser_download_url": "https://example.com/manifest.json"
                }
              ]
            }
        """.trimIndent()

        assertEquals(
            "https://example.com/manifest.json",
            SlotManifest.extractManifestAssetUrlFromReleaseJson(ghJson),
        )
        assertNull(SlotManifest.extractManifestAssetUrlFromReleaseJson("""{"assets":[]}"""))
    }

    @Test
    fun otaPersistedState_roundTripsSlotPointers() {
        val original = OtaPersistedState(
            activeSlot = OtaSlot.SLOT_B,
            pendingSlot = OtaSlot.SLOT_A,
            previousSlot = OtaSlot.SLOT_B,
            installedVersion = "2.4.1",
            installedSha256 = "b".repeat(64),
            pendingVersion = "2.5.0",
        )
        val decoded = OtaPersistedState.fromJsonString(original.toJsonString())
        assertEquals(original, decoded)
    }

    @Test
    fun tarGzExtractor_unpacksValidArchiveAndRejectsTraversal() {
        val tmpRoot = Files.createTempDirectory("hoshino_tar_test_").toFile()
        try {
            val payloadBytes = "console.log('hoshino')".toByteArray(Charsets.UTF_8)
            val goodArchive = buildTarGzBytes("backend/backend.mjs" to payloadBytes)
            val dest = File(tmpRoot, "slot_b")
            TarGzExtractor.extractTarGzStream(ByteArrayInputStream(goodArchive), dest)

            val extracted = File(dest, "backend/backend.mjs")
            assertTrue(extracted.isFile)
            assertEquals("console.log('hoshino')", extracted.readText(Charsets.UTF_8))

            val badArchive = buildTarGzBytes("../evil.txt" to "pwn".toByteArray(Charsets.UTF_8))
            var rejected = false
            try {
                TarGzExtractor.extractTarGzStream(ByteArrayInputStream(badArchive), dest)
            } catch (_: IllegalArgumentException) {
                rejected = true
            }
            assertTrue("Expected path traversal entry to be rejected", rejected)
        } finally {
            tmpRoot.deleteRecursively()
        }
    }

    private fun buildTarGzBytes(vararg entries: Pair<String, ByteArray>): ByteArray {
        val rawTar = ByteArrayOutputStream()
        for ((name, content) in entries) {
            val header = ByteArray(512)
            name.toByteArray(Charsets.UTF_8).copyInto(header, 0)
            "0000644\u0000".toByteArray(Charsets.US_ASCII).copyInto(header, 100)
            "0000000\u0000".toByteArray(Charsets.US_ASCII).copyInto(header, 108)
            "0000000\u0000".toByteArray(Charsets.US_ASCII).copyInto(header, 116)
            val octalSize = content.size.toString(8).padStart(11, '0') + "\u0000"
            octalSize.toByteArray(Charsets.US_ASCII).copyInto(header, 124)
            "00000000000\u0000".toByteArray(Charsets.US_ASCII).copyInto(header, 136)
            for (i in 148 until 156) header[i] = ' '.code.toByte()
            header[156] = '0'.code.toByte()
            "ustar\u000000".toByteArray(Charsets.US_ASCII).copyInto(header, 257)
            var sum = 0
            for (b in header) sum += b.toInt() and 0xFF
            val chk = sum.toString(8).padStart(6, '0') + "\u0000 "
            chk.toByteArray(Charsets.US_ASCII).copyInto(header, 148)

            rawTar.write(header)
            rawTar.write(content)
            val rem = content.size % 512
            if (rem != 0) rawTar.write(ByteArray(512 - rem))
        }
        rawTar.write(ByteArray(1024))

        val gzOut = ByteArrayOutputStream()
        GZIPOutputStream(gzOut).use { it.write(rawTar.toByteArray()) }
        return gzOut.toByteArray()
    }
}
