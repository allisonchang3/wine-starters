# 와인 서재 (wine-starters)

A Korean wine-learning site that grows level by level: 기초, 중급, 심화. It is static HTML/CSS/vanilla JS with no build step, so it opens straight from file://.
- Live: https://allisonchang3.github.io/wine-starters/ (GitHub Pages, served from `main` at /)
- Repo: https://github.com/allisonchang3/wine-starters (public; a free plan can't run Pages on a private repo)

## Structure
- `js/site.js` is the single source of truth for the curriculum:
  - `LEVELS`: the three levels.
  - `CHAPTERS`: published chapters, each with `level`, `group`, `file`, `title`, `desc`, `img`, `min`.
  - `PLANNED`: topics shown as "준비 중" on the home page.
  - It also injects the header, footer, sticky chapter bar (TOC and read progress), the chapter-end block and pager, and the home library list.
- The numbering ("기초 01") comes from the chapter's order within its level. Never hardcode numbers in HTML; the hero `.eyebrow` is overwritten by JS.
- Chapter page skeleton: `body[data-page=<id>]` → `.chapter-hero` (img and `.wrap` holding eyebrow, h1 and `.lead`) → `.read .learn` → `article.article` with `h2 > .h-num` sections → `#chapter-end`.
- Data files:
  - `js/glossary-data.js` holds `WINE_TERMS`. The optional `lv: 2|3` shows a level badge.
  - `js/quiz-data.js` holds `WINE_QUIZ`, with `ch` set to a chapter id. The quiz filters group by level automatically.
- Images live in `images/`: at most 1600px, free-license sources. Add every new photo to `credits.json` and regenerate `credits.html`.
- Region maps (used in regions.html, reusable in any chapter):
  - Put `<div data-map="<id>">` in the page and load `js/maps-data.js` and then `js/maps.js`.
  - `js/maps-data.js` holds the data: bounds, spots with lat/lon and label side, cities, notes. It has to stay pure JSON after `=`.
  - Base SVGs live in `images/maps/`. They are built by `python3 tools/make_maps.py <geojson dir> [ids]` from Natural Earth data (public domain, download URLs are in the script header).
  - Rebuild a map's SVG when you change its bounds, focus or rivers.
  - Moving or renaming spots needs no rebuild.

## Adding a chapter
1. Copy an existing chapter HTML and set `data-page` to the new id.
2. Add the chapter to `CHAPTERS` and remove the matching `PLANNED` entry.
3. Add roughly 4 quiz questions and any new glossary terms, with `lv` set.
4. Check desktop and 390px phone width with headless Chrome, then commit and push. Pages redeploys in about 1 minute.

## Tone
The site is for continued learning, not only for first-timers. Keep copy informational and plain Korean, and avoid framing everything around "첫 모임". Practical club tips (BYOB, corkage, blind tasting) are fine as content.
