import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const gamesDir = path.join(root, 'games');
const namedEntities = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', hellip: '…', copy: '©', reg: '®',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”'
};

function decodeTitle(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z][a-z0-9]+);/gi, (raw, entity) => {
    if (entity[0] === '#') {
      const hex = entity[1]?.toLowerCase() === 'x';
      const code = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
      return code > 0 && code <= 0x10ffff && !(code >= 0xd800 && code <= 0xdfff)
        ? String.fromCodePoint(code) : raw;
    }
    return namedEntities[entity.toLowerCase()] ?? raw;
  }).replace(/\s+/g, ' ').trim();
}

function fallbackTitle(slug) {
  return slug.replace(/[-_]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function readMeta(text, slug) {
  let meta;
  try { meta = JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch (error) { throw new Error(`games/${slug}/meta.json: ${error.message}`); }
  if (!meta || typeof meta !== 'object' || Array.isArray(meta)) {
    throw new Error(`games/${slug}/meta.json must contain a JSON object`);
  }
  if (meta.date !== undefined && (
    typeof meta.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(meta.date) ||
    Number.isNaN(Date.parse(meta.date)) ||
    new Date(meta.date).toISOString().slice(0, 10) !== meta.date
  )) throw new Error(`games/${slug}/meta.json: date must be YYYY-MM-DD`);
  if (meta.description !== undefined && typeof meta.description !== 'string') {
    throw new Error(`games/${slug}/meta.json: description must be a string`);
  }
  if (meta.tags !== undefined && (!Array.isArray(meta.tags) || meta.tags.some(t => typeof t !== 'string'))) {
    throw new Error(`games/${slug}/meta.json: tags must be an array of strings`);
  }
  return {
    description: meta.description?.trim() ?? '',
    date: meta.date ?? null,
    tags: [...new Set((meta.tags ?? []).map(tag => tag.trim()).filter(Boolean))]
  };
}

const games = [];
const entries = await readdir(gamesDir, { withFileTypes: true });
for (const entry of entries) {
  if (!entry.isDirectory() || entry.name.startsWith('.')) continue;
  const slug = entry.name;
  const dir = path.join(gamesDir, slug);
  let html;
  try { html = await readFile(path.join(dir, 'index.html'), 'utf8'); }
  catch (error) {
    if (error.code === 'ENOENT') continue;
    throw error;
  }

  // Read the title from the HTML document; use the directory name if missing.
  const title = decodeTitle(html.replace(/<!--[\s\S]*?-->/g, '')
    .match(/<title\b[^>]*>([\s\S]*?)<\/title\s*>/i)?.[1] ?? '') || fallbackTitle(slug);

  let metaText;
  try { metaText = await readFile(path.join(dir, 'meta.json'), 'utf8'); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  const meta = metaText === undefined
    ? { description: '', date: null, tags: [] }
    : readMeta(metaText, slug);

  games.push({
    slug,
    title,
    url: `./games/${encodeURIComponent(slug)}/`,
    ...meta
  });
}

// Sort dated entries newest first, then by title and slug.
games.sort((a, b) =>
  (b.date ?? '').localeCompare(a.date ?? '') ||
  a.title.localeCompare(b.title, 'en') ||
  a.slug.localeCompare(b.slug, 'en'));

await writeFile(path.join(root, 'games.json'), JSON.stringify(games, null, 2) + '\n');
console.log(`Generated games.json with ${games.length} item(s).`);
