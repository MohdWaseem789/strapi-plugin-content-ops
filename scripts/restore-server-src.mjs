import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'server', 'src');
const backup = path.join(root, '.server-src-backup');

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const fromPath = path.join(from, entry.name);
    const toPath = path.join(to, entry.name);
    if (entry.isDirectory()) {
      copyDir(fromPath, toPath);
    } else {
      fs.copyFileSync(fromPath, toPath);
    }
  }
}

if (fs.existsSync(backup)) {
  copyDir(backup, src);
  fs.rmSync(backup, { recursive: true, force: true });
}

// Barrel index files must exist for Strapi to load the plugin
const required = [
  'config/index.js',
  'content-types/index.js',
  'controllers/index.js',
  'routes/index.js',
  'services/index.js',
  'policies/index.js',
];
for (const rel of required) {
  const full = path.join(src, rel);
  if (!fs.existsSync(full)) {
    throw new Error(`[content-ops] postbuild restore incomplete: missing server/src/${rel}`);
  }
}