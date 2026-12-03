import { useLocation, useOutletContext } from "react-router-dom";
import NoteListView from "../components/NoteListView.jsx";
import PhoneFolders from "../components/PhoneFolders.jsx";

export default function Notes() {
  // A folder delete lands here and says what happened to its notes.
  const notice = useLocation().state?.notice || "";
  const { folders, foldersStatus, reloadFolders } = useOutletContext();
  return (
    <NoteListView
      title="All Notes"
      notice={notice}
      filterParams={{}}
      emptyMessage="No notes yet. Choose New note to start one."
      folderBar={<PhoneFolders folders={folders} status={foldersStatus} reloadFolders={reloadFolders} />}
    />
  );
}
