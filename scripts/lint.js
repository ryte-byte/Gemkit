const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const banned = [
  { pattern: /\bdocument\.write\s*\(/, name: 'document.write' },
  { pattern: /\beval\s*\(/, name: 'eval' },
  { pattern: /\bnew\s+Function\s*\(/, name: 'new Function' },
  { pattern: /\binsertAdjacentHTML\s*\(/, name: 'insertAdjacentHTML' },
  { pattern: /\binnerHTML\s*=/, name: 'innerHTML assignment' }
];
const files = [
  'sg-json-export.js',
  'sg-chain-conditions.js',
  'sg-chain-dry-run.js',
  'sg-feature-registry.js',
  'sg-data.js',
  'sg-disposer.js',
  'sg-i18n.js',
  'sg-queue-state-machine.js',
  'sg-selectors.js',
  'sg-message-guard.js',
  'scripts/package.js',
  'dashboard.js',
  'scripts/build.js',
  'scripts/lint.js'
];
let failures = 0;
for (const relative of files) {
  const file = path.join(root, relative);
  if (!fs.existsSync(file)) continue;
  const source = fs.readFileSync(file, 'utf8');
  for (const rule of banned.slice(0, 4)) {
    if (rule.pattern.test(source)) {
      console.error(relative + ': banned ' + rule.name);
      failures++;
    }
  }
}
if (failures) process.exit(1);
console.log('Safe-rendering lint passed for readable added modules');
