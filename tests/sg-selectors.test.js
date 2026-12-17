const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sg-selectors.js');

function fakeRoot(present) {
  return { querySelector(sel) { if (sel === 'bad[') throw new Error('syntax'); return present.includes(sel) ? { sel } : null; } };
}

test('first matching strategy wins and fallbacks are reported', () => {
  const engine = S.createSelectorEngine({ a: ['x', 'y'], b: ['bad[', 'z'] });
  const root = fakeRoot(['y', 'z']);
  assert.deepEqual(engine.resolve('a', root), { element: { sel: 'y' }, strategy: 1 });
  assert.equal(engine.query('b', root).sel, 'z');
  const h = engine.health(root);
  assert.equal(h.ok, true);
  assert.equal(h.selectors.a.status, 'fallback');
  assert.equal(h.selectors.a.selector, 'y');
});

test('missing required selectors fail health, optional ones do not', () => {
  const engine = S.createSelectorEngine();
  const h = engine.health(fakeRoot([]));
  assert.equal(h.ok, false);
  assert.equal(h.selectors.composer.status, 'missing');
  assert.equal(h.selectors.userTurn.status, 'absent');
  const all = Object.values(S.GEMINI_SELECTORS).map(list => list[0]);
  const ok = engine.health(fakeRoot(all));
  assert.equal(ok.ok, true);
  assert.ok(Object.values(ok.selectors).every(r => r.status === 'ok'));
});

test('unknown selector name throws', () => {
  assert.throws(() => S.createSelectorEngine().query('nope', fakeRoot([])), /Unknown selector/);
});
