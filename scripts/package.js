// Packages dist/ into release/gemkit-<version>.zip (reproducible: sorted entries, fixed timestamps)
// and enforces size budgets. Usage: node scripts/package.js [--check-size]
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const releaseDir = path.join(root, 'release');
const checkOnly = process.argv.includes('--check-size');

// Budgets in bytes (uncompressed). Raise deliberately, never silently.
const BUDGETS = {
  'content.js': 900 * 1024,
  'content.css': 300 * 1024,
  'background.js': 120 * 1024,
  'popup.js': 80 * 1024,
  total: 12 * 1024 * 1024
};

function walk(dir, base) {
  let out = [];
  for (const name of fs.readdirSync(dir).sort()) {
    const full = path.join(dir, name);
    const rel = base ? base + '/' + name : name;
    if (fs.statSync(full).isDirectory()) out = out.concat(walk(full, rel));
    else out.push({ rel, full });
  }
  return out;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) crc = CRC_TABLE[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function buildZip(files) {
  const DOS_TIME = 0; // 00:00:00
  const DOS_DATE = (2020 - 1980) << 9 | 1 << 5 | 1; // 2020-01-01, fixed for reproducibility
  const locals = [];
  const centrals = [];
  let offset = 0;
  for (const file of files) {
    const data = fs.readFileSync(file.full);
    const compressed = zlib.deflateRawSync(data, { level: 9 });
    const name = Buffer.from(file.rel, 'utf8');
    const crc = crc32(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt16LE(0x0800, 6);
    local.writeUInt16LE(8, 8); local.writeUInt16LE(DOS_TIME, 10); local.writeUInt16LE(DOS_DATE, 12);
    local.writeUInt32LE(crc, 14); local.writeUInt32LE(compressed.length, 18); local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26); local.writeUInt16LE(0, 28);
    locals.push(local, name, compressed);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(8, 10); central.writeUInt16LE(DOS_TIME, 12);
    central.writeUInt16LE(DOS_DATE, 14); central.writeUInt32LE(crc, 16); central.writeUInt32LE(compressed.length, 20);
    central.writeUInt32LE(data.length, 24); central.writeUInt16LE(name.length, 28);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, name);
    offset += local.length + name.length + compressed.length;
  }
  const centralBuffer = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10);
  end.writeUInt32LE(centralBuffer.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, centralBuffer, end]);
}

if (!fs.existsSync(path.join(dist, 'manifest.json'))) {
  console.error('dist/ is missing; run npm run build first');
  process.exit(1);
}
const manifest = JSON.parse(fs.readFileSync(path.join(dist, 'manifest.json'), 'utf8'));
const files = walk(dist, '');

// Every file the manifest references must exist in dist/.
const referenced = new Set();
Object.values(manifest.icons || {}).forEach(f => referenced.add(f));
(manifest.content_scripts || []).forEach(cs => (cs.js || []).concat(cs.css || []).forEach(f => referenced.add(f)));
if (manifest.background && manifest.background.service_worker) referenced.add(manifest.background.service_worker);
if (manifest.action && manifest.action.default_popup) referenced.add(manifest.action.default_popup);
(manifest.web_accessible_resources || []).forEach(w => (w.resources || []).forEach(f => { if (!f.includes('*')) referenced.add(f); }));
const present = new Set(files.map(f => f.rel));
const missing = [...referenced].filter(f => !present.has(f));

let failures = 0;
if (missing.length) { console.error('Missing files referenced by manifest: ' + missing.join(', ')); failures++; }
let total = 0;
for (const file of files) {
  const size = fs.statSync(file.full).size;
  total += size;
  if (BUDGETS[file.rel] && size > BUDGETS[file.rel]) {
    console.error('Size budget exceeded: ' + file.rel + ' ' + size + ' > ' + BUDGETS[file.rel]);
    failures++;
  }
}
if (total > BUDGETS.total) { console.error('Total size budget exceeded: ' + total); failures++; }
if (failures) process.exit(1);
console.log('Size + manifest reference check passed (' + files.length + ' files, ' + (total / 1024).toFixed(0) + ' KiB)');

if (!checkOnly) {
  fs.mkdirSync(releaseDir, { recursive: true });
  const zipPath = path.join(releaseDir, 'gemkit-' + manifest.version + '.zip');
  fs.writeFileSync(zipPath, buildZip(files));
  console.log('Packaged ' + path.relative(root, zipPath) + ' (' + (fs.statSync(zipPath).size / 1024).toFixed(0) + ' KiB)');
}
