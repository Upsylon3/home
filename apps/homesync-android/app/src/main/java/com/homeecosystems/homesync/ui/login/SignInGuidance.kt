package com.homeecosystems.homesync.ui.login

import com.homeecosystems.homesync.data.api.normalizeServerUrl

/**
 * Accounts are created only in HOME's web app, which also handles the
 * owner's one-time setup code. The sign-in address is the HOME gateway, so
 * its sign-up page sits beside the API paths. Never add tokens here: this
 * URL is handed to the browser.
 */
internal fun homeRegisterUrl(serverAddress: String): String? {
    if (serverAddress.isBlank()) return null
    return runCatching { normalizeServerUrl(serverAddress).resolve("register")?.toString() }.getOrNull()
}

/**
 * Explains a failed sign-in from its status. Core's responses reach the app
 * unchanged through HomeSync's auth proxy; redirects are never followed
 * (see serverHttpClient), so they arrive here as 3xx.
 */
internal fun signInFailureMessage(status: Int): String = when (status) {
    in 300..399 -> "This address forwards somewhere else. Enter the exact address HOME opens at in your browser, including https:// if it uses it."
    401 -> "That username or password wasn't right."
    403 -> "This account has been disabled. Ask your HOME admin for help."
    404, 405 -> "That address didn't answer like a HOME server. Enter the address you open HOME with in your browser."
    429 -> TOO_MANY_ATTEMPTS
    in 500..599 -> "HOME couldn't sign you in right now. Try again in a moment."
    else -> UNEXPECTED_RESPONSE
}

/** A wrong code and an expired (5-minute) sign-in attempt are both 401 in Core. */
internal fun codeFailureMessage(status: Int): String = when (status) {
    400, 401 -> "That code didn't work. Try a new code; if it still fails, choose Back and sign in again."
    429 -> TOO_MANY_ATTEMPTS
    in 500..599 -> "HOME couldn't check the code right now. Try again in a moment."
    else -> UNEXPECTED_RESPONSE
}

// Core's sign-in limiter allows 10 attempts per 15-minute window.
private const val TOO_MANY_ATTEMPTS = "Too many sign-in attempts. Wait up to 15 minutes, then try again."
internal const val UNEXPECTED_RESPONSE = "Unexpected response from the server."
