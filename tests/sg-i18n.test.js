const test = require('node:test');
const assert = require('node:assert/strict');
const SGI18n = require('../sg-i18n.js');

test('fallback + substitutions + safe key handling', () => {
  assert.equal(SGI18n.translate('missing_key', 'Fallback {{name}}', { name: '<img onerror=x>' }), 'Fallback <img onerror=x>');
  assert.equal(SGI18n.translate('missing_key'), 'missing_key');
});

test('createCatalog validates keys and reads Chrome message shape', () => {
  const catalog = SGI18n.createCatalog({ hello: { message: 'Hello {{name}}' } });
  assert.equal(catalog.t('hello', 'Hello', { name: 'World' }), 'Hello World');
  assert.equal(catalog.has('hello'), true);
  assert.deepEqual(catalog.validate(['hello', 'missing']), ['missing']);
});
