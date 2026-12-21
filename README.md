# Games — GitHub Pages hosting and maintenance guide

A public, automatically updated gallery for browser games and interactive HTML, CSS, and JavaScript artifacts. The repository is called **games**. Visitors need only a web browser and do not have to sign in or install anything.

Bunny Balloons is included as the first playable game. The gallery itself is responsive, searchable by title, description, or tag, and generated from the games in the repository.

## 1. Public URLs

Replace `USERNAME` with the GitHub account or organization that owns the repository.

| Page | Public URL |
|---|---|
| Game gallery | `https://USERNAME.github.io/games/` |
| Bunny Balloons | `https://USERNAME.github.io/games/balloons` |
| Any future game | `https://USERNAME.github.io/games/SLUG` |

GitHub Pages may redirect a game directory URL to its canonical form with a trailing slash, such as `/games/balloons/`. Relative asset paths resolve from that directory.

The project is prepared and tested locally. The actual public URLs become active after the repository has been pushed to GitHub and a Pages deployment has succeeded.

## 2. Repository layout

The outer `games/` is the repository root. Its inner `games/` directory holds source game folders.

```text
games/                          # repository root
├── .github/
│   └── workflows/
│       └── pages.yml           # automatic Pages build and deployment
├── games/
│   └── balloons/
│       ├── index.html          # Bunny Balloons
│       └── meta.json           # optional gallery metadata
├── scripts/
│   ├── build-index.mjs         # discover games and generate games.json
│   └── build-site.mjs          # generate index and stage deployable site
├── .gitignore
├── .nojekyll                   # empty file
├── games.json                  # generated gallery data
├── index.html                  # gallery interface
└── README.md                   # this guide
```

During the build, `scripts/build-site.mjs` generates a separate, ignored `_site/` directory. Only its contents are uploaded to GitHub Pages.

```text
_site/                          # published site root
├── .nojekyll
├── index.html                  # /games/
├── games.json
└── balloons/
    ├── index.html              # /games/balloons/
    └── meta.json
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

- A GitHub account to own the public repository and configure its Pages settings.
- Git for committing and pushing files. Download it from [git-scm.com](https://git-scm.com/downloads).
- Node.js for local builds. Node.js 24 is the version selected by the GitHub Actions workflow. No package installation is needed.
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

## 4. First-time publishing

### A. Create an empty public repository on GitHub

1. Sign in to GitHub and open [github.com/new](https://github.com/new).
2. Choose the account or organization that should own the site.
3. Enter **games** as the repository name.
4. Select **Public** visibility.
5. Leave the options to create a README, .gitignore, or license unchecked. The local project already contains its own files and Git history.
6. Click **Create repository**.

If a repository called `games` already exists, review its contents and remote history first. Do not overwrite an unrelated repository.

### B. Connect the local repository and push

The prepared local project has already been initialized on branch `main` and committed. If you are working on the original computer, open PowerShell and run:

```powershell
Set-Location "D:\projects\2026-12-20\create-a-fun-twist-on-a\games"

git status
git branch --show-current
git remote -v
```

If you downloaded and extracted the source ZIP to a different location, open PowerShell in the extracted outer `games` directory. The ZIP contains the tracked project files without Git history. Initialize and commit them once:

```powershell
git init -b main
git add --all
git commit -m "Initialize games gallery"
```

Git may ask you to configure an author name and email before committing. Use your own details or your GitHub-provided noreply email if you prefer to keep your email address out of public commit metadata.

Connect the empty GitHub repository. Replace `USERNAME` with its owner.

```powershell
git remote add origin https://github.com/USERNAME/games.git
git push -u origin main
```

If `origin` already exists, check it with `git remote -v`. When that remote is the intended repository, use `git push -u origin main`. If you intentionally need to point it to the new repository, use:

```powershell
git remote set-url origin https://github.com/USERNAME/games.git
git push -u origin main
```

Complete any GitHub authentication prompts. Ordinary Git authentication is required for the repository owner to push, while public website visitors do not need to log in.

### Optional GitHub CLI method

If `gh` is installed, you can use it **instead of** creating the empty repository manually in steps A and B. From the committed local repository:

```powershell
gh auth login
gh auth status
gh repo create games --public --source=. --remote=origin --push
```

Use the following Pages configuration step afterward. The CLI is not required for routine updates.

### C. Enable GitHub Pages using GitHub Actions

1. Open `https://github.com/USERNAME/games` while signed in as an administrator or maintainer.
2. Open **Settings**.
3. Select **Pages** in the sidebar.
4. Under **Build and deployment**, find **Source** and select **GitHub Actions**.
5. Keep the workflow already included in this project. There is no need to create another workflow from a suggested template.

The included workflow deploys the contents of `_site/`. Selecting a branch-based publishing source would bypass that layout and produce different paths.

### D. Run the initial deployment and verify

1. Open the repository's **Actions** tab.
2. Select **Deploy games to GitHub Pages**.
3. Click **Run workflow**, select branch `main`, and confirm the run.
4. Wait for both the build and deployment jobs to succeed.
5. Open **Settings > Pages** or the deployment job to find the published URL.
6. In a private or signed-out browser window, open the gallery and click Bunny Balloons. Also open its direct URL.

The manual workflow run is useful when the first push occurred before the Pages source was enabled. After that, pushing to `main` automatically runs it.

## 5. Local preview and testing

From the repository root:

```powershell
node scripts/build-site.mjs
python -m http.server 8000 --directory _site
```

Open these links in your browser:

- Gallery — [http://localhost:8000/](http://localhost:8000/)
- Bunny Balloons — [http://localhost:8000/balloons/](http://localhost:8000/balloons/)

The local preview reproduces the public file layout below the GitHub Pages project prefix. Press Ctrl+C in the terminal to stop the server.

Run `node scripts/build-site.mjs` again after changing a game, its metadata, or the gallery, then refresh the browser. The script recreates the generated `_site/` directory, so keep original game files in `games/`, never in the generated output. Opening the raw gallery HTML as a disk file may fail because it fetches `games.json` over HTTP.

To generate the gallery JSON without staging the full site, run:

```powershell
node scripts/build-index.mjs
```

## 6. Add a new single-file game

For a standalone HTML game named, for example, **Memory Match**:

1. Create the folder `games/memory-match/` inside the repository.
2. Copy the game's HTML into that folder and name it `index.html`.
3. Ensure the HTML includes a descriptive title such as `<title>Memory Match</title>`.
4. Optionally create the metadata file described in section 8.
5. Build locally, test, commit, and push as described in section 10.

The gallery will automatically include the game, and the deployed URL will be:

```text
https://USERNAME.github.io/games/memory-match
```

No additional gallery card or navigation link needs to be written by hand.

## 7. Add a multi-file game

Keep every required file inside that game's own source folder. For example:

```text
games/
└── space-adventure/
    ├── index.html
    ├── meta.json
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

## 8. Optional gallery metadata

Create `meta.json` inside a game folder to add a short description, date, and searchable tags.

```json
{
  "description": "Match pairs of cards before the timer runs out.",
  "date": "2026-12-21",
  "tags": ["Puzzle", "Memory", "Single player"]
}
```

| Field | Format | Effect |
|---|---|---|
| `description` | String | Optional summary on the gallery card |
| `date` | ISO calendar date, YYYY-MM-DD | Optional displayed date and newest-first ordering |
| `tags` | Array of strings | Optional gallery labels and search terms |

All three fields are optional. JSON does not support comments or dangling commas. An invalid metadata file or date fails the build with an error identifying the game.

The gallery title is taken from the game's HTML `<title>`. If no title is present, the generator creates a title from the folder name. Entries with dates sort newest first, and entries sharing a date or without dates sort by title.

Use short, unique slugs made of lowercase letters, digits, and hyphens. For example, `space-adventure` becomes `/games/space-adventure/`. Avoid names that conflict with root files such as `index.html` and `games.json`.

## 9. How the automatic build works

`scripts/build-index.mjs` scans the immediate subfolders of the source `games/` directory. Each folder with an `index.html` is included. Hidden folders and folders without an entry point are skipped.

For each game, the generated JSON contains its slug, title, relative URL, description, date, and tags. The gallery fetches this file to populate its responsive card grid and search filter. Do not maintain `games.json` manually.

`scripts/build-site.mjs` imports the generator and rebuilds the deployment artifact, copying the gallery and every discovered game's complete folder to `_site/`.

The workflow in `.github/workflows/pages.yml` runs on pushes to `main` or manual dispatch. It uses an Ubuntu runner and Node.js 24.

| Workflow action | Purpose |
|---|---|
| `actions/checkout@v6` | Fetch the committed project |
| `actions/setup-node@v6` | Select Node.js 24 |
| `actions/configure-pages@v5` | Configure Pages deployment |
| `node scripts/build-site.mjs` | Regenerate the index and stage the site |
| `actions/upload-pages-artifact@v4` | Upload `_site/`, including the empty `.nojekyll` |
| `actions/deploy-pages@v4` | Publish the artifact to the public site |

The deployment job runs after the build job has succeeded, with the `github-pages` environment and the required Pages and identity-token permissions. The workflow's concurrency setting prevents overlapping deployments.

## 10. Routine updates

From the repository root, after adding, modifying, or removing games:

```powershell
node scripts/build-site.mjs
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

## 11. Common issues

| Issue | What to check |
|---|---|
| Public gallery returns 404 | Correct account and repository name, public repository visibility, Pages source set to GitHub Actions, successful deployment |
| Extra `games/games/` in URL | Use the included staging workflow. Public game folders are copied to the site root rather than nested within another games folder. |
| New game does not appear | Check that it is inside `games/SLUG/` with an exact lowercase `index.html`, then check the workflow run. |
| Build fails | Open Actions, select the latest run, inspect the build logs and correct reported HTML/metadata or file errors. |
| Images, audio, CSS or JavaScript are missing | Verify relative paths, exact filename capitalization, and that all required files were committed. |
| Gallery is empty when opened from disk | Run the local HTTP server from section 5. |
| Changes are not published | Verify changes were committed and pushed to `main`, and inspect the latest Actions deployment. Refresh or try a private window after deployment. |
| Git reports origin already exists | Inspect `git remote -v`; change the remote URL only if it points to the wrong repository. |
| First push was before Pages was enabled | Set the Pages source to GitHub Actions and manually run the supplied workflow on `main`. |
| No Git commit author configured | Configure your own Git author name and email; use a GitHub noreply address if desired. |

## 12. Privacy and public hosting

The repository is public, including its source history. Treat anything committed in the repository or generated for publication as public. Do not include API credentials, private files, personally identifying data, or content you do not have permission to distribute. A browser-delivered API key can be inspected by visitors.

`.gitignore` excludes the generated site, local dependencies, common desktop files, and environment files, but review changes before committing. Keep all runtime logic and any required data suitable for static public hosting.

## 13. Verification and official documentation

The prepared project has been tested for automatic game discovery, metadata validation, gallery search, desktop and mobile layout, correctly shortened repository-relative URLs, multi-file asset staging, and Bunny Balloons gameplay. Public GitHub Pages deployment requires the first-time publishing steps above and remains to be verified on the actual GitHub account.

Additional GitHub documentation:

- [Configure a Pages publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Use GitHub Actions workflows for Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
- [Create a GitHub repository with the CLI](https://cli.github.com/manual/gh_repo_create)
