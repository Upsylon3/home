# Roadmap

Only unfinished work is listed here. Completed changes belong in
[CHANGELOG.md](../CHANGELOG.md). App baselines and product identity live in
[ARCHITECTURE.md](ARCHITECTURE.md#application-maturity-and-direction).
Daily personal/family use on one HOME is the current priority. Optional
multi-server work does not block improving the applications.

## Platform consolidation: HOME mobile, Core accounts and Sync devices

Status: approved direction; implementation and full frontend inventory pending. This
section records new product decisions, not claims that the work is complete.
Keep changes in focused PRs with migrations, tests and rollback plans. Preserve
existing data and functionality; do not create parallel Android clients or
authentication authorities.

### 1. One HOME Android application

- Audit the entire existing `apps/homesync-android/` Kotlin/Compose project,
  its tests, permissions, WorkManager jobs, API clients and persistence.
- Evolve the existing native project into the general HOME Android client,
  including an application dashboard, Core login/profile, server selection and
  mobile-appropriate entry points to installed HOME applications. Decide the
  supported native versus embedded/web journeys per app before implementation.
- Migrate package/application identifiers, build paths and release workflows
  deliberately; preserve installed-client data or provide an explicit migration
  and rollback. Avoid a second competing Android project.
- Retain and reuse the current media-backup worker, device registration,
  deduplication, scheduling and settings as the HomeSync portion of the app.
- Provide a physical-phone install/test guide and APK build, then validate
  permissions, selected media, Doze, reboot, network transitions and upgrades.

### 2. HomeSync as the cross-device coordination service

- Define HomeSync's scope as device enrollment, state/health, opt-in
  synchronization, and backup orchestration, with HomeCloud remaining the
  authoritative file store and HomeMedia consuming Cloud media.
- Keep device synchronization distinct from Core's experimental *server-to-server
  federation*: server pairing proves server identity but does not grant user or
  resource access. Do not bypass the pairing design's authorization gates.
- Support multiple saved HOME servers on Android with per-server sessions,
  device IDs, backup settings, queue identity and deduplication history.
  Explicitly define whether each server is a backup destination or a selected
  interactive HOME; never implicitly replicate private data to every server.
- ~~Bind Android credentials and cached clients to one destination; reject
  retained-client work after switching/logout and prevent redirect forwarding.~~
  APK/JVM checks pass; this prerequisite does not enable multiple backup targets.
- ~~Scope the local backup ledger by verified server and account and preserve
  v1 history through the Room upgrade.~~ [Validation](VALIDATION.md#android-destination-ledger-migration)
- Migrate legacy single-server profiles, device IDs and backup settings without
  losing local history. Bind queued WorkManager work to an immutable
  destination identity, and test
  server switching, logout, retries, token isolation, changed files and
  destination-specific deduplication.
- Define conflicts, offline behavior, encryption/transport, trust, revocation
  and user-visible synchronization status before expanding to other app data.

### 3. Centralize account ownership in HomeCore and HOME

- ~~Move Core-backed account settings/administration into HOME and retire
  duplicate Cloud account controls after API/browser proof.~~ Existing Cloud
  bookmarks preserve storage preferences/audit and link to HOME. See
  [validation](VALIDATION.md#unified-home-accounts) for executed checks.
- ~~Audit registration/login entry points across the web frontends.~~ Accounts
  are created only in HOME; every other sign-in page links there and Cloud's
  duplicate form forwards there. See [audit #6](FRONTEND-AUDIT.md#6-sign-in-pages-without-a-way-forward-fixed).
- ~~Review the HomeSync Android sign-in entry point, which signs in only and does
  not say where accounts are created.~~ It names HOME accounts, opens HOME's
  sign-up page for the typed address and explains each server refusal; owner
  setup, the auth APIs and stored sessions are unchanged. See
  [audit #6](FRONTEND-AUDIT.md#6-sign-in-pages-without-a-way-forward-fixed).
- ~~Pass the phone's address through HomeSync's sign-in proxy
  (`apps/homesync-backend/src/authProxy.js`), so all phones no longer share one
  limit of 10 attempts per 15 minutes.~~ The proxy now passes on the forwarding
  chain and User-Agent; see [validation](VALIDATION.md#homesync-sign-in-limit-per-phone).
- Narrow which proxies Core's sign-in limiter believes. `TRUSTED_PROXIES`
  (`homecore/src/rateLimiter.js`) accepts any private address, so a device on
  the home network can name a new address for every attempt and is never
  limited, in the browser or on a phone. Trusting only the gateway and the
  optional Caddy needs a deployment-aware design first.
- ~~Replace stale Cloud account guidance in Media, Notes, Tasks and Monitor
  Settings with working HOME account links.~~ Their appearance controls and
  Vault's separate master-password controls remain app-owned. Continue the
  broader route/control inventory below; registration/login audit remains above.
- Avoid copying identity tables into other services or introducing another
  account authority. Use additive migrations, compatibility windows,
  disposable test fixtures and documented rollback.

### 4. Frontend completion and UX consistency audit

- ~~Pass 1: routes, navigation targets, placeholders, disabled actions,
  confirmations, 390px layout and unknown-ID routes, with a prioritized
  inventory.~~ See [FRONTEND-AUDIT.md](FRONTEND-AUDIT.md).
- Pass 2: dialog/modal flows, keyboard and screen-reader journeys, unlocked
  Vault screens and real-backend error/empty/loading states. Classify each as
  implemented, intentionally minimal, incomplete, broken or aspirational, and
  verify with source and tests. Do not confuse a placeholder input attribute
  with an unfinished feature, or reopen completed features.
- Fix the open [inventory findings](FRONTEND-AUDIT.md#findings) and later
  confirmed dead ends in focused PRs;
  use the shared design system and preserve app-specific capabilities.
- Update API/architecture/security docs, validation evidence, roadmap and
  changelog as each slice lands. Never claim APK/device or browser validation
  from source inspection alone.

### Suggested delivery order

1. Inventory and architecture decisions, including account ownership and
   Android migration compatibility.
2. Core-backed unified HOME account/settings UX and safe Cloud redirects.
3. Rename/evolve the existing Android app into HOME while retaining Sync.
4. HomeSync multi-server profile/queue/data migrations and device UX.
5. Cross-device functionality expansion after explicit data/conflict/security
   designs; parallel frontend-completion fixes by severity.

## Next application work

Work in this order unless a confirmed regression or security fix takes priority.
Each item needs its own focused change and appropriate proof; this list does
not authorize changing a real installation or storing real secrets in Vault.

1. ~~**Notes save safety:** reproduce immediate-navigation loss; preserve pending
   edits with save/discard navigation protection, serialized saves and explicit
   failed-save retry.~~ Verified against real disposable services and the demo.
   Persistent offline drafts, crash recovery and concurrent-edit conflicts remain
   in the separately designed offline workspace below.
2. ~~**Notes templates:** save a personal title/content/tag snapshot and start
   independent editable notes from it.~~ Owner-scoped APIs and the sanitized
   editor are reused; templates need no other server or collaboration.
3. ~~**Cloud folder upload.** Folder selection/drop preserves file hierarchy,
   reuses owned folders, limits transfers to three and queue entries to 1000,
   and reports per-file outcomes with retry/cancel.~~ Uses existing authorized
   folder/upload APIs and quota checks. Real-service and demo browser proof pass;
   empty directories and persistent/resumable queues remain unsupported.
4. ~~**Media video posters.** Browser-native first-frame posters replace generic
   video tiles in the library, favorites, albums, covers and picker.~~ Decode jobs,
   source range tickets and the session-only cache are bounded; invalid,
   unsupported or over-budget sources keep the fallback. No server decoder or
   persistent poster store is introduced. Cross-browser/codec coverage beyond the
   recorded WebM fixture remains an explicit validation limit.
5. ~~**Sync constraint diagnostics.** Name the unmet network, charging and
   battery requirements of queued work, and report Android's stop reasons.~~
   [Validation](VALIDATION.md#homesync-constraint-diagnostics). Android does not
   expose Doze or standby-bucket deferral as a per-job reason, so that
   remains a generic explanation.
6. ~~**Sync changed-file detection.** Recheck a file after an in-place edit and
   skip confirmed unchanged content while preserving WorkManager constraints
   and whole-file retry.~~ [Validation](VALIDATION.md#homesync-edited-backups)

Entry points: [Notes editor](../apps/homenotes/src/pages/NoteEditor.jsx),
[Cloud uploads](../apps/homecloud/src/components/UploadZone.jsx),
[Media thumbnails](../apps/homemedia-backend/src/library.js),
[Sync worker](../apps/homesync-android/app/src/main/java/com/homeecosystems/homesync/sync/BackupWorker.kt).

## Further application scope

These are retained unfinished targets, not claims that a design or implementation
already exists. Start with a concrete use case and a short design where needed.

- **Cloud:** file version history/restoration with quota/retention semantics;
  encryption at rest with an explicit key-loss, backup and recovery model.
- **Media:** duplicate discovery/review without automatic deletion; shared albums
  for people on the same HOME. Design local user/resource permissions first;
  local family sharing does not require foreign accounts. Clarify any additional
  mobile-upload journey: browser upload and Sync-to-Cloud-to-Media already exist.
- **Notes:** same-HOME collaborative editing with ownership/conflict rules and
  the optional offline workspace from the original specification. Existing note
  versions are not offline storage or concurrent-edit conflict handling.
- **Sync:** user-selected document/folder backup through an appropriate Android
  picker/permission model. Media categories and MediaStore Downloads scanning
  do not establish arbitrary document-tree access. Retain selected-media and
  physical-device validation separately below.
- **Tasks:** configurable repeat intervals, chosen weekdays, completion-relative
  repeats and series end date/count. Define recurrence/undo behavior before
  implementation. Ordinary repeats, personal reminders and local assignment
  already exist. Retain the unfinished shared-activity event integration;
  assignment audits and reminder notifications are not a general Recent feed.
- **Vault:** assess structured TOTP/API-key workflows from the original vision
  after independent review. Login/note/card items, recovery, Trash, password
  changes and administrator reset already exist; text stored in a secure note
  is not a dedicated authenticator workflow. Do not label the whole vault unbuilt.
- **Home / Bridge:** design a personal daily overview with useful due work,
  recent content and backup information. Preserve the existing greeting, Cloud
  quota, activity and notifications; grow optional cross-app summaries through
  approved APIs/Bridge, with owner isolation and unavailable states. Keep Home
  calm and useful when optional applications are stopped. Audit app event coverage
  before promising a unified timeline: Notes/Tasks do not currently publish their
  ordinary edits/completions into Core's activity feed. Add minimal owner-scoped
  events without note bodies or secrets, and keep primary saves independent of
  event-delivery success.
- **Monitor:** retain the original database-health/diagnostics direction as a
  read-only design target. Determine what extra check results are useful beyond
  the current service-health and backup-freshness views, using owning-service
  APIs. Keep the shipped network metrics/forecast/alerts; do not reopen privileged
  host or container control as an assumed next v0 feature.
- **HomeAI:** not started. Retain the original optional private assistant
  direction: chat, summaries and authorized file/note Q&A/search, with local-model
  support considered before optional external providers. Choose a first use
  case, explicit per-app consent and retrieval permissions before implementation.
  Never give it decrypted Vault contents. Everyday app work comes first.

## Optional multi-server work

- Add typed guest authentication and explicit Tasks resource grants following the
  [pairing design](PAIRING-DESIGN.md). Complete planned key/origin rotation,
  source/runtime restore integration and isolated guest origins before enablement.
  Storage replication remains a separate design.

## Open validation

These are evidence gaps, not features to rebuild:

- **Multi-server pairing:** independent protocol/security review and two isolated
  public-HTTPS HOME drills before guest access. Local TLS fixtures do not prove
  internet reachability or physical restore. [Protocol checks](VALIDATION.md#multi-server-pairing).

- **HomeVault:** independent security/cryptography review before real secrets
  are stored. [Review handoff](VALIDATION.md#vault-review).
- **Client performance:** validate the existing KDF on representative older
  PCs/phones when available. [Optional benchmark](VALIDATION.md#vault-performance).
- **HomeSync:** physical-phone, selected-video/selection-removal, Doze/reboot
  and long-duration backup checks. [Device checks](VALIDATION.md#homesync).
- **Installer:** hands-on Windows/macOS, reboot and real outside-access checks.
  Linux container tests do not establish those results.
- **Off-machine backups:** physical NAS/removable-storage and recovery checks.
  [Export validation](VALIDATION.md#backup-exports).

## Later ecosystem ideas

The old cross-module brainstorm remains exploratory: a richer personal activity
timeline; additional authorized Cloud/Media search sources; life-event bundles;
turning a note checklist into tasks; device-origin media tags; and one portable
personal export across apps. A user-facing export is distinct from server backup
archives. Notes/Tasks search and consented Monitor-to-Tasks automation are already
implemented. Other warning-to-task rules need trustworthy source signals first.

Face grouping needs a separate biometric/privacy consent design. A link from a
task to a Vault item must remain a pointer opened in Vault, never copied plaintext.
These ideas are not committed features or reasons to add speculative services.

## Decisions that remain closed

- Sync uses whole-file retry and WorkManager battery constraints; resumable/chunked
  upload and a numeric battery-percentage threshold are not missing milestones.
- Monitor remains read-only without a Docker socket, host control actions or
  privileged SMART probes. Its v0 label does not authorize adding those powers.
- Account lifecycle is disable-only; cross-service hard deletion is not scheduled.
- Vault plaintext stays outside HomeAI and server-side cross-app search.

## Scope recovery audit

Reviewed 2026-11-05 against current source and the pre-cleanup
[roadmap](https://github.com/Upsylon3/home/blob/f7a842c8410b46c9749fe16cffe1091d2c4352ec/docs/ROADMAP.md),
[product specification](https://github.com/Upsylon3/home/blob/f7a842c8410b46c9749fe16cffe1091d2c4352ec/HOME_MASTER_SPECIFICATION.md)
and [artistic direction](https://github.com/Upsylon3/home/blob/f7a842c8410b46c9749fe16cffe1091d2c4352ec/HOME_ARTISTIC_DIRECTION.md).
The old roadmap explicitly retained unbuilt service features; the product spec
also contained broader aspirations, which remain design targets rather than
automatic implementation commitments. Cleanup had omitted templates and Sync
edit detection and flattened several app targets into a generic ideas paragraph.
This roadmap restores those distinctions without reopening completed or rejected work.

Keep dependency updates, security fixes and failing checks ahead of new features.
