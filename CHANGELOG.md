# Changelog

All notable changes to this project are documented here. Format follows
[Keep a Changelog](https://keepachangelog.com/), versioning follows
[SemVer](https://semver.org/): one version number for the whole
ecosystem (see root `package.json`), bumped on any meaningful release.

## [Unreleased]

## [1.8.0] — Server upgrades and account settings in HOME · 2026-12-14

### Added
- Rename, move and delete Notes folders from the folder's page. Move offers only
  destinations outside the folder's own subfolders. Delete asks first; when the
  folder isn't empty, it then states exactly how many notes move to Trash and
  how many subfolders go, before anything happens. All Notes then confirms what
  was deleted. Server refusals, such as a duplicate name, are shown in the dialog.
- Explain waiting HomeSync backup work on Android. While work is queued, the
  Home screen compares the stored request's network, charging and battery
  requirements with live device state, and names each one that is not met.
  It also shows the stop reason WorkManager reports for the previous attempt,
  a background-restriction or Battery Saver notice, and the earliest next
  automatic window. When every requirement is met, the app says so and leaves
  the start time to Android. Read-only; scheduling and constraints are unchanged.
- Show the last 20 HomeSync backup runs on Android, scoped to the server and
  account. Manual and automatic outcomes remain available after restart, and
  retries update the run already in the timeline.
- Browser-native video posters in Media library/favorites/albums/covers/picker,
  with lazy bounded decoding and a small session-only cache. Add owner-authorized
  short-lived range tickets with byte/request/deadline limits, unsupported-file
  fallback and real-video browser proof. Keep original bytes in Cloud; no new
  server decoder, database migration or persistent browser cache.
- Android backup feedback observes real manual/automatic WorkManager state,
  scanning/checking/uploading stages, per-run file outcomes and the latest retained
  manual result. Report queued/retrying/failed/cancelled states without claiming
  an enqueue started a backup; keep active manual work on repeated taps. Exact
  unmet-constraint diagnostics remain open.
- Cloud folder selection/drop preserves directory hierarchy, reuses existing
  folders and provides a bounded three-transfer queue with progress, per-file
  retry/cancel and navigation protection. Keep the original destination while
  browsing; refresh loses the queue but retains completed files/created folders.
- Personal Notes templates: save a note's title/Markdown/tags as a named private
  snapshot, then create independent editable notes. Keep source notes and created
  notes when removing a template; exclude attachments, folders, favorites and
  version history. Add bounded owner-scoped APIs, autosave-safe creation, list
  retry/empty states and desktop/mobile navigation.
- HOME account settings now expose Core password changes, TOTP enrollment and
  recovery, personal activity and account administration. Add disposable real-Core
  browser journeys and frontend API regression tests, including masked
  administrator password reset, emergency 2FA reset and last-admin protection.
- Experimental signed two-owner server pairing with exact transcript/key approval,
  durable replay and retry receipts, uncached live status, local revocation with
  notification retries and bounded public-HTTPS transport. Keep the protocol off
  by default and separate from local sessions; pairing grants no account/resource
  access. Guest authentication, rotation, integrated recovery and independent
  protocol review remain open.
- Core account subject UUIDs and an offline peer identity tool with independent
  Ed25519 server keys, private authority storage, explicit fingerprint staging,
  durable suspension/revocation records and recovery generation changes. Preserve
  existing local sessions; offline preparation grants no account access.
- Multi-server pairing design covering signed peer approval, explicit foreign
  subject/task grants, revocation and restore recovery, with implementation and
  security-review gates. Guest authentication remains unimplemented.
- Task-level HomeTasks assignment to one enabled account on the same HOME.
  Owners retain editing/reassignment/reopen/delete control; assignees can read,
  complete or decline only the shared task. Keep projects, other tasks and owner
  reminders private; preserve personal lists and ownership across repeats.
  Add versioned assignment changes, local sharing audits, two-account browser
  proof and explicit offline revocation after restore.
- Revocable application access keys in Home Settings, with explicit per-user
  consent and a declared-permission ceiling. Cloud enforces independent read,
  write, delete and share permissions with live Core verification and ownership
  checks. Keys expire in 30 days, cannot become browser sessions or access other
  apps, and are invalidated by account/app changes and offline restore maintenance.
  Bundled browser apps retain their shared-origin trust boundary.
- Manual coordinated snapshots for managed installations: stop all project
  containers, verify one complete eight-source set, then restore only the
  previously running containers. Reject changed sources and overlapping writers;
  keep interrupted recovery explicit. Configuration remains a separate backup.
- Explicit bundled-app catalog/install/enable flow in Home Applications, with
  administrator authorization, dependency checks, disabled initial registrations
  and persistent uninstall/reinstall. Adopt existing registrations unchanged;
  startup no longer recreates removed apps. Keep app data, IDs and history, and
  revoke affected automation consent with atomic audits on uninstall. Registry
  lifecycle does not download packages or restrict direct app routes.
- Make same-PR removal/crossing-out of completed roadmap work a contributor
  requirement; separate completed remote diagnostics and backup exports
  from remaining feature work and physical validation.
- Manual verified backup exports to operator-mounted storage, with bundle
  `export-backups`/`verify-backups` actions, an inventory, SHA-256 readback,
  compressed-stream and SQLite/Cloud restore checks, and failure-safe publication.
  Keep earlier exports, refuse nested storage and unsafe archive paths, and run
  bundle transfer containers without networking or installation credentials.
  No provider, schedule, encryption, configuration export or coordinated snapshot
  is implied; physical off-machine storage and recovery still need validation.
- Read-only server `diagnose` action on Windows/Linux/macOS: bounded A/AAAA
  lookups, private/shared address warnings and local HTTPS certificate validation,
  with DNS, router, IPv6 and CGNAT guidance. No credentials, public-IP discovery
  service or configuration changes; outside reachability still requires testing.
- Source Compose import from a fresh server bundle: verify container settings and
  volume ownership, stop writers, retain accounts/session credentials and app data,
  preserve original volumes, and start the copied HOME locally. Keep effective
  service settings across later upgrades; never publish import metadata.
- Managed-bundle upgrade action: stop and verify source writers, preserve identity/credentials/
  access/storage in a byte-verified copy, resume interrupted transfers and refuse unsafe
  layouts or downgrades. Keep the original offline for recovery; automatic rollback
  remains separate work.
- Standalone HomeVault client speed test using production Argon2id defaults,
  synthetic inputs, separate first/steady timings, cancellation and local JSON
  export without login, vault access or API calls. Included in server frontend
  and Pages builds, with a Settings link and production-CSP browser checks.
- Repeatable desktop measurement recording and a physical low-end-client test
  protocol. Representative device measurements remain open;
  the KDF runs on the client browser, not the storage server. Encryption defaults
  and existing vaults are unchanged; independent review remains required.

### Changed
- HomeSync Android builds with Kotlin 2.5.0 (Compose compiler 2.5.0, KSP
  2.3.15), the 2026.12.00 Compose BOM and Navigation Compose 2.10.2, up from
  2.7.7. Only the APK build and JVM unit tests check this; navigation and back
  behaviour on a real phone remain unverified.
- Cloud account links now open HOME settings. Existing `/cloud/settings` and
  `/cloud/admin` bookmarks retain appearance/personal storage activity and the
  administrator storage audit, with links to HOME replacing duplicate account
  mutations. Authentication/API aliases and stored sessions are unchanged.
- Media, Notes, Tasks and Monitor settings now link to HOME account settings
  using a shared navigation helper, replacing stale HomeCloud guidance. Keep
  their intentionally small appearance controls and Vault's own master-password
  controls separate from global account security.
- Restore unfinished application scope and HOME's personal/room-based direction
  from pre-cleanup specifications, checked against current source. Prioritize
  daily single-server app work, distinguish existing features from genuine gaps,
  retain explicit v0 limits and prevent documentation cleanup from silently
  discarding deferred features. No application behavior changes in this audit.
- Consolidated documentation into four root documents and six flat guides,
  folding current decision details and review evidence into their owning guides.
- Simplified project guides, removed completed roadmap steps and separated open
  validation from feature work. Setup, recovery and security requirements remain.

### Fixed
- The Repository conventions check passes again. Its Git ancestry self-test
  compared HEAD with the archived v0.8.1 commit, which the rewritten history no
  longer contains, so Git stopped with an error and every pull request failed.
  The self-test now checks that HEAD is not an ancestor of its own parent.
- Each phone now has its own sign-in limit. HomeSync's sign-in proxy dropped the
  phone's address, so Core counted every Android sign-in and code check as the
  HomeSync service: 10 attempts in 15 minutes from any phone, successful ones
  included, blocked Android sign-in for everyone. The proxy now passes on the
  gateway's forwarding chain and the phone's User-Agent, so the limit and HOME's
  signed-in devices list treat each phone like a browser. The auth API is
  unchanged.
- HomeSync's Android sign-in screen now asks for a HOME account and offers
  "Create one in HOME", which opens HOME's sign-up page for the typed server
  address in the browser, where the owner's setup code is handled. The address
  field explains which address to use, and its example now has the gateway's
  port 8080 instead of 8083. A failed sign-in now names the actual cause: a
  disabled account, too many attempts, an address that redirects (such as
  http:// in front of HTTPS) or isn't HOME, or a server error. Before, every
  refusal blamed the password. A wrong or expired code points back to signing in
  again. The screen scrolls when text is large. The auth APIs and stored
  sessions are unchanged.
- Every app's sign-in page now leads on to HOME. Media, Notes, Tasks, Vault and
  Cloud link to "Create one in HOME"; administrator-only Monitor links to HOME.
  HOME's form is now the only one, so it always handles the owner's setup code.
  Cloud's duplicate sign-up page was removed, and old `/cloud/register` links
  forward to HOME. Sign-in, the auth APIs and existing sessions are unchanged.
- A deleted or mistyped note or album link now says "Note not found" or "Album
  not found" and links back to all notes or to albums, instead of a bare "Not
  found." whose Retry could not help. Retry is offered only when the network or
  the server failed; other refusals show their reason and the way back.
- Notes works on phones without the sidebar. Below 760px, All Notes and every
  folder page offer New note and New folder (New subfolder inside a folder), and
  list the folders one level down. Folder pages link back to their parent. A note
  started from a folder page begins in that folder. Before, phones could neither
  open nor create a folder, and could start a note only from a template. Wider
  screens are unchanged. The note editor's folder list now shows full paths, so
  same-named subfolders can be told apart.
- Deleting a Notes folder that held notes already in Trash no longer fails with
  a server error. Those notes stay in Trash and restore to no folder. Moving a
  folder now refuses a destination that already has a folder with the same name,
  as creating and renaming already did.
- Offer Sign out on phones in every app. HOME, Media, Notes, Tasks, Monitor and
  Vault hid Sign out with the sidebar below 760px. It is now in each app's
  Settings, beside Sign out of every device in HOME, and on Vault's Unlock and
  Setup screens, so a locked vault can be signed out too. Sign out still clears
  only this browser's session, and Notes still asks before discarding unsaved
  changes. Vault also forgets the signed-out account's vault, so signing in again
  in the same tab loads the new account's vault instead of the previous one.
- Deploy the public browser demo again. GitHub now blocks `pull_request_target`
  on public repositories by default, which stopped every deploy from 2 December
  2026. The last run before that failed because it compared against a PR branch
  that had already been deleted. Deploy browser demo now runs on pushes to main
  and compares the push's own commits. It still publishes only the build the PR
  already verified, and never runs PR code.
- Put files first in HomeCloud on phones. Below 720px the sidebar gives way to a
  slim top bar and a bottom tab bar (Files, Settings, Storage for administrators),
  like the other apps. The Settings page now shows storage use and Sign out on
  every screen size. The desktop layout is unchanged.
- Show "Project not found" in HomeTasks and "Folder not found" in HomeNotes for
  deleted or mistyped links, with a link back and no Add form, instead of an
  empty, usable-looking view. These pages wait for the project or folder list and
  no longer request a missing ID. Deleting a project no longer flashes the
  not-found page. The browser demo now refuses unknown projects and note folders
  with 404, like the real backends.
- Show the result of every HomeVault copy. Item copies now say "copied" or why
  copying failed, instead of failing silently. They get the same best-effort
  30-second clipboard clear as the recovery key, restarted by each new copy. Copy
  buttons are disabled for empty fields. Recovery-key copy failures are visible.
  Vault note fields now use the themed field styling.
- Keep every app shell within narrow screens. A `1fr` grid track grew to fit
  nowrap content, so the Cloud file table and long Notes excerpts widened pages
  to 690–1040px at 390px and clipped Cloud's sidebar under phone emulation. The
  demo browser gate now checks 16 routes across all apps at 390px. The first
  [frontend audit](docs/FRONTEND-AUDIT.md) pass records the remaining findings.
- Back up in-place Android media edits even when MediaStore keeps the same ID.
  Confirmed revisions skip unchanged files. Files without a confirmed revision
  are hashed locally, and changed content follows the whole-file retry path.
- Scope Android local backup deduplication and offline totals by canonical
  server/account identity. Room v2 retains every legacy record without assuming
  its destination; recheck those files through the server before recording new
  scoped history. Capture Core identity verification against one session pair.
  Device/profile/job isolation and multi-server enablement remain separate work.
- Sandbox bearer media responses so directly opening uploaded HTML/SVG cannot
  create an active same-origin document. Preserve ordinary media-element playback.
- Media cached thumbnails and EXIF now recheck Cloud's authorized source download
  before returning derivatives. Permanent source deletion, permission denial and
  Cloud outages cannot fall back to old cache entries; use private/no-store
  responses and a bounded HEAD check without downloading the original again.
- Bind Android HTTP clients to an immutable server URL/token snapshot, publish
  cached URLs/clients together and reject new requests after a server switch or
  logout. Disable automatic redirects so login bodies and uploads cannot follow
  an unconfirmed destination. Existing preferences, application ID and Room data
  remain unchanged; multi-server backup still requires scoped data/jobs.
- Preserve pending Notes edits when navigating before autosave. Serialize text/tag
  saves, retain failed fields for retry, require save or explicit discard before
  internal navigation, and warn on reload/close or intentional sign-out. Keep
  attachment refreshes from replacing draft text, flush edits before version
  restore/Trash, retry failed note loads and ignore late old-session failures.
- Keep valid HOME sessions after incorrect account passwords or authenticator
  codes, expire revoked sessions and ignore late failures for replaced tokens.
  Apply replacement-token protection to Media, Tasks, Monitor and Vault, including
  Media image downloads and XHR uploads; retain genuine current-session expiry.
  Bound the administrator table on narrow screens, retry failed account/TOTP
  loads and preserve quota precision when editing existing values.
- HomeMedia demo pictures load in browsers that reject Blob values in IndexedDB.
- Media gallery tiles now support Tab/Enter/Space, expose favorite state and keep
  focus visible. The media viewer uses a native modal dialog, contains keyboard
  focus, closes with Escape and restores the opener.
- The browser demo can open and save changes when service workers are unavailable.
- Wait for originally running containers that transiently restart during
  snapshot recovery; retain strict preflight and foreign-writer checks.
- Install the reviewed native SQLite binding when CI selects backup tests;
  backup-only changes previously selected an install with scripts disabled.

## [1.7.0] — Installable HOME server · 2026-11-04

### Added

- Installable HOME server runtime packaging for Linux x64/arm64, Windows x64
  and macOS Intel/Apple silicon, with prebuilt containers, launchers, persistent
  configuration/data, generated service credentials and a first-start guide.
  Docker remains a prerequisite; source-only historical releases are unchanged.
- One-use, 15-minute server-issued registration codes on managed installations,
  enforced transactionally on both Core API aliases and supported by Home and
  Cloud signup. Owners can issue another code for each household member.
- Optional local/LAN/public-HTTPS setup using the existing Caddy gateway and
  user-controlled hostnames, with public access gated on a locally created owner.
  DNS updates, router rules and external reachability remain user-configured.
- Public `/connect/` launcher alongside the browser demo: addresses stay in the
  current browser and login happens on the selected HOME. No central account
  database or multi-server trust is introduced.
- Scope PR checks to affected apps and runtime dependencies; skip Android/Docker for demo edits and avoid native installs for frontend-only checks. Keep full manual/weekly regression coverage, remove all CI Android emulator execution while retaining APK/JVM checks and local instrumentation sources, and deploy the exact checked Pages artifact without repeating builds/tests after merge.
- Add a serverless browser demo built from all seven existing web interfaces, with IndexedDB files/notes/tasks/media, real client-side Vault encryption, sample data, reset controls and GitHub Pages deployment. Demo sign-in and server monitoring are simulated; no cross-device sync or real account security is implied.
- Add opt-in personal HomeTasks reminders: choose one local date/time per occurrence and receive an owner-scoped Core notification with a task link. Use a separate external producer key, additive schedules/receipts, outage retries and replay protection. Completing clears the reminder; repeated copies start without one. Home refreshes its notification bell while visible. No email/web push or assignment in this release.
- Extend HomeSync selected-photo validation through the real Review media access picker: add a newly allowed foreign-owned photo, keep a third photo unreadable and unbacked, and require exact two-photo bytes/hashes and repeat-backup deduplication. Preserve the original one-photo proof; selection removal, grant expiration, selected videos and physical-device checks remain open.
- Add a HomeSync API-34 selected-photo journey with two shell-seeded foreign-owned images, real picker selection, denied full grants, scanner/direct-URI exclusion, a persistent limited-coverage notice and exact-byte backup/dedup verification. Selected videos, reselection, grant expiration and physical-device validation remain open.
- Add an independent HomeSync API-34 emulator case for repeated media denial, suppressed permission requests and recovery through the real Android Settings UI. Require a fresh installation, separate disposable account, grant refresh on return and exact-byte backup verification; selected-picker and physical-device validation remain open.
- Add a disposable API-34 Android emulator journey for HomeSync UI sign-in, charging-constrained WorkManager backup, real Core/Sync/Cloud upload verification, repeat-backup deduplication and Activity recreation. Give native backup switches their visible accessibility labels. Preserve explicit physical-device, permission-dialog and long-duration scheduling validation limits.
- Home Settings administrator Vault reset with live Core authorization, explicit account confirmation, replacement-vault protection and transactional local auditing. Reset cannot recover secrets or erase backups/unlocked copies.
- Add canonical `/api/core/auth` and `/api/core/admin` routes plus an explicit `/api/core/activity/homecloud` view. Preserve top-level compatibility routes, existing activity audiences/shapes and shared rate-limit budgets without redirects or session/data migrations. Add cross-prefix registration, 2FA, revocation, ownership and gateway/Docker coverage.
- Add opt-in Monitor follow-up automation in Home Settings: explicit owner consent/renewal, encrypted operational state, fresh-incident qualification, durable create-once retries and independent Core revocation. Keep search-only operation as the default; require a separate state volume and external read-only key for automation. Add capability-only surrender for restart-safe Disable, shared worker leases, restore maintenance, real-service/race tests and responsive keyboard/browser validation.
- Add delegated Monitor alert projection and Tasks create-once actions. Persist stable incident/source identity and transactional evaluation freshness; retain unknown incidents and retry notifications through a durable outbox. Keep task receipts after deletion, reject changed replays and enforce 20 new automated tasks per owner/integration/UTC day atomically. Add concurrent-process, response-loss, isolation and restore tests. Enrollment and scheduler require the separate explicit automation opt-in.
- Add Core's scheduled-delegation authority foundation: consented, audience-bound 30-day capabilities, live revocation/account checks, atomic metadata-only audits, separate shared verification and offline restore revocation. Keep issuance private and reject capabilities on browser-session routes. Enrollment and the scheduler require the separate explicit automation opt-in.
- Add HomeBridge v0: optional read-only Notes/Tasks search from Home, with explicit source choice, ownership-preserving live requests, partial-failure states and resource links. Keep queries and results ephemeral; exclude HomeVault. Add opt-in Compose deployment, bounded upstream requests, integration/failure tests and gateway/full-stack checks. HomeTasks resource links also work without HomeBridge.
- Add encrypted HomeVault Trash: recover accidentally deleted items or explicitly delete them forever. Trash has no automatic expiration; whole-vault deletion still destroys all items. An additive migration preserves existing ciphertext and keys. Independent security review remains outstanding.

### Fixed
- Bound the CI Android emulator userdata partition to 2 GB to prevent disk-exhaustion boot failures. Skip unrelated Node/Docker CI jobs for Android/documentation-only edits and remove redundant reminder test cases.
- Make HomeSync denied media access visible with a persistent category-specific notice, disabled manual backup and permission/settings recovery controls. Enforce grants before worker registration/upload and distinguish Android 14 selected-only access. Add a separate real-dialog denial/full-grant recovery emulator journey and five policy tests; physical-device and selected-picker validation remain open.
- Make Android CI select Gradle from the committed wrapper properties, preventing wrapper updates from passing against an older hardcoded toolchain. Add five selection checks and require coordinated review for AGP/Gradle minor and major updates.
- Fix HomeVault password change, recovery-kit regeneration and recovery completion after reload/unlock: restored vault keys now retain the extractability needed for client-side rewrapping, while wrapping keys remain non-extractable. Preserve existing ciphertext and envelope formats. Add two crypto regressions, a real encrypted API lifecycle, and an independent-review handoff with a disposable browser fixture. Correct recovery/deletion wording for historical wrappers and backups; independent review remains open.
- Fix Windows backend-test teardown after GIF thumbnail uploads by releasing Sharp's cached file handles. Always close upstream test services when temporary-directory cleanup fails, while preserving the failure. Add three bounded regressions and run the HomeCloud/HomeMedia backend suites in Windows CI.
- Replace raw live SQLite archiving with transaction-consistent online snapshots, restore-check every archived database, and reject missing or wrong-size HomeCloud uploads before publication. Preserve read-only source mounts and the existing archive layout. Add configurable per-source deadlines, 13 snapshot/reference/failure regressions, and a full-stack Docker restore drill; cross-service snapshots remain uncoordinated.
- Preserve previous backups when archive creation, validation or publication fails; prune only after a readable replacement for the same source is published. Report publication/retention failures accurately, continue other sources, and avoid overwriting archives on timestamp collisions. Add a one-cycle mode and ten isolated archive/restore/failure regression tests to CI.
- Assign first-account administrator privileges atomically with account creation, preventing concurrent initial registrations from creating multiple administrators. Concurrent duplicate usernames now return a conflict instead of an internal error. Existing accounts and roles are unchanged; no migration is required.
- Preserve the shared browser session when HomeCore verification is unavailable: application backends now return retryable 5xx errors instead of treating upstream failures as expired credentials. Add a five-second request/body deadline, bounded identity and in-flight caches, and shared verification for simultaneous requests using the same token. Expired cache entries never authorize requests during an outage.
- Add 28 shared-client regression and integration checks, including real HomeCore account disabling/logout, upstream errors, stalled responses, malformed identities, cache expiry/capacity and concurrent requests. Document the existing five-second delegated-revocation window accurately.

### Changed
- Update the HomeSync instrumentation-test dependency UI Automator to 2.4.0 after reviewing its stable release notes, published toolchain minima and test-scope transitive dependencies. Retain existing UI test APIs and app SDK/runtime behavior; verify all four current emulator journeys.
- Update `express-rate-limit` to 8.7.2 in Core and the Cloud backend, retaining existing rate-limit settings and shared attempt budgets. The upstream patch fixes skipped-response bookkeeping across window resets; HOME does not enable those skip options.
- Migrate HomeSync Android to AGP 9.1.1 / Gradle 9.3.1 and compileSdk 37 using built-in Kotlin with the existing Kotlin/Compose 2.4.21 compiler. Synchronize CI/toolchain settings and unblock API-37 AndroidX updates while keeping target SDK, Room/KSP and app behavior unchanged. Real-device validation remains open.
- Correct the SemVer timeline: consolidate the Atari visual-refresh phases into one release and normalize subsequent product milestones.
- Reconcile the legacy Git refs without rewriting the public commit graph.
- Establish a documented versioning and release process, with automated commit-convention checks.
- Move all 15 Node-based Dockerfiles and Node-dependent workflows to Node 26 LTS; align local development with the same runtime.
- Upgrade `better-sqlite3` from 11.10.0 to 12.11.1 across all eight backend workspaces. Keep its prebuild-install behavior and verify the committed-lockfile install on Windows with the Node 26 prebuilt binary.
- Pin npm 11's install-script approval to `better-sqlite3@12.11.1` only, so the native prebuild runs without allowing arbitrary dependency lifecycle scripts.
- Generate the HomeSync Android adaptive launcher foreground from the canonical shared icon, keeping the native app and Home dashboard identity in sync.

## [1.6.2] — One Content-Security-Policy for the whole origin

### Added
- **A Content-Security-Policy, sent by the gateway on every answer**
  (`docs/SECURITY.md`, "Shared-origin XSS"). Every app shares one origin and one
  session token in `localStorage`, so a script injected into any one page could
  read the token that opens all of them. The mitigation the shared-origin
  decision rested on, a strict CSP project-wide, had never been built:
  `helmet`'s own CSP is switched off in all eight backends, on the grounds that
  it is a gateway decision. Now `gateway/nginx.conf` sends one policy:
  - scripts only from the app's own origin, plus exactly one inline script,
    allowed by its sha256: the theme setter at the top of every `index.html`
    (the same text in all seven);
  - styles, fonts, images, media, workers, manifests and `fetch`/XHR only from
    the same origin (images and media also from `blob:`, which HomeMedia's
    `AuthImage` needs for pictures fetched with the login header);
  - no `<object>`, no frames, no `<base>` changes, forms submit only to this
    origin, and nobody can put Home in an `<iframe>` (`frame-ancestors 'none'`).

  The effect: an injected `<script>`, an `onerror=` attribute, `eval()`, or a
  `fetch` carrying the token to another server is refused by the browser even
  when sanitizing missed it. Every directive is explained in the comment above
  the header in `nginx.conf`.
- **HomeVault alone may compile WebAssembly** (`'wasm-unsafe-eval'`, picked by a
  `map` on the `/vault/` address), because Argon2id runs as WebAssembly
  (`hash-wasm`). That is not `unsafe-eval`, and no other app gets it.
- The two "app is offline" answers carry their own smaller policies, since nginx
  drops the server-level header in any location that sets its own `add_header`:
  the HTML page allows its one inline `<style>` and nothing else, and the JSON
  answer allows nothing.
- `gateway/test/gateway-smoke.sh`: 53 to 98 checks (new section 11). It covers
  the policy on frontends, API answers, an app's own 404 and both offline
  answers; WebAssembly allowed on `/vault/` and a HomeVault deep link, and not
  on `/tasks/`, `/notes/`, `/` or `/vaultish`; and the hash, which it recomputes
  from every app's real `index.html`, so editing the theme script without
  updating the policy fails here (printing the new value) and not as a blank
  page in a browser. Tested by breaking the config five ways (a wrong hash,
  WebAssembly allowed everywhere, `always` dropped, the offline page's own
  policy removed, `connect-src` opened up) and confirming each is caught.

### Changed
- `docs/SECURITY.md`, `docs/ARCHITECTURE.md` (section 5) and `docs/ROADMAP.md`
  now say the CSP exists and where it lives.
- Anything that loads from another website no longer works, by design. The
  built apps load nothing from elsewhere (checked in every build's output), so
  nothing of theirs changes, but a picture from another site inside a HomeNotes
  note will not show.
- Editing the theme script in an `index.html` now means updating the hash in
  `nginx.conf` too. The smoke test tells you the new value.

### Not changed, on purpose
- The backends keep `helmet({ contentSecurityPolicy: false })`: one policy in
  one place, so two headers can never disagree.
- No `'unsafe-inline'` for scripts or styles on app pages. The offline page is
  the one exception, for a style block and nothing else.
- No `Content-Security-Policy-Report-Only` stage. The apps were checked in a
  browser first (below), and there is nowhere to send reports on a home server.

### Verified, and not
- Verified: the 98 checks, as root, on nginx 1.24; all 12 test suites pass
  (362 tests); and a real browser run. Headless Chromium 141 went through the
  real `nginx.conf` in front of real HomeCore and HomeVault backends and all
  seven built apps (36 checks): every app loads with zero policy violations and
  its theme script runs; HomeVault creates a vault, with Argon2id running as
  WebAssembly, with zero violations; and on an attacked HomeTasks page the
  browser refused an injected `<script>`, an `<img onerror>`, a `fetch` and an
  `<img>` request carrying the token to another host, `eval()`,
  `new Function()`, WebAssembly, an `<iframe>` and a `<base href>`, while
  Home inside another site's `<iframe>` stayed empty.
- Not verified: screens that need the other backends, which were not running
  (HomeMedia's lightbox with a real photo and video, a HomeNotes note with real
  content, HomeCloud's service worker working offline); a real Docker run; and
  the Caddy front door, which passes the header through unchanged but was not
  started. The browser script is not part of CI (CI has no browser); the smoke
  test is.

## [1.6.1] — The gateway survives a missing app

### Fixed
- **One stopped app no longer takes the whole ecosystem down** (`docs/ROADMAP.md`
  item 10). nginx looked up every app's container name once, at startup, and
  refused to start ("host not found in upstream") if any was missing, which
  contradicted the principle that Home still loads when an app is offline and
  made "run only HomeCloud" impossible. Every `proxy_pass` in
  `gateway/nginx.conf` now puts its address in a variable, so names are looked
  up per request through Docker's DNS (`resolver 127.0.0.11 valid=10s`):
  - the gateway starts with any or every app stopped;
  - an app that starts later, or restarts with a new address, is found within
    about 10 seconds, with no gateway restart;
  - prefixed frontends (`/tasks/` and the rest) now strip their prefix with an
    explicit `rewrite`, because the old trailing-slash `proxy_pass` doesn't work
    with a variable; API paths are passed through unchanged, as before;
  - an app the gateway can't reach answers `503` with `Retry-After`: a small
    styled page naming the app for frontends, JSON for APIs. Only nginx's own
    502/504 are rewritten. An app's own errors, such as HomeCore's `503`
    "degraded" health check that HomeMonitor reads, pass through untouched;
  - a 5 second connect timeout, so an unresponsive app shows the offline page
    within seconds instead of after nginx's default 60.
- **Home's own container** (`apps/home/nginx.conf`) had the same flaw in its
  fallback proxy rules: it crash-looped whenever HomeCloud's backend or
  HomeCore was missing, and the gateway then reported Home itself as offline.
  Fixed the same way.
- `docker-compose.yml`: the gateway's `depends_on` list (the workaround for the
  crash loop) is gone. The gateway depends on nothing, so
  `docker compose up gateway home homecore homecloud homecloud-backend`
  (just the pieces you want) works.

### Added
- `gateway/test/gateway-smoke.sh`: runs the real `nginx.conf` in a real nginx
  against fake apps and a fake DNS server that can make an app appear, crash
  or vanish while the gateway runs (53 checks; needs only nginx, python3 and
  curl, no Docker). Covers: starting with no apps; every route reaching the
  right app with the right path, query string, Host and forwarding headers; POST
  bodies; HomeMedia's streaming paths; app errors passing through; offline
  pages and JSON; apps found after starting; a crashed app; a removed app; and
  Home's own container. Tested by deliberately breaking the config (no prefix
  strip, error interception, one static upstream, Home's old static proxy) and
  confirming the script catches each, including the original "host not found"
  failure. Also run as a new CI job (`gateway`).
- CI's Docker job now also stops HomeTasks (frontend and backend), checks that
  Home and the other apps still work and that the stopped app says it is
  offline, starts it again and checks it is found WITHOUT a gateway restart.
  Its smoke test also covers `/tasks/`, `/monitor/` and their health endpoints.

### Not changed, on purpose
- Every other app's own container still needs its own backend at startup (an
  app is a pair), and still names `homecore` directly (Tier 0).

### Verified, and not
- Verified: the 53 checks, as root and as an unprivileged user (as CI runs),
  on nginx 1.24; all 12 test suites still pass; the compose and CI YAML parse.
- Not verified: a real Docker run (Docker's DNS at 127.0.0.11, the 1.31 image,
  the new CI steps have never executed), and the `gateway` CI job on GitHub's
  runners. The test's fake DNS stands in for Docker's.

## [1.6.0] — HomeMonitor: server, services and backups (admins only)

### Added
- **`apps/homemonitor-backend`** (port 4800, `/api/homemonitor`) and
  **`apps/homemonitor`** (dev port 5179, served at `/monitor/`). Every 30
  seconds it measures CPU, memory, load, uptime, network speed and disk use,
  checks each registered app's health endpoint (and HomeCore's) with its
  response time, and looks at the backup folder. Every few minutes it saves a
  point of history, so there are 24-hour charts and a daily disk-usage record
  with a rough "full in about N days" forecast (a straight-line fit; says
  nothing until there are about 3 days of data or if the disk isn't growing).
- **Alerts through HomeCore notifications**: a disk over 80% (resolves below
  77%, so it doesn't flap), an app that fails two checks in a row, backups
  older than 36 hours or missing. A notification is sent only when an alert
  opens and when it resolves, never on every reading. If HomeCore can't be
  reached the alert is retried on the next reading, never silently lost.
- **Admin-only, enforced on the server.** A signed-in non-admin gets `403`
  and the web app shows an "Administrators only" page (and stops polling).
- Two new HomeCore endpoints for trusted services, using the shared secret:
  `GET /internal/apps` (the registry, for health checks) and
  `POST /internal/notifications` (create a notification for every enabled
  admin). HomeCore had a notification inbox but nothing could create
  notifications until now. HomeMonitor is registered in the app registry, so
  Home's dashboard lists it.
- The web app (utility-room look: no woodgrain, shared striped gauges, status
  as words with a lamp, hand-drawn SVG charts) refreshes itself and fits a
  phone width.
- Wired into `docker-compose.yml` (backend, frontend, data volume, a
  read-only mount of the backups folder, gateway dependencies, backup
  coverage), `gateway/nginx.conf` (`/monitor/`, `/api/homemonitor/`),
  `.github/dependabot.yml`, the workspace list, `scripts/dev-home-ui.ps1` (a
  HomeMonitor row; alerts off and every app's address preset for dev), the
  design sync and favicons, and `docs/API.md`.
- Tests: homemonitor-backend 60 (system readings, health interpretation,
  backup folder reading, every alert rule and its anti-spam behavior, the
  forecast, history, the full tick loop, and an end-to-end test where a
  filling disk becomes a notification in a real HomeCore admin's inbox),
  homemonitor 13, HomeCore 45 to 51.

### Changed
- All HomeCore `/internal/...` routes now share one check
  (`homecore/src/internalAuth.js`), which compares the secret in constant time.
  Behavior is unchanged: a missing or wrong secret is still `401`.
- `docs/ROADMAP.md`: the favicon line no longer says exports are missing
  (done in 1.2.0). `README.md` and `docs/DEVELOPMENT.md` test counts corrected
  to what each suite actually reports (homemedia-backend 28, homenotes 16 were
  stale), 362 across 12 suites. `docs/DESIGN_SYSTEM.md` has a HomeMonitor
  row. `docs/SECURITY.md` has a section on the internal routes and HomeMonitor.

### Deliberately not built
- **Docker container status.** It needs the Docker socket mounted in, which
  is root on the host. Each app's health endpoint already says what is alive.
  Disk SMART health is out for the same reason (host hardware access).
- Per-app resource use, log viewing, and acting on the system (restart, clean
  up). The monitor measures; it never changes anything.
- **One honest limit:** inside Docker Desktop on Windows or macOS the CPU,
  memory and disk numbers describe Docker's virtual machine, not the PC. On a
  Linux server they are the real host.

### Verified, and not
- Verified: all 12 suites pass (362 tests), both builds are clean,
  `npm audit` reports 0 vulnerabilities, `npm ci` is satisfied by the lockfile
  for both new workspaces (dry run). The monitor was run against a real
  HomeCore, measuring this machine for real, with a dead port and a 1% disk
  threshold to force alerts: three alerts opened after the right number of
  readings and all three arrived in the admin's inbox; stale and fresh backups
  were told apart; a non-admin got the 403 page; the page fits 390px.
- Not verified: Docker (the new compose services, Dockerfiles and nginx
  rules were written without it, and the compose `JWT_SECRET: ""` override is
  worth a glance on first boot), the Windows launcher, a real phone, a screen
  reader, and how Home's dashboard bell displays these notifications (Home
  was not run).

## [1.5.0] — HomeTasks: repeating tasks

### Added
- **Repeating tasks**: a task can repeat daily, every weekday (Mon to Fri),
  weekly, monthly or yearly. Ticking one off keeps it in Done as a record and
  creates the next copy (same title, notes, priority, project and repeat)
  with the next due date. The date maths is in
  `apps/hometasks-backend/src/recurrence.js`:
  - The next date is always after the person's own "today", so a daily task
    ignored for five days gives you tomorrow's copy, not five overdue ones.
  - Monthly and yearly repeats remember the day the series started on, so a
    task set for the 31st goes Jan 31, Feb 28, Mar 31 (no drift), and a
    Feb 29 task returns on Feb 29 in the next leap year.
  - A repeating task needs a due date (it counts forward from it), enforced
    on create and on edit.
- Ticking twice never makes two copies. Un-ticking removes the still-open next
  copy it created, so one undo never leaves duplicates; if that next copy was
  already completed, the API answers `409` and the app shows why, instead of
  rewriting history. Ticking and creating the copy happen in one transaction.
- Web app: a Repeat dropdown in the edit dialog (choosing a repeat on an
  undated task fills in today), a "Repeats weekly" label on rows, and a
  confirmation line after ticking ("Done. The next one is due Oct 16.").
- **Database migration**: `db.js` now adds the three new columns
  (`repeat_rule`, `repeat_anchor`, `spawned_task_id`) to an existing `tasks`
  table on startup. Existing tasks simply become normal ones. Covered by a test
  that builds a real 1.4.0-format database first.
- Tests: hometasks-backend 33 to 54 (recurrence rules, API behavior,
  migration), hometasks web app 5 to 7.

### Not built yet (deliberately)
- Every N days/weeks (the intervals are fixed at one), "repeat after I
  complete it" (these repeat on a fixed schedule), and choosing weekdays such
  as Mon/Wed/Fri. Reminders and assignment remain follow-ups.
- Ending a series with a date or a count: stop it by choosing "Doesn't
  repeat" in the edit dialog.

### Verified, and not
- Verified: all suites pass, the build is clean, and the full repeat flow was
  driven in headless Chromium against real services (undated task made to
  repeat, tick, next copy and notice, un-tick removes the copy, the 409 refusal).
- Not verified: Docker (unchanged from 1.4.0, still never booted), the
  Windows launcher, a real phone or screen reader.

## [1.4.0] — HomeTasks: tasks and projects, backend and web app

### Added
- **`apps/hometasks-backend`** (port 4700, route prefix `/api/hometasks`):
  projects and tasks with title, notes, priority (none/low/medium/high),
  an optional due date, and completion time. List filters for status,
  project, overdue / due today / upcoming / no date, and text search; a
  `summary` endpoint for the counts. Its own SQLite database, no
  dependency on HomeCloud (there are no files), logins verified by HomeCore
  through `@home/homecore-client` like every other app. The server never
  guesses a time zone: the browser sends its own date as `?today=`.
- **`apps/hometasks`** (dev port 5178, served at `/tasks/`): Today (overdue
  and due today, under a woodgrain "desk top" header), Upcoming, All tasks,
  Done, projects in the sidebar (create, rename, delete: deleting a project
  keeps its tasks), quick add, an edit dialog with a two-click delete, search,
  and Settings (theme, retro intensity). Phone layout with a bottom nav; a
  project picker stands in for the hidden sidebar. Labels such as
  "Overdue" and "high priority" are always words, never color alone.
- Registered in HomeCore's app registry, so Home's dashboard shows a
  HomeTasks card. Wired into `docker-compose.yml` (both services, a data
  volume, backup mount, gateway dependency), `gateway/nginx.conf` (`/tasks/`
  and `/api/hometasks/`), `.github/dependabot.yml`, the root workspace list,
  `docs/API.md`, and `scripts/dev-home-ui.ps1` (the Windows launcher gets a
  HomeTasks row).
- `design/sync-assets.sh` and `design/make-favicons.mjs` know about
  HomeTasks; its favicons are generated and committed in
  `design/favicons/hometasks/`.
- 33 backend tests (pure validation tests, including impossible dates like
  2026-02-31, and integration tests against a real HomeCore that check one
  person can never read, change, complete or delete another's tasks or
  projects) and 5 frontend tests (`apps/hometasks/test/dates.test.js`).

### Changed
- `docs/DESIGN_SYSTEM.md` reconciled with the code: favicon exports recorded
  as done (1.2.0), `design/session.js` listed, the HomeMedia 1.3.0 screens
  covered, a checklist for adding a new app, and the woodgrain rule
  reworded from "one surface, Home's header" to "at most one per screen":
  Home's dashboard and HomeTasks' Today page.

### Not built yet (deliberately)
- Recurring tasks, reminders and notifications, assigning a task to a
  family member (needs the sharing model HomeCloud does not have yet), and
  emitting events to the shared event bus.
- The `.hero` styles are copied from Home into HomeTasks. If a third app
  wants them, move them into `design/components.css` instead of copying again.

### Verified, and not
- Verified: all suites pass; `npm run build` is clean; the web app was
  driven end to end in a headless Chromium against real HomeCore and
  hometasks-backend instances (sign in through the real screen, add, edit,
  tick off, delete, search, projects) with no console errors, and checked
  visually in light, dark, Retro Off and a 390px phone width.
- **Not verified:** the compose services, the Dockerfiles and the nginx
  `/tasks/` and `/api/hometasks/` rules were written without Docker. Run
  `docker compose up --build -d` once. The Windows launcher change was not
  run (no PowerShell here). Not checked: a screen reader, a real phone.

## [1.3.0] — HomeMedia: uploads, music, GIFs and streaming

### Added
- **Uploading from HomeMedia.** An Upload button (and drag-and-drop
  anywhere on the Library page) with a per-file progress list. Files are
  stored by HomeCloud in a top-level `HomeMedia` folder; HomeMedia still
  keeps no bytes of its own. The backend (`upload.js`) streams the browser's
  upload straight through to HomeCloud without parsing or buffering it, so
  it needs no upload library and uses almost no memory for a 1 GB video.
  HomeCloud applies the same login check, quota and 1 GB limit as for an
  upload made in HomeCloud itself.
- **Music.** A "Music" filter, a tile per song, and an audio player in the
  viewer. `GET /api/homemedia/library?type=audio` is new.
- **Animated GIFs** play in the viewer: it now shows the original file, not
  a re-encoded still. (Grid thumbnails remain a single frame.)
- **Streaming playback.** `POST /api/homemedia/:fileId/ticket` returns a
  short-lived link for one file, and `GET /api/homemedia/stream/:ticket`
  streams it with Range support, so video starts at once and seeking works.
  Tickets are random, expire (two hours after last use), die with the login
  behind them, and live in memory only. See `stream.js` for why this is a
  ticket and not the login token in the URL.
- **`mediaKinds.js`:** a file counts as media by its mimetype, or failing
  that its extension. Browsers send no mimetype for formats they don't know
  (`.mkv`, `.flac`, `.m4a`, `.opus` on Windows), HomeCloud then stores
  `application/octet-stream`, and such files used to be missing from the
  library with no error anywhere.
- **`design/session.js`**, copied to every app as `src/session.js` by
  `design/sync-assets.sh`: the one place the login token is read and written.
- **An optional public HTTPS address.** A `tls` service (Caddy, in
  `docker-compose.yml`, behind `--profile public`) that gets and renews a
  Let's Encrypt certificate for `HOME_DOMAIN`. Does nothing unless started.
  Steps for a cloud VM, including the reserved-IP and two-layer firewall
  pitfalls, are in `docs/DEPLOYMENT.md`.
- 10 backend tests for the above (`homemedia-backend/test/media.test.js`),
  5 for the shared session (`homenotes/test/session.test.js`), and 2 for
  per-visitor rate limiting (`homecore/test/rateLimiting.test.js`).

### Fixed
- **HomeMedia's viewer loaded forever.** It requested the full-size file
  from `/api/files/:id/download`, a path that went to HomeCore back when it
  stored files and has returned 404 since HomeCloud got its own backend, so
  every photo came up blank. The video path had no error handling at all,
  so it showed "Loading video…" indefinitely. The viewer now loads through
  the ticket route above, shows an error when a file genuinely can't be
  loaded, and retries once with a fresh ticket first.
- **Signing in to every app separately.** The gateway put the apps on one
  origin, which makes sharing a login possible, but each app still stored
  its token under its own key (`home_token`, `homecloud_token`,
  `homemedia_token`, `homenotes_token`, `homevault_token`). They now share
  `home_session_token`. An existing per-app login is adopted on first load
  and the old keys removed, so nobody is signed out by the upgrade. Signing
  out of one app signs out of all of them.
- **One visitor's wrong passwords could lock everyone out.** Behind the
  gateway every request reached HomeCore from the gateway's own address, and
  the login rate limiter keyed on that, so all users shared one allowance of
  10 attempts per 15 minutes. The gateway now forwards `X-Forwarded-For` and
  HomeCore and HomeCloud's backend read it, trusting only proxies on private
  addresses so a visitor can't invent an address to dodge the limit.
- HomeMedia's gateway rules for `/api/homemedia/upload` and
  `/api/homemedia/stream/` turn nginx's request/response buffering off. With
  it on, a large upload sat at 100% until nginx had received all of it, and a
  video could not start until it had fully arrived.

### Changed
- `GET /api/homemedia/library` always lists photos, videos and music
  together, then filters; `?type=` accepts `image`, `video` or `audio`.
- `docs/ARCHITECTURE.md` section 5 no longer says the apps have no shared
  login; it describes the shared key and records the cause of the old
  behaviour. `docs/SECURITY.md`, `docs/DEPLOYMENT.md` and `docs/API.md` are
  updated to match.

### Not verified
- **Nothing here was run through the real gateway or Docker.** The backend
  changes are covered by tests against real HomeCore, HomeCloud and HomeMedia
  instances, and every frontend builds, but the new `gateway/nginx.conf`
  locations, the `tls` service and the Caddyfile were written without
  `nginx -t` or a Docker run available. Run `docker compose up --build -d`
  once and try an upload and a video before relying on them.
- The viewer and uploader were built but not exercised in a browser; the
  tests cover the HTTP behaviour they depend on, not the React components.
- HEIC photos are listed but have no thumbnail (the image library used for
  thumbnails can't decode them), and browsers differ in which video and
  audio formats they will play.

## [1.2.0] — Atari-inspired visual redesign across HOME

The warm 1970s-inspired redesign was one cohesive product-wide design
release, implemented in successive engineering phases. The former
1.2.0–1.8.0 labels described those phases, not seven independent
product releases. They are consolidated here; the original commits and
their authorship remain unchanged.

### Phase 1 — Foundation: shared tokens, palette and self-hosted fonts

#### Added
- **`design/tokens.css`** is now the single source of truth for colors,
  corner radii, fonts, the four stripe colors and a woodgrain surface,
  plus the `.stripe-band` and `.woodgrain` helpers. `design/sync-assets.sh`
  copies it to `apps/<name>/src/styles/tokens.css` in every frontend, the
  same pattern the icons already use. Edit the `design/` copy only.
- **Display font** (Fredoka, bundled) for page and card titles. Labels,
  brand marks and numbers stay in IBM Plex Mono.
- New tokens: `--on-accent`, `--red-soft`, `--radius-sm/md/lg`,
  `--font-display`, `--stripe-1..4`, `--wood-base`, `--wood-grain`.

#### Changed
- **New palette**, same token names so no component needed rewriting:
  warm brown-black dark theme ("console"), ivory light theme ("manual"),
  more orange accent, rust red, 70s teal. Contrast was checked against
  WCAG AA; a few light-theme accents on the *raised* surface land just
  under 4.5:1 and are worth a look in the polish pass.
- Corners are chunkier (`--radius-sm` 6px, `--radius-md` 10px) and status
  pills are now fully round.
- 53 hardcoded `rgba(...)` tints and 16 hardcoded hex colors across the
  five stylesheets now read the tokens (via `color-mix()`), so a future
  palette change no longer leaves stale glows behind.
- Browser and PWA chrome colors (`theme-color`, manifests) and the
  HomeSync info page follow the new page color.

#### Removed
- Every Google Fonts `<link>` tag. Fonts are bundled from `@fontsource`
  packages, so pages render correctly with no internet and never contact
  a third party.

### Phase 2 — Shared components and accessible controls

Buttons, card surfaces, checkboxes and the storage gauge now come from one
shared file, `design/components.css`, instead of five near-identical
copies, and they carry the retro look: buttons are raised "console keys"
that press down, cards have a chunky outline and a faint bevel, and the
storage gauge is a striped, segmented LED bar.

#### Added
- **`design/components.css`**, synced into every frontend next to
  `tokens.css` by `design/sync-assets.sh` and imported *after* each app's
  `index.css` so the shared rule wins a tie.
- New tokens `--border-width` (2px) and `--press` (3px, how far a button
  sticks up; set it to `0px` to flatten every button at once).
- Custom checkboxes (the browser default clashed with the palette),
  including the "some selected" dash state.
- `prefers-reduced-motion` support for every new transition.

#### Changed
- **Storage gauge** is now four signature stripes cut into LED segments.
  Past 90% it turns red *and* says "almost full" in words, so the warning
  never depends on color alone. The bar also shows the percentage and is
  exposed to screen readers as a `meter` with its current value.
- Button, card and gauge rules were removed from the five `index.css`
  files (HomeCloud keeps one line making its buttons full-width).

### Phase 3 — Home dashboard hero and app-card controls

The dashboard now opens like the front panel of a 1970s console: a
woodgrain frame around a dark label plate, the greeting in the display
font, a one-line system status, and the four signature stripes along the
bottom edge. Each app card also gets a small rocker switch.

#### Added
- **Hero header** on the Home dashboard (`.hero`, `.hero-plate`,
  `.hero-stripes`). Woodgrain appears on this one surface only, by design.
- **System status line** under the greeting, built from the health report
  the page already loads: "All systems normal", "Needs attention:
  storage", or "Checking systems…". It is always words *and* a lamp, never
  color alone, and is announced to screen readers (`role="status"`).
- **Rocker switch** on every app card: the knob slides right and lights
  amber when the app is enabled. Decorative (`aria-hidden`); the card's
  footer still says "Launch" or "Disabled" in words. Disabled apps are
  dimmed.
- A neutral "pending" lamp style for states that are not known yet.

#### Fixed
- Buttons that are really links (the "Launch" button) were underlined and
  could not play the press animation, because links are inline boxes and
  `transform` does not apply to those. Shared `.btn` is now
  `inline-block` with no underline.

### Phase 4 — Sign-in screens and icon refinement

Every visit starts at a sign-in screen, so these got the stripes first.
The icon set also got heavier strokes so it matches the chunky look and
stays readable at small sizes.

#### Added
- **Stripe band on every sign-in card** (Home, HomeCloud, HomeMedia,
  HomeNotes, HomeVault). It is added in `design/components.css` with a
  `::before` box, so no page markup changed. It is scoped to
  `.auth-screen .auth-card` on purpose: HomeCloud's Settings page reuses
  `.auth-card` for plain section cards, and those must not get stripes.
- A card can tone the band down with `--auth-band-height` and
  `--auth-band-bg`. **HomeVault** does, using a thin 4px brass line instead
  of the arcade stripes, because the safe should look restrained.

#### Changed
- **Icon strokes are heavier**: frame 2 to 3, glyph 1.8 to 2.4 (both the
  `design/icons/*.svg` files and the inline `AppIcon.jsx`). Compared at
  48, 28 and 16px: details stay open (HomeMedia's lens, HomeTasks'
  checkbox), and small sidebar icons are noticeably clearer. Going
  heavier (3.4 / 3) made the HomeMedia lens fill in, so it stopped there.
  The wordmark was left alone.
- Sign-in card corners use `--radius-md` and the card gets the same raised
  edge as buttons.

### Phase 5 — Retro-intensity setting and accessibility

A dial for how strongly the 1970s styling shows, so the retro look is
something you choose rather than something you get. It is independent of
light/dark: any combination works.

#### Added
- **Retro intensity** in every app's Settings page (Home, HomeCloud,
  HomeMedia, HomeNotes, HomeVault), shared across all of them through one
  `localStorage` key (`home-retro`), the same way the theme is.
  - **Off**: warm colors and fonts only. No stripes, woodgrain, raised
    buttons, rocker switches or LED segments in the storage gauge.
  - **Subtle** (default): the complete base styling described in this unified visual-refresh release.
  - **Full**: deeper buttons (`--press` 4px), taller stripe bands (20px),
    a stronger status lamp glow, and a CRT scanline + vignette layer on the
    dashboard hero.
- `design/retro.js` (storage + apply) and `design/RetroControl.jsx` (the
  three-choice control), synced into every app by `design/sync-assets.sh`.
- `.segmented` control styles in `design/components.css`.
- `--band-height` token (stripe band thickness).
- A pre-paint script line in every `index.html`, so the page never flashes
  the wrong level on load.

#### Accessibility
- The control is a proper radio group: `role="radiogroup"`, `aria-checked`,
  a roving `tabindex`, and arrow keys that move and wrap, like native radio
  buttons.
- The scanline layer is static (not motion) and kept faint; it never
  intercepts clicks (`pointer-events: none`).

### Phase 6 — Removing glow and refining status feedback

The 1970s Atari look is physical (wood, plastic, painted stripes), not
neon. Glow is a later, synthwave idea, and `HOME_ARTISTIC_DIRECTION.md`
already says no glowing borders. The earlier retro-intensity styling contradicted that, so this
removes every glow, including ones that predate the refresh.

#### Removed
- The blurred glow around status lamps in Home, HomeMedia, HomeNotes and
  HomeVault. Lamps are now solid dots with a hard-edged underside shadow,
  like a molded plastic dome.
- The glow on the rocker switch's lit knob (introduced during the dashboard-hero phase).
- The extra-strong lamp glow that the retro-intensity setting added.
- HomeCloud's pulsing activity-LED glow. It still flashes on uploads,
  downloads and deletes, now as a flat cream-to-teal color flash in two
  hard steps, and it holds still for people who ask for reduced motion.

#### Changed
- **Full** is described as "CRT scanlines" (it is: thin dark lines and
  darkened edges, no light spilling out of anything).

### Phase 7 — Per-application visual treatments

Each app keeps its "room" from the design direction, now with the retro
touches that suit it. No glow anywhere; everything is hard-edged.

#### HomeCloud (the cartridge shelf)
- **Folders are cartridges**: a striped label strip along the top, a lift
  on hover. `FolderGrid.jsx` was rewritten to use CSS classes instead of
  inline `style={{...}}` objects, which could not react to the theme,
  hover or the retro intensity setting.
- File table: a label-plate header, and a hard amber bar on the left of the
  row under the pointer or any row whose checkbox is ticked (a tinted row
  background for ticked rows too).
- Dropzone: heavier dashes that turn solid while a file is dragged over.

#### HomeMedia (the gallery)
- Heavier tile borders; albums look like a small stack of prints (hard
  offset shadow); the lightbox photo gets a cream print frame
  (`--print-frame`, new token, same in both themes because the lightbox
  backdrop is always dark).
- **Full** retro intensity adds CRT scanlines and darkened edges over the
  lightbox (a see-through layer that never intercepts clicks).

#### HomeNotes (the study)
- The editor is ruled paper: each rule sits under a line of text and the
  paper scrolls with the writing. Note cards get the same amber left edge.

#### HomeVault (the safe)
- Restrained on purpose: only a quiet brass edge on the vault row under
  the pointer.

#### All apps
- The current page in the sidebar gets a solid amber bar down its left
  edge (`design/components.css`).
- Retro intensity **Off** removes every one of these additions (flat
  folder chips, no stacked-print shadow, no print frame, blank page).

#### Fixed
- HomeNotes' Write / Preview toggle rendered as two bare browser buttons:
  its markup used the `.segmented` class but the stylesheet never defined
  it. `.segmented` is now defined once in `design/components.css` and
  covers both that markup and HomeMedia's filter; HomeMedia's private copy
  of the same rules was removed.
- The storage gauge label wrapped awkwardly in HomeCloud's narrow sidebar
  ("24%" dropped onto its own line). The numbers now stay together as one
  unit and wrap as a whole.

### Phase 8 — Documenting the Atari design direction

Documentation only; no code changed.

#### Changed
- `docs/DESIGN_SYSTEM.md` now describes the Atari direction: the rules
  (one hero detail per screen, physical not neon, no glow, never copy the
  trademarks), a palette table **generated from `design/tokens.css`** so it
  cannot drift from the code, the type choices, the three retro intensity
  levels, how each app's room wears the style, and where everything lives
  (`design/` is the source of truth; never edit the synced copies).
- `HOME_ARTISTIC_DIRECTION.md` gets an addendum that says which of its
  lines are superseded (sections 6, 7, 10, 11 and the per-app sections)
  and which stand. The original text is untouched; the four superseded
  sections carry a one-line note pointing at the addendum.
- The earlier "decided as final" notes (brass `#C99A3B`, system-font
  stack) are recorded as superseded, with the history kept. The code had
  already drifted from the brass value (it used `#e8a33d`).
- A "Not done yet" list: HomeSync's Android theme, a contrast polish pass,
  one stray typed-in color in HomeCloud's Settings page, favicon exports.

### Phase 9 — Android palette, contrast and application icons

Closes out the remaining items from the refresh.

#### Added
- **HomeSync Android** wears the same palette (`Color.kt`, the XML color
  resources, the launcher icon). Constants only: **not compiled here (no
  Android SDK)**, so it needs one build on a real machine.
- **Favicons and home-screen icons for every app**, generated from the icon
  set by `design/make-favicons.mjs` into `design/favicons/` and copied by
  `design/sync-assets.sh`. Four apps previously had no tab icon at all and
  HomeCloud had old placeholders. Links use `%BASE_URL%` so each app
  resolves its own icon behind the gateway (`/media/favicon.svg`, not the
  root's).
- `.error-banner.is-ok` / `.is-warn` variants in HomeCloud.

#### Fixed
- **Contrast.** Light-theme amber and teal measured 4.3 to 4.4:1 on the
  raised surface. Now `#834909` and `#235f5f`: at least 4.8:1 on all three
  light surfaces.
- **Android light-theme buttons** used near-black text on deep amber, only
  3.2:1 (2.8:1 after a straight palette swap). Now cream, 6.2:1.
- HomeCloud's teal and amber banners had their colors typed inline in the
  JSX, so they could not follow the theme. They now use the new classes.
  (The white behind the 2FA QR code stays literal on purpose, with a
  comment: QR scanners need plain white.)


## [1.1.5] — Continuous integration; Docker and Android build fixes; dependency updates

The first release with automated checks on GitHub. `.github/workflows/`
now runs the tests, a build of every frontend, a dependency audit, a full
Docker build and boot of the whole stack, and a build of the Android app,
none of which depend on this project's development machine having Docker
or the Android SDK. Running them for the first time found real problems
that nothing had caught before: no Docker image could build since the move
to npm workspaces, two services misbehaved when the stack actually started,
and the Android app's build file and database dependency were broken under
the toolchain [1.1.4] had upgraded to. All of that is fixed below. The
release also brings `README.md` and `docs/` back in line with the repo
(test counts, versions, statuses), and includes the Dependabot updates
merged since [1.1.4].

### Fixed
- **Test counts were out of date.** `README.md` and `docs/DEVELOPMENT.md`
  said 190 across seven suites (44 / 39 / 18 / 24 / 20 / 27 / 18);
  running every suite gives 207 across eight (45 / 41 / 18 / 24 / 20 /
  28 / 20, plus 11 in `apps/homenotes`, the Markdown-sanitizer tests,
  which neither listed). `docs/DEVELOPMENT.md` also said `apps/homevault`
  was the only frontend with automated tests, which stopped being true
  once HomeNotes got its own.
- **HomeSync Android's status still read "never built"** in
  `README.md`, `docs/ARCHITECTURE.md`, `docs/DEVELOPMENT.md` and
  `docs/ROADMAP.md`. Now says what [1.1.4] actually did: one real build
  attempt, one bug found and fixed, and the toolchain upgrades since
  still uncompiled.
- **`docs/SECURITY.md`** still introduced HomeVault as "a design
  document with no implementation yet", and still described the `qs`
  `overrides` pin that [1.1.4] removed. Both corrected, and the
  [1.1.4] Alpine/nginx bumps and Dependabot config are now recorded
  there.
- **`README.md` and `docs/ARCHITECTURE.md` called HomeVault "not yet
  security-reviewed"**, which undersold the two self-review passes in
  [1.1.0] and [1.1.3]. Now "self-reviewed twice, not independently
  reviewed" — the independent review is still the open item.
- **`docs/API.md` was missing `POST /api/admin/users/:id/reset-password`**,
  the admin-panel substitute for an email reset flow. Found by comparing
  the code's 114 route declarations against the doc.
- **`docs/ROADMAP.md`** pointed at "item 4 above" for permission
  enforcement, which isn't on that list (item 4 is the icon work), and
  still said "HomeVault: everything" was deferred. Both corrected.
- The root `package.json`'s `//test` comment listed five workspaces; the
  script actually runs all eight suites.

- **`apps/homesync-android/app/build.gradle.kts` did not compile under
  Kotlin 2.3.20**, the version [1.1.4] upgraded to. The `android {
  kotlinOptions { jvmTarget = "17" } }` block was deprecated for a long
  time and became a hard error in Kotlin 2.3 ("Using 'jvmTarget: String'
  is an error"), so Gradle failed while reading the build file itself,
  before any app code was touched. Found by the first run of
  `.github/workflows/android.yml`, which is exactly the compile-check the
  [1.1.4] entry said was missing. Replaced with the `kotlin {
  compilerOptions { jvmTarget.set(JvmTarget.JVM_17) } }` form. Not yet
  confirmed by a green run, and more errors may follow: nothing past this
  point in the build has been reached yet.

- **No Docker image could build, since the move to npm workspaces.**
  Found by the first run of `ci.yml`'s Docker job. Two problems, one
  behind the other. First, seven Dockerfiles did `COPY package.json
  package-lock.json ./` from their own folder, but the repo has one
  lockfile, at the root, so the build stopped with "package-lock.json:
  not found". Second, every backend depends on `@home/homecore-client`,
  a private package in `packages/` that isn't on npm, which a build
  limited to `apps/x-backend/` could never have installed, so fixing
  only the first would have failed at `npm ci` instead. All eleven Node
  services (six backends, five frontends) now build from the repository
  root (`build: { context: ., dockerfile: ... }` in `docker-compose.yml`)
  and install with `npm ci --workspace=<that service>`. The backends
  became two-stage builds: dependencies are installed with the compilers
  in a first stage, and only `node_modules`, the shared package and the
  service itself are copied into a plain `node:22-slim` for the final
  image (about 21 MB of installed files for HomeSync's backend, with no
  frontend libraries in it). A root `.dockerignore` keeps
  `node_modules`, every `.env`, runtime data and the docs out of the
  build context, so secrets can't end up in an image layer.
  Side effect: four frontends (`home`, `homemedia`, `homenotes`,
  `homevault`) used to run `npm install` with no lockfile, which
  contradicted the "locked dependency versions" line in
  `docs/SECURITY.md`; all eleven now use `npm ci`. Verified by repeating
  each Dockerfile's steps by hand (same `.dockerignore` exclusions, same
  `npm ci --workspace`, same file copies into a fresh runtime layout):
  all six backends boot and answer their health check, and all five
  frontends build. Not verified: the `docker build` itself, since Docker
  isn't available here, so the Docker job's next run is the real test.

- **HomeCloud's backend never became healthy in Docker.** Found by the
  Docker job's first run past the build. `docker-compose.yml` loads
  `homecore/.env` into that container (to share `HOMECORE_INTERNAL_SECRET`),
  and that file contains `PORT=4000` for HomeCore itself. The backend
  inherited it, listened on 4000, and failed its healthcheck, the gateway's
  route and its own Dockerfile, which all say 4500. Fixed with an explicit
  `PORT: "4500"` under `environment:`, which takes precedence over
  `env_file:`. Anyone following `docs/SETUP.md` would have hit the same
  thing, since the example file is copied as-is.
- **The gateway could crash on startup.** It waited only for `homecore`,
  but nginx resolves every upstream hostname once at startup and exits
  with "host not found in upstream" if one isn't running yet. Every other
  service waits for HomeCloud's backend, so the gateway started first and
  restarted in a loop until they appeared. It now waits for all six
  backends to be healthy and all five frontends to have started. This
  fixes the crash without fixing the design: a gateway that fails to start
  because one optional app is down contradicts the "graceful degradation"
  principle in `docs/ARCHITECTURE.md`, which is now `docs/ROADMAP.md`
  item 10.

- **HomeSync Android: annotation processing failed on Room 2.6.1.** Found
  by the second run of `.github/workflows/android.yml`, once the `jvmTarget`
  fix let the build get as far as resources, manifest and dependencies.
  `kspDebugKotlin` stopped with "unexpected jvm signature V", a known KSP2
  bug when an old Room processes `suspend` DAO methods that return nothing,
  which is exactly `SyncedMediaDao.insert`. The KSP maintainers' answer is
  to upgrade Room to 2.7.0 or later. `room-runtime`, `room-ktx` and
  `room-compiler` all moved from 2.6.1 to 2.8.5 (the current stable
  release), which supersedes the two Dependabot PRs that proposed the same
  bump for runtime and compiler separately, where merging either alone
  would have left the pair mismatched. The "fall back to KSP1" note that
  sat above these lines was removed, since it was a guess made before the
  failure was known. Not yet confirmed by a green run: the build has not
  yet compiled any of the app's own Kotlin sources, so more errors may
  follow.

### Changed
- **Dependency updates merged from Dependabot**, each one gated on the
  checks above. Android: Kotlin and the Compose compiler plugin 2.3.20 to
  2.4.20, KSP 2.3.10 to 2.3.12, Android Gradle Plugin 8.13.0 to 8.13.2,
  Gradle wrapper 8.13 to 8.14.5, Material Components 1.6.0 to 1.6.2,
  WorkManager 2.9.1 to 2.12.0, Retrofit 2.11.0 to 2.12.0, coroutines 1.8.1
  to 1.5.0, AndroidX test junit 1.2.1 to 1.3.0, Espresso 3.6.1 to 3.7.0.
  Docker: `alpine` 3.22 to 3.24 (backup), `nginx` 1.30 to 1.31 (the five
  frontends). npm: minor and patch bumps of `vite` (8.3.1), `dotenv`
  (18.0.4), `sharp` (0.35.5), `dompurify` (3.4.16), `marked` (18.0.14) and
  `jsdom` (30.1.1). Majors that can't be taken one at a time were closed
  and are now blocked in `.github/dependabot.yml` (see below).
- **`android.yml` installs Gradle 8.14.5**, up from 8.13, to match the
  wrapper in `apps/homesync-android/gradle/wrapper/gradle-wrapper.properties`
  that the Gradle bump above changed. The workflow installs Gradle
  separately, since the repo has no `gradlew` script, so the two have to be
  kept in step by hand. Checked by the workflow's next run.
- `.github/dependabot.yml` no longer offers minor or major updates of the
  Compose BOM, `androidx.navigation:*` or `androidx.lifecycle:*`. Found
  when the Compose BOM PR (2025.10.01 to 2026.09.00) failed `android.yml`
  with "requires Android Gradle plugin 9.1.0 or higher" and "compile
  against version 37 or later": the new BOM pulls in Navigation 2.10.2 and
  Lifecycle 2.11.0, and AGP 8.13, which the app is deliberately held on,
  caps at compileSdk 36. Patch updates still arrive. `androidx.core:core-ktx`
  is blocked only from 1.19.0 up (where it starts needing the same), so
  1.14 to 1.18.x are still offered. Added `docs/ROADMAP.md` item 11 for the
  AGP 9 migration that would lift all of this.

- `.github/dependabot.yml` groups the Kotlin, Compose-compiler and KSP
  plugins into one PR (`kotlin-toolchain`). Dependabot had opened them
  separately, and merging the Kotlin 2.4.20 PR on its own left the Compose
  plugin on 2.3.20, which `apps/homesync-android/build.gradle.kts` says
  must match Kotlin exactly. Not yet seen working: the next Kotlin bump
  should arrive as a single combined PR.

- **`gateway/Dockerfile` is pinned** to `nginx:1.31-alpine` (it was the
  floating tag `nginx:alpine`), matching the five frontends after their
  Dependabot bump. That closes the "found, not changed" note below. Checked
  by `ci.yml`'s Docker job on the next push, which builds it and sends every
  smoke-test request through it.

### Confirmed
After the fixes above, `ci.yml` (tests and frontend builds, dependency
audit, and the Docker build and smoke test) and `android.yml` (debug APK
and unit tests) all ran green on GitHub. That closes the "not yet verified"
notes in this entry: the Docker job builds every image and boots the whole
stack, and the smoke test passes through the gateway. The Android job
compiles the app and passes its unit tests. Still not verified: the app
running on a device, and a real browser session against the running stack.

### Added
- `.github/workflows/ci.yml`, three independent jobs on every push to
  `main` and every pull request. **Tests and frontend builds**: `npm
  ci`, every workspace's tests, and a production build of each
  frontend (the tests don't compile `.jsx`, so a broken import would
  otherwise pass). **Dependency audit**: `npm audit` failing only on high
  or critical, and kept as its own job so a newly published advisory
  can't make an unrelated PR's tests look red. **Docker build and smoke
  test**: builds all 13 images, boots the stack with `docker compose up
  --wait`, then goes through the gateway the way a browser would. It
  checks that every frontend is served, every backend answers its health
  check, a protected route returns 401 without a token, and a token from
  a fresh registration is accepted by HomeCloud's backend (which has no
  user database and has to ask HomeCore). This is the end-to-end boot
  `docs/ROADMAP.md` item 6 said had never been done.
- `.github/workflows/android.yml`: builds a debug APK and runs the
  Android unit tests, only when `apps/homesync-android` changes (or when
  started by hand from the Actions tab). Gradle is installed by the
  workflow directly because the repo has
  `gradle/wrapper/gradle-wrapper.properties` but not the `gradlew` script
  or wrapper jar. The APK is kept as a downloadable artifact for 14
  days. A green run proves the app compiles and its unit tests pass; it
  does not prove it runs on a device.
- A `github-actions` entry in `.github/dependabot.yml`, so the actions
  the workflows use get update PRs like everything else.
- `ignore` rules in `.github/dependabot.yml` for major bumps that can't
  be taken one PR at a time. Added after the first 24 PRs arrived. Node
  (11 PRs, one per Dockerfile, some to 25 and some to 26: Node 25 is an
  odd-numbered release that went end-of-life on 2026-06-01, and the mix
  would have left the services on different Node versions while CI and
  the docs say 22). `better-sqlite3` 13, already tried and reverted in
  [1.1.4]. Android Gradle Plugin 9 with Gradle 9, and Retrofit/OkHttp
  majors, which each need their sibling artifacts moved in the same
  change. Minor and patch updates of all of these still arrive normally.
- `docs/ROADMAP.md` items 7 (pin the gateway image) and 8 (triage
  Dependabot's first PRs).
- A "Continuous integration" section in `docs/DEVELOPMENT.md`.

Verified on the release commit's tree: `npm ci` on Node 22 is clean, all
207 tests pass (45 / 41 / 18 / 24 / 20 / 28 / 20 / 11 across the eight
suites), all 5 frontends build, and `npm audit` reports 0 vulnerabilities.
The CI workflows, including the Docker boot and the Android build, ran
green on GitHub before the dependency PRs above were merged. Not verified:
the Android app running on a device, a real browser session against the
running stack, `docs/API.md` beyond a rough automated comparison of route
names against the code, and the Gradle 8.14.5 change to `android.yml`
above until its first run.

## [1.1.4] — First real HomeSync Android build; full dependency audit

The roadmap's next two items after [1.1.3]: `apps/homesync-android`'s
actual first Gradle sync/build (never previously run against a real
Android toolchain), and a full outdated/deprecated dependency sweep
across the whole repo. Both surfaced real, fixable problems.

### Fixed
- **`apps/homesync-android` failed its first real build**: AAPT
  couldn't link `Theme.Material3.DayNight.NoActionBar`, the parent
  style `themes.xml` inherits from. That style ships in the classic
  Material Components library, not in Compose's
  `androidx.compose.material3:material3` — the only Material artifact
  the project declared. Static review never caught this since imports
  still resolved; it only surfaces once AAPT actually tries to link
  resources. Added `com.google.android.material:material:1.6.0`.
- **The Windows dev launcher (`scripts/dev-home-ui.ps1`) failed with
  `Environment variable <path> not defined`** for every service. Root
  cause: each service was launched as one long `cmd /k` command line
  (`cd /d "..." && set "K=V" && set "K=V" && ... && npm run dev`)
  built through PowerShell's own argument quoting, ending up with a
  dozen-plus embedded `"` characters. `cmd.exe` only reliably preserves
  quoting when the whole line has *exactly two* quote characters; past
  that it falls back to a crude "strip the first quote, strip the
  last quote" rule, which can sever a `set "KEY=VALUE"` from its value
  entirely. Rewrote to write each service's commands to its own temp
  `.bat` file and hand `cmd /k` just that one file path instead — a
  single, unambiguous quoted argument.
- **`services/backup/Dockerfile` was on Alpine 3.20**, which reached
  end-of-life on 2026-04-30 (confirmed against Alpine's own EOL
  schedule, not assumed) and receives no further security patches.
  Bumped to `alpine:3.22`.
- **Five frontend Dockerfiles (`apps/home`, `homecloud`, `homemedia`,
  `homenotes`, `homevault`) were pinned to `nginx:1.27-alpine`**,
  missing several CVE fixes already backported to the `1.30` stable
  line (buffer overflow and memory-disclosure fixes across
  `ngx_http_v3_module`, `ngx_http_proxy_v2_module`,
  `ngx_http_slice_module`, and others). Bumped to `nginx:1.30-alpine`.
- Removed the `qs` override in the root `package.json`. It was a
  workaround for an advisory in Express 4's own dependency tree (see
  [1.0.0]); Express 5 (below) resolves a patched `qs` on its own —
  confirmed via `npm ls qs` and `npm audit` (0 vulnerabilities) with
  the override removed, not assumed.

### Changed — dependency bumps, each verified before and after
- `express` `^4.19.2` → `^5.2.1`, `express-rate-limit` `^7.4.0` →
  `^8.7.0`, `helmet` `^7.1.0` → `^8.3.0`, `dotenv` `^16.4.5` → `^18.0.0`
  across every backend. Checked every route/middleware call site first
  for Express 5's known breaking patterns (wildcard routes, `app.del`,
  `req.param()`, custom rate-limit option names) — none present.
- `bcryptjs` `^2.4.3` → `^3.0.3` in `homecore` — auth-critical, so
  confirmed `hash`/`compare`'s async signature is unchanged before
  touching it (bcryptjs 3's breaking changes are ESM packaging and a
  `$2b$` hash-prefix default; `compare()` still verifies `$2a$` hashes
  fine).
- `marked` `^13.0.3` → `^18.0.13` in `homenotes` — already used the
  stable `.parse()` API with no custom renderer; all 11 markdown
  sanitization tests (including the malicious-payload ones) still
  pass.
- `react`/`react-dom` `^18.3.1` → `^19.3.0` across all 5 frontends —
  every entrypoint already used `createRoot`, with no `defaultProps`,
  `PropTypes`, string refs, or other legacy pattern anywhere in the
  codebase.
- Attempted `better-sqlite3` `^11.3.0` → `^13.0.3` to clear a
  `prebuild-install@7.1.3` deprecation warning (v13 bundles prebuilt
  binaries directly rather than fetching them at install time).
  **Reverted after finding a real regression**: a plain `npm install`
  against the *committed* lockfile (as opposed to one that regenerates
  it from scratch) reliably tried to compile from source instead of
  using the bundled binary, needing a C++ toolchain most Windows dev
  machines don't have. Reproduced 3/3 times against the exact
  unzip-then-`npm install` workflow before reverting. Left at
  `^11.4.0` — a cosmetic deprecation warning beats a build that
  doesn't complete.
- Android/Gradle stack in `apps/homesync-android`: AGP `8.5.2` →
  `8.13.0` (the last 8.x release — deliberately not 9.x, which bundles
  its own Kotlin support and conflicts with the separately-applied
  `org.jetbrains.kotlin.android` plugin here), Kotlin `1.9.24` →
  `2.3.20`, KSP → `2.3.10`, Gradle wrapper `8.7` → `8.13`, Compose BOM
  `2024.06.00` → `2025.10.01`, `compileSdk` `34` → `36` (`targetSdk`
  deliberately left at 34 — a runtime-behavior commitment worth its
  own deliberate pass, not a side effect of a dependency refresh).
  Kotlin 2.0+ moves the Compose compiler into its own Gradle plugin;
  added `org.jetbrains.kotlin.plugin.compose` and removed the now-dead
  `composeOptions { kotlinCompilerExtensionVersion }` block.

### Added
- `.github/dependabot.yml`: one `npm` entry at the workspace root
  (workspace-aware — pointing Dependabot at individual app folders
  instead is a documented way to get PRs that edit a `package.json`
  without updating the lockfile that actually governs the install),
  one `gradle` entry for `apps/homesync-android`, and two `docker`
  entries covering all 13 Dockerfiles, grouped by shared base image.

### Known limitation of this entry
- The Android/Gradle changes above are not compile-verified — this
  work was done from an environment with no Android SDK/AAPT
  toolchain available, unlike the AAPT fix above (which *was* diffed
  against the actual failing build output). Reasoned through against
  each tool's own release notes and compatibility tables, but that is
  not the same as watching a Gradle sync succeed.

Verified (JS/Node side only, per the limitation above): all 207 tests
pass, all 5 frontends build clean, `npm audit` reports 0
vulnerabilities, `npm outdated` is clean except the deliberately-kept
`better-sqlite3` `11.4.0`.

## [1.1.3] — HomeVault: a deeper, adversarial self-review pass

No independent security/cryptography reviewer is available for this
project (see `docs/SECURITY.md`'s HomeVault status callout — that
remains the honest, unchanged bottom line). This is a second pass at
`apps/homevault/src/crypto.js` and the actual unlock/setup/recovery/
settings flows that's different in kind from the one that shipped with
[1.1.0]: not "does the code match the design doc" but deliberately
trying to find a way to break it, the way a real reviewer would start.

### Fixed
- **A mistyped recovery-key character was silently dropped rather than
  flagged.** `parseRecoveryKey` stripped anything outside its base32
  alphabet before decoding, so a single transcription error just
  produced a different, wrong 32-byte key — which safely failed to
  unwrap the vault (AES-GCM's own authentication tag still caught it;
  this was never a confidentiality issue), but with a generic "doesn't
  match this vault" message and no indication where the typo was, in
  exactly the flow that exists because the primary path already failed.
  Fixed by giving the recovery key format a trailing checksum character
  (CRC-8, deliberately non-cryptographic — its only job is catching an
  accidental typo before wasting an unwrap attempt, not resisting a
  deliberate attacker, who could trivially recompute it). A mistyped
  character now fails immediately with a distinct "Recovery key has a
  typo" message. 2 new tests
  (`apps/homevault/test/crypto.test.js`): a single flipped character is
  rejected before any unwrap is attempted, and a correctly-transcribed
  key (checksum included) still round-trips.
- **Copying the recovery key to the clipboard had no auto-clear.**
  Bitwarden and 1Password both clear the clipboard a short while after
  copying a credential, specifically because clipboard managers,
  clipboard history, and cross-device clipboard sync can otherwise keep
  an indefinitely-live copy of a key that can never be reissued if it
  leaks. Added a 30-second auto-clear (write an empty string,
  unconditionally, rather than reading the clipboard back first to
  check — avoids needing clipboard-read permission for this) to both
  places the recovery key can be copied (`Setup.jsx`, initial creation;
  `Settings.jsx`, regeneration), with a "Copied — clears in 30s" label
  so it's not a silent behavior change.
- A code comment in `crypto.js` described the "wrong password" verifier
  check backwards — "encrypting it and comparing the result," which
  would actually be broken given AES-GCM's random per-encryption IVs
  (the same plaintext encrypts to different ciphertext every time). The
  actual code was always correct — decrypt the stored verifier with the
  freshly-derived key and compare plaintext, relying on AES-GCM's own
  authentication tag to reject a wrong key before the comparison even
  matters. Fixed the comment to describe what the code actually does.

### Investigated, confirmed no issue
- No `Math.random()` anywhere in HomeVault's security-critical path —
  every salt, key, and IV goes through `crypto.getRandomValues` /
  `crypto.subtle.generateKey`.
- IVs are never caller-suppliable and are freshly generated per call;
  confirmed by tracing the actual encrypt call sites in `ItemDetail.jsx`
  that a title and its item data get independent IVs even within the
  same item, not just by reading the `encryptBytes` implementation and
  assuming callers use it correctly.
- Salt and KDF parameters are correctly persisted per-vault and passed
  in from stored server data on every unlock attempt, never
  regenerated locally (which would have permanently locked people out
  of their own vault).
- Recovery-key rotation exists (`Settings.jsx`) and correctly
  invalidates the previously-issued recovery key; the recovery key
  itself is never sent to or stored on the server, confirmed by
  checking the actual `api.vault.create()`/`rewrap()` payloads, not
  just the code that generates it.
- **A nuance worth recording, not a new hole**: the master- and
  recovery-wrapping keys are imported non-extractable
  (`importAesKeyRaw`), but the vault key itself has to stay extractable
  (`generateVaultKey`) so it can be re-wrapped under a new password or
  a new recovery key. Since the vault key is the one that actually
  matters, the non-extractable choice on the wrapping keys provides
  less real protection than it might look like — it doesn't change the
  already-documented "Shared-origin XSS" exposure in `docs/SECURITY.md`
  at all. Recorded here for honesty, not treated as something to fix,
  since there's no way to make the vault key non-extractable without
  breaking password/recovery-key rotation entirely.

Verified: all 207 tests pass (was 205; +2 recovery-key checksum tests),
`apps/homevault` builds clean.

## [1.1.2] — Clearing the [1.1.1] security review's open items

Follow-up to [1.1.1]: fixes the `vite`/`esbuild` advisories that
review deliberately deferred, plus one more finding surfaced while
checking compatibility for that fix — an EOL base image affecting
every service, not just the frontends.

### Fixed
- **All four `vite`/`esbuild` dev-server advisories**
  ([GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99),
  [GHSA-4w7w-66w2-5vf9](https://github.com/advisories/GHSA-4w7w-66w2-5vf9),
  [GHSA-v6wh-96g9-6wx3](https://github.com/advisories/GHSA-v6wh-96g9-6wx3),
  [GHSA-fx2h-pf6j-xcff](https://github.com/advisories/GHSA-fx2h-pf6j-xcff))
  — `vite` bumped `^5.4.20` → `^8.3.0` and `@vitejs/plugin-react`
  `^4.3.1` → `^6.1.1` across all five frontends. `npm audit` goes from
  4 advisories (1 high, 3 moderate) to 0. Checked the vite 5→8 migration
  notes against every frontend's actual `vite.config.js` first — plain
  `react()` plugin, `server.port`/`proxy`/`base` only, nothing
  esbuild-specific or SSR-specific — so this landed with zero config
  changes needed, matching what Vite's own migration guide says to
  expect for a project shaped like this. Verified, not just built
  clean: each frontend's dev server was actually started and hit with
  a real request (confirmed React Fast Refresh injection and the JSX
  transform both still work), on top of all five production builds
  succeeding and the full test suite still passing.
- **Every Dockerfile in the repo (all 11 — every frontend and every
  backend) was pinned to `node:20-slim`.** Found as a side effect of
  checking Node-version compatibility for the `vite@8` upgrade above,
  not something this review went looking for — and confirmed against
  Node's own release schedule, not assumed: **Node.js 20 reached
  end-of-life on 2026-04-30** and has received no security patches
  since. Unlike the `vite` advisories above, this one is not dev-only —
  it's every service's actual production base image. Bumped to
  `node:22-slim` (Maintenance LTS, security support through
  2027-04-30) in all 11 Dockerfiles, and `docs/DEVELOPMENT.md`'s
  "Node.js 20+" prerequisite to "Node.js 22+" to match. Checked first
  that this doesn't trip a `better-sqlite3` requirement this project
  can't meet yet: confirmed directly (not by reading the registry's
  "latest" dist-tag, which is an unrelated, much newer 13.x line with
  its own newer floor) that the version this project's `^11.3.0` range
  actually resolves to, 11.4.0, declares no `engines` constraint at
  all.

### Known limitation of this entry
- The Dockerfile change above was made from an environment without
  Docker available, so `docker-compose build && docker-compose up`
  was never actually run against it. The change itself is low-risk
  (same Debian base as `node:20-slim`, same package manager, nothing
  else in any Dockerfile references a Node-20-specific detail) and was
  reasoned through carefully, but reasoning through a Docker change
  and watching it boot are different kinds of confidence — see
  `docs/ROADMAP.md`.

Verified: all 205 tests still pass, all 5 frontends build clean against
`vite@8`, `npm audit` reports 0 vulnerabilities (was 4).

## [1.1.1] — Security review pass

A self-review of the whole codebase (no independent audit available —
see `README.md`), done after the [1.1.0] release,
following the same "verify empirically, don't infer" discipline as
everywhere else in this project: every finding below was reproduced or
disproved directly, not assumed, before being written up or fixed.

### Fixed
- **Real, confirmed stored XSS in HomeNotes**
  (`apps/homenotes/src/pages/NoteEditor.jsx`): the Markdown preview
  rendered `marked.parse()` output straight into `dangerouslySetInnerHTML`
  with zero sanitization. Confirmed empirically that `marked` passes
  `<script>`, `onerror=`, and `javascript:` URIs straight through
  unescaped. Because every app sits behind the same gateway origin, a
  script injected via a note could read every app's token out of
  `localStorage` — HomeVault's included — a live, concrete instance of
  `docs/SECURITY.md`'s "Shared-origin XSS" threat, not just the
  abstract case it originally described. Fixed by extracting rendering
  into `renderMarkdownToSafeHtml()` (new file,
  `apps/homenotes/src/markdown.js`), piping `marked`'s output through
  `DOMPurify.sanitize()`. 11 new tests
  (`apps/homenotes/test/markdown.test.js`) cover real payloads
  (`<script>`, `<img onerror>`, `javascript:` hrefs, `<iframe>`,
  `<svg onload>`, `<style>`) plus legitimate-Markdown-still-works
  checks; confirmed the malicious-payload tests fail without the fix
  and pass with it (temporarily reverted, ran, restored — same
  discipline as the foreign-keys item below).
- **`docs/ARCHITECTURE.md` §5 incorrectly claimed the gateway's single
  origin gives every frontend a shared login**, via one common
  `homecloud_token` key in `localStorage`. Not what the code does, and
  never was: each frontend keeps its own key (`home_token`,
  `homecloud_token`, `homemedia_token`, `homenotes_token`,
  `homevault_token`) and logs in independently against HomeCore, with
  no session-sharing mechanism (no shared cookie, no cross-app token
  forwarding, no silent re-auth) anywhere in the codebase. Corrected;
  the doc now also explains what the single origin actually buys
  (simpler routing, one future TLS termination point) and the "shared
  attack surface" that's the real flip side of it.
- Explicit `algorithms: ["HS256"]` allow-list added to both
  `jwt.verify()` call sites (`homecore/src/middleware/authMiddleware.js`,
  `homecore/src/auth.js`'s `/2fa/verify`). **Investigated as a possible
  bug, then disproved**: confirmed directly against the pinned
  `jsonwebtoken@9.0.3` that a forged `alg: "none"` token is already
  rejected by default, and the classic RS256-signed-as-HS256 confusion
  attack has nothing to attach to here since this project only ever
  signs with one HMAC secret — no keypair exists anywhere for an
  attacker to redirect verification onto. Pinned the allow-list anyway
  as defense-in-depth against a future change, with a new regression
  test (`homecore/test/auth.test.js`) asserting a forged `alg:none`
  token is rejected.

### Added
- `foreign_keys = ON` pragma set explicitly in
  `apps/homecloud-backend/src/db.js` and
  `apps/homevault-backend/src/db.js`, plus real cascade-delete tests
  that didn't exist before
  (`apps/homecloud-backend/test/folders.test.js`,
  `apps/homecloud-backend/test/publicShare.test.js`,
  `apps/homevault-backend/test/vault.test.js`). **Investigated as a
  possible bug, then disproved**: the pinned `better-sqlite3` version
  already defaults foreign-key enforcement on, so `ON DELETE CASCADE`
  was never silently broken — set explicitly anyway as
  defense-in-depth against a future dependency change, not because
  anything was actually wrong.
- `docs/SECURITY.md`: documented the HomeNotes XSS finding and fix
  (Part A and the "Shared-origin XSS" threat-catalog row), a confirmed
  (not assumed) account of every backend's `CORS_ORIGIN` shipping unset
  (`*`) in `docker-compose.yml` today and why the practical risk is low
  given this ecosystem's Bearer-token-only auth, and a minor, low-severity
  note that `/api/auth/login` reveals whether a disabled account exists
  via a distinct error message (deliberate trade-off, left as-is).

### Investigated, confirmed no issue
- **Every `dangerouslySetInnerHTML`/raw-HTML-injection site outside
  HomeNotes** — re-confirmed via grep across every backend and
  frontend's `src/` tree that HomeNotes' (now-sanitized) site is the
  only one; no `.innerHTML` assignment, `eval()`, `new Function()`, or
  raw-HTML `res.send()` anywhere either.
- **IDOR / ownership checks** — spot-checked every route across
  HomeCloud, HomeMedia, HomeNotes, HomeSync, and HomeVault (HomeCloud's
  files/folders, HomeMedia's collections/library, HomeNotes'
  notes/noteFolders, HomeSync's devices/sync, HomeVault's items/vault)
  plus HomeCore's admin routes. Every route that touches one specific
  resource either scopes its query by `user_id` directly, or delegates
  the check transitively through another service's own
  token-scoped API (HomeMedia's `downloadFile(req.token, fileId)`,
  same "delegated auth" pattern `docs/ARCHITECTURE.md` already
  documents). HomeCore's admin routes intentionally act on any user —
  gated by `requireAuth, requireAdmin` on the whole router, not a bug.
- **Rate limiting coverage** — every brute-forceable HomeCore auth
  route (`register`, `login`, `2fa/verify`, `change-password`,
  `2fa/setup`, `2fa/confirm`, `2fa/disable`, `2fa/recovery-codes`) has
  `authLimiter`; HomeCloud's share-link route has its own
  `shareLimiter`. HomeVault's routes have none, correctly — nothing
  in `apps/homevault-backend` ever verifies a password server-side
  (see `docs/SECURITY.md`'s HomeVault architecture), so there's
  nothing there for a rate limiter to protect.
- **File upload handling** (`apps/homecloud-backend/src/files.js`) —
  confirmed empirically that `path.extname()` never returns a path
  separator even when fed a traversal-style filename, and every stored
  filename is a server-generated `crypto.randomUUID()`, never derived
  from user input; download/thumbnail routes only ever read
  `stored_name`/`thumbnail_name` off the DB row, never a client-supplied
  path. The user-supplied `original_name` is only ever used as
  `res.download()`'s suggested filename (a header value, not a path).
- **Error message information leakage** — every backend's fallback
  error handler logs the full error server-side but returns only
  `err.message` for errors deliberately thrown with a `.status` (safe,
  expected messages like "Destination folder not found") and a generic
  "Internal server error." for anything else; no stack traces or
  internal paths ever reach a client.

### Known, not fixed here
- `vite`/`esbuild`'s dev-server advisories have grown since [1.1.0]:
  `npm audit` now reports **four**, not one — including a new **high**-severity
  one ([GHSA-fx2h-pf6j-xcff](https://github.com/advisories/GHSA-fx2h-pf6j-xcff),
  a `server.fs.deny` bypass on Windows). All four are dev-server-only by
  their own descriptions, same as the original; fixing all of them
  still means the same `vite@8` breaking major upgrade already planned
  — not forced through here for the same reason as before (needs
  dedicated per-frontend dev/build verification time) — but the
  severity increase is worth moving up in priority. See
  `docs/SECURITY.md` and `docs/ROADMAP.md`.

Verified: all 205 tests pass (was 190; +11 HomeNotes markdown
sanitization, +1 JWT alg:none regression, +3 foreign-key cascade tests
across HomeCloud/HomeVault), all 5 frontends build clean.

## [1.1.0] — HomeVault v0

The first new application since the [1.0.0] handoff cleanup — a
client-side-encrypted password/secrets manager, per the build order
decided below. **v0 is built and tested; it has not had an independent
security review** — see `docs/SECURITY.md`'s v0 status callout before
storing anything real in it. This release also folds in a full pass
resolving every decision left open by the handoff cleanup, and adding
the two governing spec documents that were missing from the repo.

### Added — HomeVault v0
- `apps/homevault-backend` (port 4600) — stores only ciphertext and
  public KDF parameters; structurally cannot decrypt anything it holds.
  The first app with zero dependency on `apps/homecloud-backend`. 27
  tests.
- `apps/homevault` (port 5177) — vault creation with a one-time
  recovery-kit display, unlock, recovery (lost password → recovery key
  → set a new one), item list/create/edit/delete (login/note/card
  types), settings (change master password, regenerate recovery kit,
  delete vault). `src/crypto.js` — the actual envelope encryption
  (Argon2id via `hash-wasm`, AES-256-GCM via the Web Crypto API) — is
  framework-free specifically so it has its own 18 tests, run in
  complete isolation from any UI, the same way HomeSync's
  `pathPlanner.js` is tested apart from Android.
- Registered in HomeCore's application registry, the gateway, and
  `docker-compose.yml`, following the existing patterns exactly. Added
  to the Windows dev launcher (`scripts/dev-home-ui.ps1`) as a new
  optional checkbox.
- `docs/SECURITY.md`'s HomeVault section now states plainly what's been
  verified by automated test, what was followed exactly as designed,
  and what still needs human review — not just the original design.

### Added
- `LICENSE` — proprietary, all rights reserved. Deliberately the most
  restrictive default (easy to relax later, hard to undo the other way).
- The two governing spec documents (`HOME_MASTER_SPECIFICATION.md`,
  `HOME_ARTISTIC_DIRECTION.md`) to the repo root — previously cited by
  section number throughout the codebase but absent from the repository
  itself (flagged during the [1.0.0] cleanup). Cross-checked a sample of
  citations against them: the implementation matches the spec's intent
  everywhere checked, with one real, documented deviation — see
  `docs/ARCHITECTURE.md`'s note and the roadmap item on
  `/api/auth`/`/api/admin`/`/api/activity` not being nested under
  `/api/core` the way §10 suggests. Tightened `docs/SECURITY.md`'s
  permission-enforcement note with the precise citation (§28, layer 3).

### Fixed
- A moderate-severity `qs` advisory, pulled in transitively through
  every backend's `express`/`body-parser`, patched via an `overrides`
  pin rather than a breaking Express 5 upgrade — see root
  `package.json`'s comment. `npm audit`: 5 vulnerabilities → 1
  (moderate, dev-server-only — see below).
- A stale `TRANSITIONAL` comment reference in
  `apps/homecloud-backend/test/helpers/client.js`, and three stale
  pre-gateway comments in `theme.js` across `apps/home`,
  `apps/homemedia`, `apps/homenotes`, found while working nearby.

### Known, not fixed here
- `vite`/`esbuild`'s moderate dev-server advisory remains — fixing it
  needs `vite@8`, a breaking upgrade across all five frontends. Flagged
  in `docs/ROADMAP.md` and `docs/SECURITY.md` rather than forced through
  without dedicated testing time.

### Decided (see the linked doc for each; recorded so the reasoning isn't lost)
- Version: 1.1.0 for this release.
- TLS: private overlay network (Tailscale/WireGuard) is the supported
  path to remote access, not a public reverse-proxy cert — `SECURITY.md`.
- HomeVault stays on the shared origin, hardened with a strict CSP,
  rather than a separate origin — `SECURITY.md`.
- HomeBridge's background-trigger auth: a scoped service credential
  HomeCore mints, not per-app shared-secret endpoints — `ARCHITECTURE.md`.
- Permission enforcement: deferred until HomeVault actually needs it,
  not built speculatively ahead of a consumer — `SECURITY.md`.
- Shared secrets between services stay as a shared `.env` file; no
  secrets manager introduced at this scale — `ARCHITECTURE.md`.
- Build order: HomeVault → HomeTasks → HomeBridge → HomeMonitor →
  HomeAI — `ROADMAP.md`.
- HomeCloud's owner-only file sharing stays as-is until a feature
  forces a real multi-user ACL model — `ARCHITECTURE.md`.
- Account deletion stays disable-only, permanently — no hard delete
  flow planned — `ARCHITECTURE.md`.
- Home's per-app dashboard stat stays hardcoded per app rather than a
  generic manifest field, for now.
- Design: the `#C99A3B` accent color and the current placeholder
  sans-serif typeface are both final, not pending a future pick —
  `DESIGN_SYSTEM.md`.
- HomeSync: whole-file retry (not chunked/resumable upload) and
  WorkManager's built-in battery constraint (not a numeric threshold)
  are both final designs, not gaps — `ROADMAP.md`.
- The still-missing `HOME_MASTER_SPECIFICATION.md` /
  `HOME_ARTISTIC_DIRECTION.md` remain an open item, not resolved here —
  `ARCHITECTURE.md`.

## [1.0.0] — Handoff cleanup pass

A full audit pass with no new features: verified every claim in the docs
against the actual code and test suites, fixed what didn't match, and
replaced the documentation set with a smaller, current-state-only one.

### Fixed
- HomeCloud, HomeMedia, and HomeNotes' frontends now pass `basename` to
  `<BrowserRouter>`. Without it, refreshing the page, opening a bookmark,
  or following a direct link to anything other than the app's exact root
  path (e.g. `/cloud/settings`) silently redirected to Home instead of
  loading the intended page.
- HomeCloud's service worker now registers at a base-aware path instead
  of a hardcoded `/sw.js`, which the gateway routed to Home, not
  HomeCloud — the service worker never actually activated.
- The gateway's `/sync/` route now targets `homesync-backend`'s real port
  (`4300`); it previously omitted the port entirely, which would 502.
- Fixed a leftover `[homecloud]` log-line prefix in three places inside
  `homecore/` (a service that has not been called "homecloud" since it
  was split out).
- `apps/homecloud-backend/.env` and its local database directory were
  missing from `.gitignore` — a real secret or local file/folder database
  could have been committed by accident. Added, and added the
  `.env.example` this service was missing entirely.

### Changed
- Renamed the env var/const `HOMECLOUD_URL` / `HOMECLOUD_INTERNAL_URL`
  (misleadingly named — it points at HomeCore, not HomeCloud) to
  `HOMECORE_URL` / `HOMECORE_INTERNAL_URL` everywhere, and the matching
  `homecloudUrl` health-check field to `homecoreUrl`.
- Renamed the Docker volume `homecloud_data` (it actually held HomeCore's
  database — a naming leftover from before the two were split into
  separate services) to `homecore_data`. Renamed HomeCore's own database
  file from `homecloud.db` to `homecore.db` for the same reason.
- Removed three dependencies (`sharp`, `multer`, `yazl`) from
  `homecore/package.json` — leftover from before file storage moved to
  `apps/homecloud-backend`; nothing in HomeCore imports them anymore.
- Rewrote every source comment that narrated the HomeCore/HomeCloud
  split as it happened ("Phase N of MIGRATION_PLAN.md") into a plain,
  present-tense description of how the code works now. The file being
  cited no longer exists (see Removed) and the narration made the
  reason for a design choice harder to find, not easier.
- Corrected four `package.json` `description` fields that described a
  transitional state that's since been completed (e.g. `homecore`'s said
  it "currently runs both HomeCore and HomeCloud's file-storage API in
  one process," which stopped being true once they were split).

### Removed
- `scripts/migrate-legacy-homecloud-data.js` and its Dockerfile, and the
  `migrate-legacy-data` Compose service — a one-time tool for moving data
  out of the pre-split, single-process layout. Not needed for a new
  deployment.
- `MIGRATION.md`, `MIGRATION_PLAN.md`, `VERSIONING.md` — process
  narrative from the HomeCore/HomeCloud split and early repo setup, both
  now finished. Full detail is preserved in git history for anyone who
  needs it; the architectural facts that are still true today live in
  `docs/ARCHITECTURE.md` instead.
- Root `README.md` and `docs/` were rewritten from scratch — see below.

### Documentation
- Replaced the ~1,600-line root `README.md` with a standard project
  README: what this is, quick start, project layout, and links out.
- Replaced `docs/` (previously nine files including a stale index) with:
  `ARCHITECTURE.md`, `SECURITY.md`, `API.md`, `DEVELOPMENT.md`,
  `DEPLOYMENT.md`, `DESIGN_SYSTEM.md`, and `ROADMAP.md` — each describing
  current, verified state, not the process of getting here.
- Added root `CONTRIBUTING.md`.
- **No `LICENSE` file exists in this repository.** That's a decision for
  whoever owns the project going forward, not something to guess at; see
  `README.md`.

## Earlier history (condensed)

The full detail for everything below is in git history and each
commit's own message. This is an orientation summary, not a ledger.

- **[0.9.x]** HomeCore and HomeCloud split into two genuinely separate
  services, each with its own process, database, and container —
  HomeCore now owns only identity/sessions/permissions/the app registry/
  the shared event feed; HomeCloud's files/folders/sharing moved to its
  own `apps/homecloud-backend`. The backup service was generalized to
  cover every app's volume instead of one hardcoded one.
- **[0.4.0]–[0.6.0]** `packages/homecore-client` extracted (the
  token-verification logic HomeMedia, HomeSync, and HomeNotes'
  backends each used to duplicate).
- **[0.2.0]–[0.3.0]** The icon set (9 app icons + wordmark) and HomeSync
  Android's networking/local-database layer, both previously designed
  but not present in the repository, were built out and integrated.
- **[0.1.0]** First git commit. Docker Compose project name pinned
  (`name: home`) to stop volumes silently changing across re-extracted
  copies of the repo; `.gitignore` updated to match the actual tree.
- **Before [0.1.0]** HomeCloud built and stabilized first (accounts,
  auth, 2FA, quotas, trash, sharing, admin panel). HomeCore introduced
  next, initially embedded in HomeCloud's own process. HomeMedia and
  HomeSync's backends built as genuinely separate services from the
  start. The gateway was introduced, accidentally dropped for a period
  during parallel work on different apps, then restored — the incident
  that motivated `docs/ARCHITECTURE.md`'s Tier 0/1/2 layering rule.
  HomeNotes was added as a fourth Tier 1 app.
