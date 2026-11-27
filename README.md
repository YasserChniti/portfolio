# Yasser Chniti — Portfolio

Plain HTML/CSS/JS. No build step. Deploys to Vercel in one click.

## Edit content
- Text: `index.html`
- Colors and fonts: top of `css/style.css`
- Demo dashboards: `js/app.js` (functions `coffee()` and `gym()`)
- SQL playground data and example questions: `js/playground.js` (`SEED_SQL`, `PRESETS`)
- Images: `assets/`

## Run locally
```
python3 -m http.server 8000
```
Open http://localhost:8000

## Deploy
1. Push this folder to a GitHub repo.
2. vercel.com → Add New → Project → import the repo → Deploy (no settings needed).
3. Domain: Vercel → Project → Settings → Domains.
