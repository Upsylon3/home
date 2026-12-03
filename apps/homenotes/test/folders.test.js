import { test } from 'node:test';
import assert from 'node:assert/strict';
import { folderPath, subtreeIds, moveTargets, folderOptions, childFolders, deleteConsequence, deletedNotice } from '../src/folders.js';

const folders = [
  { id: 1, name: 'Work', parentId: null },
  { id: 2, name: 'Projects', parentId: 1 },
  { id: 3, name: '2026', parentId: 2 },
  { id: 4, name: 'archive', parentId: null },
  { id: 5, name: 'Recipes', parentId: 4 }
];

test('folder paths follow parents and stop on a broken or cyclic chain', () => {
  assert.equal(folderPath(folders, 3), 'Work / Projects / 2026');
  assert.equal(folderPath(folders, '4'), 'archive');
  assert.equal(folderPath([{ id: 9, name: 'Orphan', parentId: 99 }], 9), 'Orphan');
  assert.equal(folderPath([{ id: 1, name: 'A', parentId: 2 }, { id: 2, name: 'B', parentId: 1 }], 1), 'B / A');
  assert.equal(folderPath(folders, 404), '');
});

test('a folder cannot be offered a destination inside its own subtree', () => {
  assert.deepEqual([...subtreeIds(folders, 1)].sort(), ['1', '2', '3']);
  const targets = moveTargets(folders, 1);
  assert.deepEqual(targets.map(t => t.id), [null, 4, 5]);
  assert.deepEqual(targets.map(t => t.label), ['Top level', 'archive', 'archive / Recipes']);
  assert.deepEqual(moveTargets(folders, 3).map(t => t.label), ['Top level', 'archive', 'archive / Recipes', 'Work', 'Work / Projects']);
});

test('folder choices use full paths, so same-named subfolders stay distinct', () => {
  const twins = [...folders, { id: 6, name: 'Projects', parentId: 4 }];
  assert.deepEqual(folderOptions(twins).map(t => t.label), ['archive', 'archive / Projects', 'archive / Recipes', 'Work', 'Work / Projects', 'Work / Projects / 2026']);
  assert.deepEqual(folderOptions([]), []);
});

test('phones list the folders one level down, by name', () => {
  assert.deepEqual(childFolders(folders, null).map(f => f.name), ['archive', 'Work']);
  assert.deepEqual(childFolders(folders, undefined).map(f => f.id), [4, 1]);
  assert.deepEqual(childFolders(folders, 1).map(f => f.name), ['Projects']);
  assert.deepEqual(childFolders(folders, '2').map(f => f.name), ['2026']);
  assert.deepEqual(childFolders(folders, 3), []);
});

test('delete messages state exactly what moves to Trash and what is deleted', () => {
  assert.equal(deleteConsequence({ noteCount: 1 }), '1 note moves to Trash, where you can restore it.');
  assert.equal(deleteConsequence({ noteCount: 3, childFolderCount: 1 }), '3 notes move to Trash, where you can restore them, and 1 subfolder is deleted.');
  assert.equal(deleteConsequence({ childFolderCount: 2 }), '2 subfolders are deleted.');
  assert.equal(deleteConsequence({}), 'The folder is empty.');
  assert.equal(deletedNotice('Work', 0), 'Deleted "Work".');
  assert.equal(deletedNotice('Work', 2), 'Deleted "Work". 2 notes were moved to Trash.');
});
