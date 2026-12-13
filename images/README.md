# Images

```
images/
  about/portrait.svg          ← replace with your photo (then update "portrait" in text/about.json)
  active/<project-id>/        ← one folder per active project
      cover.jpg               ← picked up automatically for the card and the deck's title slide
      slide-2.jpg …           ← any other slide images; name them in text/active.json
  discontinued/<project-id>/
      cover.jpg               ← picked up automatically (shown in greyscale)
```

- The folder name must match the project's `id` in `text/`.
- No `cover.jpg` yet? A generated placeholder is shown instead.
- Covers are shown at 3:2, so landscape images work best. About 1200×800 px is plenty.
- To use another file name or format for the cover (e.g. `cover.png`), set `"image": "cover.png"` on the project.
- `.gitkeep` files only exist so Git keeps the empty folders. Delete them once a folder has an image.
