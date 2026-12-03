import { Link, useParams, useOutletContext } from "react-router-dom";
import NoteListView from "../components/NoteListView.jsx";
import FolderActions from "../components/FolderActions.jsx";
import PhoneFolders, { PhoneFolderUp } from "../components/PhoneFolders.jsx";

export default function FolderView() {
  const { folderId } = useParams();
  const { folders, foldersStatus, reloadFolders } = useOutletContext();
  const folder = folders.find((f) => String(f.id) === folderId);

  // Wait for the folder list, so a missing folder is never requested from the server.
  if (foldersStatus === "loading") {
    return (
      <main className="page">
        <div className="loading-state">Loading notes…</div>
      </main>
    );
  }

  // A deleted folder or a mistyped link: say so instead of showing an empty folder
  // that the server would refuse to list.
  if (foldersStatus === "ready" && !folder) {
    return (
      <main className="page">
        <div className="page-header">
          <h1 className="page-title">Folder not found</h1>
        </div>
        <div className="empty-state">
          <p>This folder was deleted, or the link is wrong.</p>
          <p>
            <Link to="/">Back to all notes</Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <NoteListView
      key={folderId}
      title={folder ? folder.name : "Folder"}
      filterParams={{ folderId }}
      emptyMessage="No notes in this folder yet."
      actions={folder ? <FolderActions folder={folder} folders={folders} reloadFolders={reloadFolders} /> : null}
      back={folder ? <PhoneFolderUp folders={folders} folder={folder} /> : null}
      folderBar={folder ? <PhoneFolders key={folderId} folders={folders} folder={folder} reloadFolders={reloadFolders} /> : null}
    />
  );
}
