/* Main page wiring: fills in content from content.js and builds the clusters. */
(function () {
  const S = window.SITE;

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

  drawAquilolamna(document.getElementById("aquilolamna"));
  buildConstellation(document.getElementById("constellation-active"), window.ACTIVE, { kind: "active" });
  buildConstellation(document.getElementById("constellation-discontinued"), window.DISCONTINUED, { kind: "discontinued" });
})();
