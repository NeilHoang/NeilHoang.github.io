# Bui Van Hoang — Portfolio

Static personal site (HTML/CSS/JS, no build step), deployed to GitHub Pages.

## Edit content
All text lives in `data.js` (English + Vietnamese). Replace `assets/BUI-VAN-HOANG-CV.pdf` to update the downloadable CV.

## Run locally
```bash
python3 -m http.server 4173
```
Open http://localhost:4173

## Deploy to GitHub Pages
1. Create a repo on GitHub, e.g. `NeilHoang/NeilHoang.github.io` (site at `https://neilhoang.github.io/`) or any name (site at `https://neilhoang.github.io/<repo>/`).
2. Push this folder to the `main` branch.
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Every push to `main` redeploys via `.github/workflows/pages.yml`.

Custom domain: add a `CNAME` file containing the domain, then set the DNS records GitHub shows under Settings → Pages.
