// Assembles the curated, publishable open-source tree in publish/.
// Usage: node scripts/build.js && node scripts/publish.js   (or: npm run publish:folder)
// Excludes tasks/, PROJECT_REPORT.md, release.md, dist/, release/, node_modules/, logs,
// and the store/promo icon assets that are not needed to build or run the extension.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, 'publish');

const files = [
  'manifest.json',
  'package.json',
  '.gitattributes',
  'LICENSE.txt',
  'README.md',
  'CHANGELOG.md',
  'PRIVACY.md',
  'CONTRIBUTING.md',
  'background.js',
  'content.js',
  'content.css',
  'dashboard.html',
  'dashboard.css',
  'dashboard.js',
  'drive-auth.html',
  'drive-auth.js',
  'guide.html',
  'guide.js',
  'popup.html',
  'popup.css',
  'popup.js',
  'welcome.html',
  'welcome.js',
  'spoof_injector.js',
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

const directories = ['_locales', 'lib', 'scripts', 'tests', '.github'];

// Store/promo art that is not required to build or run the extension.
const ICON_EXCLUDE = new Set(['store-logo.png', 'producthunt.png', 'claude-icon.png', 'claude-logo.png', 'chatgpt-icon.png', 'grok-icon.png', 'notebooklm-icon.png']);

function copyFile(source, destination) {
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.copyFileSync(source, destination);
}

function copyTree(source, destination, excludeNames) {
  const stat = fs.statSync(source);
  if (stat.isDirectory()) {
    fs.mkdirSync(destination, { recursive: true });
    for (const entry of fs.readdirSync(source)) {
      if (excludeNames && excludeNames.has(entry)) continue;
      copyTree(path.join(source, entry), path.join(destination, entry), excludeNames);
    }
    return;
  }
  copyFile(source, destination);
}

function reset() {
  if (fs.existsSync(out)) {
    for (const entry of fs.readdirSync(out)) {
      if (entry === '.git') continue; // never delete the git repository
      fs.rmSync(path.join(out, entry), { recursive: true, force: true });
    }
  } else {
    fs.mkdirSync(out, { recursive: true });
  }
}

if (!fs.existsSync(path.join(root, 'dist', 'manifest.json'))) {
  console.error('dist/ is missing; run npm run build first');
  process.exit(1);
}

reset();

const missing = [];
for (const file of files) {
  const source = path.join(root, file);
  if (!fs.existsSync(source)) { missing.push(file); continue; }
  copyFile(source, path.join(out, file));
}
if (missing.length) {
  console.error('Missing required files for publish: ' + missing.join(', '));
  process.exit(1);
}

for (const directory of directories) {
  const source = path.join(root, directory);
  if (!fs.existsSync(source)) continue;
  copyTree(source, path.join(out, directory), directory === 'icons' ? ICON_EXCLUDE : null);
}

// Icons: copy everything except the store/promo assets.
const iconsSource = path.join(root, 'icons');
if (fs.existsSync(iconsSource)) copyTree(iconsSource, path.join(out, 'icons'), ICON_EXCLUDE);

// Clean .gitignore for the publishable tree.
fs.writeFileSync(path.join(out, '.gitignore'), 'node_modules/\ndist/\nrelease/\n*.log\n');

console.log('Published curated tree to ' + out);
console.log('Files: ' + files.length + ' root files + ' + directories.join(', ') + ' + icons');
