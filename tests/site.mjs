import { test as base } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { once } from 'node:events';
import sirv from 'sirv';

export const games = JSON.parse(readFileSync('_site/games.json', 'utf8'));
if (!games.length) throw new Error('The staged gallery has no games to test.');

export const test = base.extend({
  site: async ({}, use) => {
    const serve = sirv('_site');
    const server = createServer((req, res) => {
      if (!req.url.startsWith('/games/')) return res.writeHead(404).end();
      req.url = req.url.slice('/games'.length);
      res.setHeader('Cache-Control', 'no-store');
      serve(req, res);
    });
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    async function stop() {
      if (!server.listening) return;
      const closed = once(server, 'close');
      server.close();
      server.closeAllConnections();
      await closed;
    }
    try { await use({ url: 'http://127.0.0.1:' + server.address().port + '/games/', stop }); }
    finally { await stop(); }
  },
});
