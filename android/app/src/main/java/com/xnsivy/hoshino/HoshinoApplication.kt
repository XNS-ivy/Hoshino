package com.xnsivy.hoshino

import android.app.Application
import android.app.NotificationChannel
import android.app.NotificationManager
import android.os.Build

/**
 * Initializes persistent notification channels used by the Hoshino Container ForegroundService.
 */
class HoshinoApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        createContainerNotificationChannel()
    }

    private fun createContainerNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

        val channelId = getString(R.string.container_notification_channel_id)
        val channelName = getString(R.string.container_notification_channel_name)
        val channelDescription = getString(R.string.container_notification_channel_description)

        val channel = NotificationChannel(
            channelId,
            channelName,
            NotificationManager.IMPORTANCE_LOW
        ).apply {
            description = channelDescription
            setShowBadge(false)
        }

        val manager = getSystemService(NotificationManager::class.java)
        manager?.createNotificationChannel(channel)
    }
}
