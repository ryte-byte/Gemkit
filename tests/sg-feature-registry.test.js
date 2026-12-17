const test = require('node:test');
const assert = require('node:assert/strict');
const SGFeatureRegistry = require('../sg-feature-registry.js');

test('register validates ids, duplicates, cost, needs, targets', () => {
  const registry = SGFeatureRegistry.createRegistry();
  registry.register({ id: 'a', name: 'A', needs: [], cost: 'low' });
  assert.throws(() => registry.register({ id: 'a', name: 'A again' }), /Duplicate/);
  assert.throws(() => registry.register({ id: 'b' }), /name/);
  assert.throws(() => registry.register({ id: 'c', name: 'C', cost: 'extreme' }), /cost/);
  assert.throws(() => registry.register({ id: 'd', name: 'D', needs: 'a' }), /needs/);
  assert.throws(() => registry.register({ id: 'e', name: 'E', targets: 'composerInput' }), /targets/);
});

test('dependency order, unknown dependencies, and cycles are checked', () => {
  const registry = SGFeatureRegistry.createRegistry([
    { id: 'chains', name: 'Chains', needs: ['prompts', 'queue'] },
    { id: 'prompts', name: 'Prompts' },
    { id: 'queue', name: 'Queue' }
  ]);
  const ordered = registry.dependencyOrder().map(feature => feature.id);
  assert.ok(ordered.indexOf('prompts') < ordered.indexOf('chains'));
  assert.ok(ordered.indexOf('queue') < ordered.indexOf('chains'));

  const cycle = SGFeatureRegistry.createRegistry([
    { id: 'a', name: 'A', needs: ['b'] },
    { id: 'b', name: 'B', needs: ['a'] }
  ]);
  assert.throws(() => cycle.dependencyOrder(), /cycle/);
  const missing = SGFeatureRegistry.createRegistry();
  missing.register({ id: 'broken', name: 'Broken', needs: ['missing'] });
  assert.throws(() => missing.dependencyOrder(), /Unknown feature dependency/);
});

test('enable with dependencies and disable dependents is explicit', () => {
  const registry = SGFeatureRegistry.createRegistry([
    { id: 'queue', name: 'Queue' },
    { id: 'prompts', name: 'Prompts' },
    { id: 'chains', name: 'Chains', needs: ['queue', 'prompts'] },
    { id: 'writer', name: 'Writer', needs: ['chains'] }
  ]);
  registry.setEnabledWithDependencies('writer', true);
  const enabledIds = registry.enabledFeatures().map(feature => feature.id);
  assert.deepEqual([...enabledIds].sort(), ['chains', 'prompts', 'queue', 'writer']);
  assert.ok(enabledIds.indexOf('queue') < enabledIds.indexOf('chains'));
  assert.ok(enabledIds.indexOf('prompts') < enabledIds.indexOf('chains'));
  assert.ok(enabledIds.indexOf('chains') < enabledIds.indexOf('writer'));
  registry.setEnabledWithDependencies('queue', false);
  assert.equal(registry.isEnabled('queue'), false);
  assert.equal(registry.isEnabled('chains'), false);
  assert.equal(registry.isEnabled('writer'), false);
});
