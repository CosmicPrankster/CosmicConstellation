# Cosmic Constellation

A portfolio site: an About section (you + PASI), then two "constellations" of projects.

- **Active**: ongoing concepts and ideas. Hover to bring a card forward and light up its lines. Click to open its slide deck.
- **Discontinued**: greyed-out "dead stars". Hover to flash the reason it was dropped.

It's plain HTML, CSS and JS with no build step, so it works on GitHub Pages as is.

## Editing content

Almost everything lives in **`js/content.js`**:

| What | Where |
|---|---|
| Name, tagline, about text, PASI, links | `SITE` |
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
js/shared.js        starfield background + placeholder images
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
