import { useId, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api.js";
import { childFolders } from "../folders.js";
import { FolderGlyph, PlusGlyph } from "./icons.jsx";

// Phones hide the sidebar, which holds New note, New folder and the folder tree.
// These blocks carry them into All Notes and every folder page below 760px (the
// .phone-only class hides them on wider screens, where the sidebar is shown).
// Notes and folders are created where you are, so nested folders can be reached
// and made from a phone.

// The way back up from a folder: its parent folder, or All Notes.
export function PhoneFolderUp({ folders, folder }) {
  const parent = folder.parentId == null ? null : folders.find((f) => String(f.id) === String(folder.parentId));
  return (
    <Link className="phone-only phone-folder-up" to={parent ? `/folders/${parent.id}` : "/"}>
      <span aria-hidden="true">‹ </span>
      {parent ? parent.name : "All Notes"}
    </Link>
  );
}

// status is the Layout's folder-list status, so "No folders yet." is never shown
// before the list has loaded.
export default function PhoneFolders({ folders, folder = null, reloadFolders, status = "ready" }) {
  const navigate = useNavigate();
  const headingId = useId();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const here = folder ? folder.id : null;
  const children = childFolders(folders, here);
  const emptyMessage =
    status === "loading" ? "Loading folders…" : status === "failed" ? "Folders couldn't be loaded." : folder ? "No subfolders." : "No folders yet.";

  async function newNote() {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.notes.create(here == null ? {} : { folderId: here });
      navigate(`/notes/${data.note.id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function createFolder(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setBusy(true);
    setError("");
    try {
      await api.folders.create(trimmed, here);
      await reloadFolders();
      setName("");
      setCreating(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function toggleCreating() {
    setCreating((open) => !open);
    setName("");
    setError("");
  }

  return (
    <section className="phone-only phone-folders" aria-labelledby={headingId}>
      <div className="phone-folders-actions">
        <button className="btn btn-primary btn-sm" type="button" onClick={newNote} disabled={busy}>
          <PlusGlyph size={13} /> New note
        </button>
        <button className="btn btn-ghost btn-sm" type="button" onClick={toggleCreating} aria-expanded={creating} disabled={busy}>
          {folder ? "New subfolder" : "New folder"}
        </button>
      </div>

      {creating && (
        <form className="phone-folders-form" onSubmit={createFolder}>
          <input
            className="search-input"
            aria-label={folder ? `New folder inside ${folder.name}` : "New folder name"}
            placeholder="Folder name…"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <button className="btn btn-primary btn-sm" type="submit" disabled={busy || !name.trim()}>
            {busy ? "Creating…" : "Create"}
          </button>
          <button className="btn btn-ghost btn-sm" type="button" onClick={toggleCreating} disabled={busy}>
            Cancel
          </button>
        </form>
      )}

      {error && (
        <div className="error-banner" role="alert">
          {error}
        </div>
      )}

      <h2 id={headingId} className="phone-folders-title">
        {folder ? "Subfolders" : "Folders"}
      </h2>
      {children.length === 0 ? (
        <p className="phone-folders-empty">{emptyMessage}</p>
      ) : (
        <ul className="phone-folder-list">
          {children.map((child) => (
            <li key={child.id}>
              <Link to={`/folders/${child.id}`} className="phone-folder-link">
                <FolderGlyph size={15} />
                <span className="name">{child.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
