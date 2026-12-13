# Cosmic Constellation

A portfolio site in three full-screen sections (scroll snaps from one to the next):
a short About section (you + PASI), then **Active** and **Discontinued** clusters of project images.
Behind it all sits a faint constellation shaped like *Aquilolamna*, the extinct "eagle shark"
(`js/aquilolamna.js`, points listed top-half only and mirrored).
At rest they're just images. The constellation only appears through interaction:

- move the cursor near the cards and lines start joining the ones around it;
- hover a card: it comes forward, the whole figure surfaces faintly and its own links light up.

- **Active** (top cluster): ongoing concepts and ideas. Click one to open its slide deck.
- **Discontinued** (bottom cluster, greyed out): hover to flash the reason it was dropped.

It's plain HTML, CSS and JS with no build step, so it works on GitHub Pages as is.

## Editing content

- **Words:** `text/`. `about.json`, `active.json` (projects + their slide decks), `discontinued.json`. See `text/README.md`.
- **Pictures:** `images/`. Drop a `cover.jpg` into `images/active/<project-id>/` and it's used automatically. See `images/README.md`.
- **Look:** colours and fonts are the `:root` variables at the top of `css/style.css`.
- **Background shark:** points in `js/aquilolamna.js` (top half only, mirrored).

To add a project, add an entry to `text/active.json` and make a folder with the same `id` in `images/active/`.
To remove one, delete both.

Deck URLs look like `deck.html?p=project-alpha#2`.

## Files

```
index.html             main page (about · active · discontinued)
deck.html              slide deck (one page for all projects)
text/                  all the words (JSON)
images/                all the pictures, one folder per project
css/style.css          main styles + theme variables
css/deck.css           deck styles
js/shared.js           loading text + images, placeholders
js/aquilolamna.js      background constellation
js/constellation.js    the interactive project clusters
js/main.js             main page wiring
js/deck.js             deck navigation (arrows / space / swipe / dots / Esc)
```

## Local preview

The text is loaded from `text/`, so open it through a small local server rather than double-clicking `index.html`:

```bash
python3 -m http.server
```

then visit http://localhost:8000.

## Publishing on GitHub Pages

Settings → Pages → Deploy from branch → pick the branch and `/ (root)`.
