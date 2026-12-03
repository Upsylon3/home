import { test } from 'node:test';
import assert from 'node:assert/strict';
import { api, setToken, getToken, canRetry } from '../src/api.js';

test('an in-flight save from an old session cannot clear a new login', async t => {
  const storage = new Map();
  const events = [];
  Object.defineProperty(globalThis, 'localStorage', { value: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key)
  }, configurable: true });
  Object.defineProperty(globalThis, 'window', { value: { dispatchEvent: event => events.push(event.type) }, configurable: true });
  let finish;
  t.mock.method(globalThis, 'fetch', () => new Promise(resolve => { finish = resolve; }));
  setToken('old-session');
  const saving = api.notes.update(1, { content: 'draft' });
  setToken('new-session');
  finish(new Response(JSON.stringify({ error: 'Session expired' }), { status: 401, headers: { 'Content-Type': 'application/json' } }));
  await assert.rejects(saving, /Session expired/);
  assert.equal(getToken(), 'new-session');
  assert.deepEqual(events, []);
});

test('a refused folder delete keeps its status and counts for the confirmation', async t => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push([url, options.method]);
    return new Response(JSON.stringify({ error: "This folder isn't empty.", childFolderCount: 1, noteCount: 2 }), { status: 409, headers: { 'Content-Type': 'application/json' } });
  });
  const error = await api.folders.remove(7).catch(err => err);
  assert.equal(error.message, "This folder isn't empty.");
  assert.equal(error.status, 409);
  assert.deepEqual(error.data, { error: "This folder isn't empty.", childFolderCount: 1, noteCount: 2 });
  await api.folders.remove(7, true).catch(() => {});
  assert.deepEqual(calls, [['/api/homenotes/note-folders/7', 'DELETE'], ['/api/homenotes/note-folders/7?force=true', 'DELETE']]);
});

test('a missing note is a 404 that no retry can fix; network and server failures can be retried', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('{"error":"Note not found."}', { status: 404, headers: { 'Content-Type': 'application/json' } }));
  const missing = await api.notes.get(404404).catch(err => err);
  assert.equal(missing.status, 404);
  assert.equal(canRetry(missing), false);
  assert.equal(canRetry(Object.assign(new Error('Forbidden'), { status: 403 })), false);
  assert.equal(canRetry(Object.assign(new Error('Unavailable'), { status: 503 })), true);
  assert.equal(canRetry(new TypeError('Failed to fetch')), true);
});
