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

  const links = document.getElementById("links");
  S.links.forEach(l => {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = l.href; a.textContent = l.label;
    if (l.href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    li.appendChild(a); links.appendChild(li);
  });

  buildConstellation(document.getElementById("constellation-active"), window.ACTIVE, { kind: "active" });
  buildConstellation(document.getElementById("constellation-discontinued"), window.DISCONTINUED, { kind: "discontinued" });
})();
