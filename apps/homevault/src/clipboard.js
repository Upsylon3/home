// Every Vault copy goes through copySecret() so each one reports a visible
// result and gets the same best-effort clear.
//
// Clearing writes an empty string after CLIPBOARD_CLEAR_MS, for the same
// reason Bitwarden and 1Password clear: clipboard history, clipboard
// managers and cross-device sync can otherwise keep a secret indefinitely.
// It clears unconditionally instead of reading the clipboard back first,
// because reading needs a separate clipboard-read permission prompt. Only
// one clear is pending at a time, and each new copy restarts the window.
// It is best effort: a closed tab cancels the timer, and browsers may reject
// the write while the page is not focused.

export const CLIPBOARD_CLEAR_MS = 30 * 1000;

let pendingClear = null;

/**
 * Copy `text`, then schedule the clear.
 * Resolves to { ok: true } or { ok: false, reason: "empty" | "unavailable" | "blocked" }.
 * Never rejects, so callers always have a result to show.
 */
export async function copySecret(text, {
  clipboard = globalThis.navigator?.clipboard,
  clearAfterMs = CLIPBOARD_CLEAR_MS,
  schedule = setTimeout,
  cancel = clearTimeout
} = {}) {
  if (typeof text !== "string" || text === "") return { ok: false, reason: "empty" };
  if (typeof clipboard?.writeText !== "function") return { ok: false, reason: "unavailable" };
  try {
    await clipboard.writeText(text);
  } catch {
    return { ok: false, reason: "blocked" };
  }
  if (pendingClear !== null) cancel(pendingClear);
  pendingClear = schedule(() => {
    pendingClear = null;
    Promise.resolve().then(() => clipboard.writeText("")).catch(() => {});
  }, clearAfterMs);
  return { ok: true };
}

/** The sentence to show after copySecret() resolves, for a field such as "Password". */
export function copyMessage(result, label) {
  if (result.ok) return `${label} copied. The clipboard clears in ${Math.round(CLIPBOARD_CLEAR_MS / 1000)} seconds.`;
  switch (result.reason) {
    case "empty": return `There is no ${label.toLowerCase()} to copy.`;
    case "unavailable": return `This browser does not allow copying here. Show the ${label.toLowerCase()} and copy it manually.`;
    default: return `The browser blocked copying. Click the page and try again, or copy the ${label.toLowerCase()} manually.`;
  }
}

/** For tests: forget a pending clear without running it. */
export function resetPendingClear(cancel = clearTimeout) {
  if (pendingClear !== null) cancel(pendingClear);
  pendingClear = null;
}
