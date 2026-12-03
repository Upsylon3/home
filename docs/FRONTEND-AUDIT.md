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
| 1 | high | all | Narrow-screen overflow from `1fr` grid tracks | Fixed in this PR |
| 2 | high | Vault | Item copy buttons give no feedback and never clear the clipboard | Open |
| 3 | medium | Tasks, Notes | Deleted/unknown project or folder renders as an empty, usable view | Open |
| 4 | medium | Cloud | On phones the sidebar stacks ~600px of controls above the files | Open |
| 5 | low | Notes, Media | Unknown note/album shows a bare "Not found." | Open |
| 6 | low | Media, Notes, Tasks, Vault, Monitor | Sign-in pages offer no path to account creation or HOME | Open, roadmap §3 |
| 7 | low | demo | Demo Tasks API accepts a nonexistent `projectId`; the real backend returns 404 | Open |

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

#### 2. Vault item copy is silent

*Reproduce:* open a login item and press **Copy password**. Nothing indicates success.
On an origin without the async Clipboard API, such as plain HTTP on a LAN address,
nothing is copied and nothing says so (`ItemDetail.jsx` `copy()` swallows the
failure). The recovery-kit copy in Setup/Settings clears the clipboard after 30s;
item copies never do, as [VALIDATION.md](VALIDATION.md#vault-review) already notes.

*Accept when:* each copy shows "Copied" or a visible failure that explains how to copy
manually. Item copies get the same best-effort timed clear as the recovery kit.
Component tests cover success, a rejected write and a missing API. This is
Vault UI: list the change in the independent review handoff.

#### 3. Stale project or folder links look valid

*Reproduce:* `tasks/#/projects/9999` shows a "Project" heading with a working
Add form. `notes/#/folders/9999` shows "Folder: No notes in this folder yet". The
same happens for a bookmark to a deleted project or folder. Against the real
backend, adding a task there fails with "Project not found."

*Accept when:* once the lists have loaded, an unknown ID shows "Project not found" or
"Folder not found" with a link back, and no create controls. Tests cover both apps.

#### 4. Cloud phone layout

*Reproduce:* 390px, `cloud/`. The theme, account, preferences, storage-activity and
sign-out buttons stack above "Your files". Media, Notes, Tasks and Monitor use a
bottom tab bar and keep the content first.

*Accept when:* the file list is the first content on phones, and the secondary actions stay
reachable through a compact bar or menu that matches the shared shell pattern. The
existing folder-upload and account-link browser checks keep passing.

#### 5. Bare "Not found." pages

`notes/#/notes/9999` shows "Not found." with a **Retry loading note** button that
cannot help for a 404. `media/#/albums/9999` shows only "Not found.". *Accept when:*
a 404 names the missing thing, offers a link back to the list, and offers retry only
for network or server errors.

#### 6. Sign-in pages without a way forward

Only HOME and Cloud link to registration. A new person who opens `/notes/` first
reaches a sign-in form with no way to create an account or open HOME. This is part
of roadmap §3's registration/login audit, which also covers the duplicated HOME
and Cloud `Register.jsx`.

#### 7. Demo API fidelity

`demo/api.mjs` accepts task creation with a nonexistent `projectId`; the real
backend checks ownership and returns 404. Fix it together with #3 so the demo
shows the real error path.
