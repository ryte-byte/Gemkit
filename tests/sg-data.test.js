const test = require('node:test');
const assert = require('node:assert/strict');
const SGData = require('../sg-data.js');

test('exportData exports safe data, excludes secrets and ephemeral keys, sanitizes nested secrets', async () => {
  const output = await SGData.exportData({
    sync: {
      extensionEnabled: true,
      secret: 'x',
      sgDriveWebToken: 'token',
      quickActions: [{ enabled: true, actionId: 'a' }]
    },
    local: {
      gemkitPrompts: { prompts: [{ id: 'p', text: 'hello', token: 'nested-secret' }] },
      sgDriveWebToken: 'token',
      SG_PENDING_RELOAD_TAB: 1,
      sgBookmarks: { chats: {} }
    }
  });
  assert.equal(output.schemaVersion, 1);
  assert.equal(output.sync.extensionEnabled, true);
  assert.equal(output.sync.sgDriveWebToken, undefined);
  assert.equal(output.sync.secret, undefined);
  assert.equal(output.local.sgDriveWebToken, undefined);
  assert.equal(output.local.SG_PENDING_RELOAD_TAB, undefined);
  assert.equal(output.local.gemkitPrompts.prompts[0].token, undefined);
  assert.equal(output.local.gemkitPrompts.prompts[0].text, 'hello');
});

test('importData validates schema, sanitizes secrets, rejects unsafe keys and invalid shapes', async () => {
  const input = await SGData.importData({
    schemaVersion: 1,
    sync: { extensionEnabled: true, token: 'x', safe: 'ok' },
    local: { gemkitChains: { chains: [] }, password: 'x' }
  }, { mode: 'replace' });
  assert.equal(input.mode, 'replace');
  assert.equal(input.sync.token, undefined);
  assert.equal(input.sync.safe, 'ok');
  assert.equal(input.local.password, undefined);
  await assert.rejects(() => SGData.importData({ schemaVersion: 2 }), /schemaVersion/);
  await assert.rejects(() => SGData.importData({ sync: [] }), /sync/);
  await assert.rejects(() => SGData.importData({ local: [] }), /local/);
  await assert.rejects(() => SGData.importData([]), /object/);
  await assert.rejects(() => SGData.importData(JSON.parse('{"__proto__":{"x":1}}')), /Unsafe/);
});

test('merge uses safe cloned data and strips secrets', () => {
  const merged = SGData.merge({ a: 1, token: 'x' }, { b: 2, password: 'x' });
  assert.deepEqual(merged, { a: 1, b: 2 });
});
