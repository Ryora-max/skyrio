# Project notes

- Static site: no build step. Serve with `python -m http.server 4500`.
- Main verification: `node .lab/pixel-check.mjs` (requires the local server on port 4500 and uses Edge headless through `playwright-core`).
- `.lab/`, `node_modules/`, `package.json`, and `package-lock.json` are gitignored development-only files.
- Deploy is GitHub Pages from `main` at the repository root; pushing `main` is the deploy step.
- Visual system is the pixel RPG world documented in `README.md`; keep factual internship content in `index.html` honest and do not invent metrics.
