// Canonical HOME destinations; copied by design/sync-assets.sh. HOME is served
// at the site root (its dev server listens on 5174); the static demo supplies
// its hash-router base at build time. Never add tokens.
export const homeUrl = import.meta.env.VITE_HOME_URL || (import.meta.env.DEV ? 'http://localhost:5174/' : '/');
export const homeAccountUrl = homeUrl + 'settings';
// Accounts are created in HOME only, which handles the owner's setup code.
export const homeRegisterUrl = homeUrl + 'register';
