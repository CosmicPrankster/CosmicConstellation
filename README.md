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

Almost everything lives in **`js/content.js`**:

| What | Where |
|---|---|
| Name, about text, email | `SITE` |
| Your photo | drop it in `assets/`, set `SITE.portrait` |
| Active projects + their slide decks | `ACTIVE` |
| Discontinued projects + reasons | `DISCONTINUED` |

Project images: add `image: "assets/my-thing.jpg"` to a project or slide. Leave it out and a generated placeholder is used.
Positions: `x`/`y` (0–100) place each star in its constellation. Remove them and the stars are scattered automatically.
Lines are generated from the positions, so moving stars reshapes the constellation.

Slide types: `title`, `split`, `statement`, `image`, `stats`, `end` (see the comments in `content.js`).
Deck URLs look like `deck.html?p=project-alpha#2`.

Colours and fonts: the `:root` variables at the top of `css/style.css`.

## Files

```
index.html          main page
deck.html           slide deck (one page for all projects)
css/style.css       main styles + theme variables
css/deck.css        deck styles
js/content.js       ← your content
js/shared.js        placeholder images
js/aquilolamna.js   background constellation figure
js/constellation.js the interactive constellation
js/main.js          main page wiring
js/deck.js          deck navigation (arrows / space / swipe / dots / Esc)
```

## Local preview

```bash
python3 -m http.server
```

## Publishing on GitHub Pages

Settings → Pages → Deploy from branch → pick the branch and `/ (root)`.
