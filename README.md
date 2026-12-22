# Glad We Prepared

Practical, sourced preparedness guides. Live at https://gladweprepared.com, served by GitHub Pages from `main` (the `CNAME` file sets the domain). Merging to `main` = live.

- `index.html` + `app.js`: the main planner. All guide words live in `GUIDES` in `app.js`.
- `guides/`, `sitemap.xml`, `llms.txt`, `robots.txt`, `about.html`, `privacy.html`: built from `app.js` by `.github/scripts/gwp_pages.js`. Don't edit them by hand; a GitHub Action rebuilds them whenever `app.js` changes (or run `node .github/scripts/gwp_pages.js`).
- `ai.html` / `ai.js` / `ai-levels.js`: AI or not AI. `news.html` + `news-data.js`: AI news and Fear Index, refreshed daily by `.github/workflows/gwp-news.yml`.
- Works offline: fonts bundled in `fonts/`, relative links, nothing loaded from other sites except the visit counter, which the pages work fine without. Opening `index.html` from a USB drive works.
- No accounts, no cookies. Visits are counted anonymously with GoatCounter (the snippet is in `gwp_pages.js` and the hand-made pages). Visitor progress stays in the visitor's browser.
