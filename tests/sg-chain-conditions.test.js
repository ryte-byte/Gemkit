const test = require('node:test');
const assert = require('node:assert/strict');
const SGChainConditions = require('../sg-chain-conditions.js');

test('empty conditions run and boolean conditions are respected', () => {
  assert.equal(SGChainConditions.evaluate(null, {}), true);
  assert.equal(SGChainConditions.evaluate(undefined, {}), true);
  assert.equal(SGChainConditions.evaluate(true, {}), true);
  assert.equal(SGChainConditions.evaluate(false, {}), false);
});

test('safe string and object conditions inspect previous output without eval', () => {
  const context = { prev: 'The answer contains Apple pie', input: 'apple' };
  assert.equal(SGChainConditions.evaluate('contains:apple', context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'contains', value: 'apple' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'notContains', value: 'orange' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'equals', value: 'the answer contains apple pie' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'notEquals', value: 'no' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'isEmpty' }, { prev: '' }), true);
  assert.equal(SGChainConditions.evaluate({ op: 'notEmpty' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'startsWith', value: 'the' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'endsWith', value: 'pie' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'contains', value: 'apple', caseSensitive: true }, context), false);
});

test('named safe sources and malicious strings remain inert data', () => {
  const context = { prev: '<img onerror=x>', named: 'safe value', input: 'x' };
  assert.equal(SGChainConditions.evaluate({ op: 'contains', value: '<img onerror=x>' }, context), true);
  assert.equal(SGChainConditions.evaluate({ op: 'equals', value: 'safe value', source: 'named' }, context), true);
  assert.throws(() => SGChainConditions.evaluate('alert(1)', context));
  assert.throws(() => SGChainConditions.evaluate({ op: 'matchesRegex', value: '.*' }, context));
});
