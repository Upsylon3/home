package com.homeecosystems.homesync.ui.login

import org.junit.Assert.*
import org.junit.Test

class SignInGuidanceTest {
    @Test fun `sign-up opens HOME's register page at the sign-in address`() {
        assertEquals("http://192.168.1.50:8080/register", homeRegisterUrl("192.168.1.50:8080"))
        assertEquals("http://192.168.1.50:8080/register", homeRegisterUrl("  192.168.1.50:8080/  "))
        assertEquals("https://home.example.com/register", homeRegisterUrl("https://home.example.com"))
    }

    @Test fun `sign-up needs a usable address and never invents one`() {
        assertNull(homeRegisterUrl(""))
        assertNull(homeRegisterUrl("   "))
        assertNull(homeRegisterUrl("http://"))
        assertNull(homeRegisterUrl("my home server"))
    }

    @Test fun `sign-in failures explain the server's actual answer`() {
        assertEquals("That username or password wasn't right.", signInFailureMessage(401))
        assertTrue(signInFailureMessage(403).contains("disabled"))
        assertTrue(signInFailureMessage(429).contains("15 minutes"))
        assertTrue(signInFailureMessage(502).startsWith("HOME couldn't sign you in"))
        // Redirects are refused, so an http:// address behind HTTPS must not blame the password.
        for (status in listOf(301, 302, 307, 308)) assertTrue(signInFailureMessage(status).contains("https://"))
        assertTrue(signInFailureMessage(404).contains("HOME server"))
        assertEquals(UNEXPECTED_RESPONSE, signInFailureMessage(418))
    }

    @Test fun `code failures offer the way back to sign in again`() {
        assertTrue(codeFailureMessage(401).contains("Back"))
        assertEquals(codeFailureMessage(401), codeFailureMessage(400))
        assertTrue(codeFailureMessage(429).contains("15 minutes"))
        assertTrue(codeFailureMessage(503).startsWith("HOME couldn't check the code"))
        assertEquals(UNEXPECTED_RESPONSE, codeFailureMessage(302))
    }
}
