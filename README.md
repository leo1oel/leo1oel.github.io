# Yiming Liu — personal site ("A Chart of the Research Seas")

A plain static site: no build step, no dependencies.

```
index.html   page markup + all illustrations (inline SVG)
style.css    styles and animations
script.js    interactions (islands, night watch, whale, serpent, compass, ship, bottle, filters)
favicon.svg  compass-rose favicon
cv.pdf       the CV the page links to
.nojekyll    tells GitHub Pages to serve the files as-is
```

## Preview locally

    cd codex-site
    python3 -m http.server 8000
    # open http://localhost:8000

## Deploy to GitHub Pages (leo1oel.github.io)

The current `leo1oel.github.io` repo is a Jekyll site whose `index.md` would also
produce an `index.html`, so replace it rather than mixing the two:

    cd leo1oel.github.io
    git checkout -b jekyll-backup && git push origin jekyll-backup   # keep the old site
    git checkout main
    git rm -r --quiet .            # clear the old Jekyll files (keep CNAME if you use one)
    cp -r ../codex-site/. .
    git add -A && git commit -m "New site: A Chart of the Research Seas"
    git push

Pages then serves `index.html` at https://leo1oel.github.io/ within a minute or two.
(Any other static host — Netlify, Vercel, Cloudflare Pages — works the same: upload the folder.)

## Editing content

- **Field notes** (Research): the italic lines under each island, in the `.field-note` paragraphs.
- **News / publications / projects**: edit the matching `<li>` / `<div class="entry">` blocks in `index.html`.
  Publications marked `class="entry pub selected"` show under "Selected"; numbering is automatic.
- **Island card text** (the pop-up when an island is clicked): the `ISLES` object at the top of `script.js`.
- **Bottle message**: search `index.html` for `A message in a bottle`.

Animations respect the visitor's "reduce motion" setting automatically.

## v1.1 layout (option A)

The page follows design system v1.1 ("A · keep the world + consensus fixes" in Paper):
a 280px label column and an 860px content column for every section, one strong rule per
section and hairlines between rows, mono caps for dates/venues/numbers, quiet links
(ink text + oxblood ↗, underline on hover), and six type sizes (60 / 34 / 22 / 17 / 15 / 12).
The previous layout is kept in `v1-backup/`.

Content follows `cv.pdf`: Overview, Experience, Education, Publications, Projects and Honours are kept in step with it.

The chart is always shown in daylight (no night mode).

`motion.js` adds the feedback layer: a small ink ripple on every press (water rings on the chart), section titles that copy their link, email links that also copy the address, rows that flash when clicked, scroll reveals, popover entrances and the current section underlined in the nav. All travel is turned off under `prefers-reduced-motion`.
Course projects are folded under "Course projects (5)" in Projects.

## Paper background (WebGL shader)

The page sits on a real paper texture rendered once by a WebGL2 shader
(`PaperTexture` from [@paper-design/shaders](https://github.com/paper-design/shaders), Apache-2.0).

- `paper-bg.min.js` — self-contained, ~30 KB gzipped. Renders once (no animation loop), fixed behind the page.
- Pick the look on the `<html>` tag: `data-paper="laid"` (default, quiet grain), `"aged"` (fibre + foxing), `"folded"` (chart creases), or `"off"`.
- Try one without editing: `index.html?paper=aged`.
- No WebGL2 → the script removes itself and the flat `#F3EBDD` paper colour stays.
- Source with comments: `src/paper-bg.js` (imports from the npm package; the min file is what the page loads).
- Rebuild: `npm i @paper-design/shaders@0.0.82 esbuild` then
  `npx esbuild src/paper-bg.js --bundle --minify --format=esm --outfile=paper-bg.min.js`
  (point the imports at `@paper-design/shaders/dist/...`).
