import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, canRetry } from "../api.js";
import PhotoGrid from "../components/PhotoGrid.jsx";
import Lightbox from "../components/Lightbox.jsx";
import Modal from "../components/Modal.jsx";
import AuthImage from "../components/AuthImage.jsx";
import VideoPoster from '../components/VideoPoster.jsx';
import { TrashGlyph } from "../components/icons.jsx";

function AddPhotosModal({ album, existingIds, onClose, onAdded }) {
  const [library, setLibrary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(() => new Set());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .library({})
      .then(({ data }) => setLibrary(data.files.filter((f) => !existingIds.has(f.id))))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [existingIds]);

  function toggle(id) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleAdd() {
    if (selected.size === 0) return;
    setSaving(true);
    setError("");
    try {
      await api.albums.addItems(album.id, Array.from(selected));
      onAdded();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title={`Add photos to "${album.name}"`} onClose={onClose}>
      {error && <div className="error-banner">{error}</div>}
      {loading ? (
        <div className="loading-state">Loading your library…</div>
      ) : library.length === 0 ? (
        <p style={{ color: "var(--text-dim)", fontSize: 13 }}>
          Everything in your library is already in this album.
        </p>
      ) : (
        <>
          <div className="photo-picker-grid">
            {library.map((file) => (
              <button
                key={file.id}
                type="button"
                className={`photo-picker-tile${selected.has(file.id) ? " selected" : ""}`}
                aria-label={`Select ${file.name}`} aria-pressed={selected.has(file.id)}
                onClick={() => toggle(file.id)}
              >
                {file.kind === "image" ? (
                  <AuthImage
                    src={api.thumbnailUrl(file.id)}
                    alt={file.name}
                    className="photo-tile-img"
                    placeholder={<div className="photo-tile-placeholder" />}
                  />
                ) : file.kind === 'video' ? <VideoPoster file={file} /> : (
                  <div className="photo-tile-video-placeholder" />
                )}
              </button>
            ))}
          </div>
          <button
            className="btn btn-primary btn-block"
            style={{ marginTop: 14 }}
            disabled={selected.size === 0 || saving}
            onClick={handleAdd}
          >
            {saving ? "Adding…" : `Add ${selected.size || ""} photo${selected.size === 1 ? "" : "s"}`}
          </button>
        </>
      )}
    </Modal>
  );
}

export default function AlbumDetail() {
  const { albumId } = useParams();
  const navigate = useNavigate();
  const [album, setAlbum] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loadFailure, setLoadFailure] = useState(null); // { missing, retryable } after a failed load
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    setLoadFailure(null);
    try {
      // The album's own answer decides the page: a missing album is "not found"
      // even if its photo list failed for another reason.
      const [albumResult, libraryResult] = await Promise.allSettled([api.albums.get(albumId), api.library({ albumId })]);
      if (albumResult.status === "rejected") throw albumResult.reason;
      if (libraryResult.status === "rejected") throw libraryResult.reason;
      setAlbum(albumResult.value.data.album);
      setNameDraft(albumResult.value.data.album.name);
      setFiles(libraryResult.value.data.files);
    } catch (err) {
      setError(err.message);
      setLoadFailure({ missing: err.status === 404, retryable: canRetry(err) });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [albumId]);

  async function handleToggleFavorite(file) {
    try {
      if (file.favorited) await api.unfavorite(file.id);
      else await api.favorite(file.id);
      setFiles((prev) => prev.map((f) => (f.id === file.id ? { ...f, favorited: !f.favorited } : f)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRemoveFromAlbum(file) {
    try {
      await api.albums.removeItem(albumId, file.id);
      setFiles((prev) => prev.filter((f) => f.id !== file.id));
      setLightboxIndex(null);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRename(e) {
    e.preventDefault();
    const name = nameDraft.trim();
    if (!name || name === album.name) {
      setRenaming(false);
      return;
    }
    try {
      const { data } = await api.albums.rename(albumId, name);
      setAlbum(data.album);
      setRenaming(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete() {
    if (!window.confirm(`Delete "${album.name}"? The photos themselves stay right where they are in HomeCloud.`)) {
      return;
    }
    try {
      await api.albums.remove(albumId);
      navigate("/albums");
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <div className="loading-state">Loading album…</div>;
  if (!album) {
    // A 404 is a deleted album or a wrong link: retrying cannot help, so say so and
    // offer the way back. Retry is only for network and server failures.
    const missing = loadFailure?.missing;
    return (
      <main className="page">
        <div className="page-header">
          <h1 className="page-title">{missing ? "Album not found" : "Couldn't open this album"}</h1>
        </div>
        <div className="empty-state">
          {missing ? (
            <p>This album was deleted, or the link is wrong. Deleting an album keeps its photos and videos in your library.</p>
          ) : (
            <p role="alert">{error}</p>
          )}
          {loadFailure?.retryable && (
            <p>
              <button className="btn btn-ghost" onClick={load}>Retry loading album</button>
            </p>
          )}
          <p>
            <Link to="/albums">Back to albums</Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="page-header">
        {renaming ? (
          <form onSubmit={handleRename} style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input
              className="search-input"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              autoFocus
              onBlur={handleRename}
            />
          </form>
        ) : (
          <h1 className="page-title" onClick={() => setRenaming(true)} title="Click to rename" style={{ cursor: "text" }}>
            {album.name}
          </h1>
        )}
        <div className="page-toolbar">
          <button className="btn btn-primary" style={{ width: "auto", padding: "8px 16px" }} onClick={() => setShowPicker(true)}>
            Add photos
          </button>
          <button className="btn-danger-ghost" onClick={handleDelete}>
            Delete album
          </button>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}

      <PhotoGrid
        files={files}
        onOpen={(file) => setLightboxIndex(files.findIndex((f) => f.id === file.id))}
        onToggleFavorite={handleToggleFavorite}
        emptyMessage="No photos in this album yet — add some to get started."
      />

      {lightboxIndex !== null && (
        <Lightbox
          files={files}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
          onToggleFavorite={handleToggleFavorite}
          extraAction={
            <button
              className="icon-btn"
              onClick={() => handleRemoveFromAlbum(files[lightboxIndex])}
              aria-label="Remove from this album"
              title="Remove from this album"
            >
              <TrashGlyph size={16} />
            </button>
          }
        />
      )}

      {showPicker && (
        <AddPhotosModal
          album={album}
          existingIds={new Set(files.map((f) => f.id))}
          onClose={() => setShowPicker(false)}
          onAdded={() => {
            setShowPicker(false);
            load();
          }}
        />
      )}
    </main>
  );
}
