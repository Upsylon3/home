const express = require("express");
const { HOMECORE_URL } = require("@home/homecore-client");

const router = express.Router();

// Not gated by requireAuth (login can't require being already logged in) —
// mounted separately in app.js, before the authenticated routes.
//
// Exists so the Android app only ever needs to know about *one* server
// address (HomeSync's) rather than two, the same way home/nginx.conf and
// homemedia/nginx.conf proxy /api/auth/* to HomeCloud so their browser
// frontends only deal with one origin. There's no reverse proxy layer in
// front of a plain Node service the way there is for those, so this does
// the same job by hand: forward the request, forward the response,
// nothing more.
//
// Core limits sign-in attempts per visitor and names each session after the
// client's User-Agent. It finds the visitor in X-Forwarded-For, believing
// private proxies only (homecore/src/rateLimiter.js). So act as one more
// proxy in that chain: pass on what the gateway sent and append the address
// this request really came from. Core's own rules then pick the visitor, as
// for a browser behind the gateway. Without this, every phone looked like
// this container and all of them shared one limit of attempts.
function clientHeaders(req) {
  const headers = {};
  const forwardedFor = [req.headers["x-forwarded-for"], req.socket.remoteAddress].filter(Boolean).join(", ");
  if (forwardedFor) headers["X-Forwarded-For"] = forwardedFor;
  if (req.headers["user-agent"]) headers["User-Agent"] = req.headers["user-agent"];
  return headers;
}

async function proxy(req, res, path, init) {
  let upstream;
  try {
    upstream = await fetch(`${HOMECORE_URL}${path}`, {
      ...init,
      headers: { ...clientHeaders(req), ...init.headers }
    });
  } catch {
    return res.status(502).json({ error: "Couldn't reach HomeCloud." });
  }
  const data = await upstream.json().catch(() => null);
  res.status(upstream.status).json(data ?? { error: "HomeCloud returned an unexpected response." });
}

router.post("/auth/login", (req, res) =>
  proxy(req, res, "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body)
  })
);

router.post("/auth/2fa/verify", (req, res) =>
  proxy(req, res, "/api/auth/2fa/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req.body)
  })
);

router.get("/auth/me", (req, res) =>
  proxy(req, res, "/api/auth/me", {
    headers: { Authorization: req.headers.authorization || "" }
  })
);

module.exports = router;
