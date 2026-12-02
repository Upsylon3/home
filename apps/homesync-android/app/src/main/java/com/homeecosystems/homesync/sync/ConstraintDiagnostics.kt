package com.homeecosystems.homesync.sync

import androidx.work.NetworkType
import androidx.work.WorkInfo
import java.time.Instant
import java.time.ZoneId
import java.time.format.DateTimeFormatter
import java.util.Locale

/**
 * The requirements an actual enqueued WorkRequest carries (read back from
 * WorkInfo.constraints, not from the current settings screen, because a
 * settings change and the stored request can briefly disagree).
 */
data class RequiredConstraints(
    val network: NetworkType,
    val charging: Boolean,
    val batteryNotLow: Boolean
)

/**
 * A snapshot of device state from the same Android signals JobScheduler
 * uses for these constraints: the validated default network and its
 * metered capability, BatteryManager.isCharging, and the system battery-low
 * flag (plugged-in power never counts as low).
 */
data class DeviceConditions(
    val networkConnected: Boolean,
    val networkUnmetered: Boolean,
    val charging: Boolean,
    val batteryLow: Boolean,
    val powerSaveMode: Boolean = false,
    val backgroundRestricted: Boolean = false
)

/** Requirements of [required] that [device] does not currently satisfy, in user-facing words. */
fun unmetRequirements(required: RequiredConstraints, device: DeviceConditions): List<String> = buildList {
    when (required.network) {
        NetworkType.NOT_REQUIRED -> Unit
        NetworkType.UNMETERED -> when {
            !device.networkConnected -> add("No internet connection")
            !device.networkUnmetered -> add("Wi-Fi only: current network is metered")
        }
        else -> if (!device.networkConnected) add("No internet connection")
    }
    if (required.charging && !device.charging) add("Charging only: phone is not charging")
    if (required.batteryNotLow && device.batteryLow) add("Battery is low")
}

/**
 * Why Android stopped the previous attempt, when WorkManager reports it.
 * Returns null for "not stopped" and for reasons that carry no useful
 * user-facing explanation.
 */
fun stopReasonText(reason: Int): String? = when (reason) {
    WorkInfo.STOP_REASON_CONSTRAINT_CONNECTIVITY -> "the network requirement stopped being met"
    WorkInfo.STOP_REASON_CONSTRAINT_CHARGING -> "the phone stopped charging"
    WorkInfo.STOP_REASON_CONSTRAINT_BATTERY_NOT_LOW -> "the battery became low"
    WorkInfo.STOP_REASON_APP_STANDBY -> "of app standby"
    WorkInfo.STOP_REASON_BACKGROUND_RESTRICTION -> "background use is restricted for this app"
    WorkInfo.STOP_REASON_DEVICE_STATE -> "of device state such as Doze"
    WorkInfo.STOP_REASON_QUOTA -> "the app used its background work quota"
    WorkInfo.STOP_REASON_TIMEOUT -> "the run reached Android's time limit"
    WorkInfo.STOP_REASON_SYSTEM_PROCESSING -> "the system needed resources"
    WorkInfo.STOP_REASON_USER -> "it was stopped from system settings"
    else -> null
}

/**
 * The detail line for ENQUEUED work. Only names a requirement as unmet when
 * the device snapshot proves it; when everything is met it says so and
 * leaves the exact start time to Android instead of guessing.
 */
fun waitingDetail(
    kind: String,
    attempt: Int,
    required: RequiredConstraints? = null,
    device: DeviceConditions? = null,
    stopReason: Int = WorkInfo.STOP_REASON_NOT_STOPPED,
    nextRunAtMs: Long? = null,
    zone: ZoneId = ZoneId.systemDefault()
): String {
    val parts = mutableListOf<String>()
    if (required == null || device == null) {
        parts += "Waiting for Android scheduling, network and battery/charging requirements."
    } else {
        val unmet = unmetRequirements(required, device)
        if (unmet.isNotEmpty()) {
            parts += "Waiting for: ${unmet.joinToString("; ")}."
        } else {
            parts += "Network and battery requirements are met now; Android decides the start time."
            if (kind == "Automatic" && nextRunAtMs != null && nextRunAtMs > 0 && nextRunAtMs < Long.MAX_VALUE) {
                parts += "Earliest next automatic run: ${TIME.format(Instant.ofEpochMilli(nextRunAtMs).atZone(zone))}."
            }
        }
        if (device.backgroundRestricted) parts += "Background use is restricted for this app in Android battery settings; backups may not run until it is allowed."
        else if (device.powerSaveMode) parts += "Battery Saver is on and may delay background work."
    }
    stopReasonText(stopReason)?.let { parts += "The last attempt was stopped because $it." }
    if (attempt > 0) parts += "Retry attempt $attempt; successful files stay backed up."
    return parts.joinToString(" ")
}

private val TIME = DateTimeFormatter.ofPattern("EEE HH:mm", Locale.ENGLISH)
