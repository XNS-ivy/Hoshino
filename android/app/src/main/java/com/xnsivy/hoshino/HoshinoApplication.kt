package com.xnsivy.hoshino

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.ComponentCallbacks2
import android.os.Build
import com.xnsivy.hoshino.llm.LlamaEngine

/**
 * Initializes persistent notification channels used by the Hoshino Container ForegroundService
 * and releases resident local LLM GGUF weights gracefully under Android memory pressure.
 */
class HoshinoApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        createContainerNotificationChannel()
    }

    override fun onTrimMemory(level: Int) {
        super.onTrimMemory(level)
        if (level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND) {
            LlamaEngine.unloadModelAsync("Android trimMemory($level)")
        }
    }

    private fun createContainerNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

        val channelId = getString(R.string.container_notification_channel_id)
        val channelName = getString(R.string.container_notification_channel_name)
        val channelDescription = getString(R.string.container_notification_channel_description)

        val channel = NotificationChannel(
            channelId,
            channelName,
            NotificationManager.IMPORTANCE_LOW,
        ).apply {
            description = channelDescription
            setShowBadge(false)
        }

        val manager = getSystemService(NotificationManager::class.java)
        manager?.createNotificationChannel(channel)
    }
}
