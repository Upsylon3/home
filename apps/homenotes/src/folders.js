// Pure helpers for folder navigation and the folder actions. The server enforces
// every rule (unique sibling names, no move into the folder's own subtree);
// these only keep the choices and messages honest before a request is sent.

function byId(folders) {
  return new Map(folders.map((f) => [String(f.id), f]));
}

// "Work / Projects / 2026", following parents up to the top level. A broken or
// cyclic parent chain stops instead of looping.
export function folderPath(folders, id) {
  const index = byId(folders);
  const names = [];
  const seen = new Set();
  let current = index.get(String(id));
  while (current && !seen.has(String(current.id))) {
    seen.add(String(current.id));
    names.unshift(current.name);
    current = current.parentId == null ? null : index.get(String(current.parentId));
  }
  return names.join(" / ");
}

// The folder itself plus every folder below it, as strings.
export function subtreeIds(folders, id) {
  const ids = new Set([String(id)]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const f of folders) {
      if (f.parentId != null && ids.has(String(f.parentId)) && !ids.has(String(f.id))) {
        ids.add(String(f.id));
        grew = true;
      }
    }
  }
  return ids;
}

// Every folder labelled with its full path and sorted by it, so two subfolders
// with the same name stay distinguishable.
export function folderOptions(folders) {
  return folders
    .map((f) => ({ id: f.id, label: folderPath(folders, f.id) }))
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: "base" }));
}

// Where a folder may move: the top level, then every folder outside its own
// subtree, by full path.
export function moveTargets(folders, id) {
  const blocked = subtreeIds(folders, id);
  return [{ id: null, label: "Top level" }, ...folderOptions(folders).filter((t) => !blocked.has(String(t.id)))];
}

// The folders directly inside parentId (null or undefined for the top level), by name.
export function childFolders(folders, parentId) {
  return folders
    .filter((f) => (parentId == null ? f.parentId == null : f.parentId != null && String(f.parentId) === String(parentId)))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
}

function count(n, one, many) {
  return `${n} ${n === 1 ? one : many}`;
}

// What deleting a non-empty folder will do, from the server's refusal counts.
export function deleteConsequence({ childFolderCount = 0, noteCount = 0 }) {
  const parts = [];
  if (noteCount > 0) {
    parts.push(`${count(noteCount, "note moves", "notes move")} to Trash, where you can restore ${noteCount === 1 ? "it" : "them"}`);
  }
  if (childFolderCount > 0) {
    parts.push(`${count(childFolderCount, "subfolder is", "subfolders are")} deleted`);
  }
  return parts.length ? `${parts.join(", and ")}.` : "The folder is empty.";
}

// The notice shown on All Notes after a delete.
export function deletedNotice(name, notesTrashed) {
  return notesTrashed > 0
    ? `Deleted "${name}". ${count(notesTrashed, "note was", "notes were")} moved to Trash.`
    : `Deleted "${name}".`;
}
