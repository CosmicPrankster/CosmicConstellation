# Text

All the words on the site live in these three files. They're JSON: keep the quotes,
commas and brackets as they are and only change the text between quotes.

## about.json
| Field | What it is |
|---|---|
| `name` | Your name (the about heading and the browser tab) |
| `portrait` | Path to your photo, e.g. `images/about/portrait.jpg` |
| `about` | A list of paragraphs about you and PASI |
| `email` | The one contact link |

## active.json
A list of ongoing projects. Each one:

| Field | What it is |
|---|---|
| `id` | Short name with no spaces, e.g. `reef-recon`. Must match its folder in `images/active/` |
| `title` | Shown on hover |
| `summary` | One line, shown on hover |
| `x`, `y` | Optional position in the cluster, 0–100 (% across / down). Leave out to auto-place |
| `image` | Optional. Leave out to use `images/active/<id>/cover.jpg` |
| `slides` | The deck. See below |

Slide types:
```json
{ "type": "title",     "title": "…", "subtitle": "…", "image": "cover.jpg" }
{ "type": "split",     "heading": "…", "bullets": ["…", "…"], "image": "slide-2.jpg" }
{ "type": "statement", "text": "…", "attribution": "…" }
{ "type": "image",     "image": "diagram.png", "caption": "…" }
{ "type": "stats",     "heading": "…", "stats": [{ "value": "40%", "label": "…" }] }
{ "type": "end",       "heading": "…", "text": "…", "links": [{ "label": "…", "href": "…" }] }
```
A slide `image` that's just a file name is looked up in that project's image folder.
The title slide uses `cover.jpg` if you give it no image.

## discontinued.json
A list of dropped projects: `id`, `title`, `reason` (keep it short, a few words) and optional `x`, `y`, `image`.
