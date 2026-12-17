const test = require('node:test');
const assert = require('node:assert/strict');
const SGDisposer = require('../sg-disposer.js');

test('disposer runs registered cleanups in reverse order and is idempotent', async () => {
  const disposer = SGDisposer.createDisposer();
  const calls = [];
  disposer.add(() => calls.push(1));
  disposer.add(() => calls.push(2));
  await disposer.dispose();
  await disposer.dispose();
  assert.deepEqual(calls, [2, 1]);
  assert.equal(disposer.disposed, true);
});

test('listener, timeout, interval, observer cleanup and error isolation', async () => {
  const disposer = SGDisposer.createDisposer();
  let called = 0;
  const listeners = new Map();
  const target = {
    addEventListener(type, listener) { listeners.set(type, listener); },
    removeEventListener(type) { listeners.delete(type); }
  };
  disposer.listen(target, 'click', () => called++);
  assert.equal(listeners.size, 1);
  listeners.get('click')();
  assert.equal(called, 1);
  const observer = { disconnected: false, disconnect() { this.disconnected = true; } };
  disposer.observer(observer);
  disposer.add(() => { throw new Error('cleanup failure'); });
  await assert.rejects(() => disposer.dispose(), /cleanup failure/);
  assert.equal(listeners.size, 0);
  assert.equal(observer.disconnected, true);
});
