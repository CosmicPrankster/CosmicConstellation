# Text

All the words on the site live here, as JSON: keep the quotes, commas and
brackets as they are and only change the text between quotes.

```
text/
  about.json              you, PASI, email, photo
  active.json             the projects in the Active cluster
  discontinued.json       the projects in the Discontinued cluster
  active/<project-id>.json   the page you get when you click an active project
```

## about.json
| Field | What it is |
|---|---|
| `name` | Your name (the about heading and the browser tab) |
| `photos` | Your photos, shown as a stack you can click through, e.g. `images/about/web/about_1.jpg` |
| `about` | A list of paragraphs about you and PASI |
| `email` | The one contact link |

## active.json — the cluster
| Field | What it is |
|---|---|
| `id` | Short name, no spaces, e.g. `reef-recon`. Must match `text/active/<id>.json`, `images/active/<id>/` and (if it has sound) `audio/active/<id>/` |
| `title`, `summary` | Shown on hover. Keep the summary to one short line |
| `x`, `y` | Optional position in the cluster, 0–100 (% across / down) |
| `image` | Optional. Leave out to use `images/active/<id>/cover.jpg` |

## active/&lt;id&gt;.json — the project page
Same format as the Reef-Recon showcase: full-screen sections you scroll through.
`text/active/reef-recon.json` is the full worked example.

```json
{
  "title": "Reef-Recon",
  "theme": { … optional colours, see below … },
  "screens": [ … one entry per full-screen section … ]
}
```

File names inside a page are relative to the project's folders, so
`"field/setup_img.png"` means `images/active/<id>/field/setup_img.png` and
`"000006.mp3"` means `audio/active/<id>/000006.mp3`.

### Screen types

**media** — stacked carousel of photos / videos / YouTube clips; the caption beside it changes per item.
```json
{ "type": "media", "heading": "Field Documentation", "items": [
  { "type": "image",   "src": "field/photo.jpg", "caption": "…" },
  { "type": "youtube", "id": "3t6m89hcHHs",     "caption": "…" },
  { "type": "video",   "src": "field/clip.mp4",  "caption": "…" }
] }
```
The YouTube `id` is the part after `youtu.be/` in a share link.

**audio** — player + spectrogram, arrows between recordings. Add `processed` to a
track to get the unprocessed / processed switch; leave it out and the switch hides.
```json
{ "type": "audio", "heading": "Listening to the Reef", "tracks": [
  { "caption": "…",
    "unprocessed": { "audio": "000006.mp3",     "spectrogram": "spectrograms/000006_spec.PNG" },
    "processed":   { "audio": "000006_bal.wav", "spectrogram": "spectrograms/000006_bal_spec.PNG" } }
] }
```

**learnings** — numbered carousel (1., 2., …) with a headline and body beside the photo.
```json
{ "type": "learnings", "heading": "Learnings", "items": [
  { "image": "learnings/learning1.JPG", "headline": "…", "body": "…" }
] }
```

**systems** — cards that grow and flip over when clicked.
```json
{ "type": "systems", "heading": "Systems", "items": [
  { "title": "…", "image": "systems/x.png", "problem": "…", "bullets": ["…"],
    "next": "…", "closingLabel": "Your thoughts", "closing": "…" }
] }
```

Add `"reverse": true` to a media screen (or `false` to a learnings screen) to swap
which side the pictures sit on. Use as many screens, in any order, as you like.

### theme (optional)
Leave it out to use the site's own colours. Reef-Recon uses its ocean palette:
`bg`, `surface`, `border`, `track`, `text`, `muted`, `accent` (play button, dots),
`accent2` (labels), `light`, `texture` (a background image in the project's image
folder) and `font` (`"system"` for the device's own font).

## discontinued.json
A list of dropped projects: `id`, `title`, `reason` (keep it short, a few words) and optional `x`, `y`, `image`.
These don't open a page.
