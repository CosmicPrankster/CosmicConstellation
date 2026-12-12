/* Main page wiring: fills in content from content.js and builds the skies. */
(function () {
  const S = window.SITE;

  document.querySelectorAll("[data-site]").forEach(el => {
    const v = S[el.dataset.site];
    if (v != null) el.textContent = v;
  });
  document.querySelectorAll("[data-pasi]").forEach(el => {
    el.textContent = S.pasi[el.dataset.pasi] || "";
  });
  document.title = `${S.name} — Work`;
  document.getElementById("portrait").src = S.portrait;
  document.getElementById("portrait").alt = `Portrait of ${S.name}`;
  document.getElementById("year").textContent = new Date().getFullYear();

  const body = document.getElementById("about-body");
  S.about.forEach(t => { const p = document.createElement("p"); p.textContent = t; body.appendChild(p); });

  const links = document.getElementById("links");
  S.links.forEach(l => {
    const li = document.createElement("li");
    li.innerHTML = `<a href="${l.href}" target="${l.href.startsWith("http") ? "_blank" : "_self"}" rel="noopener">${l.label}</a>`;
    links.appendChild(li);
  });

  if (matchMedia("(hover: none)").matches) {
    document.querySelectorAll(".hint").forEach(h => {
      h.textContent = h.textContent.replace("Hover a star to bring it forward. Click", "Tap a star to bring it forward. Tap again")
                                   .replace("Hover to see why", "Tap to see why");
    });
  }

  startStarfield(document.getElementById("starfield"));
  buildConstellation(document.getElementById("constellation-active"), window.ACTIVE, { kind: "active" });
  buildConstellation(document.getElementById("constellation-discontinued"), window.DISCONTINUED, { kind: "discontinued" });
})();
