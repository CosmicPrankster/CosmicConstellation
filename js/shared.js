/* Shared helpers: seeded randomness + generated placeholder images. */

/* Deterministic hash → number, so each project gets a stable look. */
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seeded(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Generated SVG placeholder (data URI): a soft gradient, optionally titled. */
function placeholderImage(label, opts = {}) {
  const rand = seeded(hashStr(label));
  const hue = opts.mono ? 230 : Math.floor(rand() * 360);
  const sat = opts.mono ? 8 : 55;
  const w = opts.w || 640, h = opts.h || 420;
  const cx = (30 + rand() * 40).toFixed(0), cy = (30 + rand() * 40).toFixed(0);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">` +
    `<defs><radialGradient id="n" cx="${cx}%" cy="${cy}%" r="80%">` +
    `<stop offset="0" stop-color="hsl(${hue},${sat}%,55%)"/>` +
    `<stop offset=".45" stop-color="hsl(${(hue + 40) % 360},${sat}%,25%)"/>` +
    `<stop offset="1" stop-color="hsl(${(hue + 80) % 360},${sat}%,8%)"/></radialGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#n)"/>` +
    (opts.noLabel ? "" : `<text x="${w / 2}" y="${h / 2 + 10}" fill="#fff" font-family="sans-serif" font-size="${Math.round(w / 16)}" ` +
    `text-anchor="middle" opacity=".85">${label.replace(/[<&]/g, "")}</text>`) + `</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* ---- content loading ----------------------------------------------------
   Text lives in /text/*.json, images in /images/<section>/<project-id>/.
   (Needs to be served over http — GitHub Pages or `python3 -m http.server`.) */
async function loadJSON(path) {
  const r = await fetch(path, { cache: "no-cache" });
  if (!r.ok) throw new Error("Could not load " + path);
  return r.json();
}
async function loadContent() {
  const get = f => fetch("text/" + f, { cache: "no-cache" }).then(r => {
    if (!r.ok) throw new Error("Could not load text/" + f);
    return r.json();
  });
  const [site, active, discontinued] = await Promise.all(
    [get("about.json"), get("active.json"), get("discontinued.json")]);
  return { site, active, discontinued };
}

/* Resolve a project file. Paths are relative to the project's own folder
   (images/<section>/<id>/ or audio/<section>/<id>/), so "cover.jpg" or
   "spectrograms/x.png" both work. Paths starting with images/, audio/,
   / or http are used as they are. Nothing at all means cover.jpg. */
function isSitePath(f) { return /^(images\/|audio\/|\/|https?:)/.test(f); }
function projectImage(section, id, file) {
  if (!file) file = "cover.jpg";
  return isSitePath(file) ? file : `images/${section}/${id}/${file}`;
}
function projectAudio(section, id, file) {
  return isSitePath(file) ? file : `audio/${section}/${id}/${file}`;
}

/* <img> markup that swaps in a generated placeholder if the file is missing. */
function imgTag(src, fallbackLabel, opts = {}) {
  const ph = placeholderImage(fallbackLabel, opts).replace(/"/g, "&quot;");
  return `<img src="${src.replace(/"/g, "&quot;")}" alt="" draggable="false" ` +
    `onerror="this.onerror=null;this.src='${ph.replace(/'/g, "%27")}'">`;
}

/* Escape text for HTML. */
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* Plain-text card backs: paragraphs split by blank lines; an optional first
   line "# Heading" becomes the heading. */
async function loadFlipText(path, title) {
  try {
    const res = await fetch(path, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const paras = (await res.text()).replace(/\r/g, "").split(/\n\s*\n/)
      .map(t => t.trim()).filter(Boolean);
    let heading = title;
    if (paras[0] && paras[0].startsWith("# ")) {
      const [first, ...rest] = paras[0].split("\n");
      heading = first.slice(2).trim();
      if (rest.length) paras[0] = rest.join("\n"); else paras.shift();
    }
    return { heading, text: paras };
  } catch (err) {
    console.warn("No card text at", path);
    return { heading: title, text: ["More soon."] };
  }
}

/* Escape text, then turn [label](https://…) into a link that opens in a new tab. */
function richText(t) {
  return esc(t).replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    (_, label, url) => `<a href="${url}" target="_blank" rel="noopener">${label}</a>`);
}

/* ["A", "B", "C"] -> "A, B & C" */
function listWords(xs) {
  return xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " & " + xs[xs.length - 1];
}
