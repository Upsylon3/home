package com.homeecosystems.homesync.sync

import androidx.work.NetworkType
import androidx.work.WorkInfo
import org.junit.Assert.*
import org.junit.Test
import java.time.ZoneOffset

class ConstraintDiagnosticsTest {
    private val wifiCharging = RequiredConstraints(NetworkType.UNMETERED, charging = true, batteryNotLow = true)
    private val anyNetwork = RequiredConstraints(NetworkType.CONNECTED, charging = false, batteryNotLow = true)
    private val ready = DeviceConditions(networkConnected = true, networkUnmetered = true, charging = true, batteryLow = false)

    @Test fun `every satisfied requirement reports nothing unmet`() {
        assertEquals(emptyList<String>(), unmetRequirements(wifiCharging, ready))
    }

    @Test fun `wifi only distinguishes no connection from a metered connection`() {
        assertEquals(listOf("No internet connection"),
            unmetRequirements(wifiCharging, ready.copy(networkConnected = false, networkUnmetered = false)))
        assertEquals(listOf("Wi-Fi only: current network is metered"),
            unmetRequirements(wifiCharging, ready.copy(networkUnmetered = false)))
        assertEquals(emptyList<String>(), unmetRequirements(anyNetwork, ready.copy(networkUnmetered = false, charging = false)))
    }

    @Test fun `charging and battery are only reported when the stored request requires them`() {
        val drained = ready.copy(charging = false, batteryLow = true)
        assertEquals(listOf("Charging only: phone is not charging", "Battery is low"), unmetRequirements(wifiCharging, drained))
        assertEquals(listOf("Battery is low"), unmetRequirements(anyNetwork, drained))
        assertEquals(emptyList<String>(),
            unmetRequirements(RequiredConstraints(NetworkType.NOT_REQUIRED, false, false), drained.copy(networkConnected = false)))
    }

    @Test fun `waiting detail names unmet requirements and keeps retry context`() {
        val detail = waitingDetail("Manual", 2, wifiCharging, ready.copy(charging = false))
        assertTrue(detail.startsWith("Waiting for: Charging only: phone is not charging."))
        assertTrue(detail.contains("Retry attempt 2"))
        assertFalse(detail.contains("requirements are met"))
    }

    @Test fun `met requirements leave the start time to Android and show a real next periodic window`() {
        val next = 1_800_000_000_000L
        val auto = waitingDetail("Automatic", 0, wifiCharging, ready, nextRunAtMs = next, zone = ZoneOffset.UTC)
        assertTrue(auto.contains("requirements are met now; Android decides the start time"))
        assertTrue(auto.contains("Earliest next automatic run: Fri 08:00."))
        assertFalse(waitingDetail("Automatic", 0, wifiCharging, ready, nextRunAtMs = Long.MAX_VALUE).contains("Earliest"))
        assertFalse(waitingDetail("Manual", 0, wifiCharging, ready, nextRunAtMs = next).contains("Earliest"))
    }

    @Test fun `missing device evidence falls back to the generic explanation`() {
        assertEquals("Waiting for Android scheduling, network and battery/charging requirements.",
            waitingDetail("Manual", 0, wifiCharging, null))
    }

    @Test fun `background restriction outranks battery saver and stop reasons come from WorkManager`() {
        val restricted = waitingDetail("Manual", 0, wifiCharging, ready.copy(backgroundRestricted = true, powerSaveMode = true))
        assertTrue(restricted.contains("Background use is restricted"))
        assertFalse(restricted.contains("Battery Saver"))
        assertTrue(waitingDetail("Manual", 0, wifiCharging, ready.copy(powerSaveMode = true)).contains("Battery Saver is on"))
        val stopped = waitingDetail("Manual", 1, wifiCharging, ready, WorkInfo.STOP_REASON_CONSTRAINT_CONNECTIVITY)
        assertTrue(stopped.contains("The last attempt was stopped because the network requirement stopped being met."))
        assertNull(stopReasonText(WorkInfo.STOP_REASON_NOT_STOPPED))
        assertNull(stopReasonText(WorkInfo.STOP_REASON_UNKNOWN))
    }

    @Test fun `feedback rows carry the diagnostic only while enqueued`() {
        val queued = backupFeedback("id", "Manual", WorkInfo.State.ENQUEUED, 0,
            required = wifiCharging, device = ready.copy(networkUnmetered = false))
        assertTrue(queued.detail.contains("Wi-Fi only: current network is metered"))
        val running = backupFeedback("id", "Manual", WorkInfo.State.RUNNING, 0, "uploading", 1,
            required = wifiCharging, device = ready.copy(networkUnmetered = false))
        assertFalse(running.detail.contains("Wi-Fi only"))
    }
}
