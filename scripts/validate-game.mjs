import { open, readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { Script } from 'node:vm';

// Use the directory entries, not case-insensitive Windows path lookups.
async function inventory(dir) {
  const entries = await readdir(dir, { recursive: true, withFileTypes: true });
  return new Set(entries.filter(item => item.isFile()).map(item =>
    path.relative(dir, path.join(item.parentPath, item.name)).split(path.sep).join('/')));
}

function attributes(tag) {
  const attrs = {};
  for (const [, key, quoted, single, bare] of tag.matchAll(/\s([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)) {
    attrs[key.toLowerCase()] = quoted ?? single ?? bare;
  }
  return attrs;
}

async function pngSize(file) {
  const handle = await open(file);
  try {
    const header = Buffer.alloc(24);
    await handle.read(header);
    if (header.toString('hex', 0, 8) !== '89504e470d0a1a0a' || header.toString('ascii', 12, 16) !== 'IHDR') return null;
    return header.readUInt32BE(16) + 'x' + header.readUInt32BE(20);
  } finally {
    await handle.close();
  }
}

function validateManifest(text, asset, icons, report) {
  const file = 'game.webmanifest';
  let manifest;
  try { manifest = JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch (error) { report(file + ': ' + error.message); return; }
  if (typeof manifest?.name !== 'string' || !manifest.name.trim()) report(file + ': missing app name.');
  // An explicit "./" ID resolves against the origin, giving every game the same identity.
  if (manifest?.id !== undefined) report(file + ': omit id so the app inherits its game-specific start_url.');
  for (const [key, value] of Object.entries({ scope: './', start_url: './', display: 'standalone' })) {
    if (manifest?.[key] !== value) report(file + ': set ' + key + ' to "' + value + '".');
  }
  const required = new Set(icons.keys());
  for (const icon of Array.isArray(manifest?.icons) ? manifest.icons : []) {
    const src = asset(icon?.src, file);
    if (!src?.endsWith('.png')) continue;
    const size = icons.get(src) ?? icon.sizes;
    if (icon.type !== 'image/png' || typeof size !== 'string' || size !== icon.sizes || !/^\d+x\d+$/.test(size)) {
      report(file + ': check the PNG type and size declared for ' + src + '.');
      continue;
    }
    icons.set(src, size);
    if (String(icon.purpose ?? 'any').split(/\s+/).includes('any')) required.delete(src);
  }
  for (const src of required) report(file + ': declare ' + src + ' with its PNG type, matching size and general-purpose use.');
}

function withoutComments(code) {
  return code.replace(/\/\*[\s\S]*?\*\/|(^|[ \t])\/\/.*$/gm, ' ');
}

// Check the project's literal precache lists without executing imported game code.
function validateWorker(source, asset, report) {
  try { new Script(source, { filename: 'sw.js' }); }
  catch (error) { report('sw.js: ' + error.message); return; }
  const js = withoutComments(source);
  const handlers = [...js.matchAll(/\baddEventListener\s*\(\s*['"](\w+)['"]/g)].map(m => m[1]);
  for (const event of ['install', 'activate', 'fetch']) {
    if (!handlers.includes(event)) report('sw.js: missing ' + event + ' event handler.');
  }
  if (!/\.waitUntil\s*\(/.test(js) || !/\bcaches\.open\s*\(/.test(js) || !/\.(?:addAll|add|put)\s*\(/.test(js) ||
      !/\.respondWith\s*\(/.test(js) || !/\.match\s*\(/.test(js)) {
    report('sw.js must populate a cache and respond to offline requests from it.');
  }
  const list = js.match(/\b(?:const|let|var)\s+(?:files|assets|precache|urlsToCache)\s*=\s*\[([^\]]*)\]/i)?.[1];
  if (!list) {
    report('sw.js: provide a literal const files = [...] list of offline assets.');
    return;
  }
  const entries = [...list.matchAll(/(['"])(.*?)\1/g)].map(match => asset(match[2], 'sw.js'));
  if (entries[0] !== 'index.html' && /files\s*\[\s*0\s*\]/.test(js)) {
    report('sw.js: files[0] must be index.html for directory launches.');
  }
  const cached = new Set(entries);
  if (entries.length !== cached.size) report('sw.js: duplicate offline cache entry.');
  return cached;
}

export async function validateGame({ dir, slug, html, names, report, cachePrefixes }) {
  const read = name => readFile(path.join(dir, name), 'utf8');
  const guide = names.has('README.md') ? await read('README.md') : '';
  if (!guide.replace(/<!--[\s\S]*?-->/g, '').trim()) report('README.md must contain a player guide.');
  const files = await inventory(dir);
  const icons = new Map([['icon-192.png', '192x192'], ['icon-512.png', '512x512']]);
  const required = new Set(['index.html']);
  const missing = new Set();
  const inline = [];

  function asset(url, source, relativeTo = '') {
    if (typeof url !== 'string' || !url.trim() || /^(?:\/|[a-z]+:)|\\/i.test(url)) {
      report(source + ': expected a game-relative asset path, got ' + JSON.stringify(url) + '.');
      return;
    }
    const name = path.posix.join(relativeTo, url.split(/[?#]/)[0]);
    if (!files.has(name)) {
      if (!missing.has(name)) report(source + ': missing or incorrectly cased file ' + name + '.');
      missing.add(name);
    } else if (source !== 'sw.js') required.add(name);
    return name;
  }

  asset('game.webmanifest', 'index.html');
  for (const icon of icons.keys()) asset(icon, 'game.webmanifest');
  if (names.has('game.webmanifest')) validateManifest(await read('game.webmanifest'), asset, icons, report);

  const markup = html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi, (_, tag, code) => {
    const { src } = attributes(tag);
    if (src) asset(src, 'index.html');
    else inline.push(code);
    return '';
  });
  const links = [...markup.matchAll(/<link\b[^>]*>/gi)].map(([tag]) => attributes(tag));
  const link = rel => links.find(item => item.rel?.toLowerCase().split(/\s+/).includes(rel));
  if (!/^(?:\.\/)?game\.webmanifest$/.test(link('manifest')?.href)) report('index.html must link ./game.webmanifest with rel="manifest".');
  const apple = link('apple-touch-icon')?.href;
  if (!apple) report('index.html must link an apple-touch-icon.');
  else {
    const src = asset(apple, 'index.html');
    if (src && !icons.has(src)) icons.set(src, null);
  }
  for (const item of links) {
    if (/^(?:icon|stylesheet|preload|modulepreload)$/i.test(item.rel)) asset(item.href, 'index.html');
  }
  for (const [tag] of markup.matchAll(/<(?:img|audio|video|source)\b[^>]*>/gi)) {
    const { src, poster } = attributes(tag);
    for (const url of [src, poster]) if (url && !url.startsWith('data:')) asset(url, 'index.html');
  }

  // Set iteration also visits dependencies added by scripts and stylesheets.
  const scripts = [];
  for (const file of required) {
    if (!files.has(file)) continue;
    if (!(await stat(path.join(dir, file))).size) report(file + ' is empty.');
    if (file === 'index.html' || file.endsWith('.css')) {
      const css = withoutComments(file === 'index.html' ? markup : await read(file));
      for (const [, url] of css.matchAll(/url\(\s*['"]?([^'")\s]+)['"]?\s*\)/gi)) {
        if (!/^(?:data:|#)/.test(url)) asset(url, file, path.posix.dirname(file));
      }
    }
    if (file === 'index.html' || /\.m?js$/i.test(file)) {
      const js = withoutComments(file === 'index.html' ? inline.join('\n') : await read(file));
      scripts.push(js);
      for (const [, url] of js.matchAll(/(?:\b(?:fetch|Audio)\s*\(\s*|\.src\s*=\s*)['"]([^'"]+)['"]/g)) {
        if (!/^(?:data:|blob:)/.test(url)) asset(url, file);
      }
      for (const [, url] of js.matchAll(/\b(?:import\s*\(?|from)\s*['"]([^'"]+)['"]/g)) {
        const folder = path.posix.dirname(file);
        if (path.posix.join(folder, url) !== '../install.js') asset(url, file, folder);
      }
    }
  }

  const js = scripts.join('\n');
  if (!/\bserviceWorker\s*\.\s*register\s*\(\s*['"](?:\.\/)?sw\.js['"]/.test(js)) report('index.html must register ./sw.js in a loaded script.');
  if (!(js + markup).includes('Game cached for offline play')) report('index.html must indicate when the game is cached for offline play.');
  if (!js.includes('#install') || !/\b(?:import\s*\(?|from)\s*['"](?:\.\.\/)+install\.js['"]/.test(js) || !/\bshowInstallGuide\s*\(/.test(js)) {
    report('index.html must handle #install with ../install.js and showInstallGuide().');
  }
  for (const [name, size] of icons) {
    if (!files.has(name)) continue;
    const actual = await pngSize(path.join(dir, name));
    if (!actual || (size && actual !== size)) report(name + ' must be a ' + (size ?? 'valid') + ' PNG.');
  }
  if (!names.has('sw.js')) return report('sw.js is required for offline play.');
  const worker = await read('sw.js');
  const cached = validateWorker(worker, asset, report);
  if (cached) for (const file of required) {
    if (!cached.has(file)) report('sw.js: add ' + file + ' to the offline cache.');
  }
  const prefix = worker.match(/\b(?:const\s+prefix\s*=\s*|startsWith\(\s*)['"]([^'"]+)['"]/)?.[1];
  if (prefix) {
    for (const [other, owner] of cachePrefixes) {
      if (prefix.startsWith(other) || other.startsWith(prefix)) report('sw.js: cache prefix overlaps games/' + owner + '/sw.js.');
    }
    cachePrefixes.set(prefix, slug);
  }
}
