const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist');
const runtimeRoots = ['_locales', 'icons', 'lib'];
const runtimeFiles = [
  'background.js',
  'content.js',
  'content.css',
  'drive-auth.html',
  'drive-auth.js',
  'guide.html',
  'guide.js',
  'popup.css',
  'popup.html',
  'popup.js',
  'spoof_injector.js',
  'welcome.html',
  'welcome.js',
  'manifest.json',
  'LICENSE.txt',
  'dashboard.html',
  'dashboard.css',
  'dashboard.js',
  'sg-json-export.js',
  'sg-chain-conditions.js',
  'sg-chain-dry-run.js',
  'sg-feature-registry.js',
  'sg-data.js',
  'sg-disposer.js',
  'sg-i18n.js',
  'sg-migration.js',
  'sg-queue-state-machine.js',
  'sg-selectors.js',
  'sg-message-guard.js'
];

function copyRecursive(source, destination) {
  const stat = fs.statSync(source);
  if (stat.isDirectory()) {
    fs.mkdirSync(destination, { recursive: true });
    for (const entry of fs.readdirSync(source)) copyRecursive(path.join(source, entry), path.join(destination, entry));
    return;
  }
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

if (fs.existsSync(out)) fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const file of runtimeFiles) {
  const source = path.join(root, file);
  if (!fs.existsSync(source)) throw new Error('Missing runtime file: ' + file);
  copyRecursive(source, path.join(out, file));
}
for (const directory of runtimeRoots) {
  const source = path.join(root, directory);
  if (fs.existsSync(source)) copyRecursive(source, path.join(out, directory));
}
console.log('Built extension in ' + out);
