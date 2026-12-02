package com.homeecosystems.homesync.sync

import android.app.ActivityManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.os.BatteryManager
import android.os.Build
import android.os.PowerManager
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.flow.distinctUntilChanged

/**
 * Live [DeviceConditions] for the Home screen's waiting-work explanation.
 * Read-only: it never schedules, wakes or changes anything, and it is only
 * collected while the screen observes backup work.
 */
object DeviceConditionsMonitor {

    fun current(context: Context): DeviceConditions {
        val connectivity = context.getSystemService(ConnectivityManager::class.java)
        val caps = connectivity?.activeNetwork?.let { connectivity.getNetworkCapabilities(it) }
        val battery = context.getSystemService(BatteryManager::class.java)
        val sticky = context.registerReceiver(null, IntentFilter(Intent.ACTION_BATTERY_CHANGED))
        val plugged = (sticky?.getIntExtra(BatteryManager.EXTRA_PLUGGED, 0) ?: 0) != 0
        val power = context.getSystemService(PowerManager::class.java)
        val activity = context.getSystemService(ActivityManager::class.java)
        return DeviceConditions(
            networkConnected = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) == true &&
                caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED),
            networkUnmetered = caps?.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_METERED) == true,
            charging = battery?.isCharging == true,
            batteryLow = !plugged && isBatteryLow(sticky),
            powerSaveMode = power?.isPowerSaveMode == true,
            backgroundRestricted = Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && activity?.isBackgroundRestricted == true
        )
    }

    /** Android 9+ exposes the system's own low flag; older releases fall back to WorkManager's 15% threshold. */
    private fun isBatteryLow(sticky: Intent?): Boolean {
        if (sticky == null) return false
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) return sticky.getBooleanExtra(BatteryManager.EXTRA_BATTERY_LOW, false)
        val level = sticky.getIntExtra(BatteryManager.EXTRA_LEVEL, -1)
        val scale = sticky.getIntExtra(BatteryManager.EXTRA_SCALE, -1)
        return level >= 0 && scale > 0 && level.toFloat() / scale <= 0.15f
    }

    fun observe(context: Context): Flow<DeviceConditions> = callbackFlow {
        val app = context.applicationContext
        fun emit() { trySend(current(app)) }
        val receiver = object : BroadcastReceiver() {
            override fun onReceive(c: Context?, intent: Intent?) = emit()
        }
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_BATTERY_CHANGED)
            addAction(Intent.ACTION_BATTERY_LOW)
            addAction(Intent.ACTION_BATTERY_OKAY)
            addAction(BatteryManager.ACTION_CHARGING)
            addAction(BatteryManager.ACTION_DISCHARGING)
            addAction(PowerManager.ACTION_POWER_SAVE_MODE_CHANGED)
        }
        app.registerReceiver(receiver, filter)
        val connectivity = app.getSystemService(ConnectivityManager::class.java)
        val callback = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) = emit()
            override fun onLost(network: Network) = emit()
            override fun onCapabilitiesChanged(network: Network, caps: NetworkCapabilities) = emit()
        }
        runCatching { connectivity?.registerDefaultNetworkCallback(callback) }
        emit()
        awaitClose {
            app.unregisterReceiver(receiver)
            runCatching { connectivity?.unregisterNetworkCallback(callback) }
        }
    }.distinctUntilChanged()
}
