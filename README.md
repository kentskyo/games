# Codex Games

A public GitHub Pages gallery of browser games and interactive HTML/JS artifacts.
No framework, npm install, backend, or visitor sign-in is required.

## Add a game or artifact

1. Create a new folder, such as `games/my-game/`.
2. Put the game's entry point in `games/my-game/index.html`. Include a meaningful HTML `<title>`.
3. For a single-file game, that's all you need. For a multi-file game, put its CSS, JavaScript, images, audio, and other assets inside the same folder (subfolders are fine).
4. Optionally add `games/my-game/meta.json` to provide gallery details.
5. Commit and push to `main`. GitHub Actions rebuilds the gallery and publishes the site.

Example optional metadata:

```json
{
  "description": "A short description of the game.",
  "date": "2026-12-21",
  "tags": ["Puzzle", "Two player"]
}
```

All metadata fields are optional. Dates must be ISO calendar dates (YYYY-MM-DD).
The title is read from the game's HTML; the folder name is used if no title is present.
The generator scans only immediate subfolders of `games/` containing `index.html`.
Use a unique, URL-friendly lowercase slug for each folder.

**Use relative asset paths.** For example, `./sprite.png`, `./assets/music.mp3`,
and `./styles.css` all work under a project site's repository subpath.
Avoid root-relative paths such as `/sprite.png` or `/assets/music.mp3`.
Also use relative paths in CSS, scripts, imports and fetch calls.
Everything under `games/` will be public, so do not place credentials or private data there.

## Preview locally

With Node.js installed, run from the repository root:

```sh
node scripts/build-site.mjs
python -m http.server 8000 --directory _site
```

Open http://localhost:8000/ in your browser. The build stages the public layout in `_site/`. The gallery fetches `games.json`,
so opening its HTML directly from the filesystem may not work. Individual
self-contained games can still work by opening their HTML files directly.

Before pushing a change:

```sh
node scripts/build-index.mjs
git add games/ games.json
git commit -m "Add a new game"
git push
```

You may omit regenerating `games.json` locally if you only need the deployed
gallery. The deployment workflow always generates it again. Don't edit it by hand.

## Publish for the first time

Create an empty **public** GitHub repository named `games`. Leave the
options to initialize a README, .gitignore, or license unchecked. From this
local repository on branch `main`, connect the new remote (replace USERNAME):

```sh
git remote add origin https://github.com/USERNAME/games.git
git push -u origin main
```

On GitHub, open the repository's **Settings → Pages** and select
**GitHub Actions** under Build and deployment → Source. Then open **Actions**,
select **Deploy games to GitHub Pages**, click **Run workflow**, select `main`,
and run it. This also works if the first push ran before Pages was enabled.

Once the deployment finishes, the public website is available at
`https://USERNAME.github.io/games/`; the sample game is at
`https://USERNAME.github.io/games/balloons` (the server may redirect to the trailing slash).

For future updates, simply push to `main`. The workflow regenerates
`games.json` and creates the published site in `_site/` with the gallery,
`.nojekyll`, and each game's folder directly at the site root. For example,
the source file `games/balloons/index.html` is staged at
`_site/balloons/index.html`. This keeps the public URL short while retaining
the organized source layout. Only the contents of `_site/` are uploaded;
`_site/` itself is ignored by Git and repository tooling stays out of the site.
