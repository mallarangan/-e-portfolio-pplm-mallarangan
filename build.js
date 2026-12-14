/* =========================================================
   build.js - Menyiapkan folder dist/ untuk deploy Netlify.
   Hanya berkas situs statis yang disalin; kode server,
   node_modules, dan data lokal tidak ikut dipublikasikan.
   ========================================================= */

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else copyFile(from, to);
  }
}

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

copyFile(path.join(ROOT, 'index.html'), path.join(DIST, 'index.html'));
copyDir(path.join(ROOT, 'assets'), path.join(DIST, 'assets'));

// Favicon tambahan di root (bila ada)
for (const name of ['favicon.ico', 'robots.txt']) {
  const src = path.join(ROOT, name);
  if (fs.existsSync(src)) copyFile(src, path.join(DIST, name));
}

console.log('Build selesai: folder dist/ siap dideploy.');
