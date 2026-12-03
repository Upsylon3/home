import assert from 'node:assert/strict';

// Folder management through the production Notes UI: move, rename (a name clash
// is refused by the server), then delete with the exact Trash count. Used by the
// demo browser gate and by the real Core/Cloud/Notes fixture (save-browser.cjs).
export async function verifyFolderManagement(browser, origin, { token, notePattern = '**/#/notes/*' } = {}) {
  const context = await browser.newContext();
  if (token) await context.addInitScript(value => localStorage.setItem('home_session_token', value), token);
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  const see = text => page.getByText(text, { exact: true }).waitFor();
  const dialog = page.getByRole('dialog');
  try {
    await page.goto(origin + 'notes/');
    await page.getByRole('heading', { name: 'All Notes' }).waitFor();
    for (const name of ['Gate parent', 'Gate child', 'Gate other']) {
      await page.getByRole('button', { name: 'New folder' }).click();
      await page.getByPlaceholder('Folder name…').fill(name);
      await page.getByPlaceholder('Folder name…').press('Enter');
      await page.getByRole('link', { name, exact: true }).waitFor();
    }
    await page.getByRole('button', { name: 'New note', exact: true }).click();
    await page.waitForURL(notePattern);
    await page.getByLabel('Note title', { exact: true }).fill('Gate folder note');
    await page.getByLabel('Folder', { exact: true }).selectOption({ label: 'Gate child' });
    await page.getByRole('status').filter({ hasText: /^Saved$/ }).waitFor();

    await page.getByRole('link', { name: 'Gate child', exact: true }).click();
    await page.getByRole('heading', { name: 'Gate child' }).waitFor();
    await see('Gate folder note');
    await page.getByRole('button', { name: 'Move', exact: true }).click();
    await page.getByLabel('Move into').selectOption({ label: 'Gate parent' });
    await dialog.getByRole('button', { name: 'Move', exact: true }).click();
    await dialog.waitFor({ state: 'detached' });

    await page.getByRole('link', { name: 'Gate parent', exact: true }).click();
    await page.getByRole('heading', { name: 'Gate parent' }).waitFor();
    await page.getByRole('button', { name: 'Move', exact: true }).click();
    const destinations = await page.getByLabel('Move into').locator('option').allTextContents();
    assert.ok(!destinations.some(label => label.includes('Gate child')), 'A folder is never offered its own subfolder as a destination');
    await dialog.getByRole('button', { name: 'Cancel' }).click();

    await page.getByRole('button', { name: 'Rename', exact: true }).click();
    await page.getByLabel('Folder name').fill('gate OTHER');
    await dialog.getByRole('button', { name: 'Rename', exact: true }).click();
    await see('A folder with that name already exists here.');
    await page.getByLabel('Folder name').fill('Gate renamed');
    await dialog.getByRole('button', { name: 'Rename', exact: true }).click();
    await page.getByRole('heading', { name: 'Gate renamed' }).waitFor();

    await page.getByRole('button', { name: 'Delete folder', exact: true }).click();
    await dialog.getByRole('button', { name: 'Delete folder', exact: true }).click();
    await see("This folder isn't empty. Deleting it: 1 note moves to Trash, where you can restore it, and 1 subfolder is deleted.");
    await page.getByRole('button', { name: 'Delete and move notes to Trash' }).click();
    await page.getByRole('heading', { name: 'All Notes' }).waitFor();
    await see('Deleted "Gate renamed". 1 note was moved to Trash.');
    assert.equal(await page.getByRole('link', { name: 'Gate child', exact: true }).count(), 0, 'The subfolder went with its parent');
    await page.getByRole('link', { name: 'Trash', exact: true }).first().click();
    await see('Gate folder note');

    assert.deepEqual(pageErrors, []);
    // Browsers log the two refusals this journey asks for (the name clash and the
    // non-empty delete) when the request leaves the page. Anything else fails.
    assert.ok(consoleErrors.length <= 2 && consoleErrors.every(e => /status of 409\b/.test(e)), JSON.stringify(consoleErrors));
  } finally {
    await context.close();
  }
}

// Phones hide the sidebar, so All Notes and folder pages must offer New note,
// New folder and the folders one level down, nested ones included, plus a way
// back up. Used by the demo browser gate and the real Core/Cloud/Notes fixture.
export async function verifyPhoneFolders(browser, origin, { token, notePattern = '**/#/notes/*' } = {}) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  if (token) await context.addInitScript(value => localStorage.setItem('home_session_token', value), token);
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  const heading = name => page.getByRole('heading', { name, exact: true, level: 1 }).waitFor();
  const link = name => page.getByRole('link', { name, exact: true });
  const fits = async where => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${where} must fit a 390px viewport`);
  try {
    await page.goto(origin + 'notes/');
    await heading('All Notes');
    assert.equal(await page.locator('.sidebar').isVisible(), false, 'Notes hides its sidebar on phones');

    await page.getByRole('button', { name: 'New folder', exact: true }).click();
    await page.getByLabel('New folder name', { exact: true }).fill('Phone trip');
    await page.getByRole('button', { name: 'Create', exact: true }).click();
    await link('Phone trip').click();
    await heading('Phone trip');
    await page.getByRole('heading', { name: 'Subfolders', exact: true }).waitFor();
    await page.getByText('No subfolders.', { exact: true }).waitFor();

    await page.getByRole('button', { name: 'New subfolder', exact: true }).click();
    await page.getByLabel('New folder inside Phone trip', { exact: true }).fill('Phone day 1');
    await page.getByLabel('New folder inside Phone trip', { exact: true }).press('Enter');
    await link('Phone day 1').click();
    await heading('Phone day 1');
    await fits('A nested folder page');

    await page.getByRole('button', { name: 'New note', exact: true }).click();
    await page.waitForURL(notePattern);
    await page.getByLabel('Note title', { exact: true }).fill('Phone nested note');
    await page.getByRole('status').filter({ hasText: /^Saved$/ }).waitFor();
    const folder = page.getByLabel('Folder', { exact: true });
    assert.equal(await folder.locator('option:checked').textContent(), 'Phone trip / Phone day 1', 'A note made in a folder starts there');

    await page.locator('.bottom-nav').getByRole('link', { name: 'Notes', exact: true }).click();
    await heading('All Notes');
    await link('Phone trip').click();
    await heading('Phone trip');
    await link('Phone day 1').click();
    await heading('Phone day 1');
    await page.getByText('Phone nested note', { exact: true }).waitFor();
    await link('Phone trip').click();
    await heading('Phone trip');
    await link('All Notes').click();
    await heading('All Notes');

    // Clean up through the folder page's own actions, which must also work at this width.
    await link('Phone trip').click();
    await heading('Phone trip');
    await page.getByRole('button', { name: 'Delete folder', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Delete folder', exact: true }).click();
    await page.getByRole('button', { name: 'Delete and move notes to Trash' }).click();
    await page.getByText('Deleted "Phone trip". 1 note was moved to Trash.', { exact: true }).waitFor();
    assert.equal(await link('Phone trip').count(), 0);
    await fits('All Notes');

    assert.deepEqual(pageErrors, []);
    // The one refusal this journey asks for (deleting a non-empty folder) is logged by the browser.
    assert.ok(consoleErrors.length <= 1 && consoleErrors.every(e => /status of 409\b/.test(e)), JSON.stringify(consoleErrors));
  } finally {
    await context.close();
  }
}
