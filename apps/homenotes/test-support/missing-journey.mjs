import assert from 'node:assert/strict';

// A note link that answers 404 (deleted, or a wrong ID) must say "Note not found"
// and lead back, with no Retry. Network and server failures keep Retry; other
// refusals lead back without it. Faults are injected in the page's fetch, which
// works in the demo (whose API answers inside the browser) and against real
// Core/Cloud/Notes. Used by the demo gate and save-browser.cjs.
export async function verifyMissingNote(browser, origin, { token, route = path => `notes/#${path}` } = {}) {
  const context = await browser.newContext();
  if (token) await context.addInitScript(value => localStorage.setItem('home_session_token', value), token);
  await context.addInitScript(() => {
    const network = window.fetch.bind(window);
    window.fetch = (input, init) => {
      const url = String(input instanceof Request ? input.url : input);
      const fault = JSON.parse(sessionStorage.getItem('home-test-fault') || 'null');
      if (!fault || !fault.match.some(part => url.includes(part))) return network(input, init);
      if (fault.status === 0) return Promise.reject(new TypeError(fault.message));
      return Promise.resolve(new Response(JSON.stringify({ error: fault.message }), { status: fault.status, headers: { 'Content-Type': 'application/json' } }));
    };
  });
  const page = await context.newPage();
  const pageErrors = [];
  const consoleErrors = [];
  page.on('pageerror', err => pageErrors.push(err.message));
  page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text()); });
  const heading = name => page.getByRole('heading', { name, exact: true, level: 1 }).waitFor();
  const retry = page.getByRole('button', { name: 'Retry loading note', exact: true });
  const fault = value => page.evaluate(v => (v ? sessionStorage.setItem('home-test-fault', JSON.stringify(v)) : sessionStorage.removeItem('home-test-fault')), value);
  const missing = `/notes/987654321`;
  const openMissing = async () => {
    await page.getByRole('link', { name: 'Back to all notes', exact: true }).click();
    await heading('All Notes');
    await page.goto(origin + route(missing));
  };
  try {
    await page.goto(origin + route(missing));
    await heading('Note not found');
    await page.getByText('This note was deleted, or the link is wrong.', { exact: true }).waitFor();
    assert.equal(await retry.count(), 0, 'A 404 offers no retry');

    // A server error and a network failure can be retried; once the server
    // answers 404, the page says so.
    for (const [status, message] of [[503, 'Notes is restarting.'], [0, 'Failed to fetch']]) {
      await fault({ match: [`/homenotes${missing}`], status, message });
      await openMissing();
      await heading("Couldn't open this note");
      await page.getByRole('alert').filter({ hasText: message }).waitFor();
      await fault(null);
      await retry.click();
      await heading('Note not found');
    }

    // Any other refusal will not change on retry either.
    await fault({ match: [`/homenotes${missing}`], status: 403, message: 'Not your note.' });
    await openMissing();
    await heading("Couldn't open this note");
    await page.getByRole('alert').filter({ hasText: 'Not your note.' }).waitFor();
    assert.equal(await retry.count(), 0, 'A 403 offers no retry');
    await fault(null);
    await page.getByRole('link', { name: 'Back to all notes', exact: true }).click();
    await heading('All Notes');

    assert.deepEqual(pageErrors, []);
    // Only the real 404s are logged by the browser; injected answers are not.
    assert.ok(consoleErrors.every(e => /status of 404\b/.test(e)), JSON.stringify(consoleErrors));
  } finally {
    await context.close();
  }
}
