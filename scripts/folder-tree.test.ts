import assert from 'node:assert/strict';
import test from 'node:test';
import { buildFolderTree, flattenFolderTree } from '../webapp/src/lib/folder-tree';

const tree = buildFolderTree(['a', 'a/b', 'a/b/c', 'missing/child', 'a'].map((decName, id) => ({
  id: String(id), name: 'opaque', decName,
})));
test('only exact parents nest and duplicate names retain distinct IDs', () => {
  const rows = flattenFolderTree(tree, new Set());
  assert.deepEqual(rows.map(r => [r.folder.id, r.label, r.depth]), [
    ['0', 'a', 0], ['1', 'b', 1], ['2', 'c', 2], ['3', 'missing/child', 0], ['4', 'a', 0],
  ]);
});
test('collapse hides just the descendants of the selected ID', () => {
  assert.deepEqual(flattenFolderTree(tree, new Set(['0'])).map(r => r.folder.id), ['0', '3', '4']);
});
