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
  const portrait = document.getElementById("portrait");
  portrait.src = S.portrait;
  portrait.alt = `Portrait of ${S.name}`;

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
