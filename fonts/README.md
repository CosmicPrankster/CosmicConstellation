# Fonts

`Bifur.woff2` (what browsers load) and `Bifur.ttf` (fallback) are the title
font, used for your name and the Active / Discontinued headings. It's wired up
by the `@font-face` rule at the top of `css/style.css`; if the files are
missing the titles fall back to Syne.

**Licence:** Bifur was supplied as "free for personal use". Putting the font
file in a public repository and serving it from a website counts as
redistributing it, which some personal-use licences don't allow. Check the
terms that came with the download. If they don't allow it, either buy a
licence that covers web use, or delete these files and the site will fall
back to Syne.

To swap in another title font, replace the files (same names), or change
`--font-title` in `css/style.css`.
