const test = require('node:test');
const assert = require('node:assert/strict');

function makeArea(initial) {
  const store = Object.assign({}, initial);
  return {
    _store: store,
    get(keys, cb) {
      const list = Array.isArray(keys) ? keys : keys == null ? Object.keys(store) : [keys];
      const out = {};
      for (const key of list) {
        if (Object.prototype.hasOwnProperty.call(store, key)) out[key] = store[key];
      }
      cb(out);
    },
    set(obj, cb) {
      Object.assign(store, obj);
      if (cb) cb();
    },
    remove(keys, cb) {
      const list = Array.isArray(keys) ? keys : [keys];
      for (const key of list) delete store[key];
      if (cb) cb();
    }
  };
}

function loadMigration() {
  delete require.cache[require.resolve('../sg-migration.js')];
  return require('../sg-migration.js');
}

test('migrates legacy superpower keys to gemkit keys and removes the old keys', () => {
  const local = makeArea({
    superpowerGeminiFolders: { folders: [{ id: 'f1' }] },
    superpowerGeminiPrompts: { prompts: [{ id: 'p1' }] },
    superpowerGeminiChains: { chains: [] },
    superpowerGeminiMessageQueue: { schemaVersion: 1 }
  });
  const sync = makeArea({ superpowerDropdownExpanded: true });
  global.chrome = { storage: { local, sync } };

  loadMigration().migrate();

  assert.deepEqual(local._store.gemkitFolders, { folders: [{ id: 'f1' }] });
  assert.deepEqual(local._store.gemkitPrompts, { prompts: [{ id: 'p1' }] });
  assert.deepEqual(local._store.gemkitChains, { chains: [] });
  assert.deepEqual(local._store.gemkitMessageQueue, { schemaVersion: 1 });
  assert.equal(local._store.superpowerGeminiFolders, undefined);
  assert.equal(local._store.superpowerGeminiPrompts, undefined);
  assert.equal(local._store.superpowerGeminiChains, undefined);
  assert.equal(local._store.superpowerGeminiMessageQueue, undefined);
  assert.equal(sync._store.gemkitDropdownExpanded, true);
  assert.equal(sync._store.superpowerDropdownExpanded, undefined);

  delete global.chrome;
});

test('does not overwrite an existing new key and is idempotent', () => {
  const local = makeArea({
    superpowerGeminiFolders: { folders: ['old'] },
    gemkitFolders: { folders: ['new'] }
  });
  global.chrome = { storage: { local, sync: makeArea({}) } };

  const { migrate } = loadMigration();
  migrate();
  migrate();

  assert.deepEqual(local._store.gemkitFolders, { folders: ['new'] });
  assert.equal(local._store.superpowerGeminiFolders, undefined);

  delete global.chrome;
});

test('is a no-op when no legacy keys exist', () => {
  const local = makeArea({ gemkitFolders: { folders: [] }, sgBookmarks: { chats: {} } });
  const sync = makeArea({});
  global.chrome = { storage: { local, sync } };

  loadMigration().migrate();

  assert.deepEqual(local._store, { gemkitFolders: { folders: [] }, sgBookmarks: { chats: {} } });

  delete global.chrome;
});
