import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { moveTargets, folderPath, deleteConsequence, deletedNotice } from "../folders.js";
import Modal from "./Modal.jsx";

// Rename, move and delete for the folder whose page is open. The server checks
// every rule; its message is shown as is when it refuses. Deleting asks first,
// and when the folder is not empty the server's refusal supplies the exact counts
// for a second confirmation before anything goes to Trash.
export default function FolderActions({ folder, folders, reloadFolders }) {
  const navigate = useNavigate();
  const [dialog, setDialog] = useState(null); // "rename" | "move" | "delete"
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState("");
  const [contents, setContents] = useState(null); // server counts once a delete is refused
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function open(kind) {
    setDialog(kind);
    setName(folder.name);
    setParentId(folder.parentId == null ? "" : String(folder.parentId));
    setContents(null);
    setError("");
  }

  function close() {
    if (!busy) setDialog(null);
  }

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function handleRename(e) {
    e.preventDefault();
    run(async () => {
      await api.folders.rename(folder.id, name);
      await reloadFolders();
      setDialog(null);
    });
  }

  function handleMove(e) {
    e.preventDefault();
    run(async () => {
      await api.folders.move(folder.id, parentId === "" ? null : Number(parentId));
      await reloadFolders();
      setDialog(null);
    });
  }

  function handleDelete() {
    run(async () => {
      let notesTrashed = 0;
      try {
        ({ notesTrashed = 0 } = (await api.folders.remove(folder.id, contents ? true : undefined)).data || {});
      } catch (err) {
        if (!contents && err.status === 409 && err.data) {
          setContents({ childFolderCount: err.data.childFolderCount || 0, noteCount: err.data.noteCount || 0 });
          return;
        }
        throw err;
      }
      setDialog(null);
      // Leave the folder's page before the list refreshes, so "Folder not found" never flashes.
      navigate("/", { replace: true, state: { notice: deletedNotice(folder.name, notesTrashed) } });
      reloadFolders();
    });
  }

  const currentParent = folder.parentId == null ? "" : String(folder.parentId);
  const targets = moveTargets(folders, folder.id);

  return (
    <>
      <button className="btn btn-ghost btn-sm" type="button" onClick={() => open("rename")}>
        Rename
      </button>
      <button className="btn btn-ghost btn-sm" type="button" onClick={() => open("move")}>
        Move
      </button>
      <button className="btn btn-danger-ghost btn-sm" type="button" onClick={() => open("delete")}>
        Delete folder
      </button>

      {dialog === "rename" && (
        <Modal title="Rename folder" onClose={close}>
          <form onSubmit={handleRename}>
            <div className="field">
              <label htmlFor="folder-name">Folder name</label>
              <input id="folder-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} autoFocus required />
            </div>
            {error && <div className="error-banner" role="alert">{error}</div>}
            <div className="dialog-actions">
              <button className="btn btn-primary" type="submit" disabled={busy || !name.trim() || name.trim() === folder.name}>
                {busy ? "Renaming…" : "Rename"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={close} disabled={busy}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {dialog === "move" && (
        <Modal title={`Move "${folder.name}"`} onClose={close}>
          <form onSubmit={handleMove}>
            <div className="field">
              <label htmlFor="folder-parent">Move into</label>
              <select id="folder-parent" value={parentId} onChange={(e) => setParentId(e.target.value)} autoFocus>
                {targets.map((t) => (
                  <option key={t.id ?? "top"} value={t.id == null ? "" : String(t.id)}>
                    {t.label}
                    {(t.id == null ? "" : String(t.id)) === currentParent ? " (current)" : ""}
                  </option>
                ))}
              </select>
            </div>
            <p className="auth-subtitle">
              Its notes and subfolders move with it. A folder can't go inside itself or one of its own subfolders.
            </p>
            {error && <div className="error-banner" role="alert">{error}</div>}
            <div className="dialog-actions">
              <button className="btn btn-primary" type="submit" disabled={busy || parentId === currentParent}>
                {busy ? "Moving…" : "Move"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={close} disabled={busy}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {dialog === "delete" && (
        <Modal title={`Delete "${folderPath(folders, folder.id) || folder.name}"?`} onClose={close}>
          {contents ? (
            <p className="auth-subtitle">This folder isn't empty. Deleting it: {deleteConsequence(contents)}</p>
          ) : (
            <p className="auth-subtitle">
              Any notes inside move to Trash, where you can restore them, and its subfolders are deleted. If it holds
              anything, you'll see exactly what before it happens.
            </p>
          )}
          {error && <div className="error-banner" role="alert">{error}</div>}
          <div className="dialog-actions">
            <button className="btn btn-danger-ghost" type="button" onClick={handleDelete} disabled={busy}>
              {busy ? "Deleting…" : contents && contents.noteCount > 0 ? "Delete and move notes to Trash" : "Delete folder"}
            </button>
            <button className="btn btn-ghost" type="button" onClick={close} disabled={busy} autoFocus>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
