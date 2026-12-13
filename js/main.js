/* Main page wiring: loads text/*.json and builds the page. */
(async function () {
  drawAquilolamna(document.getElementById("aquilolamna"));

  let content;
  try { content = await loadContent(); }
  catch (err) {
    document.querySelector("main").innerHTML = `<p class="load-error">Couldn't load the text files.
      Open the site through a web server (GitHub Pages, or <code>python3 -m http.server</code>),
      not straight from the file.</p>`;
    console.error(err);
    return;
  }
  const { site: S, active, discontinued } = content;

  document.querySelectorAll("[data-site]").forEach(el => {
    const v = S[el.dataset.site];
    if (v != null) el.textContent = v;
  });
  document.title = S.name;
  // about photos: a small stack; click (or wait) to bring the next to the front
  const photos = S.photos || (S.portrait ? [S.portrait] : []);
  const stack = document.getElementById("photos");
  const cards = photos.map((src, i) => {
    const c = document.createElement("span");
    c.className = "photo";
    c.innerHTML = imgTag(src, S.name, { noLabel: true });
    c.querySelector("img").alt = i === 0 ? `Photo of ${S.name}` : "";
    stack.appendChild(c);
    return c;
  });
  let top = 0, timer;
  const show = () => cards.forEach((c, i) => {
    const o = (i - top + cards.length) % cards.length;
    c.dataset.pos = o <= 2 ? String(o) : "hidden";
  });
  const nextPhoto = () => { top = (top + 1) % cards.length; show(); };
  const auto = () => { clearInterval(timer); if (cards.length > 1) timer = setInterval(nextPhoto, 5000); };
  stack.addEventListener("click", () => { nextPhoto(); auto(); });
  if (cards.length < 2) stack.disabled = true;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) auto();
  show();

  const body = document.getElementById("about-body");
  S.about.forEach(t => { const p = document.createElement("p"); p.textContent = t; body.appendChild(p); });

  const email = document.getElementById("email");
  email.href = "mailto:" + S.email;
  email.textContent = S.email;

  // split section titles into letters for the entrance animation
  document.querySelectorAll(".title").forEach(h => {
    const text = h.textContent;
    h.setAttribute("aria-label", text);
    h.innerHTML = `<span class="t" aria-hidden="true">${[...text].map((c, i) =>
      `<span style="--i:${i}">${c}</span>`).join("")}</span>`;
  });

  // which section is on screen (dims the background figure, plays titles)
  const io = new IntersectionObserver(ents => ents.forEach(e => {
    if (e.isIntersecting) {
      document.body.dataset.section = e.target.dataset.section;
      e.target.classList.add("is-in");
    }
  }), { threshold: 0.55 });
  document.querySelectorAll(".page").forEach(s => io.observe(s));

  buildConstellation(document.getElementById("constellation-active"), active, { kind: "active" });
  buildConstellation(document.getElementById("constellation-discontinued"), discontinued, { kind: "discontinued" });
})();
