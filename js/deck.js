/* Slide deck: deck.html?p=<project-id>#<slide-number>
   Navigate with ← → / space / PageUp PageDown / Home End, the buttons,
   the dots, or by swiping. Esc goes back to the constellation. */
(function () {
  startStarfield(document.getElementById("starfield"));

  const id = new URLSearchParams(location.search).get("p");
  const project = window.ACTIVE.find(p => p.id === id);
  const stage = document.getElementById("stage");
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  if (!project) {
    stage.innerHTML = `<section class="slide is-current"><div class="slide-inner center">
      <h1>Project not found</h1><p><a href="index.html#active">Back to the constellation</a></p></div></section>`;
    document.querySelector(".deck-controls").hidden = true;
    return;
  }

  document.title = `${project.title} — ${window.SITE.name}`;
  document.getElementById("deck-title").textContent = project.title;

  const img = (src, label) => `<img src="${esc(src || placeholderImage(label))}" alt="">`;

  const renderers = {
    title: s => `<div class="slide-inner layout-title">
        <div><p class="eyebrow">${esc(project.status || "Project")}</p>
        <h1>${esc(s.title)}</h1><p class="lead">${esc(s.subtitle)}</p></div>
        <div class="media">${img(s.image, s.title)}</div></div>`,
    split: s => `<div class="slide-inner layout-split">
        <div><h2>${esc(s.heading)}</h2>
        <ul>${(s.bullets || []).map(b => `<li>${esc(b)}</li>`).join("")}</ul></div>
        <div class="media">${img(s.image, s.heading)}</div></div>`,
    statement: s => `<div class="slide-inner center">
        <blockquote>“${esc(s.text)}”</blockquote>
        ${s.attribution ? `<p class="attr">— ${esc(s.attribution)}</p>` : ""}</div>`,
    image: s => `<div class="slide-inner layout-image">
        <div class="media">${img(s.image, s.caption || project.title)}</div>
        ${s.caption ? `<p class="caption">${esc(s.caption)}</p>` : ""}</div>`,
    stats: s => `<div class="slide-inner center">
        <h2>${esc(s.heading)}</h2>
        <div class="stats">${(s.stats || []).map(x =>
          `<div class="stat"><strong>${esc(x.value)}</strong><span>${esc(x.label)}</span></div>`).join("")}</div></div>`,
    end: s => `<div class="slide-inner center">
        <h2>${esc(s.heading)}</h2><p class="lead">${esc(s.text)}</p>
        <div class="end-links">${(s.links || []).map(l =>
          `<a class="btn" href="${esc(l.href)}">${esc(l.label)}</a>`).join("")}
          <a class="btn btn-ghost" href="index.html#active">Back to constellation</a></div></div>`
  };

  const slides = project.slides.map((s, i) => {
    const el = document.createElement("section");
    el.className = "slide slide--" + s.type;
    el.setAttribute("aria-roledescription", "slide");
    el.setAttribute("aria-label", `${i + 1} of ${project.slides.length}`);
    el.innerHTML = (renderers[s.type] || renderers.split)(s);
    stage.appendChild(el);
    return el;
  });

  const dots = document.getElementById("dots");
  slides.forEach((_, i) => {
    const b = document.createElement("button");
    b.className = "dot"; b.setAttribute("role", "tab");
    b.setAttribute("aria-label", "Slide " + (i + 1));
    b.addEventListener("click", () => go(i));
    dots.appendChild(b);
  });

  let cur = -1;
  function go(n) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    if (n === cur) return;
    const dir = n > cur ? 1 : -1;
    slides.forEach((el, i) => {
      el.classList.toggle("is-current", i === n);
      el.classList.toggle("is-before", i < n);
      el.classList.toggle("is-after", i > n);
      el.setAttribute("aria-hidden", i !== n);
      el.inert = i !== n;
    });
    stage.dataset.dir = dir;
    [...dots.children].forEach((d, i) => d.setAttribute("aria-selected", i === n));
    document.getElementById("counter").textContent = `${n + 1} / ${slides.length}`;
    document.getElementById("progress").style.width = ((n + 1) / slides.length * 100) + "%";
    document.getElementById("prev").disabled = n === 0;
    document.getElementById("next").disabled = n === slides.length - 1;
    history.replaceState(null, "", "#" + (n + 1));
    cur = n;
  }

  document.getElementById("prev").addEventListener("click", () => go(cur - 1));
  document.getElementById("next").addEventListener("click", () => go(cur + 1));
  addEventListener("keydown", e => {
    if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(slides.length - 1);
    else if (e.key === "Escape") location.href = "index.html#active";
  });

  let sx = null, sy = null;
  stage.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener("touchend", e => {
    if (sx == null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
    sx = null;
  });

  go((parseInt(location.hash.slice(1), 10) || 1) - 1);
})();
