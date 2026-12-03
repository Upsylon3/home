# Frontend audit

Inventory for roadmap
[§4 Frontend completion and UX consistency](ROADMAP.md#4-frontend-completion-and-ux-consistency-audit).
It records confirmed findings with a reproduction, owning app and acceptance
criteria. Fixed items stay listed with their PR so the next pass does not redo them.

## Pass 1 — 2026-12-03

**Method.** Static sweep of all seven browser frontends (`apps/home`, `homecloud`,
`homemedia`, `homenotes`, `hometasks`, `homevault`, `homemonitor`): every
`<Route>`, every internal `to=`/`href=`/`navigate()` target, literal-disabled
controls, `TODO`/"coming soon" text, swallowed promise errors and destructive
actions without confirmation. Then a browser walk of the local demo build
(`npm run build:demo`, `node demo/serve.mjs`, Edge through Playwright): each route
at 1280px and 390px, plus unknown-ID routes.

**Not covered in this pass.** Modal/dialog flows beyond opening them, keyboard and
screen-reader journeys, unlocked Vault screens (only setup was rendered), error
states from real backends (the demo simulates the APIs), and HomeSync Android.
Those remain open for pass 2.

### Clean results

- All 27 signed-in routes render a heading without console errors (Vault routes
  correctly redirect to setup on a fresh demo); unknown paths redirect to each
  app's home route.
- Every internal navigation target resolves to a declared route. Cross-app account
  links use the shared `homeAccountUrl`.
- No `TODO`, "coming soon" or placeholder controls ship. Disabled controls are
  conditional with a visible reason (empty Search/Add input, automation not
  configured on the server, Cloud breadcrumb at the root).
- Every permanent or bulk delete, account change and sign-out-everywhere asks for
  confirmation, and the wording says what is kept.

### Findings

Severity: **high** = a broken journey or data/security risk; **medium** = a
misleading state or a large usability cost; **low** = polish.

| # | Sev | App | Finding | Status |
|---|---|---|---|---|
| 1 | high | all | Narrow-screen overflow from `1fr` grid tracks | Fixed ([#134](https://github.com/Upsylon3/home/pull/134)) |
| 2 | high | Vault | Item copy buttons give no feedback and never clear the clipboard | Fixed ([#135](https://github.com/Upsylon3/home/pull/135)) |
| 3 | medium | Tasks, Notes | Deleted/unknown project or folder renders as an empty, usable view | Fixed ([#136](https://github.com/Upsylon3/home/pull/136)) |
| 4 | medium | Cloud | On phones the sidebar stacks ~600px of controls above the files | Fixed ([#137](https://github.com/Upsylon3/home/pull/137)) |
| 5 | low | Notes, Media | Unknown note/album shows a bare "Not found." | Fixed ([#142](https://github.com/Upsylon3/home/pull/142)) |
| 6 | low | Media, Notes, Tasks, Vault, Monitor | Sign-in pages offer no path to account creation or HOME | Fixed ([#143](https://github.com/Upsylon3/home/pull/143)) |
| 7 | low | demo | Demo Tasks API accepts a nonexistent `projectId`; the real backend returns 404 | Fixed ([#136](https://github.com/Upsylon3/home/pull/136)) |
| 8 | medium | Vault | Notes and Note-body textareas used browser-default styling | Fixed ([#135](https://github.com/Upsylon3/home/pull/135)) |
| 9 | medium | Notes | Folders can be created but not renamed, moved or deleted in the UI | Fixed ([#140](https://github.com/Upsylon3/home/pull/140)) |
| 10 | high | Media, Notes, Tasks, Monitor, Vault, HOME | No way to sign out of this device on phones | Fixed ([#139](https://github.com/Upsylon3/home/pull/139)) |
| 11 | medium | Vault | Signing in again in the same tab reused the previous account's vault envelope | Fixed ([#139](https://github.com/Upsylon3/home/pull/139)) |
| 12 | medium | Notes | Folders cannot be listed, opened or created on phones | Fixed ([#141](https://github.com/Upsylon3/home/pull/141)) |
| 13 | high | Notes | Phones cannot start a blank note | Fixed ([#141](https://github.com/Upsylon3/home/pull/141)) |

#### 1. Narrow-screen overflow (fixed)

*Reproduce:* 390px viewport, open `cloud/` (file table) or `notes/` with a long note
excerpt. The page scrolls sideways (Cloud 690px, Notes 1040px). Under phone
emulation the browser zooms out and the Cloud sidebar buttons are clipped.

*Cause:* every app shell used `grid-template-columns: 1fr` (and `220px 1fr` on
desktop). A `1fr` track's minimum is its content's min-content width, so the
nowrap file table or note excerpt widened the whole page. The 720px rule that
makes the Cloud table scroll could not take effect.

*Fix:* `minmax(0, 1fr)` in all seven app stylesheets. The demo browser gate now checks 16
routes across every app at 390px (previously only the HOME page). It fails on the
old CSS at `cloud/#/settings` and passes with the fix.

#### 2. Vault item copy is silent (fixed)

*Reproduce (before the fix):* open a login item and press **Copy password**.
Nothing indicated success. When the browser rejected the write (page not
focused, permission policy) or lacked `navigator.clipboard`, nothing was copied
and nothing said so, because `ItemDetail.jsx` swallowed the failure. Recovery-key
copies cleared the clipboard after 30 seconds; item copies never did. (Plain HTTP
is not a separate case: Vault already requires a secure context for Web Crypto.)

*Fix:* `apps/homevault/src/clipboard.js` handles every Vault copy. A live status
line shows "Password copied. The clipboard clears in 30 seconds." or a visible
failure that explains how to copy manually. Item copies get the recovery kit's
best-effort timed clear, and each copy restarts the window. Copy buttons are
disabled for empty fields. The recovery-key copies in Setup and Settings now
show failures too. Listed in the Vault review handoff in
[VALIDATION.md](VALIDATION.md#vault-review).

#### 3. Stale project or folder links look valid (fixed)

*Reproduce (before the fix):* `tasks/#/projects/9999` showed a "Project" heading
with a working Add form. `notes/#/folders/9999` showed "Folder: No notes in this
folder yet". The same happened for a bookmark to a deleted project or folder.
Against the real backends, the list request returned 404, so the error banner and
the empty-state text both showed.

*Fix:* the Tasks and Notes layouts now report whether their project or folder list
is loading, ready or failed. A project or folder page waits for that list. Once
the list is ready, an unknown ID shows "Project not found" or "Folder not found",
with a link back to all tasks or all notes. It shows no Add form and sends no
request for the missing ID. If the list cannot load, the page still asks the
server, as before. A list error no longer also says the list is empty. Deleting
a project leaves its page before the sidebar refreshes, so "not found" never
flashes.

#### 4. Cloud phone layout (fixed)

*Reproduce (before the fix):* 390px, `cloud/`. The theme, account, preferences,
storage-activity and sign-out buttons stacked above "Your files", which started
about 460px down the page (624px with the demo banner).

*Fix:* below 720px, Cloud hides its sidebar. `PhoneShell.jsx` adds a slim top bar
(brand and theme) and a bottom tab bar: Files, Settings, and Storage for
administrators. The Settings page now holds storage use, the HOME account link
and **Sign out** on every screen size. The Dashboard and Settings sign-outs share
`signOut.js`, so the upload queue can still cancel a sign-out. The desktop
sidebar is unchanged.

#### 5. Bare "Not found." pages (fixed)

*Reproduce (before the fix):* `notes/#/notes/9999` shows "Not found." with a
**Retry loading note** button that cannot help for a 404. `media/#/albums/9999`
shows only "Not found.". *Accept when:* a 404 names the missing thing, offers a
link back to the list, and offers retry only for network or server errors.

*Fix:* a 404 now shows "Note not found" ("This note was deleted, or the link is
wrong.") or "Album not found", which adds that deleting an album keeps its photos
and videos in the library. Each has a link back to all notes or to albums, and
no Retry. A network failure or a 5xx shows "Couldn't open this note/album" with
the error, **Retry** and the link back. Any other refusal, such as a 403, shows
the error and the link back without Retry, since it will not change either.
Media API errors now keep their HTTP status, as Notes errors already did. Both
apps share one rule, `canRetry`: no status, or 5xx. An album page now decides
from the album's own answer, even if its photo list fails differently. The
journeys `apps/homenotes/test-support/missing-journey.mjs` and
`apps/homemedia/test-support/missing-journey.mjs` inject a 503, a network failure
and a 403 into the page's `fetch`. They run in the demo gate and against real
Core/Cloud/Notes and Core/Cloud/Media, and each fails on the old code.

#### 6. Sign-in pages without a way forward (fixed)

*Reproduce (before the fix):* only HOME and Cloud link to registration. A new
person who opens `/notes/` first reaches a sign-in form with no way to create an
account or open HOME. This is part of roadmap §3's registration/login audit,
which also covers the duplicated HOME and Cloud `Register.jsx`.

*Entry points after the fix:*

| Entry point | Signs in | Creates an account |
|---|---|---|
| HOME `/login`, `/register` | Yes | Yes: the only form, with the owner's setup code |
| Cloud `/cloud/login` | Yes | Links to HOME's form |
| Cloud `/cloud/register` | — | Forwards to HOME's form |
| Media, Notes, Tasks, Vault sign-in | Yes | "Create one in HOME" |
| Monitor sign-in (administrators only) | Yes | "Open HOME" instead; a new account would not be an administrator |
| HomeSync Android | Yes | "Create one in HOME" opens HOME's form in the browser (#144) |

*Fix:* `design/accountNavigation.js` now exports `homeUrl`, `homeAccountUrl` and
`homeRegisterUrl` from one HOME base (`/` in production, the dev server on 5174,
the hash-router base in the demo). Vault now gets a copy too. Cloud's duplicate
`Register.jsx` and its unused registration API calls are gone. Its `/register`
route forwards to HOME with a link fallback. Owner setup codes, the auth APIs and
existing sessions are unchanged. A signed-out 390px journey in the demo gate
follows each link to HOME's "Create account" page, or to HOME's sign-in page from
Monitor, and checks the Cloud forward. It fails on the old code at the first
"Create one in HOME". HomeSync on Android (#144) builds the same `register`
address from the server address it signs in with and opens it in the browser.

#### 7. Demo API fidelity (fixed)

`demo/api.mjs` accepted a task with a nonexistent `projectId` and listed an unknown
note folder as empty. Like the real backends, it now returns 404 for unknown
projects (task create, move and list) and unknown note folders (note create and
list).

#### 8. Unstyled Vault text areas (fixed)

Found while fixing #2. Vault styled `.field input` but not `.field textarea`, so
the Notes field on logins and cards and the body of note items used the
browser's default white box in the dark theme, narrower than the other fields.
They now share the input styling and resize vertically.

#### 9. Notes folder management (fixed)

*Before the fix:* the Notes sidebar could create folders, and `api.folders`
supported rename, move and delete, but no frontend code called those three.

*Fix:* a folder's page now has **Rename**, **Move** and **Delete folder**. Move
lists the top level and every folder outside the folder's own subtree, by full
path. Delete asks once. If the folder isn't empty, the server's 409 supplies the
counts, and a second confirmation states how many notes move to Trash and how
many subfolders go. All Notes then confirms what was deleted. Server refusals,
such as a duplicate name, appear in the dialog. Two backend defects found on the
way are fixed. Deleting a folder whose notes were already in Trash returned 500
(`FOREIGN KEY constraint failed`); those notes now restore to no folder. A move
could create two same-named sibling folders; it now returns 409, like create and
rename. The demo API now follows the same folder rules. The shared journey
`apps/homenotes/test-support/folders-journey.mjs` runs in the demo gate and
against real Core/Cloud/Notes.

#### 12. Notes folders are unreachable on phones (fixed)

*Reproduce (before the fix):* found while fixing #9. The folder list and **New
folder** live only in the sidebar, which Notes hides below 760px. The phone bottom
bar offers Templates, Notes, Favorites, Trash and Settings, so a phone user cannot
open, create or manage a folder unless they already have a link. *Accept when:*
phones can list, open and create folders, nested folders included, and the demo
gate checks this at 390px.

*Fix:* below 760px, All Notes lists the top-level folders, and each folder page
lists its subfolders, with **New folder** (**New subfolder** inside a folder)
creating one at that level. A folder page also links back to its parent folder or
All Notes, above its title. Rename, Move and Delete folder from #9 already sat in
the page toolbar, which wraps at this width. Wider screens keep the sidebar and are
unchanged. The note editor's folder list now shows full paths ("Work / Ideas"), so
two subfolders with the same name can be told apart. The shared journey
`verifyPhoneFolders` in `apps/homenotes/test-support/folders-journey.mjs` runs at
390px in the demo gate and against real Core/Cloud/Notes. It fails on the old code
at the first **New folder**.

#### 13. Phones cannot start a blank note (fixed)

Found while fixing #12. **New note** was also sidebar-only, so on a phone a note
could only be started from a saved template, and All Notes' empty state said to use
the sidebar. Below 760px, All Notes and folder pages now offer **New note**. On a
folder page the note starts in that folder, as the API already allowed. The empty
state now names **New note**. The #12 journey creates a note this way in a nested
folder and checks the editor shows that folder.

#### 10. No sign-out on phones (fixed)

*Reproduce (before the fix):* found while fixing #4. Media, Notes, Tasks, Monitor
and Vault put **Sign out** only in the sidebar, which they hide below 760px. Their
phone top bar and bottom bar offered none, and neither did their Settings pages.
HOME's phone layout offered only "Sign out of every device". Vault's Unlock and
Setup screens had no sign-out at any width, so a locked vault could not be signed
out without its master password. Cloud was fixed by #4.

*Fix:* each app's Settings page now has **Sign out** next to the HOME account
link, using the same handler as the sidebar. Notes therefore keeps its
unsaved-changes guard. HOME's Sessions panel offers **Sign out** beside **Sign out
of every device**. Vault adds an Account section to Settings, and a "Signed in as
… Sign out" line to the Unlock and Setup screens. It is not shown on the
recovery-kit step, where leaving would lose the unsaved key. Sign out still only
clears this browser's shared token, as before; no new server call. At 390px, the
demo gate requires exactly one visible **Sign out** on HOME, Media, Notes, Tasks and
Monitor Settings and on Vault's locked screen. It fails on the old code at HOME
Settings. It then signs out from unlocked Vault Settings and signs back in.

#### 11. Vault reused the previous account's envelope (fixed)

Found while fixing #10. Signing out cleared the user, which unmounted the vault key,
but `App.jsx` kept the vault envelope and never re-checked it. After signing in
again in the same tab, without a reload, the next account saw the previous
account's Unlock screen. If that account had no vault, it was not offered Setup.
Sign-out and session expiry now forget the envelope, so the next sign-in loads its
own vault. Listed in the Vault review handoff in
[VALIDATION.md](VALIDATION.md#vault-review).
