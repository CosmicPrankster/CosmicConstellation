# Images

```
images/
  about/portrait.svg          ← replace with your photo (then update "portrait" in text/about.json)
  active/<project-id>/        ← one folder per active project
      cover.jpg               ← picked up automatically for its card in the cluster
      field/ learnings/ …     ← any other pictures, in any subfolders you like;
                                name them in text/active/<project-id>.json
  discontinued/<project-id>/
      cover.jpg               ← picked up automatically (shown in greyscale)
```

- The folder name must match the project's `id` in `text/`.
- No `cover.jpg` yet? A generated placeholder is shown instead.
- Covers are shown at 3:2, so landscape images work best. About 1200×800 px is plenty.
- To use another file name or format for the cover (e.g. `cover.png`), set `"image": "cover.png"` on the project.
- Self-hosted videos (`"type": "video"`) live here too. Sound files go in `audio/active/<project-id>/`.
- `.gitkeep` files only exist so Git keeps the empty folders. Delete them once a folder has an image.
