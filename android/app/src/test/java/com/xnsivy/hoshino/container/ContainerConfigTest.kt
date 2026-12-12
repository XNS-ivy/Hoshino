package com.xnsivy.hoshino.container

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class ContainerConfigTest {

    @Test
    fun resolveConsoleUrl_usesBackendPortWhenLocalFrontendBundleExists() {
        val config = ContainerConfig(
            runtimeMode = ContainerRuntimeMode.LOCAL_CONTAINER,
            backendPort = 3040,
            frontendPort = 3041,
        )

        assertEquals("http://127.0.0.1:3040/", config.resolveConsoleUrl(hasLocalFrontendBundle = true))
        assertEquals("http://127.0.0.1:3041/", config.resolveConsoleUrl(hasLocalFrontendBundle = false))
    }

    @Test
    fun resolveConsoleUrl_normalizesRemoteUrlScheme() {
        val config = ContainerConfig(
            runtimeMode = ContainerRuntimeMode.REMOTE_HOST,
            remoteFrontendUrl = "192.168.1.50:3041",
        )

        assertEquals("http://192.168.1.50:3041", config.resolveConsoleUrl(hasLocalFrontendBundle = false))
    }

    @Test
    fun resolveLocalLlmBaseUrl_usesConfiguredLoopbackPort() {
        val config = ContainerConfig(localLlmPort = 8089)
        assertEquals("http://127.0.0.1:8089", config.resolveLocalLlmBaseUrl())
        assertFalse(ContainerConfig().githubRepoSlug.isBlank())
        assertTrue(ContainerConfig().themeMode == ThemeMode.DARK)
    }
}
