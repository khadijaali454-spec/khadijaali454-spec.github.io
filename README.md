# Khadija Ali — Portfolio

Static personal portfolio (HTML, CSS, vanilla JS). No build step, no dependencies.

## Publish on GitHub Pages (about 5 minutes)

1. Sign in to GitHub and create a **new public repository** named exactly
   `YOUR-USERNAME.github.io` (replace with your GitHub username).
2. On the new repo page click **"uploading an existing file"**, then drag in
   **everything inside this folder** (`index.html`, `css/`, `js/`, `assets/`, `README.md`).
   `index.html` must sit at the top level of the repo, not inside another folder.
3. Click **Commit changes**.
4. Go to **Settings → Pages**. Under *Build and deployment* choose
   **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
5. After 1–2 minutes the site is live at `https://YOUR-USERNAME.github.io`.

## Personalise (edit `js/config.js` only)

- `github`: your profile URL, e.g. `"https://github.com/your-username"` (shows the GitHub buttons).
- `cv`: put your CV PDF in `assets/` and write its file name, e.g. `"Khadija_Ali_CV.pdf"`
  (shows the "Download CV" buttons).
- `images`: put photos in `assets/images/` and map them to a project slot
  (`publication-cover`, `fpga-cover`, `monte-carlo-cover`, `bottle-filling-cover`, `firefighting-cover`).

Edit text directly in `index.html`. Colours are the four `--c-*` values at the top of
`css/theme-khadija.css`.

## Files

- `index.html` — all page content
- `css/style.css` — base layout and components
- `css/theme-khadija.css` — colours and the hero forecast chart styles
- `js/forecast.js` — interactive Monte Carlo demand-forecast chart in the hero
- `js/main.js` — navigation, links from config, scroll reveals
- `js/fx.js` — cursor light, tile spotlights, background particles (delete its `<script>` line to turn off)
