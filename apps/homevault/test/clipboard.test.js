import { test } from 'node:test';
import assert from 'node:assert/strict';
import { copySecret, copyMessage, resetPendingClear, CLIPBOARD_CLEAR_MS } from '../src/clipboard.js';

// A fake clipboard and timer queue, so no test touches the real clipboard or waits 30 seconds.
function fixture(t, { rejectWrites = false } = {}) {
  const writes = [], timers = new Map();
  let next = 1;
  const clipboard = { writeText: async text => { writes.push(text); if (rejectWrites) throw new Error('NotAllowedError'); } };
  const schedule = (fn, ms) => { const id = next++; timers.set(id, { fn, ms }); return id; };
  const cancel = id => timers.delete(id);
  const run = () => { const pending = [...timers.values()]; timers.clear(); pending.forEach(({ fn }) => fn()); };
  t.after(() => resetPendingClear(cancel));
  return { writes, timers, run, options: { clipboard, schedule, cancel } };
}
const flush = () => new Promise(resolve => setImmediate(resolve));

test('a successful copy reports success and clears the clipboard after 30 seconds', async t => {
  const f = fixture(t);
  assert.deepEqual(await copySecret('test-secret-value', f.options), { ok: true });
  assert.deepEqual(f.writes, ['test-secret-value']);
  assert.equal(f.timers.size, 1);
  assert.equal([...f.timers.values()][0].ms, CLIPBOARD_CLEAR_MS);
  f.run(); await flush();
  assert.deepEqual(f.writes, ['test-secret-value', '']);
  assert.equal(copyMessage({ ok: true }, 'Password'), 'Password copied. The clipboard clears in 30 seconds.');
});

test('a second copy restarts the clear window instead of stacking clears', async t => {
  const f = fixture(t);
  await copySecret('first-test-value', f.options);
  await copySecret('second-test-value', f.options);
  assert.equal(f.timers.size, 1, 'the earlier clear is cancelled');
  f.run(); await flush();
  assert.deepEqual(f.writes, ['first-test-value', 'second-test-value', '']);
});

test('a rejected write reports a visible failure and schedules nothing', async t => {
  const f = fixture(t, { rejectWrites: true });
  const result = await copySecret('test-secret-value', f.options);
  assert.deepEqual(result, { ok: false, reason: 'blocked' });
  assert.equal(f.timers.size, 0);
  assert.match(copyMessage(result, 'Password'), /blocked copying.*copy the password manually/);
});

test('a missing Clipboard API is reported instead of silently doing nothing', async t => {
  const f = fixture(t);
  for (const clipboard of [undefined, {}]) {
    const result = await copySecret('test-secret-value', { ...f.options, clipboard });
    assert.deepEqual(result, { ok: false, reason: 'unavailable' });
  }
  assert.equal(f.timers.size, 0);
  assert.match(copyMessage({ ok: false, reason: 'unavailable' }, 'Card number'), /Show the card number and copy it manually/);
});

test('empty fields are never written to the clipboard', async t => {
  const f = fixture(t);
  for (const text of ['', undefined, null]) {
    assert.deepEqual(await copySecret(text, f.options), { ok: false, reason: 'empty' });
  }
  assert.deepEqual(f.writes, []);
  assert.equal(copyMessage({ ok: false, reason: 'empty' }, 'Username'), 'There is no username to copy.');
});

test('a clear that the browser rejects is swallowed, never thrown', async t => {
  const f = fixture(t);
  await copySecret('test-secret-value', f.options);
  f.options.clipboard.writeText = async () => { throw new Error('Document is not focused'); };
  f.run(); await flush();
  assert.equal(f.timers.size, 0);
});
