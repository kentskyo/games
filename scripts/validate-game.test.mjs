import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Exercise the same scripts Pages calls, against disposable copies of both worker styles.
async function fixture(t) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const dir = await mkdtemp(path.join(tmpdir(), 'games-build-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = name => path.join(dir, name);
  for (const name of ['scripts', 'index.html', '.nojekyll', 'games/install.js', 'games/balloons', 'games/bens-black-dragon-battle']) {
    await cp(path.join(root, name), file(name), { recursive: true });
  }
  const read = name => readFile(file(name), 'utf8');
  const write = (name, text) => writeFile(file(name), text);
  async function edit(name, from, to) {
    const text = await read(name);
    assert.ok(text.includes(from), name + ' fixture changed');
    await write(name, text.replace(from, to));
  }
  function build(script = 'build-site') {
    const result = spawnSync(process.execPath, ['scripts/' + script + '.mjs'], { cwd: dir, encoding: 'utf8' });
    if (result.error) throw result.error;
    return result;
  }
  function reject(patterns, script) {
    const result = build(script);
    assert.equal(result.status, 1, result.stderr);
    for (const pattern of patterns) assert.match(result.stderr, pattern);
  }
  return { file, read, write, edit, build, reject };
}

const bunny = 'games/balloons/';
const dragon = 'games/bens-black-dragon-battle/';

test('valid games stage successfully and invalid games leave both outputs untouched', async t => {
  const { file, read, write, build, reject } = await fixture(t);
  const result = build();
  assert.equal(result.status, 0, result.stderr);
  assert.equal(JSON.parse(await read('games.json')).length, 2);
  assert.equal(await read('_site/balloons/README.md'), await read(bunny + 'README.md'));
  await write('games.json', 'previous index');
  await write('_site/marker', 'previous site');
  await rm(file(bunny + 'README.md'));
  await write(dragon + 'README.md', ' \n');
  await write(bunny + 'meta.json', '{"tags":["pwa"]}');
  await rm(file(dragon + 'index.html'));
  reject([/balloons\/README\.md/, /balloons\/meta\.json.*PWA/, /battle\/README\.md/, /battle\/index\.html/]);
  assert.equal(await read('games.json'), 'previous index');
  assert.equal(await read('_site/marker'), 'previous site');
});

test('index-only builds reject broken installation metadata, links and actual icon dimensions', async t => {
  const { file, write, edit, reject } = await fixture(t);
  await write(bunny + 'game.webmanifest', '{');
  await rm(file(bunny + 'meta.json'));
  await edit(bunny + 'index.html', 'rel="manifest"', 'rel="other"');
  await edit(bunny + 'index.html', '#install', '#other');
  await edit(dragon + 'game.webmanifest', '"scope":"./"', '"scope":"/"');
  await edit(dragon + 'game.webmanifest', '"name":', '"id":"./","name":');
  await cp(file(dragon + 'icon-192.png'), file(dragon + 'icon-512.png'));
  await rm(file(dragon + 'apple.png'));
  await rm(file('games/install.js'));
  reject([/install\.js must export/, /meta\.json is required/, /balloons\/game\.webmanifest:/,
    /rel="manifest"/, /#install/, /set scope/, /omit id/, /icon-512\.png must be a 512x512 PNG/, /apple\.png/], 'build-index');
});

test('checks linked registration scripts, cache coverage, case and cache isolation', async t => {
  const { edit, reject } = await fixture(t);
  await edit(dragon + 'battle.js', "register('./sw.js')", "register('./wrong.js')");
  await edit(dragon + 'sw.js', "'forest.jpg'", "'Forest.jpg'");
  await edit(bunny + 'sw.js', "'sugoi.wav',", '');
  await edit(bunny + 'sw.js', 'bunny-balloons-v', 'ben-battle-v');
  await edit(bunny + 'sw.js', "addEventListener('fetch'", "addEventListener('other'");
  reject([/battle\/index\.html must register/, /Forest\.jpg/, /add forest\.jpg/, /add sugoi\.wav/,
    /cache prefix overlaps/, /missing fetch event/]);
});

test('rejects missing and syntactically invalid workers without running them', async t => {
  const { file, write, reject } = await fixture(t);
  await rm(file(bunny + 'sw.js'));
  await write(dragon + 'sw.js', 'const = ;');
  reject([/balloons\/sw\.js is required/, /battle\/sw\.js:/]);
});

test('follows nested stylesheet and module references and accepts a corrected cache list', async t => {
  const { file, edit, write, reject, build } = await fixture(t);
  await mkdir(file(bunny + 'assets'));
  await write(bunny + 'assets/main.js', "import './level.js'");
  await write(bunny + 'assets/level.js', "fetch('./assets/map.json?v=2')");
  await write(bunny + 'assets/map.json', '{}');
  await write(bunny + 'assets/game.css', 'body{background:url(./sky.png)}');
  await cp(file(bunny + 'apple.png'), file(bunny + 'assets/sky.png'));
  await edit(bunny + 'index.html', '<style>', '<link rel="stylesheet" href="assets/game.css"><script type="module" src="./assets/main.js"></script><style>');
  reject([/add assets\/level\.js/, /add assets\/map\.json/, /add assets\/sky\.png/]);
  await edit(bunny + 'sw.js', "'index.html',", "'index.html','assets/main.js','assets/level.js','assets/map.json','assets/game.css','assets/sky.png',");
  const result = build();
  assert.equal(result.status, 0, result.stderr);
});
