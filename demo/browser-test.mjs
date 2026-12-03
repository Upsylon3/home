import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { verifyPortal } from '../server/portal/browser-proof.mjs';
import { verifyBenchmark } from '../apps/homevault/test-support/benchmark-proof.mjs';
import { verifyNoteSaveSafety } from '../apps/homenotes/test-support/save-journey.mjs';
import { verifyFolderUpload } from '../apps/homecloud/test-support/demo-folders.mjs';
import { verifyTemplates } from '../apps/homenotes/test-support/templates-journey.mjs';
import { verifyFolderManagement, verifyPhoneFolders } from '../apps/homenotes/test-support/folders-journey.mjs';
import { verifyMissingNote } from '../apps/homenotes/test-support/missing-journey.mjs';
import { verifyMissingAlbum } from '../apps/homemedia/test-support/missing-journey.mjs';
import { verifyMediaKeyboard } from '../apps/homemedia/test-support/keyboard-journey.mjs';
import { verifyVideoPosters } from '../apps/homemedia/test-support/poster-journey.mjs';
const server = spawn(process.execPath, ['demo/serve.mjs'], { env: { ...process.env, PORT: '4174' }, stdio: ['ignore', 'pipe', 'inherit'] });
await once(server.stdout, 'data');
const browser = await chromium.launch({ ...(process.env.DEMO_BROWSER_CHANNEL ? { channel: process.env.DEMO_BROWSER_CHANNEL } : {}), headless: true });
const origin = process.env.DEMO_TEST_URL || 'http://127.0.0.1:4174' + (process.env.DEMO_BASE || '/home/');
const context = await browser.newContext();
const page = await context.newPage();
page.setDefaultTimeout(20000);
const errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const see = async text => page.getByText(text, { exact: true }).waitFor();
try {
  await verifyNoteSaveSafety(browser, origin);
  await verifyTemplates(browser, origin);
  await verifyFolderManagement(browser, origin);
  await verifyPhoneFolders(browser, origin);
  await verifyMissingNote(browser, origin);
  await verifyMissingAlbum(browser, origin);
  // Signed out, every app's sign-in page leads on to HOME: account creation for the
  // apps, HOME itself for administrator-only Monitor. Cloud's old register link
  // forwards to HOME's form, the only one.
  const signedOut = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    await signedOut.addInitScript(() => localStorage.setItem('home_demo_started', 'yes'));
    const out = await signedOut.newPage();
    out.on('pageerror', e => errors.push(e.message));
    out.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    const createAccount = () => out.getByRole('heading', { name: 'Create account', exact: true }).waitFor();
    for (const app of ['notes/', 'media/', 'tasks/', 'vault/', 'cloud/']) {
      await out.goto(origin + app);
      await out.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
      assert.ok(await out.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${app} sign-in must fit a 390px viewport`);
      await out.getByRole('link', { name: 'Create one in HOME', exact: true }).click();
      await createAccount();
      assert.equal(new URL(out.url()).pathname, new URL(origin).pathname, `${app} sign-up opens HOME`);
    }
    await out.goto(origin + 'monitor/');
    await out.getByRole('button', { name: 'Sign in', exact: true }).waitFor();
    assert.equal(await out.getByRole('link', { name: 'Create one in HOME', exact: true }).count(), 0, 'Monitor is for administrators');
    await out.getByRole('link', { name: 'Open HOME', exact: true }).click();
    await out.getByRole('heading', { name: 'Welcome back', exact: true }).waitFor();
    assert.equal(new URL(out.url()).pathname, new URL(origin).pathname, 'Open HOME leaves Monitor');
    await out.goto(origin + 'cloud/#/register');
    await createAccount();
    assert.equal(new URL(out.url()).pathname, new URL(origin).pathname, 'Cloud register forwards to HOME');
  } finally {
    await signedOut.close();
  }
  const restricted = await browser.newContext({ serviceWorkers: 'block' });
  try {
    await restricted.addInitScript(() => {
      ServiceWorkerContainer.prototype.register = async () => { throw new DOMException('Service worker failed to launch', 'SecurityError'); };
    });
    const restrictedPage = await restricted.newPage();
    await restrictedPage.goto(origin);
    await restrictedPage.getByRole('link', { name: 'Launch', exact: true }).nth(5).waitFor();
    await restrictedPage.goto(origin + 'cloud/');
    await restrictedPage.getByLabel('Choose files', { exact: true }).setInputFiles({ name: 'restricted-browser.txt', mimeType: 'text/plain', buffer: Buffer.from('local upload') });
    await restrictedPage.getByRole('cell', { name: 'restricted-browser.txt', exact: true }).waitFor();
    await verifyFolderUpload(restrictedPage, origin);
    await restrictedPage.reload();
    await restrictedPage.getByRole('cell', { name: 'restricted-browser.txt', exact: true }).waitFor();
    await verifyVideoPosters(restrictedPage, { mediaUrl: origin + 'media/', apiBase: new URL(origin).pathname + 'demo-api', token: 'browser-demo' });
  } finally {
    await restricted.close();
  }
  await verifyPortal(page, origin);
  await verifyMediaKeyboard(page, origin);
  await verifyVideoPosters(page, { mediaUrl: origin + 'media/', apiBase: new URL(origin).pathname + 'demo-api', token: 'browser-demo' });
  await verifyFolderUpload(page, origin);
  await verifyBenchmark(browser, origin + 'vault/benchmark.html');
  await page.goto(origin);
  await page.getByRole('heading', { name: /Good|Still up/ }).waitFor();
  // The greeting renders before the asynchronous app-registry response.
  await page.getByRole('link', { name: 'Launch', exact: true }).nth(5).waitFor();
  assert.equal(await page.getByRole('link', { name: 'Launch', exact: true }).count(), 6);
  // Upload through the real Cloud XHR control, then verify persistence and exact bytes.
  await page.goto(origin + 'cloud/');
  await page.getByLabel('Choose files', { exact: true }).setInputFiles({ name: 'browser-proof.txt', mimeType: 'text/plain', buffer: Buffer.from('persistent browser bytes') });
  await see('browser-proof.txt');
  await page.reload(); await see('browser-proof.txt');
  const bytes = await page.evaluate(async base => {
    const headers = { Authorization: 'Bearer browser-demo' };
    const { files } = await (await fetch(base + 'demo-api/homecloud/files', { headers })).json();
    const file = files.find(f => f.name === 'browser-proof.txt');
    return (await fetch(base + `demo-api/homecloud/files/${file.id}/download`, { headers })).text();
  }, new URL(origin).pathname);
  assert.equal(bytes, 'persistent browser bytes');
  // Concurrent uploads must not overwrite each other.
  await page.getByLabel('Choose files', { exact: true }).setInputFiles(['one', 'two', 'three'].map(name => ({ name: name + '.txt', mimeType: 'text/plain', buffer: Buffer.from(name) })));
  for (const name of ['one', 'two', 'three']) await see(name + '.txt');
  await page.goto(origin + 'tasks/');
  await page.getByRole('textbox', { name: 'New task title' }).fill('Task from browser proof');
  await page.getByRole('button', { name: 'Add', exact: true }).click(); await see('Task from browser proof');
  await page.reload(); await see('Task from browser proof');
  await page.goto(origin + 'notes/');
  await page.getByRole('button', { name: 'New note' }).click();
  await page.waitForURL('**/#/notes/*');
  await page.locator('input').filter({ visible: true }).first().fill('Browser journal');
  // Existing Notes autosave runs after typing; wait for the actual PATCH to finish.
  await page.waitForResponse(r => r.url().includes('/homenotes/notes/') && r.request().method() === 'PATCH');
  await page.reload(); await page.locator('input').filter({ visible: true }).first().waitFor();
  assert.equal(await page.locator('input').filter({ visible: true }).first().inputValue(), 'Browser journal');
  for (const [route, label] of [['settings', 'Open HOME account settings'], ['admin', 'Open HOME account administration']]) {
    await page.goto(origin + 'cloud/#/' + route);
    await page.getByRole('link', { name: label, exact: true }).click();
    await page.getByRole('heading', { name: 'Your account', exact: true }).waitFor();
    assert.equal(new URL(page.url()).pathname, new URL(origin).pathname);
    assert.equal(new URL(page.url()).hash, '#/settings');
  }
  for (const app of ['media/', 'monitor/', '#/settings', '#/apps', '#/search']) {
    await page.goto(origin + app); await page.locator('h1').waitFor();
  }
  for (const app of ['media', 'notes', 'tasks', 'monitor']) {
    await page.goto(origin + app + '/#/settings');
    await page.getByRole('link', { name: 'Open HOME account settings', exact: true }).click();
    await page.getByRole('heading', { name: 'Your account', exact: true }).waitFor();
    assert.equal(new URL(page.url()).pathname, new URL(origin).pathname);
    assert.equal(new URL(page.url()).hash, '#/settings');
  }
  await page.goto(origin + 'media/');
  // A heading or a successful HTTP response does not prove an image decoded.
  const thumbnail = page.locator('.photo-tile').getByRole('img', { name: 'A little room to explore.svg' });
  const decodedAspectRatio = async img => { await img.decode(); return img.naturalWidth / img.naturalHeight; };
  assert.equal(await thumbnail.evaluate(decodedAspectRatio), 1.5);
  await thumbnail.click();
  const original = page.locator('.lightbox-image');
  assert.equal(await original.evaluate(decodedAspectRatio), 1.5);
  await page.goto(origin + '#/apps');
  const notesCard = page.locator('.app-card').filter({ has: page.getByRole('heading', { name: 'HomeNotes', exact: true }) });
  page.once('dialog', dialog => dialog.accept());
  await notesCard.getByRole('button', { name: 'Uninstall', exact: true }).click();
  await notesCard.getByRole('button', { name: 'Install', exact: true }).click();
  await notesCard.getByText('Disabled', { exact: true }).waitFor();
  await notesCard.getByRole('button', { name: 'Enable', exact: true }).click();
  await notesCard.getByRole('link', { name: 'Launch', exact: true }).waitFor();
  await page.reload();
  await notesCard.getByRole('link', { name: 'Launch', exact: true }).waitFor();
  await page.goto(origin + 'notes/');
  await page.getByText('Browser journal', { exact: true }).first().click();
  await page.waitForURL('**/#/notes/*');
  await page.locator('input.note-editor-title').waitFor();
  assert.equal(await page.locator('input.note-editor-title').inputValue(), 'Browser journal');
  // Use the unmodified Vault UI and Argon2id, not a fake unlock implementation.
  await page.goto(origin + 'vault/');
  await page.getByLabel('Master password', { exact: true }).fill('home-demo-master-only');
  await page.getByLabel('Confirm master password').fill('home-demo-master-only');
  await page.getByRole('button', { name: 'Create vault', exact: true }).click();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Continue to my vault' }).click();
  await page.getByRole('button', { name: 'New item' }).click();
  await page.getByLabel('Title', { exact: true }).fill('Browser test login');
  await page.getByLabel('Username', { exact: true }).fill('demo-only');
  await page.getByLabel('Password', { exact: true }).fill('dummy-secret-never-real');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await see('Browser test login');
  await page.reload();
  await page.getByLabel('Master password', { exact: true }).fill('wrong-password');
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await see('That master password is incorrect.');
  await page.getByLabel('Master password', { exact: true }).fill('home-demo-master-only');
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await see('Browser test login');
  await page.getByText('Browser test login', { exact: true }).click();
  assert.equal(await page.getByLabel('Password', { exact: true }).inputValue(), 'dummy-secret-never-real');
  // Copy feedback: record writes in the page instead of touching the machine's real clipboard.
  await page.evaluate(() => { window.__copies = []; navigator.clipboard.writeText = async text => { window.__copies.push(text); }; });
  await page.getByRole('button', { name: 'Copy password' }).click();
  await see('Password copied. The clipboard clears in 30 seconds.');
  assert.deepEqual(await page.evaluate(() => window.__copies), ['dummy-secret-never-real']);
  await page.evaluate(() => { navigator.clipboard.writeText = async () => { throw new DOMException('Blocked by test', 'NotAllowedError'); }; });
  await page.getByRole('button', { name: 'Copy username' }).click();
  await see('The browser blocked copying. Click the page and try again, or copy the username manually.');
  const stored = await page.evaluate(() => new Promise((resolve, reject) => {
    const open = indexedDB.open('home-browser-demo-v1');
    open.onsuccess = () => { const db = open.result; const get = db.transaction('data').objectStore('data').get('state'); get.onsuccess = () => { resolve(JSON.stringify(get.result)); db.close(); }; get.onerror = reject; };
    open.onerror = reject;
  }));
  for (const plain of ['dummy-secret-never-real', 'Browser test login', 'home-demo-master-only']) assert.ok(!stored.includes(plain), 'Vault plaintext must not be persisted');
  // Stale or mistyped project/folder links say so and offer no create controls.
  await page.goto(origin + 'tasks/#/projects/9999');
  await page.getByRole('heading', { name: 'Project not found' }).waitFor();
  assert.equal(await page.getByRole('button', { name: 'Add', exact: true }).count(), 0, 'No Add form for a missing project');
  await page.getByRole('link', { name: 'Back to all tasks' }).click();
  await page.getByRole('heading', { name: 'All tasks' }).waitFor();
  await page.goto(origin + 'tasks/#/projects/4');
  await page.getByRole('heading', { name: 'Getting started' }).waitFor();
  await page.goto(origin + 'notes/#/folders/9999');
  await page.getByRole('heading', { name: 'Folder not found' }).waitFor();
  await page.getByRole('link', { name: 'Back to all notes' }).click();
  await page.getByRole('heading', { name: 'All Notes' }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(origin); await page.locator('h1').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Mobile page must fit viewport');
  await page.screenshot({ path: 'demo-mobile.png', fullPage: true });
  // Every app shell must fit too; long note excerpts and the file table once widened a `1fr` grid track.
  for (const route of ['#/apps', '#/search', '#/settings', 'cloud/', 'cloud/#/settings', 'media/', 'media/#/albums',
    'notes/', 'notes/#/favorites', 'notes/#/templates', 'notes/#/trash', 'tasks/', 'tasks/#/all', 'tasks/#/upcoming', 'monitor/', 'vault/']) {
    await page.goto(origin + route); await page.locator('h1').first().waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${route} must fit a 390px viewport`);
  }
  // Cloud on phones: files first, the sidebar's destinations (including Sign out) one tap away.
  await page.goto(origin + 'cloud/'); await page.getByRole('heading', { name: 'Your files' }).waitFor();
  assert.equal(await page.locator('.dashboard > .sidebar').isVisible(), false, 'Cloud hides its sidebar on phones');
  const cloudNav = page.getByRole('navigation', { name: 'HomeCloud sections' });
  assert.ok(await page.getByRole('heading', { name: 'Your files' }).evaluate(h => h.getBoundingClientRect().top) < 360, 'Files come before secondary actions');
  await cloudNav.getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('heading', { name: 'Cloud preferences' }).waitFor();
  assert.ok(await page.getByRole('button', { name: 'Sign out', exact: true }).isVisible(), 'Sign out is reachable on phones');
  await cloudNav.getByRole('link', { name: 'Files' }).click();
  await page.getByRole('heading', { name: 'Your files' }).waitFor();
  // Every other app hides the sidebar that holds Sign out on phones, so Settings (or Vault's locked
  // screen) must offer exactly one visible Sign out. Hidden sidebar buttons are not counted.
  for (const route of ['#/settings', 'media/#/settings', 'notes/#/settings', 'tasks/#/settings', 'monitor/#/settings', 'vault/']) {
    await page.goto(origin + route); await page.locator('h1').first().waitFor();
    assert.equal(await page.getByRole('button', { name: 'Sign out', exact: true }).count(), 1, `${route} offers Sign out on phones`);
  }
  // Sign out from unlocked Vault Settings on a phone, then sign back in: the vault is locked again.
  await page.getByLabel('Master password', { exact: true }).fill('home-demo-master-only');
  await page.getByRole('button', { name: 'Unlock', exact: true }).click();
  await see('Browser test login');
  await page.locator('.bottom-nav').getByRole('link', { name: 'Settings' }).click();
  await page.getByRole('heading', { name: 'Account' }).waitFor();
  await page.getByRole('button', { name: 'Sign out', exact: true }).click();
  await page.getByRole('heading', { name: 'Welcome back' }).waitFor();
  await page.getByLabel('Username').fill('demo');
  await page.getByLabel('Password').fill('demo-only');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.getByRole('heading', { name: 'Unlock your vault' }).waitFor();
  await page.goto(origin + 'cloud/'); await page.getByRole('heading', { name: 'Your files' }).waitFor();
  await page.setViewportSize({ width: 1440, height: 960 });
  assert.equal(await cloudNav.isVisible(), false, 'Cloud keeps its sidebar on desktop');
  assert.ok(await page.locator('.dashboard > .sidebar').isVisible());
  await page.screenshot({ path: 'demo-desktop.png', fullPage: true });
  const fresh = await browser.newContext(); const freshPage = await fresh.newPage();
  await freshPage.goto(origin + 'vault/'); await freshPage.getByRole('heading', { name: 'Create your vault' }).waitFor();
  await fresh.close();
  page.once('dialog', dialog => dialog.accept());
  // The heading already exists on the old home page. Wait for Reset's actual
  // navigation before that heading can count as evidence of the new page.
  const resetNavigation = page.waitForEvent('framenavigated', frame => frame === page.mainFrame());
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await resetNavigation;
  await page.waitForLoadState('load');
  await page.getByRole('heading', { name: /Good|Still up/ }).waitFor();
  await page.goto(origin + 'vault/'); await page.getByRole('heading', { name: 'Create your vault' }).waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS: seven apps, XHR uploads, concurrent writes, notes/tasks persistence, real Vault encryption/unlock, mobile, fresh browser, reset; no browser errors.');
} finally { await browser.close(); server.kill(); }
