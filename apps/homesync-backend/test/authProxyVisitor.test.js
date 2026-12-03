// Core limits sign-in attempts per visitor (see homecore/test/rateLimiting.test.js).
// This is the one HomeSync test file that boots the real Core with its limiter
// ON, to prove the proxy keeps each phone separate. The test client on
// 127.0.0.1 plays the gateway: like nginx, it sends the phone's address in
// X-Forwarded-For.
const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
// Started first so the HomeSync helper below reuses this same Core through
// Node's module cache instead of booting one with the limiter off.
const homecoreTestApp = require("../../../homecore/test/helpers/app");
const { startTestApp, stopTestApp } = require("./helpers/app");
const { makeClient, registerHomeSyncUser } = require("./helpers/client");

let homesyncUrl, homecore;

before(async () => {
  await homecoreTestApp.startTestApp({ disableRateLimit: false });
  ({ baseUrl: homesyncUrl, homecore } = await startTestApp());
});

after(async () => {
  await stopTestApp();
});

const viaGateway = (path, body, forwardedFor, headers = {}) =>
  makeClient(homesyncUrl).post(path, body, { headers: { "X-Forwarded-For": forwardedFor, ...headers } });

const wrongLogin = (forwardedFor) =>
  viaGateway("/api/homesync/auth/login", { username: "nobody", password: "wrong-password" }, forwardedFor);

test("each phone gets its own sign-in limit through HomeSync's proxy", async () => {
  for (let i = 0; i < 10; i++) assert.equal((await wrongLogin("198.51.100.10")).status, 401);
  assert.equal((await wrongLogin("198.51.100.10")).status, 429, "phone A is blocked");
  assert.equal((await wrongLogin("198.51.100.20")).status, 401, "phone B is unaffected");
});

test("verification-code checks are limited per phone too", async () => {
  const verify = (forwardedFor) =>
    viaGateway("/api/homesync/auth/2fa/verify", { pendingToken: "not-a-real-token", code: "000000" }, forwardedFor);
  for (let i = 0; i < 10; i++) assert.equal((await verify("198.51.100.30")).status, 401);
  assert.equal((await verify("198.51.100.30")).status, 429, "phone C is blocked");
  assert.equal((await verify("198.51.100.40")).status, 401, "phone D is unaffected");
});

test("a phone can't dodge the limit by inventing an address", async () => {
  // The gateway appends the real phone (203.0.113.7) last; anything before it
  // is the phone's own to fake, and must not matter.
  for (let i = 0; i < 10; i++) assert.equal((await wrongLogin(`10.99.99.${i}, 203.0.113.7`)).status, 401);
  assert.equal((await wrongLogin("1.2.3.4, 203.0.113.7")).status, 429);
});

test("HOME's device list shows the phone's own client, not the proxy's", async () => {
  const { username, password } = await registerHomeSyncUser(homecore, homesyncUrl, { username: "proxy_device_user" });
  const login = await viaGateway("/api/homesync/auth/login", { username, password }, "198.51.100.50", {
    "User-Agent": "okhttp/4.12.0"
  });
  assert.equal(login.status, 200);

  const core = makeClient(homecore.baseUrl);
  core.setToken(login.body.token);
  const { body } = await core.get("/api/core/users/me/sessions");
  // Registration (made directly against Core) recorded a session of its own.
  const names = body.sessions.map((s) => s.deviceName);
  assert.ok(names.includes("okhttp/4.12.0"), `got ${JSON.stringify(names)}`);
});
