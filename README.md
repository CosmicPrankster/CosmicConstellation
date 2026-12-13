# Cosmic Constellation

A portfolio site in three full-screen sections (scroll snaps from one to the next):
a short About section (you + PASI), then **Active** and **Discontinued** clusters of project images.
Behind it all sits a faint constellation shaped like *Aquilolamna*, the extinct "eagle shark"
(`js/aquilolamna.js`, points listed top-half only and mirrored).
The projects aren't connected to each other, so nothing joins one card to another.
Instead each card is its own small constellation, like a star sign (generated from its id,
so it never changes):

- at rest, a few faint stars twinkle around each card;
- bring the cursor close and that card's figure starts drawing itself, star to star;
- hover a card: it comes forward, its figure is drawn in full with light running along it,
  and the others fall back. Discontinued figures are dashed, with some stars burnt out.

- **Active** (top cluster): ongoing concepts and ideas. Click one to open its project page.
- **Discontinued** (bottom cluster, greyed out): hover to flash the reason it was dropped.
  A card with `"flip": true` also turns over on click to show its text from `text/discontinued/<id>.txt`.

It's plain HTML, CSS and JS with no build step, so it works on GitHub Pages as is.

## Editing content

- **Words:** `text/`. `about.json`, `active.json` and `discontinued.json` for the main page,
  and `text/active/<project-id>.json` for each project's own page. See `text/README.md`.
- **Pictures:** `images/`, one folder per project. A `cover.jpg` in `images/active/<project-id>/`
  is used for its card automatically. See `images/README.md`.
- **Sound:** `audio/active/<project-id>/`.
- **Title font:** Bifur, in `fonts/` (see `fonts/README.md`).
- **Look:** colours and fonts are the `:root` variables at the top of `css/style.css` (main page)
  and `css/project.css` (project pages; a project can also set its own `theme`).
- **Background shark:** points in `js/aquilolamna.js` (top half only, mirrored).

To add a project: an entry in `text/active.json`, a page in `text/active/<id>.json`, and a
folder `images/active/<id>/` (plus `audio/active/<id>/` if it has sound). To remove one, delete them.

## Project pages

Clicking an active project opens `project.html?p=<id>`. It uses the format of the
Reef-Recon showcase: full-screen sections you scroll through, each one of
**media** (stacked photo / video / YouTube carousel), **audio** (player + spectrogram,
with an unprocessed / processed switch), **learnings** (numbered carousel) or
**systems** (cards that grow and flip). `text/active/reef-recon.json` is the full example.

## Files

```
index.html             main page (about · active · discontinued)
build.py               writes the text into index.html + llms.txt (readable without JavaScript)
llms.txt               all the site's text in one Markdown file (generated)
project.html           project page (one page for all projects)
text/                  all the words (JSON, plus .txt card backs)
fonts/                 Bifur, the title font
images/                all the pictures, one folder per project
audio/                 sound files, one folder per project
css/style.css          main page styles + theme variables
css/project.css        project page styles + theme variables
js/shared.js           loading text, resolving file paths, placeholders
js/aquilolamna.js      background constellation
js/constellation.js    the interactive project clusters
js/main.js             main page wiring
js/project.js          project page: carousels, audio player, flip cards
```

## Readable without JavaScript

The page builds itself in the browser, so `build.py` also writes the same words
straight into `index.html` (title, description, link-preview tags, the about text
and a plain list of every project), plus `llms.txt`: all the site's text as one
Markdown file. That's what link previews, search engines and AI agents read.

After changing anything in `text/`, run this (then commit both files):

```bash
python3 build.py
```

If you skip it, the site itself still shows your new text; only the copy that
previews and agents read stays behind.

## Local preview

The text is loaded from `text/`, so open it through a small local server rather than double-clicking `index.html`:

```bash
python3 -m http.server
```

then visit http://localhost:8000.

## Publishing on GitHub Pages

Settings → Pages → Deploy from branch → pick the branch and `/ (root)`.
