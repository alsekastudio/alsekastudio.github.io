# alsekastudio.github.io

The Alseka Studio website: a studio page, and the privacy policy and terms of use shared by all of our games.

- Live site: https://alsekastudio.github.io/
- Privacy policy: https://alsekastudio.github.io/privacy/ (English) and https://alsekastudio.github.io/tr/gizlilik/ (Turkish)
- Terms of use: https://alsekastudio.github.io/terms/ (English) and https://alsekastudio.github.io/tr/kosullar/ (Turkish)

Plain HTML, CSS and JavaScript with no build step. GitHub Pages serves the `main` branch as it is.

## Layout

| Path | What it is |
|---|---|
| `index.html`, `tr/index.html` | Studio page, English and Turkish |
| `privacy/index.html`, `tr/gizlilik/index.html` | Privacy policy, English and Turkish |
| `terms/index.html`, `tr/kosullar/index.html` | Terms of use, English and Turkish |
| `app-ads.txt` | Authorises Google AdMob to sell ad space in our apps; ad networks read it from the site root |
| `assets/css/site.css` | All styles |
| `assets/js/site.js` | The jelly wordmark and the policy's table of contents |
| `assets/fonts/` | Unbounded and Newsreader, served from the site (SIL Open Font License, see `licenses/`) |

## Adding a game

1. In both policy files, copy the `<article class="sheet">` block under "Game by game" and edit its rows.
2. In both studio pages, copy the `<article class="game">` block.
3. Update the effective date at the top of both policy files and the `lastmod` dates in `sitemap.xml`.

## Preview

```bash
python3 -m http.server 4173
```

The pages use root-relative paths, so open them through a local server rather than as files.

The site makes no third-party requests and sets no cookies; a Content-Security-Policy in each page enforces that.
