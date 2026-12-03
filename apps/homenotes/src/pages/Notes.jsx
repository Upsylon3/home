import { useLocation } from "react-router-dom";
import NoteListView from "../components/NoteListView.jsx";

export default function Notes() {
  // A folder delete lands here and says what happened to its notes.
  const notice = useLocation().state?.notice || "";
  return (
    <NoteListView
      title="All Notes"
      notice={notice}
      filterParams={{}}
      emptyMessage="No notes yet — create one from the sidebar to get started."
    />
  );
}
