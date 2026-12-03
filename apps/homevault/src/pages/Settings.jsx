import { useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import { api } from "../api.js";
import { useVault } from "../vaultContext.jsx";
import { CopyGlyph } from "../components/icons.jsx";
import RetroControl from "../components/RetroControl.jsx";
import { copySecret, copyMessage } from "../clipboard.js";
import {
  DEFAULT_KDF_PARAMS,
  VERIFIER_PLAINTEXT,
  bytesToBase64,
  generateSalt,
  deriveMasterKeyBits,
  importAesKeyRaw,
  wrapVaultKey,
  encryptString,
  generateRecoveryKeyBytes,
  formatRecoveryKey
} from "../crypto.js";

export default function Settings({ onVaultUpdated }) {
  const { vaultKey, lock } = useVault();
  const navigate = useNavigate();
  const { user, onLogout } = useOutletContext();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [newRecoveryKit, setNewRecoveryKit] = useState(null);
  const [recoveryGenerating, setRecoveryGenerating] = useState(false);
  const [recoveryError, setRecoveryError] = useState("");
  const [recoveryCopied, setRecoveryCopied] = useState(false);
  const [recoveryCopyError, setRecoveryCopyError] = useState("");

  const [deleteConfirmText, setDeleteConfirmText] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  // copySecret() clears the clipboard after 30 seconds (see clipboard.js).
  async function copyNewRecoveryKit() {
    const result = await copySecret(newRecoveryKit);
    setRecoveryCopyError(result.ok ? "" : copyMessage(result, "Recovery key"));
    if (result.ok) {
      setRecoveryCopied(true);
      setTimeout(() => setRecoveryCopied(false), 2000);
    }
  }

  // Deliberately doesn't ask for the CURRENT master password first: the
  // vault is already unlocked (vaultKey is sitting in memory), and
  // "someone with an already-unlocked session" is an explicitly accepted
  // risk in docs/SECURITY.md, mitigated by auto-lock rather than
  // eliminated. Re-deriving from the vaultKey we already have is simpler
  // and no less secure than re-proving what unlocking already proved.
  async function handleChangePassword(e) {
    e.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    if (newPassword.length < 12) {
      setPasswordError("Use at least 12 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Passwords don't match.");
      return;
    }

    setPasswordSaving(true);
    try {
      const salt = generateSalt();
      const masterBits = await deriveMasterKeyBits(newPassword, salt, DEFAULT_KDF_PARAMS);
      const masterWrappingKey = await importAesKeyRaw(masterBits);
      const masterWrap = await wrapVaultKey(vaultKey, masterWrappingKey);
      const verifier = await encryptString(VERIFIER_PLAINTEXT, vaultKey);

      const { data } = await api.vault.rewrap({
        kdfSalt: bytesToBase64(salt),
        kdfParams: DEFAULT_KDF_PARAMS,
        wrappedKeyMaster: masterWrap.ciphertext,
        wrappedKeyMasterIv: masterWrap.iv,
        verifier: verifier.ciphertext,
        verifierIv: verifier.iv
      });

      onVaultUpdated(data.vault);
      setNewPassword("");
      setConfirmPassword("");
      setPasswordMessage("Master password changed.");
    } catch (err) {
      setPasswordError(err.message);
    } finally {
      setPasswordSaving(false);
    }
  }

  async function handleRegenerateRecovery() {
    setRecoveryError("");
    setRecoveryGenerating(true);
    try {
      const recoveryBytes = generateRecoveryKeyBytes();
      const recoveryWrappingKey = await importAesKeyRaw(recoveryBytes);
      const recoveryWrap = await wrapVaultKey(vaultKey, recoveryWrappingKey);

      const { data } = await api.vault.regenerateRecovery({
        wrappedKeyRecovery: recoveryWrap.ciphertext,
        wrappedKeyRecoveryIv: recoveryWrap.iv
      });

      onVaultUpdated(data.vault);
      setNewRecoveryKit(formatRecoveryKey(recoveryBytes));
    } catch (err) {
      setRecoveryError(err.message);
    } finally {
      setRecoveryGenerating(false);
    }
  }

  async function handleDeleteVault() {
    setDeleteError("");
    setDeleting(true);
    try {
      await api.vault.destroy();
      lock();
      navigate("/setup");
      window.location.reload(); // simplest way to force App.jsx to re-check vault existence from scratch
    } catch (err) {
      setDeleteError(err.message);
      setDeleting(false);
    }
  }

  return (
    <div style={{ padding: "20px 24px", maxWidth: 560 }}>
      <h2 style={{ marginTop: 0 }}>Appearance</h2>
      <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
        Retro intensity: how strongly the 1970s console styling shows.
      </p>
      <RetroControl />

      <h2 style={{ marginTop: 32 }}>Account</h2>
      <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
        Signed in as <strong>{user.username}</strong>. Signing out locks the vault and signs you out of every HOME app
        in this browser.
      </p>
      <button className="btn btn-ghost" type="button" onClick={onLogout}>Sign out</button>

      <h2 style={{ marginTop: 32 }}>Change master password</h2>
      <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
        Your vault key doesn't change — only how it's protected does. Every item stays exactly as it is.
        An old password plus an older backup envelope can still expose that key. This does not revoke a
        compromised vault key.
      </p>
      {passwordError && <div className="error-banner" style={{ marginBottom: 12 }}>{passwordError}</div>}
      {passwordMessage && <div className="error-banner" style={{ marginBottom: 12, color: "var(--teal)", borderColor: "var(--teal)" }}>{passwordMessage}</div>}
      <form onSubmit={handleChangePassword}>
        <div className="field">
          <label htmlFor="newPassword">New master password</label>
          <input
            id="newPassword"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        <div className="field">
          <label htmlFor="confirmPassword">Confirm new master password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={passwordSaving}>
          {passwordSaving ? "Saving…" : "Change password"}
        </button>
      </form>

      <hr className="nav-divider" style={{ margin: "28px 0" }} />

      <h2>Device speed</h2>
      <p style={{ color: "var(--text-dim)", fontSize: 13 }}>Measure this browser's password calculation using dummy data. No vault contents or settings are used.</p>
      <a className="btn" href={import.meta.env.BASE_URL + "benchmark.html"} target="_blank" rel="noopener noreferrer">Open device speed test</a>
      <hr className="nav-divider" style={{ margin: "28px 0" }} />

      <h2>Recovery key</h2>
      <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
        Generating a new key replaces the recovery path for the current vault. Save the new key before leaving.
        Old keys can still unlock older backup envelopes, which expose the same vault key. This does not revoke a
        compromised key or re-encrypt your items.
      </p>
      {recoveryError && <div className="error-banner" style={{ marginBottom: 12 }}>{recoveryError}</div>}
      {newRecoveryKit ? (
        <>
          <div className="recovery-kit-box">{newRecoveryKit}</div>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={copyNewRecoveryKit}
          >
            <CopyGlyph size={15} /> {recoveryCopied ? "Copied — clears in 30s" : "Copy"}
          </button>
          <p role="status" aria-live="polite" className={recoveryCopyError ? "error-banner copy-status" : "copy-status"}>{recoveryCopyError}</p>
        </>
      ) : (
        <button className="btn btn-ghost" type="button" onClick={handleRegenerateRecovery} disabled={recoveryGenerating}>
          {recoveryGenerating ? "Generating…" : "Generate a new recovery key"}
        </button>
      )}

      <div className="danger-zone">
        <h3>Danger zone</h3>
        <p style={{ fontSize: 13 }}>
          Deleting removes this vault and every active or trashed item from the current server. There is no undo
          here. Backups, exports and already-unlocked devices can retain copies; this is not secure erasure.
        </p>
        {deleteError && <div className="error-banner" style={{ marginBottom: 12 }}>{deleteError}</div>}
        <div className="field">
          <label htmlFor="deleteConfirm">Type DELETE to confirm</label>
          <input id="deleteConfirm" value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value)} />
        </div>
        <button
          className="btn-danger-ghost btn"
          type="button"
          disabled={deleteConfirmText !== "DELETE" || deleting}
          onClick={handleDeleteVault}
        >
          {deleting ? "Deleting…" : "Delete vault permanently"}
        </button>
      </div>
    </div>
  );
}
