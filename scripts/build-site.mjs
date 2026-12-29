import { copyFile, cp, lstat, mkdir, readFile, realpath, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './build-index.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const site = path.resolve(root, '_site');
const games = JSON.parse(await readFile(path.join(root, 'games.json'), 'utf8'));

// Rebuild only the ignored staging directory directly inside this repository.
if (path.dirname(site) !== root || path.basename(site) !== '_site') {
  throw new Error('Unexpected staging path.');
}
let existing;
try { existing = await lstat(site); }
catch (error) { if (error.code !== 'ENOENT') throw error; }
if (existing) {
  if (!existing.isDirectory() || existing.isSymbolicLink() || await realpath(site) !== site) {
    throw new Error('Expected _site to be a regular directory inside the repository.');
  }
  await rm(site, { recursive: true, force: true });
}
await mkdir(site);

for (const file of ['index.html', 'games.json', '.nojekyll']) {
  await copyFile(path.join(root, file), path.join(site, file));
}
await copyFile(path.join(root, 'games', 'install.js'), path.join(site, 'install.js'));

// Publish every game directly at /<slug>/, while preserving its assets.
for (const { slug } of games) {
  await cp(path.join(root, 'games', slug), path.join(site, slug), { recursive: true, force: false, errorOnExist: true });
}
console.log(`Staged ${games.length} game(s) in _site/.`);
