# Games project guidance

This repository hosts the public games gallery at https://kentskyo.com/games/. The GitHub remote is https://github.com/kentskyo/games.git and Pages deploys from `main`.

Read `README.md` for the full local preview, chat-to-game publishing, and maintenance instructions.

- Put a new game in `games/<slug>/index.html`, with its assets in that same game folder. Include a meaningful HTML title and optional `meta.json`. Reuse the existing slug when revising a published game.
- Use relative asset paths and browser-ready static HTML, CSS, and JavaScript.
- Run `node scripts/build-site.mjs` to generate `games.json` and stage the deployable site in `_site/`. Test the staged gallery and game as appropriate. Keep source changes outside `_site/`, which is rebuilt and ignored by Git.
- The public game URL is `https://kentskyo.com/games/<slug>/`. The staging script places each game directly at the public site root.
- When the user asks to publish, review intended changes, commit them, and push to `main` if authenticated Git access is available. Check the GitHub Actions deployment or report if it cannot be verified. If GitHub is unreachable from the chat environment, prepare the tested local commit and give the user the exact push command.
- Keep credentials and private data out of this public repository.
