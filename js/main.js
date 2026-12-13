/* Main page wiring: loads text/*.json and builds the page. */
(async function () {
  drawAquilolamna(document.getElementById("aquilolamna"));

  let content;
  try { content = await loadContent(); }
  catch (err) {
    // keep the plain copy of the text that build.py wrote into the page, and say why
    document.documentElement.classList.remove("js");
    document.querySelector("main").insertAdjacentHTML("afterbegin", `<p class="load-error">Couldn't load the text files,
      so this is the plain version. Open the site through a web server (GitHub Pages, or
      <code>python3 -m http.server</code>), not straight from the file.</p>`);
    console.error(err);
    return;
  }
  const { site: S, active, discontinued } = content;

  document.querySelectorAll("[data-site]").forEach(el => {
    const v = S[el.dataset.site];
    if (v != null) el.textContent = v;
  });
  document.title = S.name;
  // about photos: two at a time, overlapping; they swap with the next pair
  // every few seconds (or on click)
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
  const pairs = Math.ceil(cards.length / 2);
  let pair = 0, timer;
  const show = () => cards.forEach((c, i) => {
    c.dataset.slot = Math.floor(i / 2) === pair ? (i % 2 ? "b" : "a") : "hidden";
  });
  const nextPair = () => { pair = (pair + 1) % pairs; show(); };
  const auto = () => { clearInterval(timer); if (pairs > 1) timer = setInterval(nextPair, 6000); };
  stack.addEventListener("click", () => { nextPair(); auto(); });
  if (pairs < 2) stack.disabled = true;
  stack.classList.toggle("photos--single", cards.length < 2);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) auto();
  show();

  const body = document.getElementById("about-body");
  body.textContent = ""; // replace the copy build.py wrote into the HTML
  S.about.forEach(t => { const p = document.createElement("p"); p.innerHTML = richText(t); body.appendChild(p); });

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

  // flip cards whose text lives in a .txt file: text/<section>/<id>.txt
  await Promise.all([["active", active], ["discontinued", discontinued]].map(([kind, list]) =>
    Promise.all(list.filter(p => p.flip === true || typeof p.flip === "string").map(async p => {
      const file = typeof p.flip === "string" ? p.flip : `text/${kind}/${p.id}.txt`;
      p.flip = await loadFlipText(file, p.title);
    }))));

  // the plain project list build.py wrote into the HTML (for readers without JavaScript)
  document.querySelectorAll(".static-list").forEach(el => el.remove());
  buildConstellation(document.getElementById("constellation-active"), active, { kind: "active" });
  buildConstellation(document.getElementById("constellation-discontinued"), discontinued, { kind: "discontinued" });
})();
