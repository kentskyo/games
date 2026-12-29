# Games project guidance

This repository hosts the public games gallery at https://kentskyo.com/games/. The GitHub remote is https://github.com/kentskyo/games.git and Pages deploys from `main`.

Read `README.md` for the full local preview, chat-to-game publishing, and maintenance instructions.

## Defaults for new games

Build every new game, including imports, as an independently installable progressive web app (PWA) with offline play unless the user explicitly requests otherwise. Use `games/balloons/` as a working example.

- Put the game in `games/<slug>/index.html` with a meaningful title. Keep its assets in the same folder and use relative paths and browser-ready static HTML, CSS, and JavaScript. Reuse the existing slug when revising a published game.
- Link `./game.webmanifest` from the game page. Set `start_url` and `scope` to `./` and `display` to `standalone`. Omit `id` so each app inherits its unique launch URL. An explicit `"./"` ID resolves to the site root for every game. Supply game-specific `icon-192.png`, `icon-512.png` and an Apple touch icon.
- Register `./sw.js` and cache the entry page and every asset needed to play, including audio. Support offline launches from both the directory URL and `index.html`. Show **Game cached for offline play** when ready. Give each game a unique cache prefix, delete only its own old caches and bump the cache version when game files change.
- Create `meta.json` with the exact tag `PWA` in `tags`. This enables the gallery's **Install** button alongside **Open**. When the game opens with `#install`, import `../install.js` and call `showInstallGuide(document.title)` for browsers that need manual installation steps.
- Write a player guide in `games/<slug>/README.md` covering the live link, player count, objective, controls, installation, offline play and save behavior. Link it from the root README's **Published games** table. Keep both guides current when revising the game.
- Add an offline gameplay scenario keyed by the exact slug in `tests/gameplay.mjs`. Use player controls and assert an outcome such as a point scored or a wave completed. The Playwright suite discovers games from `_site/games.json` and fails if a scenario is missing.
- Add a matching scenario in `tests/touch.mjs`. Check the layout of the game's main controls, use taps or gestures and verify a gameplay outcome and key assets. Playwright runs the same scenario online and after a fresh offline launch on emulated iPhone, iPad and Android devices in portrait and landscape. Keep the scenario independent of the gallery and network.

## Build, verify and publish

- Run `node scripts/build-site.mjs` to generate `games.json` and stage the deployable site in `_site/`. Keep source changes outside `_site/`, which is rebuilt and ignored by Git.
- Run `npm test` before publishing. See the README for Playwright setup. GitHub Actions also installs each PWA on the disposable runner and tests the installed app offline before uploading the site.
- For new or updated games, serve `_site/` on localhost. Verify **Open** starts the game, **Install** targets its manifest and `#install` shows the correct guide. Wait for offline readiness, stop the server, reopen the direct game URL and play a round to check that the game and its assets work offline.
- The public game URL is `https://kentskyo.com/games/<slug>/`. The staging script places each game directly at the public site root.
- When the user asks to publish, review intended changes, commit them, and push to `main` if authenticated Git access is available. Check the GitHub Actions deployment or report if it cannot be verified. If GitHub is unreachable from the chat environment, prepare the tested local commit and give the user the exact push command.
- Keep credentials and private data out of this public repository.
