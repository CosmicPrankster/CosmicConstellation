/* Project page: project.html?p=<project-id>
   Reads text/active/<id>.json and builds one full-screen section per entry
   in its "screens" list. Screen types (format taken from the Reef-Recon
   showcase):
     media     – stacked photo / video / YouTube carousel, caption beside it
     audio     – player + spectrogram, track arrows, processed/unprocessed switch
     learnings – numbered carousel with headline + body beside it
     systems   – cards that grow and flip to show their back text
   File names are relative to the project's folders:
     images/active/<id>/…   audio/active/<id>/…                            */

const SECTION = "active";
const PLAY_ICON = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const PAUSE_ICON = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>';

let PID = "";
const img = file => projectImage(SECTION, PID, file);
const snd = file => projectAudio(SECTION, PID, file);

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null) continue;
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k === "html") node.innerHTML = v;
    else node.setAttribute(k, v);
  }
  for (const c of children) if (c) node.appendChild(c);
  return node;
}

/* ---------- YouTube IFrame API (loaded once, lazily) ---------- */
let ytApiPromise = null;
function loadYouTubeAPI() {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise(resolve => {
    if (window.YT && window.YT.Player) { resolve(window.YT); return; }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { if (previous) previous(); resolve(window.YT); };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

/* ---------- Stacked carousel ----------
   items: { type: "image"|"video"|"youtube", src / id, caption }
   onChange(item, index) runs whenever the top card changes. */
function createCarousel(container, items, onChange) {
  if (!items || !items.length) return;

  const cards = items.map(item => {
    const card = el("div", { class: "carousel-card" });
    if (item.type === "youtube") {
      const target = el("div", { class: "yt-player" });
      card.appendChild(target);
      card._onActivate = () => {
        if (card._yt) { card._yt.mute(); card._yt.playVideo(); } else card._pending = true;
      };
      card._onDeactivate = () => { card._pending = false; if (card._yt) card._yt.pauseVideo(); };
      card._mount = () => loadYouTubeAPI().then(YT => {
        card._yt = new YT.Player(target, {
          videoId: item.id,
          playerVars: { playsinline: 1, rel: 0, modestbranding: 1 },
          events: { onReady: e => { e.target.mute(); if (card._pending) e.target.playVideo(); } }
        });
      });
    } else if (item.type === "video") {
      // self-hosted video files live with the project's images
      const v = el("video", { muted: "", playsinline: "", loop: "" });
      v.muted = true;
      v.src = img(item.src);
      card.appendChild(v);
      card._onActivate = () => v.play().catch(() => {});
      card._onDeactivate = () => v.pause();
    } else {
      card.innerHTML = imgTag(img(item.src), item.caption || item.headline || "Image", { noLabel: true });
      if (item.fit === "contain") card.classList.add("fit-contain"); // show the whole picture
    }
    return card;
  });
  cards.forEach(c => container.appendChild(c));
  cards.forEach(c => c._mount && c._mount()); // YouTube players need to be in the DOM

  const prev = el("button", { class: "carousel-arrow", "aria-label": "Previous", text: "‹" });
  const next = el("button", { class: "carousel-arrow", "aria-label": "Next", text: "›" });
  const dots = items.map(() => el("span", { class: "carousel-dot" }));
  // a single picture needs no arrows or dots
  if (items.length > 1) container.appendChild(el("div", { class: "carousel-nav" }, [prev, el("div", { class: "carousel-dots" }, dots), next]));
  else container.classList.add("carousel--single");

  let active = 0;
  const n = cards.length;
  function render() {
    cards.forEach((card, i) => {
      const offset = (i - active + n) % n;
      card.dataset.pos = offset <= 2 ? String(offset) : "hidden";
      if (offset === 0) card._onActivate && card._onActivate();
      else card._onDeactivate && card._onDeactivate();
    });
    dots.forEach((d, i) => d.classList.toggle("active", i === active));
    onChange && onChange(items[active], active);
  }
  const go = d => { active = (active + d + n) % n; render(); };
  prev.addEventListener("click", () => go(-1));
  next.addEventListener("click", () => go(1));

  // swipe / drag
  let startX = null;
  container.addEventListener("pointerdown", e => { startX = e.clientX; });
  container.addEventListener("pointerup", e => {
    if (startX === null || n < 2) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    startX = null;
  });
  render();
}

/* ---------- Screens ---------- */
function screenShell(cls = "") {
  const inner = el("div", { class: "screen-inner " + cls });
  return { section: el("section", { class: "screen" }, [inner]), inner };
}

function mediaScreen(s) {
  const { section, inner } = screenShell(s.reverse ? "reverse" : "");
  const carousel = el("div", { class: "carousel" });
  const caption = el("p", { class: "caption" });
  const credit = el("p", { class: "credit" });
  // optional text for the whole screen (stays put while the pictures change)
  const body = [].concat(s.text || []).map(t => el("p", { class: "screen-text", html: richText(t) }));
  inner.append(carousel, el("div", { class: "side-text" },
    [el("h2", { class: "screen-heading", text: s.heading }), ...body, caption, credit]));
  section._init = () => createCarousel(carousel, s.items, item => {
    caption.textContent = item.caption || "";
    credit.textContent = item.credit ? "Photo: " + item.credit : "";
  });
  return section;
}

function learningsScreen(s) {
  const { section, inner } = screenShell(s.reverse === false ? "" : "reverse");
  const carousel = el("div", { class: "carousel" });
  const caption = el("div", { class: "caption" });
  inner.append(
    el("div", { class: "side-text" }, [el("h2", { class: "screen-heading", text: s.heading }), el("div", { class: "divider" }), caption]),
    carousel);
  const items = s.items.map(i => ({ type: i.type || "image", src: i.image || i.src, id: i.id, ...i }));
  section._init = () => createCarousel(carousel, items, (item, index) => {
    caption.replaceChildren(
      el("p", { class: "learning-headline", text: `${index + 1}. ${item.headline || ""}` }),
      el("p", { class: "learning-body", text: item.body || "" }),
      item.credit ? el("p", { class: "credit", text: "Photo: " + item.credit }) : document.createTextNode(""));
  });
  return section;
}

function audioScreen(s) {
  const { section, inner } = screenShell();
  const tracks = s.tracks || [];
  const audio = el("audio", { preload: "metadata" });
  const playBtn = el("button", { class: "play-btn", "aria-label": "Play", html: PLAY_ICON });
  const fill = el("div", { class: "scrub-fill" });
  const handle = el("div", { class: "scrub-handle" });
  const scrub = el("div", { class: "scrub-track" }, [fill, handle]);
  const spec = el("img", { alt: "Spectrogram" });
  const playhead = el("div", { class: "spectrogram-playhead" });
  const specBox = el("div", { class: "spectrogram-box" }, [spec, playhead]);
  const prev = el("button", { class: "carousel-arrow", "aria-label": "Previous track", text: "‹" });
  const next = el("button", { class: "carousel-arrow", "aria-label": "Next track", text: "›" });
  const dots = tracks.map(() => el("span", { class: "carousel-dot" }));
  const caption = el("p", { class: "caption" });
  const toggle = el("button", { class: "toggle", role: "switch", "aria-checked": "false", "aria-label": "Processed version" },
    [el("span", { class: "toggle-knob" })]);
  const lblU = el("span", { text: "unprocessed" }), lblP = el("span", { text: "processed" });
  const toggleWrap = el("div", { class: "toggle-wrap" }, [toggle, el("div", { class: "toggle-labels" }, [lblU, lblP])]);
  const noToggle = el("p", { class: "no-toggle-note hidden", text: "No processed version for this recording." });

  inner.append(
    el("div", { class: "audio-col" }, [
      el("div", { class: "player" }, [playBtn, scrub]), specBox, audio,
      el("div", { class: "carousel-nav track-nav" }, [prev, el("div", { class: "carousel-dots" }, dots), next])
    ]),
    el("div", { class: "side-text" }, [el("h2", { class: "screen-heading", text: s.heading }), caption, toggleWrap, noToggle]));

  let index = 0, processed = false;
  const hasToggle = t => !!t.processed;
  function apply() {
    const t = tracks[index], v = processed && hasToggle(t) ? t.processed : t.unprocessed;
    audio.pause();
    audio.src = snd(v.audio);
    spec.src = img(v.spectrogram);
    fill.style.width = handle.style.left = playhead.style.left = "0%";
    playBtn.innerHTML = PLAY_ICON;
    caption.textContent = t.caption || "";
    toggleWrap.classList.toggle("hidden", !hasToggle(t));
    noToggle.classList.toggle("hidden", hasToggle(t));
    toggle.setAttribute("aria-checked", String(processed));
    lblU.classList.toggle("active", !processed);
    lblP.classList.toggle("active", processed);
    dots.forEach((d, i) => d.classList.toggle("active", i === index));
  }
  const goTrack = d => { index = (index + d + tracks.length) % tracks.length; processed = false; apply(); };
  prev.addEventListener("click", () => goTrack(-1));
  next.addEventListener("click", () => goTrack(1));
  playBtn.addEventListener("click", () => { audio.paused ? audio.play().catch(() => {}) : audio.pause(); });
  audio.addEventListener("play", () => { playBtn.innerHTML = PAUSE_ICON; playBtn.setAttribute("aria-label", "Pause"); });
  const stopped = () => { playBtn.innerHTML = PLAY_ICON; playBtn.setAttribute("aria-label", "Play"); };
  audio.addEventListener("pause", stopped);
  audio.addEventListener("ended", stopped);
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    const pct = (audio.currentTime / audio.duration) * 100 + "%";
    fill.style.width = handle.style.left = playhead.style.left = pct;
  });
  // drag to seek, on the scrub bar or on the spectrogram itself
  const seekFrom = box => e => {
    const to = x => {
      const r = box.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (x - r.left) / r.width));
      if (audio.duration) audio.currentTime = p * audio.duration;
    };
    to(e.clientX);
    const move = ev => to(ev.clientX);
    const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
    addEventListener("pointermove", move); addEventListener("pointerup", up);
  };
  scrub.addEventListener("pointerdown", seekFrom(scrub));
  specBox.addEventListener("pointerdown", seekFrom(specBox));
  toggle.addEventListener("click", () => { if (hasToggle(tracks[index])) { processed = !processed; apply(); } });

  section._init = () => tracks.length && apply();
  return section;
}

/* Systems: click to grow to the centre and flip; × or backdrop to close. */
let openCard = null;
const backdrop = el("div", { class: "systems-backdrop" });
const closeBtn = el("button", { class: "system-close", "aria-label": "Close", text: "×" });

function systemsScreen(s) {
  const { section, inner } = screenShell("column");
  const row = el("div", { class: "systems-row" });
  inner.append(el("h2", { class: "screen-heading center", text: s.heading || "Systems" }), row);

  (s.items || []).forEach(sys => {
    const front = el("div", { class: "system-face front", html: imgTag(img(sys.image), sys.title, { noLabel: true }) },
      [el("div", { class: "system-title", text: sys.title })]);
    const back = el("div", { class: "system-face back" }, [
      el("p", { class: "back-title", text: sys.title }),
      sys.problem && el("p", { class: "back-problem", text: sys.problem }),
      sys.bullets && sys.bullets.length && el("ul", { class: "back-bullets" }, sys.bullets.map(b => el("li", { text: b }))),
      sys.next && el("p", { class: "back-line" }, [el("strong", { text: "Next: " }), document.createTextNode(sys.next)]),
      sys.closing && el("p", { class: "back-line" }, [el("strong", { text: (sys.closingLabel || "Thoughts") + ": " }), document.createTextNode(sys.closing)])
    ]);
    const cardInner = el("div", { class: "system-card-inner" }, [front, back]);
    const card = el("div", { class: "system-card", tabindex: "0", role: "button", "aria-label": sys.title }, [cardInner]);
    const open = () => { if (!openCard) { openCard = { card, inner: cardInner }; expand(card, cardInner); } };
    card.addEventListener("click", open);
    card.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } });
    row.appendChild(card);
  });
  return section;
}

function expand(card, inner) {
  const first = card.getBoundingClientRect();
  card._from = { top: first.top, left: first.left, width: first.width, height: first.height };
  card.classList.add("is-expanded");
  document.getElementById("scroll-container").style.overflow = "hidden";
  backdrop.classList.add("visible");
  const w = Math.min(innerWidth * 0.8, 920), h = Math.min(innerHeight * 0.8, 920);
  const set = r => Object.assign(card.style, { top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px" });
  set(card._from);
  card.offsetHeight; // reflow, then animate to the centre
  set({ top: (innerHeight - h) / 2, left: (innerWidth - w) / 2, width: w, height: h });
  const done = e => {
    if (e.propertyName !== "width") return;
    card.removeEventListener("transitionend", done);
    inner.classList.add("flipped");
    closeBtn.classList.add("visible");
    closeBtn.focus();
  };
  card.addEventListener("transitionend", done);
}

function collapse() {
  if (!openCard) return;
  const { card, inner } = openCard;
  closeBtn.classList.remove("visible");
  inner.classList.remove("flipped");
  const flipDone = e => {
    if (e.propertyName !== "transform") return;
    inner.removeEventListener("transitionend", flipDone);
    const r = card._from;
    Object.assign(card.style, { top: r.top + "px", left: r.left + "px", width: r.width + "px", height: r.height + "px" });
    const shrinkDone = ev => {
      if (ev.propertyName !== "width") return;
      card.removeEventListener("transitionend", shrinkDone);
      card.classList.remove("is-expanded");
      card.removeAttribute("style");
      backdrop.classList.remove("visible");
      document.getElementById("scroll-container").style.overflow = "";
      openCard = null;
      card.focus();
    };
    card.addEventListener("transitionend", shrinkDone);
  };
  inner.addEventListener("transitionend", flipDone);
}

/* ---------- Theme ---------- */
function applyTheme(t = {}) {
  const map = { bg: "--p-bg", surface: "--p-surface", border: "--p-border", track: "--p-track", text: "--p-text",
                muted: "--p-muted", accent: "--p-accent", accent2: "--p-accent-2", light: "--p-light" };
  const root = document.documentElement.style;
  for (const [k, v] of Object.entries(map)) if (t[k]) root.setProperty(v, t[k]);
  // absolute URL, so it isn't read relative to the stylesheet
  if (t.texture) root.setProperty("--p-texture", `url("${new URL(img(t.texture), location.href).href}")`);
  if (t.font === "system") root.setProperty("--p-font", '-apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif');
}

/* ---------- Boot ---------- */
(async function () {
  const container = document.getElementById("scroll-container");
  PID = new URLSearchParams(location.search).get("p") || "";
  let page, site;
  try {
    if (!/^[\w-]+$/.test(PID)) throw new Error("bad id");
    [page, site] = await Promise.all([loadJSON(`text/active/${PID}.json`), loadJSON("text/about.json").catch(() => ({}))]);
  } catch (err) {
    container.innerHTML = `<section class="screen"><div class="side-text"><h2 class="screen-heading">Not found</h2>
      <p class="caption">There's no page for this project yet. <a href="index.html#active">Back</a></p></div></section>`;
    document.getElementById("scroll-hint").remove();
    return;
  }

  document.title = page.title + (site.name ? " — " + site.name : "");
  applyTheme(page.theme);
  document.body.append(backdrop, closeBtn);
  closeBtn.addEventListener("click", collapse);
  backdrop.addEventListener("click", collapse);

  const builders = { media: mediaScreen, audio: audioScreen, learnings: learningsScreen, systems: systemsScreen };
  const sections = (page.screens || []).map(s => (builders[s.type] || mediaScreen)(s));
  sections.forEach(sec => container.appendChild(sec));
  sections.forEach(sec => sec._init && sec._init());

  const hint = document.getElementById("scroll-hint");
  if (sections.length < 2) hint.remove();
  container.addEventListener("scroll", () => { hint.style.opacity = container.scrollTop < 40 ? "0.7" : "0"; });

  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    if (openCard) collapse(); else location.href = "index.html#active";
  });
})();
