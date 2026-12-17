const test = require('node:test');
const assert = require('node:assert/strict');
const SGChainDryRun = require('../sg-chain-dry-run.js');

test('dry run renders ordered proposed steps without side effects', () => {
  const output = SGChainDryRun.render({
    title: 'Example',
    steps: [
      { text: 'Summarize {{input}}', mode: 'Fast', waitMs: 100 },
      { text: 'Improve {{prev}} for {{audience}}', condition: 'notEmpty', tool: 'none' },
      { text: 'Risk check <img onerror=x> {{audience}}' }
    ],
    values: { input: 'hello', audience: 'executives' }
  });

  assert.equal(output.noSends, true);
  assert.equal(output.steps.length, 3);
  assert.equal(output.steps[0].text, 'Summarize hello');
  assert.equal(output.steps[1].text, 'Improve [previous response] for executives');
  assert.equal(output.steps[1].condition, 'notEmpty');
  assert.equal(output.steps[2].text, 'Risk check <img onerror=x> executives');
  assert.deepEqual(output.variables, ['audience']);
});

test('string steps, empty steps, bounded waits, and malicious text stay inert', () => {
  const output = SGChainDryRun.render(['{{x}}', '<script>alert(1)</script>'], { x: 'safe' });
  assert.equal(output.steps[0].text, 'safe');
  assert.equal(output.steps[1].text, '<script>alert(1)</script>');
  assert.equal(SGChainDryRun.render([{ text: 'x', waitMs: -5 }]).steps[0].waitMs, 0);
  assert.equal(SGChainDryRun.render([{ text: 'x', waitMs: 999999 }]).steps[0].waitMs, 300000);
  assert.equal(SGChainDryRun.render([]).steps.length, 0);
});
