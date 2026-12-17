const test = require('node:test');
const assert = require('node:assert/strict');
const G = require('../sg-message-guard.js');
const ID = 'abcdefghijklmnopabcdefghijklmnop';

test('accepts own extension pages and gemini content scripts', () => {
  assert.equal(G.isTrustedSender({ id: ID, url: 'chrome-extension://' + ID + '/popup.html' }, ID), true);
  assert.equal(G.isTrustedSender({ id: ID, url: 'https://gemini.google.com/app/123', tab: { id: 1 } }, ID), true);
  assert.equal(G.isTrustedSender({ id: ID }, ID), true);
});

test('rejects other extensions, other hosts, odd protocols and missing senders', () => {
  assert.equal(G.isTrustedSender({ id: 'other', url: 'chrome-extension://other/x.html' }, ID), false);
  assert.equal(G.isTrustedSender({ id: ID, url: 'chrome-extension://other/x.html' }, ID), false);
  assert.equal(G.isTrustedSender({ id: ID, url: 'https://evil.example/app', tab: { id: 2 } }, ID), false);
  assert.equal(G.isTrustedSender({ id: ID, url: 'https://gemini.google.com.evil.example/', tab: { id: 2 } }, ID), false);
  assert.equal(G.isTrustedSender({ id: ID, url: 'file:///c:/x.html', tab: { id: 2 } }, ID), false);
  assert.equal(G.isTrustedSender({ id: ID, tab: { id: 3 } }, ID), false);
  assert.equal(G.isTrustedSender(null, ID), false);
  assert.equal(G.isTrustedSender({ id: ID }, ''), false);
});

test('validates message shape', () => {
  assert.equal(G.isValidMessage({ type: 'OPTIMIZE_PROMPT' }), true);
  assert.equal(G.isValidMessage({ type: 'DRIVE_SYNC_CONNECT', extra: 1 }), true);
  assert.equal(G.isValidMessage({ type: 'lowercase' }), false);
  assert.equal(G.isValidMessage({ type: 5 }), false);
  assert.equal(G.isValidMessage(['A']), false);
  assert.equal(G.isValidMessage(null), false);
  assert.equal(G.shouldHandle({ type: 'OPEN_GUIDE' }, { id: ID, url: 'chrome-extension://' + ID + '/welcome.html' }, ID), true);
  assert.equal(G.shouldHandle({ type: 'OPEN_GUIDE' }, { id: 'x' }, ID), false);
});

test('every message type the background handles passes validation', () => {
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'background.js'), 'utf8');
  const types = [...src.matchAll(/"([A-Za-z_]+)"===e\.type/g)].map(m => m[1]);
  assert.ok(types.length > 10);
  for (const type of types) assert.equal(G.isValidMessage({ type }), true, type);
});
