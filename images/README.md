# Images

```
images/
  about/                      ← your original about photos
      web/                    ← smaller copies the page actually uses (list them under "photos" in text/about.json)
  active/<project-id>/        ← one folder per active project
      cover.jpg               ← picked up automatically for its card in the cluster
      field/ learnings/ …     ← any other pictures, in any subfolders you like;
                                name them in text/active/<project-id>.json
  discontinued/<project-id>/
      cover.jpg               ← picked up automatically (shown in greyscale)
```

- The folder name must match the project's `id` in `text/`.
- No `cover.jpg` yet? A generated placeholder is shown instead.
- Big originals (phone photos, large PNGs) are slow to load: keep a resized copy (about 1600 px, JPEG) for the page.
- Covers are shown at 3:2, so landscape images work best. About 1200×800 px is plenty.
  A portrait photo gets cropped: make a 3:2 `cover.jpg` from it to choose which part shows.
- To use another file name or format for the cover (e.g. `cover.png`), set `"image": "cover.png"` on the project.
- Self-hosted videos (`"type": "video"`) live here too. Sound files go in `audio/active/<project-id>/`.
- `.gitkeep` files only exist so Git keeps the empty folders. Delete them once a folder has an image.
