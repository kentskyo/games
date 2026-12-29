# Games — GitHub Pages hosting and maintenance guide

A public, automatically updated gallery for browser games and interactive HTML, CSS, and JavaScript artifacts. The repository is called **games**. Visitors need only a web browser and do not have to sign in or install anything.

## Published games

Open the [games gallery](https://kentskyo.com/games/) to search by title, description or tag, or follow a play link below.

| Play | Players | Guide | Offline play |
|---|---|---|---|
| [Ben's Black Dragon Battle](https://kentskyo.com/games/bens-black-dragon-battle/) | Solo, local co-op or duel | [Controls, heroes and saves](games/bens-black-dragon-battle/README.md) | Yes, after the game caches its files |
| [Bunny Balloons](https://kentskyo.com/games/balloons/) | Two players sharing a device | [Rules and scoring](games/balloons/README.md) | Yes, after the game caches its files |

## Install games as PWAs

**Choose Install next to a game in the [gallery](https://kentskyo.com/games/)** and confirm the browser prompt. If the game opens with instructions, follow them on that page. Select **How to install** in the gallery to preview the steps for any supported device. **Open** skips installation and starts the game in your browser.

Each game is a progressive web app (PWA) with its own icon and offline files. Install each game separately while online. If you prefer the browser menu, open [Bunny Balloons](https://kentskyo.com/games/balloons/) or [Ben's Black Dragon Battle](https://kentskyo.com/games/bens-black-dragon-battle/) first. The gallery itself needs a connection.

| Device and browser | Steps from the game page |
|---|---|
| Safari on [iPhone](https://support.apple.com/guide/iphone/iphea86e5236/ios) or [iPad](https://support.apple.com/guide/ipad/ipad8f1f7a29/ipados) | Tap **Share** → **Add to Home Screen**. Expand **View More** if needed. Enable **Open as Web App** if shown, then tap **Add**. |
| [Chrome on Android](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DAndroid) | Tap **⋮** → **Install and create shortcut** → **Install**. Some versions show **Add to Home screen** → **Install app**. |
| [Chrome on desktop](https://support.google.com/chrome/answer/9658361?hl=en&co=GENIE.Platform%3DDesktop) | Select the install icon in the address bar or choose **⋮** → **Cast, save, and share** → **Install page as app**. Confirm installation. |
| [Edge on desktop](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/ux#installing-a-pwa) | Select **App available** in the address bar, then **Install**. |
| [Safari on Mac](https://support.apple.com/en-us/104996) (macOS 14 or later) | Choose **File** → **Add to Dock**, check the name and click **Add**. |

### Check offline play before a trip

1. Launch each game from its own icon **while still online**. Wait for **Game cached for offline play** below the word and clue fields in Bunny Balloons or on the title screen in Ben's game.
2. Close the game, disconnect from Wi-Fi and mobile data, then reopen it from the icon. Both games support portrait and landscape. Try [a round of Bunny Balloons](games/balloons/README.md#install-and-play-offline) or [a solo or shared adventure in Ben's game](games/bens-black-dragon-battle/README.md#saves-and-offline-play).
3. If you see **Online play only** or the game fails to reopen, reconnect and check that the browser allows site storage. Launch the app from its icon again and wait for the cache confirmation before retrying offline. Open it online again to pick up future updates.

Bunny Balloons resets the match when the page reloads. Ben's game saves campaign progress on the device. Start your adventure in the app you plan to keep using because [Safari web apps on Mac](https://support.apple.com/en-us/104996) store data separately from Safari tabs. Clearing site data can erase both progress and downloaded files.

## 1. Live website and project location

| Resource | Address |
|---|---|
| GitHub repository | [github.com/kentskyo/games](https://github.com/kentskyo/games) |
| Public game gallery | [kentskyo.com/games/](https://kentskyo.com/games/) |
| Future game | `https://kentskyo.com/games/SLUG/` |
| GitHub Pages gallery alias | [kentskyo.github.io/games/](https://kentskyo.github.io/games/) |
| GitHub Pages game alias | [kentskyo.github.io/games/balloons](https://kentskyo.github.io/games/balloons) |
| GitHub Actions | [github.com/kentskyo/games/actions](https://github.com/kentskyo/games/actions) |

The GitHub Pages addresses redirect to the existing `kentskyo.com` custom domain. A game directory URL without a trailing slash may redirect to the canonical directory URL with a trailing slash. The directory path is preserved.

The dedicated local working repository is **`D:\workspace\games`**. It contains the existing Git history and tracks `origin/main` at `https://github.com/kentskyo/games.git`.

Open this folder as an existing project or workspace in Codex whenever you want to develop or publish a game. Use the same repository for every game. The dated task folders and old downloadable ZIP files are historical artifacts; use the dedicated checkout as your active source.

To open and inspect the project in PowerShell:

```powershell
Set-Location "D:\workspace\games"
git status
git remote -v
```
## 2. Repository layout

The outer `games/` is the repository root. Its inner `games/` directory holds source game folders.

```text
games/                          # repository root
├── .github/
│   └── workflows/
│       └── pages.yml           # automatic Pages build and deployment
├── games/
│   ├── install.js              # shared installation guide
│   ├── balloons/
│   │   ├── README.md           # player guide
│   │   ├── index.html
│   │   ├── game.webmanifest    # app identity, launch path and icons
│   │   ├── sw.js               # offline cache
│   │   ├── meta.json           # gallery metadata with the PWA tag
│   │   ├── sugoi.wav
│   │   └── …                   # app icons
│   └── bens-black-dragon-battle/
│       ├── README.md
│       ├── index.html
│       ├── game.webmanifest    # app identity, launch path and icons
│       ├── sw.js               # offline cache
│       └── …                   # metadata, scripts, styles and artwork
├── scripts/
│   ├── build-index.mjs         # discover and validate games before writing games.json
│   ├── build-site.mjs          # generate index and stage deployable site
│   ├── validate-game.mjs       # PWA and player guide checks
│   └── validate-game.test.mjs  # build regression tests
├── tests/
│   ├── gallery.spec.mjs        # Playwright installation and offline checks
│   ├── gameplay.mjs            # offline player actions and outcomes by slug
│   ├── mobile.spec.mjs         # online and offline mobile checks
│   ├── offline.mjs             # cache readiness, disconnection and relaunch
│   ├── touch.mjs               # control layouts and touch gameplay by slug
│   └── site.mjs                # staged gallery list and local test server
├── playwright.config.mjs
├── package.json
├── package-lock.json
├── .gitignore
├── .nojekyll                   # empty file
├── AGENTS.md                   # guidance for Codex chats in this project
├── games.json                  # generated gallery data
├── index.html                  # gallery interface
└── README.md                   # this guide
```

During the build, `scripts/build-site.mjs` generates a separate, ignored `_site/` directory. Only its contents are uploaded to GitHub Pages.

```text
_site/                          # published site root
├── .nojekyll
├── index.html                  # /games/
├── install.js                  # /games/install.js
├── games.json
├── balloons/                   # /games/balloons/
└── bens-black-dragon-battle/   # /games/bens-black-dragon-battle/
```

The public site has one folder for each game directly under its root. This mapping keeps the short URLs while retaining the organized source directories.

| Repository source | Build output | Public path |
|---|---|---|
| `index.html` | `_site/index.html` | `/games/` |
| `games.json` | `_site/games.json` | `/games/games.json` |
| `games/balloons/index.html` | `_site/balloons/index.html` | `/games/balloons/` |
| `games/balloons/assets/sprite.png` (example) | `_site/balloons/assets/sprite.png` | `/games/balloons/assets/sprite.png` |

The build copies game assets recursively, preserving the internal directory structure of each game. It excludes repository tooling from the published artifact.

## 3. Requirements

- Access to the existing GitHub repository to push changes. Visitors do not need a GitHub account.
- Git for committing and pushing files. Download it from [git-scm.com](https://git-scm.com/downloads).
- Node.js for local builds. GitHub Actions uses Node.js 24. The static build needs no packages. The browser tests use npm and Playwright's Chromium and WebKit builds.
- Python 3 for the optional local HTTP server.
- GitHub CLI (`gh`) is optional. The GitHub website and ordinary Git commands are sufficient.

GitHub Actions performs the production build using its own runner and Node.js installation. Visitors do not need any of the development tools.

Check local tools in PowerShell:

```powershell
git --version
node --version
python --version
Get-Command gh -ErrorAction SilentlyContinue
```

## 4. Connect or recover the existing project

The initial repository creation, first push, and Pages configuration are complete. On this computer, use the existing checkout at `D:\workspace\games`. You do not need to create another repository or run `git init` again.

If you need a fresh checkout on another computer, choose the desired parent directory and clone the existing repository:

```powershell
git clone https://github.com/kentskyo/games.git
Set-Location games
git status
git remote -v
```

Git may prompt you to authenticate when pushing. The website remains publicly accessible without authentication. Use your own Git author details or your GitHub noreply email if you prefer to keep your email address out of public commit metadata.

If your local remote is missing, connect it from the repository root:

```powershell
git remote add origin https://github.com/kentskyo/games.git
git push -u origin main
```

If `origin` already exists, inspect it using `git remote -v`. Only change it when it points to the wrong repository:

```powershell
git remote set-url origin https://github.com/kentskyo/games.git
```

### Pages configuration (already completed)

The repository uses a custom GitHub Actions workflow. If you ever need to restore its Pages settings:

1. Open [GitHub Pages settings](https://github.com/kentskyo/games/settings/pages) as an administrator or maintainer.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Skip the suggested Static HTML and Jekyll workflow templates. The project's `.github/workflows/pages.yml` is already configured to generate the gallery and stage the correct URL layout.
4. Open [Actions](https://github.com/kentskyo/games/actions), select **Deploy games to GitHub Pages**, click **Run workflow**, select `main`, and run it.

After both jobs succeed, check the [public gallery](https://kentskyo.com/games/) and the direct links under [Published games](#published-games).

Future pushes to `main` trigger this workflow automatically.
## 5. Local preview and testing

From the repository root:

```powershell
node scripts/build-site.mjs
python -m http.server 8000 --directory _site
```

Open these links in your browser:

- Gallery — [http://localhost:8000/](http://localhost:8000/)
- Ben's Black Dragon Battle — [http://localhost:8000/bens-black-dragon-battle/](http://localhost:8000/bens-black-dragon-battle/)
- Bunny Balloons — [http://localhost:8000/balloons/](http://localhost:8000/balloons/)

The local preview reproduces the public file layout below the GitHub Pages project prefix. Press Ctrl+C in the terminal to stop the server.

Run `node scripts/build-site.mjs` again after changing a game, its metadata, or the gallery, then refresh the browser. The script recreates the generated `_site/` directory, so keep original game files in `games/`, never in the generated output. Opening the raw gallery HTML as a disk file may fail because it fetches `games.json` over HTTP.

To generate the gallery JSON without staging the full site, run:

```powershell
node scripts/build-index.mjs
```

### Automated browser tests

From the repository root, install the locked developer dependencies and browsers once, then run the full suite.

```powershell
npm.cmd ci --ignore-scripts
npx.cmd playwright install --no-shell chromium webkit
npm.cmd test
```

`npm test` runs the validator tests, rebuilds the site and runs Playwright. To rerun just the browser tests against an existing build, use `npm run test:e2e`. Each test serves the staged files under `/games/` on a temporary loopback port.

- **Desktop Chromium** checks the gallery install request, cancellation, manual guide, manifest, installability and offline gameplay.
- **Mobile** runs separate online and offline tests for each game in portrait and landscape on emulated iPhone 14 and iPad Pro 11 profiles in WebKit and a Pixel 7 Android profile in Chromium. The online test opens the gallery's device-specific install guide. Both tests check the layout and play using touch. Bunny Balloons checks a full round and a byte-range request for the victory sound. Ben's Black Dragon Battle checks the forest image, joystick, attacks, pause and shared controls. Chromium also checks that dragging the joystick moves the hero.

Each offline test starts with a clean browser profile. It opens the game online, waits for cache readiness and verifies the service worker's scope and script. It then closes the game, stops the local server and disconnects the browser. A fresh tab must load both `index.html` and the game directory URL through the game's service worker before gameplay begins. Mobile tests use browser emulation. Check physical devices for Home Screen installation, on-screen keyboards and safe areas.

Local tests simulate browser consent so they leave no desktop shortcuts. The GitHub runner also performs a real Chromium installation and launches the installed app offline in standalone mode. The Playwright step must pass before the workflow uploads the site.

For every new game, add an async function keyed by its exact slug to both [tests/gameplay.mjs](tests/gameplay.mjs) for desktop offline play and [tests/touch.mjs](tests/touch.mjs) for online and offline mobile play. Each receives a Playwright page. Use the game's controls and assert a meaningful outcome. In the mobile scenario, check the control layout and use touch input such as `locator.tap()`. The suite reads every entry in `_site/games.json` and fails if either scenario is missing. Update both scenarios whenever you change the controls or rules.

### Rerun a failing browser test

From PowerShell, run `npm.cmd run build` after editing a game or the gallery. The commands below use the existing `_site/` build.

| Coverage | Command |
|---|---|
| Desktop installation and offline gameplay | `npm.cmd run test:e2e -- --project=desktop` |
| All mobile tests | `npm.cmd run test:e2e -- tests/mobile.spec.mjs` |
| Offline touch gameplay on every mobile profile | `npm.cmd run test:e2e -- --grep "offline touch"` |
| One game, device and orientation | `npm.cmd run test:e2e -- --project="iPhone 14 landscape" --grep "balloons .*offline touch"` |

Use the slug from `games.json` and the project name from the test report. Run `npm.cmd run test:e2e -- --list` to see every combination.

For a local failure, look under `test-results/`. For a GitHub Actions failure, download and extract **playwright-failures** from the run within seven days. Open a trace with `npx.cmd playwright show-trace path/to/trace.zip`.

## 6. Publish a game created in chat

There are two convenient approaches. Use the same dedicated repository and Pages workflow for both.

### A. Create the game directly in the Codex project (recommended)

1. In Codex, open or add the existing project folder `D:\workspace\games` and start a new chat in that project. If a chat opens in a dated task folder, switch to the dedicated Games project before editing.
2. Describe the game you want, including its proposed name or slug.
3. Ask Codex to save the game's actual static source inside the repository and publish it. The included `AGENTS.md` provides the project-specific layout and build instructions.

Example prompt:

> Create a two-player browser game called Memory Match with colorful graphics and responsive controls. Use the existing Games repository at D:\workspace\games. Save it in games/memory-match/ as an offline PWA with gallery installation and a README.md player guide. Add desktop and mobile Playwright scenarios that verify gameplay offline. Run npm test, then commit and push to main. Return the live URL https://kentskyo.com/games/memory-match/ and report whether deployment succeeded.

You can use an existing game as the starting point for revisions. Mention its slug and ask Codex to update the existing folder so it keeps its public URL.

A project-aware Codex chat can create the files, regenerate the index, run local checks, and commit the changes. Publishing still requires an authenticated Git push. If the chat environment cannot reach GitHub, the agent can leave the tested commit ready for you to push from your own PowerShell:

```powershell
Set-Location "D:\workspace\games"
git status
git push
```

### B. Import a game made in an ordinary ChatGPT conversation

If the game was created as an interactive preview in a normal chat, request its underlying browser-ready files. A preview embedded in the conversation alone is not an independently hosted HTML file.

For a standalone game, ask:

> Export this playable game as a complete downloadable HTML file with its CSS and JavaScript included. Make it compatible with static GitHub Pages hosting and avoid root-relative asset paths. Name the file memory-match.html. Include a title, short description, and suggested tags.

Download the resulting HTML file. If the file is saved in your ChatGPT Library, download it from there. You can also copy the complete exported HTML from a code block into a UTF-8 file if a download is unavailable.

In PowerShell, from the dedicated repository, use a new unique slug and copy the file into that game's own folder. This example assumes the file was downloaded to your Downloads directory:

```powershell
Set-Location "D:\workspace\games"

$slug = "memory-match"
$gameFolder = Join-Path (Get-Location).Path "games\$slug"
New-Item -ItemType Directory -Path $gameFolder
Copy-Item -LiteralPath "$env:USERPROFILE\Downloads\memory-match.html" `
    -Destination (Join-Path $gameFolder "index.html")
```

The entry file inside the game folder must be called `index.html`, regardless of the original download filename. Use a new slug when publishing a new game. If updating a game, intentionally replace that existing game's entry file and preserve any required assets.

For a multi-file game, ask for a ZIP containing a complete static website with `index.html` plus its CSS, JavaScript, images, audio, and data files. Download and extract the ZIP. Place the actual game folder under `D:\workspace\games\games\SLUG\`. Confirm that `index.html` is directly inside that slug folder, with no accidental extra folder level. Preserve the internal asset structure so relative paths still resolve.

Complete the [PWA checklist](#pwa-checklist) for the imported game and add `meta.json` using the format in section 9.

### C. Build, commit, and publish

Whether the game was created directly or imported, the final steps are the same:

```powershell
Set-Location "D:\workspace\games"

npm.cmd test
git status
git add games/ games.json tests/gameplay.mjs tests/touch.mjs README.md
git diff --cached --stat
git commit -m "Add Memory Match game"
git push
```

Check [the Actions page](https://github.com/kentskyo/games/actions) for a successful build and deployment. After publishing, the game automatically appears on [the gallery](https://kentskyo.com/games/) and can be opened directly at `https://kentskyo.com/games/memory-match/`.

To preview it before pushing, follow section 5 and open `http://localhost:8000/memory-match/`. For revisions, rebuild the site and test again. See section 11 for routine updates.
## 7. Add a new single-file game

For a standalone HTML game named, for example, **Memory Match**:

1. Create the folder `games/memory-match/` inside the repository.
2. Copy the game's HTML into that folder and name it `index.html`.
3. Ensure the HTML includes a descriptive title such as `<title>Memory Match</title>`.
4. Add the [PWA files and player guide](#pwa-checklist), including the metadata described in section 9. The gameplay code can stay in the HTML file.
5. Add [desktop and touch scenarios](#automated-browser-tests) under the slug `memory-match`. Run `npm.cmd test`, then follow section 11 to commit and publish.

The gallery will automatically include the game, and the deployed URL will be:

```text
https://kentskyo.com/games/memory-match/
```

No additional gallery card or navigation link needs to be written by hand.

## 8. Add a multi-file game

Keep game assets inside the game's source folder. A typical layout looks like this.

```text
games/
└── space-adventure/
    ├── index.html
    ├── README.md
    ├── meta.json
    ├── game.webmanifest
    ├── sw.js
    ├── icon-192.png
    ├── icon-512.png
    ├── apple.png
    ├── styles.css
    ├── scripts/
    │   └── game.js
    └── assets/
        ├── ship.png
        └── music.ogg
```

Reference files relative to the HTML or CSS file containing the reference.

```html
<link rel="stylesheet" href="./styles.css">
<script type="module" src="./scripts/game.js"></script>
<img src="./assets/ship.png" alt="Spaceship">
<audio src="./assets/music.ogg"></audio>
```

For a fetch call in an inline browser script:

```javascript
fetch("./assets/levels.json")
```

CSS paths are relative to the stylesheet's location. ES module import paths are relative to the importing module. Use the appropriate relative path in each case.

| Use | Avoid |
|---|---|
| `./assets/ship.png` | `/assets/ship.png` |
| `./scripts/game.js` | `/scripts/game.js` |
| `./styles.css` | Absolute local filesystem paths |

Leading slashes refer to the host root and can bypass the `/games/` repository prefix. GitHub Pages runs static client-side code. It does not run Python, PHP, Node.js server applications, or databases for games. Framework-based applications must first be exported as static browser-ready HTML, JavaScript and assets with the correct relative base paths.

Keep filenames and references consistent in case. Windows may tolerate a case mismatch that fails on GitHub Pages.

## 9. Gallery metadata

Create `meta.json` inside each game folder. Include the exact tag `PWA` to enable the gallery's **Install** button.

```json
{
  "description": "Match pairs of cards before the timer runs out.",
  "date": "2026-12-21",
  "tags": ["PWA", "Puzzle", "Memory", "Two players"]
}
```

| Field | Format | Effect |
|---|---|---|
| `description` | String | Optional summary on the gallery card |
| `date` | ISO calendar date, YYYY-MM-DD | Optional displayed date and newest-first ordering |
| `tags` | Array of strings | Required, including `PWA`. Additional labels are searchable. |

JSON does not support comments or dangling commas. An invalid metadata file or date fails the build with an error identifying the game.

The gallery title comes from the required HTML `<title>`. Entries with dates sort newest first, and entries sharing a date or without dates sort by title.

Use short, unique slugs made of lowercase letters, digits, and hyphens. For example, `space-adventure` becomes `/games/space-adventure/`. Avoid names that conflict with root files such as `index.html` and `games.json`.

## 10. How the automatic build works

`scripts/build-index.mjs` checks each visible subfolder of `games/` containing `index.html`, `meta.json`, `game.webmanifest` or `sw.js`. This catches an accidentally deleted entry page. Both build commands report validation errors together by game and stop before replacing `games.json` or clearing `_site/`.

### PWA checklist

Use [Bunny Balloons](games/balloons/) as a working example. The same checks run locally and in the Pages build.

- Include a nonempty `README.md` player guide, a titled `index.html` and a valid `meta.json` with the `PWA` tag.
- Link `game.webmanifest` and an Apple touch PNG from the HTML. Give the manifest a name, omit `id`, set `start_url` and `scope` to `./`, and use `standalone` display. Declare general-purpose `icon-192.png` and `icon-512.png`. The build checks PNG dimensions against the manifest.
- Register `./sw.js` from an inline or linked script. Show **Game cached for offline play** when ready. Handle `#install` with the shared `../install.js` guide.
- Follow the existing classic workers' install, activate and fetch handlers. Use a game-specific cache prefix and a literal `const files = ['index.html', ...]` array in `sw.js`. Include the manifest, icons and gameplay assets. Check exact filename case, including in nested folders.
- Add [offline and mobile gameplay tests](#automated-browser-tests) for the game before publishing.

The validator reads source files without running game code. It checks common literal references in HTML, CSS and JavaScript against the cache list. It cannot prove that dynamically constructed URLs, browser installation prompts or offline gameplay work. Run the [offline test](#check-offline-play-before-a-trip) as well. To test the validator itself, run `node --test scripts/validate-game.test.mjs`. The tests change disposable game copies.

### Site generation

For each game, the generated JSON contains its slug, title, relative URL, description, date, and tags. The gallery fetches this file to populate its responsive card grid and search filter. Do not maintain `games.json` manually.

`scripts/build-site.mjs` imports the generator and rebuilds the deployment artifact, copying the gallery and every discovered game's complete folder to `_site/`.

The workflow in `.github/workflows/pages.yml` runs on pushes to `main` or manual dispatch. It uses an Ubuntu runner and Node.js 24.

| Workflow action | Purpose |
|---|---|
| `actions/checkout@v6` | Fetch the committed project |
| `actions/setup-node@v6` | Select Node.js 24 |
| `actions/configure-pages@v5` | Configure Pages deployment |
| `npm ci --ignore-scripts` and `node --test scripts/validate-game.test.mjs` | Install locked test dependencies and run build regression tests |
| `node scripts/build-site.mjs` | Regenerate the index and stage the site |
| `npx playwright install --with-deps --no-shell chromium webkit` | Install Chromium, WebKit and their Linux dependencies |
| `xvfb-run -a npm run test:e2e` | Test gallery installation, installed desktop apps offline and mobile touch gameplay online and offline |
| `actions/upload-artifact@v7` | Keep Playwright diagnostics on failure |
| `actions/upload-pages-artifact@v4` | Upload `_site/`, including the empty `.nojekyll` |
| `actions/deploy-pages@v4` | Publish the artifact to the public site |

The deployment job runs after the build job has succeeded, with the `github-pages` environment and the required Pages and identity-token permissions. The workflow's concurrency setting prevents overlapping deployments.

## 11. Routine updates

Keep a player guide in `games/<slug>/README.md` for each published game. Include the play link, player count, controls, objective, save behavior and offline support. Update the [published games table](#published-games) when adding or removing a game. The build copies these guides into the public game folders, so keep private notes elsewhere.

### Update an offline game

Keep each manifest and service worker inside its game folder. Use `./` for `start_url` and `scope`. Omit the [manifest ID](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/id) so the browser uses the game's launch URL as its identity. An explicit `"id": "./"` resolves to the site root and makes different games share an identity. Games on this domain also share cache storage, so each worker must clean up only its own cache prefix.

The gallery shows **Install** for games tagged `PWA` in `meta.json`. Before adding that tag, provide `game.webmanifest` and `icon-192.png` in the game folder and support the `#install` link as in [Bunny Balloons](games/balloons/index.html). The [Web Install API](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/install) targets that game's manifest directly where available. The fallback opens the game with [shared instructions](games/install.js) and offers a native button if the browser supplies a [beforeinstallprompt event](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event).

1. When changing game code or assets, update the file list as needed and bump the cache version in the affected worker ([Bunny Balloons](games/balloons/sw.js) or [Ben's Black Dragon Battle](games/bens-black-dragon-battle/sw.js)). Documentation-only edits need no cache change.
2. Update the player guide and both [gameplay scenarios](#automated-browser-tests) when controls, assets or rules change. Run `npm.cmd test` to rebuild and verify every game. For a manual check, open the updated game on localhost, wait for the cache confirmation, close the tab, stop the server and reopen the game's direct URL.
3. Restart the local server and reopen the updated game online. Check that a player with the previous version receives the changes. Playwright starts with clean profiles, so an upgrade from an existing cache needs a separate check.

### Commit and publish

From the repository root, after adding, modifying, or removing games:

```powershell
npm.cmd test
git status
git add --all
git diff --cached --stat
git commit -m "Add or update game"
git push
```

Before committing, review the staged changes and make sure they are intended for public access.

For a new game, the deployed gallery will update automatically. For an existing game, keep its folder name unchanged to preserve its URL. If you rename a game folder, its public URL changes. To remove a game, remove its source folder, regenerate the index, and commit the removal. The next successful build will omit it from the gallery and the staged website.

Only meaningful source files and the generated `games.json` need to be committed. `_site/` is ignored. The workflow regenerates everything even if you forget to build locally before pushing.

If you edit the gallery's design, make the changes in the repository root `index.html`, build locally, and commit the change.

## 12. Common issues

| Issue | What to check |
|---|---|
| Public gallery returns 404 | Correct live URL, public repository visibility, Pages source set to GitHub Actions, successful deployment |
| Extra `games/games/` in URL | Use the included staging workflow. Public game folders are copied to the site root rather than nested within another games folder. |
| New game does not appear | Check that it is inside `games/SLUG/` with an exact lowercase `index.html`, then check the workflow run. |
| Static build fails | Check the reported slug against the [PWA checklist](#pwa-checklist). Fix the source files and rebuild before testing. |
| Playwright reports a missing scenario | Match the slug in `_site/games.json` to the keys in both `tests/gameplay.mjs` and `tests/touch.mjs`. |
| Online play passes but offline launch fails | Check the worker scope, cache version and fallback for both the directory URL and `index.html`. Inspect the failed step in the trace and [rerun the affected profile](#rerun-a-failing-browser-test). |
| Offline launch works but a control or asset fails | Check the trace for a covered touch target or missing asset. Verify the exact filename and cache entry, including how the worker handles queries and audio range requests. |
| Images, audio, CSS or JavaScript are missing | Verify relative paths, exact filename capitalization, and that all required files were committed. |
| Gallery is empty when opened from disk | Run the local HTTP server from section 5. |
| Changes are not published | Verify changes were committed and pushed to `main`, and inspect the latest Actions deployment. Refresh or try a private window after deployment. |
| Git reports origin already exists | Inspect `git remote -v` and change the remote URL only if it points to the wrong repository. |
| First push was before Pages was enabled | Set the Pages source to GitHub Actions and manually run the supplied workflow on `main`. |
| No Git commit author configured | Configure your own Git author name and email. Use a GitHub noreply address if desired. |

## 13. Privacy and public hosting

The repository is public, including its source history. Treat anything committed in the repository or generated for publication as public. Do not include API credentials, private files, personally identifying data, or content you do not have permission to distribute. A browser-delivered API key can be inspected by visitors.

`.gitignore` excludes the generated site, local dependencies, common desktop files, and environment files, but review changes before committing. Keep all runtime logic and any required data suitable for static public hosting.

## 14. Verification and official documentation

Check the [latest Pages workflow](https://github.com/kentskyo/games/actions/workflows/pages.yml) for the commit you pushed. A successful **build** confirms that validation and Playwright passed before the site was uploaded. A successful **deploy** confirms publication. Open the [gallery](https://kentskyo.com/games/) and check the updated game's direct link.

The [first deployment with offline mobile coverage](https://github.com/kentskyo/games/actions/runs/52614011742) passed five validator tests and 26 Playwright tests for Bunny Balloons and Ben's Black Dragon Battle. Each game contributed one desktop test and 12 mobile tests covering three emulated devices in portrait and landscape, both online and offline.

Additional GitHub documentation:

- [Configure a Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Use GitHub Actions workflows for Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Create a GitHub repository with the CLI](https://cli.github.com/manual/gh_repo_create)
