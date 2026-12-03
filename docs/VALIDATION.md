# Validation

Outstanding review/device evidence and reproduction notes live here. Run fixtures
only against disposable data; never equate CI with independent or physical testing.

## Notes folder management

On 2026-12-03, Windows/Node 26 passed the HomeNotes backend tests (31), the
HomeNotes frontend tests (25) and the demo API tests (8). Two new backend tests
fail on the previous code: deleting a folder that holds a trashed note returned
500, and moving a folder beside a same-named sibling returned 200. They cover a
missing destination (404), a name clash at the destination or the top level (409),
and a restored note landing in no folder. The new demo API test covers the same
refusals: names, sibling clashes, subtree moves (400) and the force delete, with
its exact counts. The shared Edge journey `apps/homenotes/test-support/folders-journey.mjs`
moves, renames, deletes and checks Trash. It refuses a name clash and never offers
a subfolder as a destination. It passed in the demo gate and against real
Core/Cloud/Notes with disposable data (`apps/homenotes/test-support/save-browser.cjs`).
It allows only the two expected 409 console entries. The desktop folder page,
the Delete dialog and the 390px Move dialog were inspected by screenshot. Phone
access to folders followed in audit #12 (below).

## Sign-in entry points

On 2026-12-03, Windows/Node 26 passed the frontend tests and production builds of
all seven web frontends: HOME (8), Cloud (6), Media (11), Monitor (16), Notes (28),
Tasks (10) and Vault (34). The production Notes bundle links to `/register` and
`/settings`. In the Edge demo gate, a signed-out 390×844 browser opens each
sign-in page and checks that it fits. From Notes, Media, Tasks, Vault and Cloud it
follows "Create one in HOME" to HOME's "Create account" page. From Monitor, which
offers no sign-up link, it follows "Open HOME" to HOME's sign-in page. It also
checks that `cloud/#/register` forwards to HOME's form. With the old sign-in
pages, the gate fails at the first "Create one in HOME". The Notes and Monitor
sign-in pages were inspected at 390px. No real Core/HOME fixture ran: the links
are static, and the registration API is unchanged.

## HomeSync sign-in limit per phone

On 2026-12-03, Windows/Node 26 passed the HomeSync backend tests (24). The new
`apps/homesync-backend/test/authProxyVisitor.test.js` boots real, disposable
Core/Cloud/Sync with Core's sign-in limiter on, and calls HomeSync with
`X-Forwarded-For` as the gateway does. After ten wrong sign-ins from one phone,
the next is refused with 429 while another phone still gets 401. Code checks
behave the same. A phone that puts invented addresses before the one the gateway
appends is still limited. A sign-in's User-Agent becomes the session's device
name. With the old proxy every test fails: the second phone is refused at once.
Without only the User-Agent forwarding, only the device-name test fails. A
throwaway script against disposable Core confirmed the private-network limit in
[security](SECURITY.md): a device behind a private address that invents a new
address each time was never refused in 15 attempts. That applies to browser
sign-ins too and is unchanged here. No gateway, Docker stack or phone was run.

## Android sign-in entry point

On 2026-12-03 the Windows workstation had no JDK or Android SDK, so the debug
APK, the instrumentation-test APK and the JVM unit tests were built and run only
by the PR's Android CI job. The new `SignInGuidanceTest` covers HOME's sign-up
address built from the typed server address (default `http://`, trimming,
`https://`), refusal of blank or unusable addresses, and the message for each
status a sign-in can meet: 401, 403, 429, 5xx, redirects and 404. The
recorded API-34 emulator journeys now scroll to "Sign in" before tapping it, and
`BackupJourneyTest` checks that "Create one in HOME" can be reached. They were not
rerun: Android CI builds them but never starts an emulator. Still unvalidated:
the button opening a real browser, the layout with large text or in landscape,
and any physical phone.

## Missing notes and albums

On 2026-12-03, Windows/Node 26 passed the HomeNotes frontend tests (28) and the
HomeMedia frontend tests (11). New tests cover a 404 keeping its status and
`canRetry` for 404, 403, 5xx and network failures. The new Edge journeys
`apps/homenotes/test-support/missing-journey.mjs` and
`apps/homemedia/test-support/missing-journey.mjs` each open a missing item and
expect the not-found page, with no Retry. They then inject a 503 and a network
failure into the page's `fetch`, expect Retry, clear the fault and retry into the
real 404. They also inject a 403 and expect no Retry. Both passed in the demo
gate and against real Core/Cloud/Notes (`apps/homenotes/test-support/save-browser.cjs`)
and Core/Cloud/Media (`apps/homemedia/test-support/poster-browser.cjs`) with
disposable data. Only real 404 console entries are allowed. With the old source,
the demo gate fails at "Note not found", and the album journey alone fails at
"Album not found". Both 404 pages were inspected at 375px.

## Notes folders on phones

On 2026-12-03, Windows/Node 26 passed the HomeNotes frontend tests (27, including
new path-label and child-folder tests), the HomeNotes backend tests (31) and the
demo API tests (8). The new Edge journey `verifyPhoneFolders`
(`apps/homenotes/test-support/folders-journey.mjs`) runs at 390×844. It creates a
top-level folder and a subfolder from the page, starts a note in the subfolder,
checks that the editor shows "parent / child", finds the note again through the
folder lists, goes back up to All Notes, and deletes the folder through the
wrapped toolbar. It passed in the demo gate and against real Core/Cloud/Notes with
disposable data (`apps/homenotes/test-support/save-browser.cjs`). It allows only
the one expected 409 console entry. With the old Notes source, the demo gate fails
at the first **New folder**. The 375px All Notes and folder pages and the 800px
folder page, which still shows the sidebar, were inspected by screenshot. No
physical phone was used.

## Phone sign-out

On 2026-12-03, Windows/Node 26 built the demo and passed the frontend tests of
HomeVault (34), HomeNotes (21), HomeTasks (10), HomeMedia (10), HomeMonitor (16) and
HOME (8). At 390×844, the Edge demo gate requires exactly one visible Sign out on
HOME, Media, Notes, Tasks and Monitor Settings and on Vault's Unlock screen. It
then unlocks the test vault, signs out from Vault Settings, and signs in again to a
locked vault, with zero browser console errors. With only `apps/` reverted, the
same gate fails at HOME Settings. HOME's real-service fixture
(`apps/home/test-support/account-browser.cjs`) passed with disposable data. Media,
Vault and HOME phone screens were inspected by screenshot in the app's browser
pane. The Vault envelope reset after sign-out was reviewed in code only: the demo
has one account, so switching accounts in a tab was not exercised. No physical
phone was used.

## Cloud phone shell

On 2026-12-03, Windows/Node 26 built HomeCloud and passed its tests (6). The Edge
demo gate, at 390×844, requires Cloud's sidebar to be hidden and "Your files" to
start within 360px. It then follows the bottom bar to Settings, requires a
visible Sign out, and returns. At 1440px it requires the sidebar back and the
bottom bar hidden. The gate fails on the previous stylesheet ("Cloud hides its
sidebar on phones"). Two real-service Edge fixtures also passed with disposable
data. `apps/homecloud/test-support/folder-browser.cjs` covers folder upload,
retry, the settings link and the 390px fit. `apps/home/test-support/account-browser.cjs`
covers HOME accounts and the Cloud preferences heading. Phone and desktop layouts
were inspected by screenshot in the app's browser pane. No physical phone was used.

## Missing project and folder links

On 2026-12-03, Windows/Node 26 passed the HomeTasks (10) and HomeNotes (21)
frontend tests and seven demo API tests. The new demo API test requires 404 for
unknown projects (task list, create and move) and unknown note folders (note
list and create). It fails against the old demo API. The Edge demo gate opens
`tasks/#/projects/9999` and `notes/#/folders/9999` and requires the not-found
heading, no Add button and a working link back. It then reopens a real project
and requires zero browser console errors. A separate Edge probe deleted a demo
project and recorded only the "Getting started" and "All tasks" headings, with
no "Project not found" flash. The real Tasks and Notes backends are unchanged and
already return 404 for these IDs. No real-service browser fixture ran for this
frontend change.

## Vault copy feedback

On 2026-12-03, Windows/Node 26 passed 34 HomeVault tests (`npm test --workspace=apps/homevault`).
Six new `clipboard.test.js` cases use a fake clipboard and timer queue. They
cover success with a 30-second clear, a second copy restarting the window, a
rejected write, a missing Clipboard API, empty fields, and a rejected clear. The
Edge demo gate (`DEMO_BROWSER_CHANNEL=msedge npm run test:demo:browser`) copies a
real encrypted login's password and username. It replaces `writeText` with an
in-page recorder, so the machine clipboard is never used. The gate then requires
the success message, the exact copied value, and the blocked-copy message. The
recovery-key failure banner and the themed note fields were checked by
screenshot in the app's browser pane. No physical clipboard manager or
cross-device sync was observed clearing; the clear stays best effort.

## Narrow-screen app shells

On 2026-12-03, Windows/Node 26 with Edge ran `npm run build:demo` and
`DEMO_BROWSER_CHANNEL=msedge npm run test:demo:browser`. The gate now loads 16
routes across HOME, Cloud, Media, Notes, Tasks, Monitor and Vault at 390×844 and
requires `scrollWidth <= innerWidth + 1`. With the old stylesheets it failed at
`cloud/#/settings`; with `minmax(0, 1fr)` shells it passed. Before the fix, a probe
measured Cloud at 690px and Notes at 1040px. This is a desktop-mode Playwright
check of the demo build. Phone emulation and physical phones were inspected only
by screenshot in the app's browser pane.

## HomeSync constraint diagnostics

Eight JVM tests in `ConstraintDiagnosticsTest` cover the following: unmet Wi-Fi,
metered, offline, charging and battery-low requirements; requirements the stored
request does not set; the generic fallback when there is no device evidence;
background-restriction and Battery Saver notices; WorkManager stop reasons; the
earliest periodic window; and a diagnostic that appears only while work is
enqueued. [Android CI](https://github.com/Upsylon3/home/actions/runs/46962605749) passed `assembleDebug`, `testDebugUnitTest` and `assembleDebugAndroidTest`.
The requirements come from `WorkInfo.constraints` and the device state from
ConnectivityManager, BatteryManager, PowerManager and ActivityManager. No
emulator or physical-phone run of this slice is claimed. Whether each live signal
agrees with JobScheduler's own decision on real devices is still open. That
includes vendor battery managers and Doze.

## HomeSync backup run history

On 2026-11-18, a disposable x86_64 Android 14 emulator installed the app APK
from [Android CI](https://github.com/Upsylon3/home/actions/runs/44363295519)
with the normal Android test-device install command. Four instrumentation tests
passed against isolated Core, Cloud and Sync services. The end-to-end journey
recorded manual and automatic work, including a zero-upload automatic run.
The edited-upload retry stayed under one run entry. Both backup versions kept
their expected bytes and SHA-256 values. After an Android force-stop and cold
launch, the timeline still displayed both manual and automatic outcomes.

The Room tests opened seeded v1 and v2 ledgers through the production migration
chain. The history DAO test verified reopening, account separation, retry
continuation, a new iteration for a reused periodic work ID, cancellation and
retention. Four Node 26 SQLite checks verified the generated schema contracts,
v3 media-ledger preservation and rollback. Physical-phone behavior and
same-certificate application replacement remain open for this APK.

## HomeSync edited backups

On 2026-11-18, a disposable x86_64 AOSP API-34 emulator on Windows ran three
instrumentation tests using app and test APKs from
[Android CI](https://github.com/Upsylon3/home/actions/runs/44356448043).
The backup journey exercised real isolated HomeCore, HomeCloud and HomeSync
over a loopback fixture. After the first constrained backup, an unchanged
run had zero candidates. The fixture rewrote the same MediaStore URI and
returned one HTTP 503 for its edited upload. WorkManager retried, recorded
one edited upload and skipped the next unchanged run. The fixture verified
both stored byte sequences, both SHA-256 records and one registered device.

Room opened seeded v1 and v2 databases through the production migrations.
The tests verified retained legacy rows, scoped hashes and timestamps, and
guarded revision updates by destination and hash. Three Node 26 SQLite tests
matched the v2/v3 schema contracts and checked transaction rollback. The
JVM suite also verified that a same-length byte change during an upload
fails the streamed hash check. The 18 HomeSync backend tests passed locally
on Windows with the committed npm lockfile.

Physical-device behavior and battery measurements remain open.
The API-34 fixture exercised MediaStore revision-based skipping. Older Android
versions use the streaming hash fallback.

## Android destination ledger migration

Room v2 preserves legacy rows with an unknown destination and scopes new rows by
canonical server URL plus Core account ID. Existing sessions verify identity
through the compatible Sync-to-Core `/api/homesync/auth/me` proxy; no JWT claims
are decoded as account authority. Legacy rows never suppress scoped backups.

Windows/JDK 21/Gradle 9.3.1 executed `assembleDebug`, `testDebugUnitTest` and
`assembleDebugAndroidTest` successfully. Android CI also compiles the runtime
fixture and runs the JVM suite. Two Node 26 SQLite tests execute the production
migration statements, compare the resulting columns/defaults/index with Room's
generated v2 contract, preserve every seeded v1 field/ID, check server/account
uniqueness, and roll back an injected migration failure. CI runs these checks
after generating the schema and rejects uncommitted schema drift.

After integrating the merged live-feedback slice, all 25 JVM tests, both APK
builds and both SQLite migration checks passed again locally; the generated
Room schema remained unchanged. Destination-scoped DAO reads/writes and retained
legacy-history notices remain intact. This adds no runtime migration execution.

~~~sh
cd apps/homesync-android
gradle --no-daemon --console=plain :app:assembleDebug :app:testDebugUnitTest :app:assembleDebugAndroidTest
node --test test/destination-migration.test.mjs
adb -s DISPOSABLE_SERIAL shell am instrument -w -e homeFixture disposable -e class com.homeecosystems.homesync.DestinationLedgerMigrationTest com.homeecosystems.homesync.test/androidx.test.runner.AndroidJUnitRunner
~~~

On 2026-11-18, the app and instrumentation APKs from
[Android CI](https://github.com/Upsylon3/home/actions/runs/44352658539) ran on a
disposable x86_64 AOSP API-34 emulator using Windows Hypervisor Platform.
`DestinationLedgerMigrationTest` passed (one test). Room opened the seeded v1
database, ran the production migration, validated the generated v2 schema and
preserved the legacy row and its ID. The DAO isolated totals and deduplication
by server and account, and replacing a scoped record preserved the other rows.
The earlier software-only AVD had stayed ADB-offline. The accelerated image
reported an uppercase SDK model label, which the fixture now accepts.

Physical-device and multi-server-worker validation remain open, along with
device, profile, settings and job isolation. Preserve a pre-upgrade offline
database copy for rollback.

## Android credential isolation

The [Android CI run](https://github.com/Upsylon3/home/actions/runs/43057804190)
passed `:app:assembleDebug :app:testDebugUnitTest` on Java 17, Gradle 9.3.1 and
the declared API-37 SDK. Unit-test Kotlin compilation and the test task executed;
the debug APK artifact was uploaded. Five new JVM tests use real loopback HTTP
listeners to check retained-client server switching, same-server renewal/logout,
empty-token login, wrong-origin/port/path refusal, redirect header/body isolation
and redacted session descriptions. They do not use Android framework mocks or
an emulator. Existing SyncLogic/MediaAccess JVM tests remain in the same task.

This proof does not validate physical phones, running-worker server switches,
profile/Room migrations or multiple destinations. No application-ID, persisted
preference-key or database-schema change is made. The local Windows Gradle
distribution download was too slow and was cancelled after CI supplied the
required APK/JVM proof; no local Android build is claimed.

## Media derivative source checks

The regression fixture reproduced HTTP 200 for a warm thumbnail after permanent
Cloud deletion. Windows/Node 26.13.0 now passes all 30 Media backend test entries
(28 behavioral tests plus two helper-file discovery entries). Real isolated
Core/Cloud/Media tests verify thumbnail/EXIF priming, source deletion and 404s;
injected Cloud 401/403/500/network failures prove fail-closed status handling,
HEAD-only checks, private/no-store responses and recovery with the cache intact.
No decoder, database migration or production deployment is part of this fix.

## Android live backup feedback

Windows/JBR 21 with the repository's exact Gradle 9.3.1 passed `assembleDebug`,
`testDebugUnitTest` and `assembleDebugAndroidTest`. Five new JVM tests cover
queued-vs-running truth, retry attempts, periodic scheduling, per-file outcomes,
permission failure/cancellation and older work without recorded counters.
The existing backup/picker instrumentation sources add queued/completed UI and
terminal-count assertions; building the test APK does not execute those tests.
No emulator/physical-device execution of this new feedback slice is claimed.
This feedback slice was built while the available emulator was ADB-offline.
[Room upgrade proof](#android-destination-ledger-migration) was later executed in
a separate fixture. [Backup run history](#homesync-backup-run-history) now has
its own runtime evidence. [Constraint diagnostics](#homesync-constraint-diagnostics)
have JVM/APK proof; destination-bound jobs remain roadmap work.

## Cloud folder uploads

Six dependency-free queue tests pass for path validation, directory-reader
batches, shared folder creation, ASCII NOCASE matching, session changes, bounded
concurrency, cancellation and failed-file retry. The production Cloud build and
all seven demo builds pass. The Edge real-Core/Cloud fixture
`node apps/homecloud/test-support/folder-browser.cjs` uses disposable databases,
selects an actual nested directory, holds three transfers to prove the bound,
injects a 503 and retries only that file, verifies exact downloaded bytes and
existing-folder reuse, switches tabs, rejects navigation and checks 390px layout.
The demo browser gate also checks directory selection/hierarchy/exact bytes with
and without service-worker support. These are browser/loopback fixtures, not a
production deployment or interruption/resume guarantee.
## Personal Notes templates

Windows/Node 26.13.0 passed 27 Notes backend tests using real disposable
Core/Cloud/Notes, 21 Notes frontend tests, six demo API tests and the production
Notes build. The real-service Edge journey covers immediate-edit snapshot
creation, title/Markdown/tag copying, list persistence and failure/retry,
independent editing, template removal with source/generated notes retained and
390px layout. The same template journey runs in the seven-app demo browser gate.
Backend cases additionally prove owner isolation, case-insensitive name conflicts,
the 100-template cap, trashed-source refusal and exclusion of actual Cloud
attachments/folders/favorites/versions.

~~~sh
npm test --workspace=apps/homenotes-backend
npm test --workspace=apps/homenotes
npm run build --workspace=apps/homenotes
DEMO_BROWSER_CHANNEL=msedge node apps/homenotes/test-support/save-browser.cjs
npm run build:demo
DEMO_BROWSER_CHANNEL=msedge npm run test:demo:browser
~~~

Use PowerShell's `$env:DEMO_BROWSER_CHANNEL='msedge'` on Windows. The additive
`note_templates` table is included in Notes database backups; old binaries ignore
it on downgrade. No real accounts or installations are used by these fixtures.

## Sibling session renewal

Before the fix, all four new delayed-401 fixtures reproduced a replacement login
being cleared in Media, Tasks, Monitor and Vault. Sixteen focused API regressions
now pass: stale/current 401s, preserved 403s, original captured authorization,
expiry events and Media's image/XHR request paths. They use disposable token
strings and controlled responses, not real accounts. Core remains the authority;
Vault cryptography and unlock behavior are unchanged by these response guards.

## Notes save safety

On 2026-11-11, the pre-fix demo reproduced lost text: type a title and immediately
select All Notes; reopening returned `Untitled`. Windows/Node 26.13.0 now passes
21 Notes tests, the production Notes build and the real-Core/Cloud/Notes Edge
browser fixture. Browser proof covers immediate navigation/save, failed-save
retention/retry, Back/keep-editing, deliberate queued-edit discard, sign-out
cancellation, failed-load retry and the beforeunload guard. The same editor
journey runs within the demo's browser regression with the hash router. Queue
tests prove serialized in-flight edits, newer-field precedence, merged text/tags
on retry and discard/unmount cancellation. The real-browser fixture injects only
the requested failures; normal saves use the real temporary Notes database.

~~~sh
npm test --workspace=apps/homenotes
npm run build --workspace=apps/homenotes
DEMO_BROWSER_CHANNEL=msedge node apps/homenotes/test-support/save-browser.cjs
~~~

Use PowerShell's `$env:DEMO_BROWSER_CHANNEL='msedge'` on Windows, or an installed
`chrome` channel elsewhere. Demo regression uses `npm run build:demo` followed
by `npm run test:demo:browser`. Drafts are memory-only: this proof does not claim
offline/crash recovery, multi-tab conflict resolution or mobile OS close prompts.

## Unified HOME accounts

On 2026-11-11, Node 26.13.0 on Windows passed the 29 Core auth/admin/route-alias
tests and eight HOME API regressions. The production HOME build passed. The
disposable real-Core browser fixture passed in headless Microsoft Edge: wrong
password/TOTP retry, password token renewal and old-token refusal, enrollment,
recovery rotation and one-use codes, disable 2FA, quota reset, role changes,
disable/re-enable, member admin denial, revoked-session logout and 390px layout.
The expanded journey also passes masked administrator password reset/session
revocation, emergency 2FA reset and last-admin protection. Production Cloud builds
and legacy settings/admin bookmarks pass navigation to HOME, retained storage
activity and unavailable/retry checks. All seven demo builds and the Edge demo
journey pass, including both Cloud-to-HOME hash-router account links.
The follow-up navigation pass also exercises Media/Notes/Tasks/Monitor settings
links to HOME in the demo, with 54 available frontend tests and all seven
production builds passing on the combined revision.
Cloud was unavailable during this fixture; account controls remained usable with
unknown storage usage. This does not establish real deployment/device readiness.

Reproduce after building HOME with Node 26 and an installed Playwright browser:

~~~sh
node --test homecore/test/auth.test.js homecore/test/admin.test.js homecore/test/routeAliases.test.js
npm test --workspace=apps/home
npm run build --workspace=apps/home
npm run build --workspace=apps/homecloud
DEMO_BROWSER_CHANNEL=msedge node apps/home/test-support/account-browser.cjs
~~~

Use `chrome` on CI/Linux or another installed supported channel. In PowerShell,
set `$env:DEMO_BROWSER_CHANNEL='msedge'` before the fixture. The fixture creates
only temporary accounts/databases and closes them on completion. Optional
`HOME_ACCOUNT_SCREENSHOT` writes a screenshot containing test data only.
Cloud authentication/API aliases remain; its legacy settings/admin routes now
retain storage-specific views and link to HOME. Local development uses the
separate HOME Vite server at `http://localhost:5174/settings` (sign in there if
needed); production shares the gateway origin and existing session. Rollback is
frontend-only: restore the previous Cloud UI with the same unchanged Core APIs.

## Multi-server pairing

The experimental opt-in has automated two-owner transcript approval, invitation
binding/race/reuse, partial activation, durable request/response replay and
semantic retry checks. Tests cover local reauthentication/2FA/role refusal,
credential type separation, capacity/expiry/clock rollback, generation suspension,
revocation during a remote request and durable notification retries after outages.
Malformed/duplicate JSON and changed issuer/audience/type/operation/generation
cannot authorize a peer. An older Core snapshot cannot restore external revoked
pin records. Existing local accounts and JWT sessions retain their behavior.
The committed [public v1 wire vector](../homecore/test/fixtures/peer-v1.json)
fixes exact offer, acceptance, transcript and status request/response bytes;
disposable signing keys were discarded and are not included.

Two real isolated Core processes complete the protocol over TLS with a disposable
CA, then check live status and revocation. Transport tests exercise certificate
hostname/trust failure, fixed routes, DNS pinning/connected-address mismatch,
private/mapped/reserved answers, mixed A/AAAA responses, redirects, oversized or
stalled responses, deadlines and capacity. The harness injects loopback DNS and
a fixture CA through test constructors. Runtime configuration has no private-IP,
TLS-verification or proxy bypass. These tests do not establish real public DNS,
router reachability, WAN outages or physical recovery.

Before enabling foreign account/resource access, obtain an independent protocol
and implementation security review, validate two separate public-HTTPS HOME
installations, and exercise key/origin rotation plus source and managed-runtime
restore/import/clone gates. Whole-state rollback still requires operator-enforced
recovery or independent non-rollback state. Windows authority ACL protection
remains an operator prerequisite. No guest account/resource access is implemented,
and no independent review or real installation drill is claimed here.

## Backup exports

The mounted-storage exporter has disposable tests for archive byte preservation,
SQLite restore checks, corrupted/truncated streams, failed writes/readback,
tampered inventories, unsafe paths and earlier-export preservation. Container
fixtures export all eight real-service archives and check owner-readable output
from a packaged installation with networking disabled. Launcher tests cover
Windows and Unix arguments, path boundaries and failure exits.

These checks use local disposable filesystems. Actual NAS/removable-drive mounts,
Windows/macOS Docker file-sharing permissions, network disconnects, full external
disks, filesystem durability and recovery on another physical machine remain
unvalidated. An existing destination path is not proof that the intended share
is still mounted or physically separate. Before relying on an export, verify
the real destination and rehearse a disposable restore with the offline credential
maintenance in [deployment](DEPLOYMENT.md#backups). Configuration backup remains
a separate requirement.

Coordinated snapshots add disposable complete-set/SQLite/Cloud restore tests,
source-mutation and interrupted-write rejection, marker/readiness/container
identity checks, and launcher failure recovery. Linux Docker fixtures exercise
the actual host barrier, restore all eight databases and compare related Core,
Notes and Cloud fixture data, while keeping a previously stopped service stopped.
These tests do not establish power-loss recovery, physical Windows/macOS Docker
behavior, real NAS/disconnect durability or recovery on another physical machine.

## Vault review

**Independent review remains open. Do not store real secrets yet.** Automated
tests and the implementation author's self-review cannot supply this approval.
Record the exact checkout SHA, clean/dirty status, lockfile and built-asset hashes,
Node/npm/OS/browser versions and scope with the report. Later changes need a
reviewed delta; approval of one commit is not approval of every build.

The current format, threat model and reset controls are in [SECURITY.md](SECURITY.md).
The earlier post-unlock rewrap defect was fixed by keeping unwrapped vault keys
extractable, matching generated keys; wrapping-key imports remain non-extractable.
This enables rewrap without changing existing ciphertext, but is not secure erasure
or protection from a compromised unlocked client. Review that choice explicitly.

### Scope and source map

Follow the complete browser-to-storage flow, including sibling-app origin risk.
Links resolve within the pinned checkout; inspect source rather than comments
when they disagree.

| Boundary | Entry points | Inspect |
|---|---|---|
| Cryptographic format | [crypto.js](../apps/homevault/src/crypto.js) | Argon2id/WASM, randomness, AES-GCM, encodings, recovery checksum, key import/export, verifier |
| Setup and unlock | [Login](../apps/homevault/src/pages/Login.jsx), [Setup](../apps/homevault/src/pages/Setup.jsx), [Unlock](../apps/homevault/src/pages/Unlock.jsx), [HOME links](../apps/homevault/src/accountNavigation.js) | Password/recovery inputs, independent wrapping paths, verifier checks, recovery-kit acknowledgment, sign-out from the locked and create screens, the signed-out page's static "Create one in HOME" link (no token or account data in the URL) |
| Recovery and rotation | [Recover](../apps/homevault/src/pages/Recover.jsx), [Settings](../apps/homevault/src/pages/Settings.jsx) | Recover then set password, password rewrap, recovery regeneration, clipboard/download, deletion language |
| Unlocked lifetime | [vaultContext](../apps/homevault/src/vaultContext.jsx), [App](../apps/homevault/src/App.jsx), [Layout](../apps/homevault/src/components/Layout.jsx) | Five-minute idle lock, explicit lock, session expiry, sign-out/account switching, async operations and unmounts |
| Item data/DOM | [ItemDetail](../apps/homevault/src/pages/ItemDetail.jsx), [Vault/Trash](../apps/homevault/src/pages/Vault.jsx), [API](../apps/homevault/src/api.js), [session adapter](../apps/homevault/src/session.js), [clipboard](../apps/homevault/src/clipboard.js) | Separate encrypted titles/data, plaintext field lifetime, error paths, clipboard writes and timed clearing, metadata, shared login |
| Server ownership/storage | [app](../apps/homevault-backend/src/app.js), [vault](../apps/homevault-backend/src/vault.js), [items](../apps/homevault-backend/src/items.js), [db](../apps/homevault-backend/src/db.js) | Current authenticated owner, ciphertext CRUD, envelope replacement, Trash/restore/purge, cascade and additive migration |
| Administrator reset | [admin routes](../apps/homevault-backend/src/admin.js), [Home controls](../apps/home/src/components/VaultResetControls.jsx), [Vault reset controls](SECURITY.md#administrator-vault-reset) | Live Core verification, generation guard, confirmation, transactional local audit, retained-copy limits |
| Identity | [shared verifier](../packages/homecore-client/src/verify.js), [middleware](../packages/homecore-client/src/middleware.js), [Core auth](../homecore/src/auth.js), [Core auth middleware](../homecore/src/middleware/authMiddleware.js) | HS256/2FA/session epoch, current role/disable, five-second backend identity cache, retryable verification failure |
| Shared origin | [gateway](../gateway/nginx.conf), [Vault nginx](../apps/homevault/nginx.conf), [Notes sanitization](../apps/homenotes/src/markdown.js), [shared session](../design/session.js) | CSP and Vault-only WASM exception, all sibling script/rendering paths, token access, same-origin exfiltration paths |
| Build/deployment/backup | [lockfile](../package-lock.json), [Vault Dockerfiles](../apps/homevault/Dockerfile), [backend image](../apps/homevault-backend/Dockerfile), [Compose](../docker-compose.yml), [backup snapshotter](../services/backup/snapshot.py), [deployment](DEPLOYMENT.md) | Locked dependencies, delivered JS/WASM, transport, private ports, database copies, restore semantics and external keys |

HomeBridge's [source allowlist](../services/homebridge/src/app.js) excludes
HomeVault. Its automation capabilities permit only Monitor reads and Tasks
create-once, not Vault access. HomeAI/Vault integration is explicitly forbidden.
These restrictions do not establish general caller-app identity for browser JWTs.

### Observations requiring independent disposition

These are scoped observations/questions, not an independent finding severity
or acceptance decision. Reviewer must decide what blocks real use.

| Area | Current behavior / question |
|---|---|
| Record/field binding and replay | GCM rejects wrong keys/modified bytes, but no AAD binds ciphertext to vault/item/field/type/version. Test valid same-vault ciphertext substitution, whole-record replay and rollback; existing bit-flip tests do not establish contextual integrity. |
| Rewrap versus revocation | Password change and kit regeneration leave the vault key unchanged. Old password/kit plus an old envelope can expose the same key, including for later items. Regeneration rejects the old kit against the **current** envelope only. A compromised data key is not revoked; data-key rotation is not implemented. |
| Recovery/parser limits | Check exact decoded key/IV/salt lengths, checksum behavior, normalization, malformed base64/JSON, finite/integer KDF limits and resource-exhaustion behavior. Backend shape checks are not complete format validation. |
| Key/plaintext lifetime | Probe lock/idle timer, tab visibility, refresh, sign-out, account switching, expiry while decrypting/saving, async completion after lock, React state and browser history/caches. Item and recovery-key copies share one best-effort 30-second clear: it writes an empty string without reading the clipboard back, each copy restarts the window, and closing the tab cancels it. Review that it cannot outlive the vault session in an unexpected way. Since 2026-12-03, every sign-out path (sidebar, Settings, Unlock, Setup) and session expiry also forget the vault envelope, and sign-out unmounts the key provider. Confirm that no key, envelope or idle timer survives an account switch in one tab. |
| Entire shared origin | Inventory all sibling HTML/Markdown/URL sinks, CSP/WASM exceptions, same-origin script trust and fetch targets. `connect-src 'self'` does not prevent a malicious allowed script writing secrets to same-origin services. Scoped application keys do not sandbox scripts holding the shared browser session. |
| Ownership and identity | Try foreign item/vault IDs, stale epochs/disabled users, admin impersonation and all Trash endpoints. Backend verification can cache success five seconds. Core account unlock and Vault master unlock are separate controls. |
| Recovery/deletion/backup UX | Verify loss before recovery-kit acknowledgment, copies/downloads, old kits/envelopes and restore. Whole-vault deletion includes Trash but is not secure erasure of SQLite pages, backups, exports or already-unlocked copies. Review the administrator reset in [Vault reset controls](SECURITY.md#administrator-vault-reset): live Core authority, explicit confirmation, exact vault generation and local audit; it does not revoke unlocked copies. |
| Errors and failure atomicity | Inspect response/log/DOM leakage, partial setup/rewrap/regeneration, corrupt envelopes/items, racing updates, network response loss and unsupported browsers. Assess which corruptions need repair/versioning rather than silent overwrite. |
| Supply chain and deployment | Review actual bundled hash-wasm/Web Crypto use and locked dependencies, build provenance, production CSP and transport. Loopback browser success is not LAN confidentiality, minimum-device performance or penetration testing. |

### Reproduce safely

Use a disposable checkout and only fabricated accounts/items. Do not copy a
real `.env`, database, recovery kit, master password or installation. Use Node
26 and the committed lockfile per [development](../CONTRIBUTING.md#development).

```sh
node --version
git rev-parse HEAD
git status --short
npm ci
npm run test --workspace=apps/homevault
npm run test --workspace=apps/homevault-backend
npm run test --workspace=packages/homecore-client
npm run test --workspace=apps/homenotes
npm run build --workspace=apps/homevault
node apps/homevault/test-support/review-fixture.cjs
```

The fixture prints an ephemeral `http://127.0.0.1:<port>/vault/` URL. Its only
pre-created test account is `vault_reviewer` / `DisposableAccount123!`. It uses
real Core and Vault APIs with fresh temporary databases, never `.env` or an
installed data directory. It binds only loopback, applies the repository's
Vault CSP to built assets and has no TLS. **Core rate limiting is disabled by
the test helper**: use real disposable Compose services for deployment/rate-limit
review. This is a development fixture, never a production launcher or TLS proxy.

In the browser, use distinct dummy master/item secrets:

1. Set up a vault and save its dummy recovery kit; acknowledge it explicitly.
2. Create one item, record its ciphertext/IVs, reload, and unlock normally.
3. Change the master password and regenerate recovery. Confirm the item still
   decrypts without any item ciphertext rewrite.
4. Lock, recover with the new kit, set another master password, and reopen the
   same item. Test rejection of old credentials against the current envelope.
5. Separately retain an old dummy envelope and confirm the historical-wrapper
   limitation. Exercise Trash/restore/purge and whole-vault deletion on test data.
6. Inspect Vault request bodies, browser storage/DOM, logs, idle lock, account
   switching and failure paths. Keep all key material out of published artifacts.

Stop with Ctrl+C or `POST /__review__/stop` on the fixture origin; it closes
both services and removes its own temporary databases. Browser test evidence
must distinguish this fixture from the real nginx/Docker deployment.

### Reviewer deliverable and release gate

Return a report identifying reviewer, independence, exact commit/artifact hashes,
scope/exclusions, environment, procedures, findings with severity/reproduction,
affected confidentiality/integrity/availability assumptions and remediation.
For each observation above, record accepted risk with rationale, required fix,
or further evidence needed. Include residual shared-origin, active-client,
historical-wrapper, memory, metadata and backup risks explicitly.

Track remediations and retest the fixed commit; do not silently rewrite the
review target. Only the resulting independent report and its recorded disposition
can satisfy that prerequisite. Hardware KDF measurements and deployment/transport
requirements remain separate gates. Until then the roadmap review item stays
open, regardless of this packet, the local fix, passing tests or CI.

## HomeSync

The retained BackupJourneyTest, PermissionDeniedJourneyTest and
SelectedPhotosJourneyTest exercise real Android/UI/worker boundaries. The
following assertions describe historical API-34 emulator proof, not current CI
execution or physical-phone certification.

### Journey and assertions

- Install the real debug app and instrument it through the real MainActivity
  Compose UI. Reject a wrong password, then sign in through HomeSync's auth
  proxy against a real temporary Core account.
- Confirm defaults enqueue no backup and upload nothing before category consent.
- Insert one synthetic, app-owned PNG through Android MediaStore. Enable the
  charging-only setting and Photos in the UI.
- Observe the six-hour periodic WorkManager request with its charging constraint.
  Cancel that periodic request in the test to avoid racing the manual upload.
  This verifies schedule creation, not delivery six hours later.
- Tap Back Up Now with the emulator reporting discharging: the actual queued
  WorkManager request must remain ENQUEUED and Cloud must have zero files.
- Restore charging. Require the real worker to succeed, passing through
  MediaStore scanning, SHA-256, device registration, server check, multipart
  upload, real Sync/Core/Cloud HTTP and actual Cloud file storage.
- Independently verify exact PNG bytes and SHA-256 in the temporary backend,
  with one file, sync row and device. Repeat manual backup and require another
  successful request without a second file (local-cache dedup).
- Recreate the Activity and verify the signed-in server-backed one-file summary.
  Save a screenshot and instrumentation reports as CI artifacts.

### Permission denial and recovery

The second journey installs the already-built app and test APKs using `adb
install -t` without `-g`, making the permission flags explicit.
It asserts media access starts denied, signs in as a separate temporary account
and uses UI Automator to deny the actual Android dialogs. Enabling Photos must
show a persistent blocked-access notice and disable Back Up Now. A directly
queued real worker must fail with `reason=media-permission-required` before
registering a device or uploading a file. Review media access must open the
system permission prompt; granting full access must restore the button and
produce an exact-byte/SHA-256 verified backup.

The app rereads OS grants on resume, after permission responses and before
manual/worker execution. Android 14 selected-only access remains usable with a
persistent limited-coverage warning; the selected-photo journey below exercises
the real picker and restricted image access. Android app
settings provides recovery when Android stops showing permission prompts;
the separate permanent-denial invocation exercises that path.
After tapping Allow all in Settings, the test waits up to ten seconds for the
actual OS grant before asserting it, capturing evidence and returning to the app.
The grant, resumed UI and byte-verified backup assertions remain required.
Disabling a blocked category allows other enabled categories to proceed.
Permission failures during scanning/opening are terminal worker failures;
permission revocation can also cause Android process termination, which this
test does not establish recovery from.

### Permanent denial and Android Settings recovery

[PR #82](https://github.com/Upsylon3/home/pull/82) adds a separate fresh install
and a third temporary account. `PermissionDeniedJourneyTest` runs again with
`permissionRecovery=settings`, retaining the original one-denial prompt recovery.
It denies the actual media dialogs twice, verifies rationale is no longer
available, then requests again and checks that no denial dialog appears and
backup remains disabled. Both the file and registered-device counts remain zero.

The test taps HomeSync's Android app settings control and uses UI Automator to
navigate Permissions > Photos and videos > Allow all in the actual system UI.
It verifies the OS grant, navigates back to HomeSync, and requires the warning
to disappear and Back Up Now to become enabled through the existing resume
refresh. A real manual worker must then upload the exact synthetic PNG, checked
independently at `/__fixture__/settings-verify`. No shell permission grant or
permission-flag mutation substitutes for these user actions. The historical run saved the
suppressed-request, Android Settings and recovered-app screenshots plus raw
instrumentation output; `OK (1 test)` and backend verification are both required.

This is API-34 emulator evidence for repeated-denial/settings recovery, not an
OS/vendor matrix or recovery from process termination during permission revocation.

### Selected-photo picker and exclusion boundary

The fourth invocation runs `SelectedPhotosJourneyTest` after a fresh install
without grants, using a fourth temporary account. Before installation,
`scripts/android-seed-picker-media.py` seeds three distinct synthetic PNGs through
the emulator shell and MediaScanner broadcast. It requires a disposable GitHub
emulator, records distinct MediaStore IDs and owner_package_name values outside
HomeSync, and verifies deterministic indexed file modification times. HomeSync never creates
these photos: app-owned photos would remain readable independently of the grant
and could not prove this boundary.

UI Automator chooses Select photos and videos in the actual permission dialog,
requires all three photo thumbnails, selects the newer brown image and confirms the
picker. Full image/video grants must remain denied while
READ_MEDIA_VISUAL_USER_SELECTED is granted. The real MediaScanner must return
only the selected filename; directly opening the known unselected image URI must
fail or return no stream. Enabling Photos must retain the limited-coverage notice
while allowing Back Up Now. A charging-constrained manual worker and repeat run
must store exactly the selected PNG with its SHA-256 and no duplicate or
unselected upload. `/__fixture__/picker-verify` checks the real backend separately.

After the original one-photo byte/hash verification, the test taps Review media
access, reopens the actual system picker and adds the green photo while leaving
the blue photo unselected. Full image/video grants remain denied. The scanner
must now expose exactly brown and green, and the blue URI must remain unreadable.
The limited-coverage notice and enabled manual-backup control persist. Backup
must upload the newly accessible photo, retain the original, and deduplicate a
repeat run. `/__fixture__/picker-reselection-verify` independently checks exactly
the two expected byte sequences and hashes, two sync rows and one device. The
original `/__fixture__/picker-verify` is required before expansion, preserving the
one-photo proof. Selection changes alone do not trigger an upload in this test.

The historical run retained initial and expanded picker/app screenshots, raw instrumentation/logcat, and shell seed
ownership/ID evidence. The foreign seed files are confined to the disposable
emulator and are removed when its AVD is destroyed. This covers an initial
selected-image grant, user-initiated expansion and immediate manual backup, not
selected videos, selection removal/replacement, grant expiration, process death
or a device/vendor matrix.

### Local reproduction and remaining limits

Current Android CI builds APKs/runs JVM tests only. Historical emulator evidence
is linked from PRs [79](https://github.com/Upsylon3/home/pull/79),
[80](https://github.com/Upsylon3/home/pull/80),
[82](https://github.com/Upsylon3/home/pull/82); consult the exact PR/run for provenance.
No current workflow schedules those instrumentation journeys.

Use only a fresh disposable API-34 emulator and temporary fixture services,
never a personal phone/AVD or real HOME. Start the fixture in its own terminal:

~~~sh
node apps/homesync-backend/test-support/android-fixture.cjs
~~~

It binds loopback port 18083, uses real Core/Cloud/Sync with temporary databases,
does not load dotenv and disables fixture rate limits. It is not nginx/TLS.
From an already provisioned disposable emulator host:

~~~sh
adb reverse tcp:18083 tcp:18083
cd apps/homesync-android
gradle --no-daemon --console=plain :app:connectedDebugAndroidTest -Pandroid.testInstrumentationRunnerArguments.homeFixture=disposable -Pandroid.testInstrumentationRunnerArguments.class=com.homeecosystems.homesync.BackupJourneyTest
curl -fsS http://127.0.0.1:18083/__fixture__/edited-verify
~~~

For denial/picker cases, install app/test APKs fresh with `adb install -t`
without `-g`, then run the chosen class with `homeFixture=disposable`.
Run `PermissionDeniedJourneyTest` twice, using a separate fresh install and
`permissionRecovery=settings` for the permanent-denial case. Require both
instrumentation success (`OK (1 test)` when invoking `am instrument`) and
the corresponding `/__fixture__/denied-verify` or `settings-verify` endpoint:
a zero `am instrument` exit alone does not establish a pass.

The selected-photo case additionally requires three foreign-owned synthetic
images before installing the app. `scripts/android-seed-picker-media.py` is
intentionally restricted to a disposable GitHub emulator host; do not bypass its
guards for a personal device or assume the standalone class seeds those files.
Keep the initial `picker-verify` and expanded `picker-reselection-verify`
backend checks. Retain indexed ownership/IDs, instrumentation output, screenshots
and logcat with the exact source commit and environment.

Stop with Ctrl+C or POST `/__fixture__/stop`; helpers remove only their own
temporary data. Tests cancel their work and reset simulated battery state.
An exact Pixel Launcher ANR may be recorded/closed by the fixture; HomeSync
errors still fail the test.

API-34 emulator success does not establish physical-device/vendor behavior,
process-death/reboot recovery, Doze, six-hour delivery, Wi-Fi loss, large videos,
selected-video access, selection removal/replacement, grant expiration, 2FA or
multiple-account journeys. Activity recreation is not a reboot.


## Vault performance

Argon2id runs in the browser unlocking Vault, not on the storage server.
[Open the test](https://upsylon3.github.io/home/vault/benchmark.html), or use
`/vault/benchmark.html` on a build containing it. The 1.7.0 server bundle
predates this page; the online test needs no server or account.

### Use

Keep the page visible, close heavy background apps, label the device/browser
and power mode, then run the test. Reload between three runs. Export JSON only
if you want to keep/share results; do not put secrets in the device label.

It uses dummy input and production defaults (19 MiB, two iterations, one lane).
The first derivation is separate from seven following samples. It does not
read account/vault storage, call APIs, upload results or change encryption.
Theme preferences are read. Export includes browser hints and your label.

Stop takes effect after the current main-thread calculation. Hidden/cancelled
runs discard partial results. Timings exclude network, key unwrap, rendering
and full unlock time; a fresh page is not necessarily a cold browser start.

### Evidence

[Desktop observations](#desktop-observation) are not minimum-device certification.
Older Dell i3/i5-class PCs and S9/S10-class phones are provisional targets;
the owner's S20 FE is an available reference. Initial UX goals are a steady
median within one second and first call within two, not verified requirements.
Real target-device measurements remain open and are optional follow-up work.
Never lower KDF strength automatically to meet a timing goal. Independent
security review is a separate requirement.

### Developer commands

~~~bash
npm run build --workspace=apps/homevault
node apps/homevault/test-support/benchmark-browser.mjs
~~~

Pass a JSON output path to record three fresh-page local runs. The static fixture
uses the real gateway CSP and checks export, cancellation, mobile layout and
absence of session/API access. CI timing is not hardware evidence.

## Desktop observation

These are synthetic performance observations, not supported-hardware or
security certifications. See [the protocol](#vault-performance).

### 2026-11-04 — local Windows x64, headless Chromium

[Raw JSON report](#raw-desktop-report) records source revision
`7d9f944114960ce31a55cec1375c1fad4cc828f5`, with a clean source tree when
measured. Host-reported hardware: Intel Core i7-4790K, eight logical processors,
16 GiB RAM. Chromium 145.0.7632.6 ran headlessly without CPU throttling.
The synthetic page was visible; power mode, thermals and competing OS load
were not controlled or measured. These are not physical-phone observations.

| Fresh-page run | First measured derivation | Median of following seven | Following min–max |
|---|---:|---:|---:|
| 1 | 55.0 ms | 49.2 ms | 46.2–298.2 ms |
| 2 | 74.1 ms | 51.9 ms | 45.4–86.4 ms |
| 3 | 47.7 ms | 47.5 ms | 45.8–129.7 ms |

Each run uses the shipped `m=19456 KiB, t=2, p=1` and a fresh page. The same
browser process was reused, so compiled-code/OS caches may already be warm.
No first-call value is labelled a cold browser startup. Outliers are retained,
not discarded. Salt generation, network, key unwrapping, rendering and full
unlock latency are excluded. The test does not measure peak memory use.

Conclusion: the current defaults completed on this host under these conditions.
The owner subsequently identified old Dell office PCs and S9/S10-class phones
as provisional targets; the i7/16 GiB result does not certify those classes.
No minimum client class, phone performance or latency budget is certified.
Representative low-end browser tests and the independent security review
remain open. CI measurements must not be appended here as physical-device proof.

## Raw desktop report

Original exported values are preserved below, compacted without changing data.

~~~json
{"schema":1,"source":{"revision":"7d9f944114960ce31a55cec1375c1fad4cc828f5","workingTreeDirty":false},"execution":"Automated headless browser on the local host; foreground page, no CPU throttling. Not representative minimum hardware.","browserVersion":"145.0.7632.6","host":{"platform":"win32","architecture":"x64","cpuModel":"Intel(R) Core(TM) i7-4790K CPU @ 4.00GHz","logicalProcessors":8,"memoryGiB":16},"runs":[{"schema":1,"algorithm":"Argon2id","implementation":"hash-wasm / production deriveMasterKeyBits","execution":"browser-main-thread","kdfParams":{"m":19456,"t":2,"p":1},"saltBytes":16,"derivedKeyBytes":32,"measuredAt":"2026-11-04T13:51:36.829Z","firstDerivationMs":55,"steadyMs":[49.19999998807907,48.5,298.19999998807907,46.19999998807907,47.10000002384186,73.89999997615814,67.10000002384186],"summary":{"minMs":46.19999998807907,"medianMs":49.19999998807907,"maxMs":298.19999998807907},"packageVersion":"1.7.0","deviceLabel":"Automated browser check; not a minimum-device certification","runInPage":1,"browser":{"userAgent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/145.0.7632.6 Safari/537.36","reportedLogicalProcessors":8,"reportedDeviceMemoryGiB":8},"scope":"Synthetic KDF timing only. Not total unlock time, a minimum-device certification, or a security review."},{"schema":1,"algorithm":"Argon2id","implementation":"hash-wasm / production deriveMasterKeyBits","execution":"browser-main-thread","kdfParams":{"m":19456,"t":2,"p":1},"saltBytes":16,"derivedKeyBytes":32,"measuredAt":"2026-11-04T13:51:38.332Z","firstDerivationMs":74.10000002384186,"steadyMs":[51.89999997615814,48.5,68.10000002384186,86.39999997615814,85.69999998807907,45.39999997615814,49.10000002384186],"summary":{"minMs":45.39999997615814,"medianMs":51.89999997615814,"maxMs":86.39999997615814},"packageVersion":"1.7.0","deviceLabel":"Automated browser check; not a minimum-device certification","runInPage":1,"browser":{"userAgent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/145.0.7632.6 Safari/537.36","reportedLogicalProcessors":8,"reportedDeviceMemoryGiB":8},"scope":"Synthetic KDF timing only. Not total unlock time, a minimum-device certification, or a security review."},{"schema":1,"algorithm":"Argon2id","implementation":"hash-wasm / production deriveMasterKeyBits","execution":"browser-main-thread","kdfParams":{"m":19456,"t":2,"p":1},"saltBytes":16,"derivedKeyBytes":32,"measuredAt":"2026-11-04T13:51:39.756Z","firstDerivationMs":47.69999998807907,"steadyMs":[45.80000001192093,48.40000003576279,78.40000003576279,46.59999996423721,46.80000001192093,47.5,129.69999998807907],"summary":{"minMs":45.80000001192093,"medianMs":47.5,"maxMs":129.69999998807907},"packageVersion":"1.7.0","deviceLabel":"Automated browser check; not a minimum-device certification","runInPage":1,"browser":{"userAgent":"Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/145.0.7632.6 Safari/537.36","reportedLogicalProcessors":8,"reportedDeviceMemoryGiB":8},"scope":"Synthetic KDF timing only. Not total unlock time, a minimum-device certification, or a security review."}]}
~~~

## Media keyboard navigation

The production Media build and all seven demo builds pass. The Edge demo browser
gate exercises actual Tab order, Enter/Space gallery activation, initial modal
focus, repeated Tab containment, Escape close, opener restoration and independently
focused favorites. A 390px viewer layout was also inspected. This uses the actual
Media frontend with browser-local demo data; it is not a screen-reader audit or
new backend authorization proof. Video posters are verified separately below.

## Media video posters

Windows/Node 26.13.0 passed ten Media frontend tests, 33 backend test entries
(including two helper discovery entries), six demo API tests, four deployment
artifact tests and 14 CI-policy tests. The production Media and all seven demo
builds pass, as does the complete Edge demo gate with/without service workers.
The real-Core/Cloud/Media browser fixture records a genuine canvas WebM, uploads
it through Cloud, reads the resulting JPEG pixel to prove the green video frame
was decoded, and checks unsupported-file fallback, normal playback and warm-cache
reuse in favorites, album grids/covers and the picker. It also injects cover
metadata failure while retaining album access, and verifies direct uploaded HTML
cannot execute inside the response sandbox. The generated gallery was inspected.

~~~sh
npm run test --workspace=apps/homemedia --workspace=apps/homemedia-backend
npm run build --workspace=apps/homemedia
DEMO_BROWSER_CHANNEL=msedge node apps/homemedia/test-support/poster-browser.cjs
npm run build:demo
DEMO_BROWSER_CHANNEL=msedge npm run test:demo:browser
~~~

Use PowerShell environment assignment on Windows. CI runs the real-service
journey when native dependencies and Media builds are selected. Test fixtures
prove WebM/VP8 on Edge/Chrome, not all MP4/HEVC/MKV combinations or phone memory
budgets. Unsupported, corrupt, oversized, slow and over-budget sources retain
the fallback; no independent video security audit or new server decoder is
claimed. Native/browser limits and the memory-cache rollback are documented in
[architecture](ARCHITECTURE.md#media-video-posters).
