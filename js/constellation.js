/* Builds an interactive constellation of image cards inside `root`.
   - Cards float gently and shift with the cursor (parallax by depth).
   - Lines join them like a star chart (minimum spanning tree + a few extras),
     drawn in when the section scrolls into view.
   - Hover/focus brings a card to the front, dims the rest, lights up its
     lines and sends pulses of light along them. */

function buildConstellation(root, items, opts) {
  const kind = opts.kind; // "active" | "discontinued"
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(hover: none)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "constellation-lines";
  root.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  /* ---- layout: use given x/y (%), otherwise scatter -------------------- */
  const rand = seeded(hashStr(kind));
  const placed = [];
  items.forEach(p => {
    if (p.x != null && p.y != null) { placed.push({ x: p.x, y: p.y }); return; }
    let best, bestD = -1;
    for (let t = 0; t < 40; t++) {
      const c = { x: 12 + rand() * 76, y: 15 + rand() * 70 };
      const d = Math.min(...placed.map(q => Math.hypot(q.x - c.x, q.y - c.y)), 999);
      if (d > bestD) { bestD = d; best = c; }
    }
    placed.push(best);
  });

  /* ---- nodes ----------------------------------------------------------- */
  const nodes = items.map((p, i) => {
    const r = seeded(hashStr(p.id));
    const el = document.createElement(kind === "active" ? "a" : "div");
    el.className = "node node--" + kind;
    if (kind === "active") el.href = "deck.html?p=" + encodeURIComponent(p.id);
    else el.tabIndex = 0;
    el.setAttribute("aria-label", kind === "active"
      ? `${p.title}: ${p.summary || ""} — open slide deck`
      : `${p.title} (discontinued): ${p.reason || ""}`);

    const img = p.image || placeholderImage(p.title, { mono: kind === "discontinued", noLabel: true });
    const size = Math.round(170 + r() * 60);
    const rot = (r() * 12 - 6).toFixed(1);
    el.style.setProperty("--size", size + "px");
    el.style.setProperty("--rot", rot + "deg");
    el.style.setProperty("--delay", (i * 90) + "ms");

    el.innerHTML = `
      <span class="star" aria-hidden="true"></span>
      <figure class="card">
        <img src="${img}" alt="" loading="lazy" draggable="false">
        <figcaption>
          <strong>${p.title}</strong>
          ${kind === "active"
            ? `<span>${p.summary || ""}</span>${p.status ? `<em class="pill">${p.status}</em>` : ""}`
            : ""}
        </figcaption>
      </figure>
      <span class="label" aria-hidden="true">${p.title}</span>
      ${kind === "discontinued" ? `<span class="reason" role="tooltip">${p.reason || ""}</span>` : ""}`;
    root.appendChild(el);

    return {
      el, data: p,
      px: placed[i].x, py: placed[i].y,
      depth: 0.4 + r() * 0.8,
      phase: r() * Math.PI * 2,
      amp: 4 + r() * 6,
      x: 0, y: 0
    };
  });

  /* ---- edges: MST (Prim) + nearest extra links ------------------------- */
  const edges = [];
  const key = (a, b) => (a < b ? a + "-" + b : b + "-" + a);
  const has = new Set();
  const dist = (a, b) => Math.hypot(nodes[a].px - nodes[b].px, nodes[a].py - nodes[b].py);
  if (nodes.length > 1) {
    const inTree = new Set([0]);
    while (inTree.size < nodes.length) {
      let best = null;
      inTree.forEach(a => nodes.forEach((_, b) => {
        if (inTree.has(b)) return;
        const d = dist(a, b);
        if (!best || d < best.d) best = { a, b, d };
      }));
      inTree.add(best.b);
      edges.push([best.a, best.b]); has.add(key(best.a, best.b));
    }
    // a couple of extra short links so it reads as a shape, not a tree
    const extras = [];
    nodes.forEach((_, a) => nodes.forEach((_, b) => {
      if (a < b && !has.has(key(a, b))) extras.push({ a, b, d: dist(a, b) });
    }));
    extras.sort((p, q) => p.d - q.d).slice(0, Math.max(1, Math.floor(nodes.length / 3)))
      .forEach(e => edges.push([e.a, e.b]));
  }

  /* ---- interaction ----------------------------------------------------- */
  let focus = -1;
  const pulses = [];
  function setFocus(i) {
    if (focus === i) return;
    focus = i;
    root.classList.toggle("has-focus", i >= 0);
    nodes.forEach((n, j) => n.el.classList.toggle("is-focus", j === i));
    if (i >= 0 && !reduce) {
      edges.forEach(([a, b]) => {
        if (a === i) pulses.push({ from: a, to: b, t: 0 });
        else if (b === i) pulses.push({ from: b, to: a, t: 0 });
      });
    }
  }
  nodes.forEach((n, i) => {
    n.el.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") setFocus(i); });
    n.el.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") setFocus(-1); });
    n.el.addEventListener("focus", () => setFocus(i));
    n.el.addEventListener("blur", () => setFocus(-1));
    // Touch: first tap reveals the card (and reason), second tap opens it.
    // (Checked at pointerdown, because focus fires before click on tap.)
    let wasFocused = false, touched = false;
    n.el.addEventListener("pointerdown", e => {
      touched = e.pointerType === "touch" || isTouch;
      wasFocused = focus === i;
    });
    n.el.addEventListener("click", e => {
      if (touched && !wasFocused) { e.preventDefault(); setFocus(i); }
      touched = false;
    });
  });
  document.addEventListener("pointerdown", e => {
    if (e.pointerType === "touch" && !e.target.closest?.(".node")) setFocus(-1);
  });

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  root.addEventListener("pointermove", e => {
    const r = root.getBoundingClientRect();
    mouse.tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
  });
  root.addEventListener("pointerleave", () => { mouse.tx = mouse.ty = 0; });

  /* draw-in when visible */
  let reveal = reduce ? 1 : 0, revealing = reduce;
  new IntersectionObserver((ents, obs) => {
    if (ents[0].isIntersecting) { revealing = true; root.classList.add("is-visible"); obs.disconnect(); }
  }, { threshold: 0.25 }).observe(root);

  /* ---- render loop ----------------------------------------------------- */
  let W, H, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
  }
  addEventListener("resize", resize);
  resize();

  const lineRGB = kind === "active" ? "150,190,255" : "170,170,185";
  let t0 = performance.now();

  function frame(now) {
    const t = (now - t0) / 1000;
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;
    if (revealing && reveal < 1) reveal = Math.min(1, reveal + 0.012);

    nodes.forEach(n => {
      const fx = reduce ? 0 : Math.sin(t * 0.5 + n.phase) * n.amp;
      const fy = reduce ? 0 : Math.cos(t * 0.4 + n.phase * 1.3) * n.amp;
      n.x = (n.px / 100) * W + fx - mouse.x * n.depth * 22;
      n.y = (n.py / 100) * H + fy - mouse.y * n.depth * 22;
      n.el.style.transform = `translate3d(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px, 0)`;
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = "round";

    edges.forEach(([a, b], k) => {
      const A = nodes[a], B = nodes[b];
      // staggered draw-in per edge
      const p = Math.max(0, Math.min(1, reveal * (edges.length + 2) - k * 0.8));
      if (p <= 0) return;
      const lit = focus >= 0 && (a === focus || b === focus);
      const dim = focus >= 0 && !lit;
      const x2 = A.x + (B.x - A.x) * p, y2 = A.y + (B.y - A.y) * p;
      ctx.strokeStyle = `rgba(${lineRGB},${lit ? 0.9 : dim ? 0.12 : 0.35})`;
      ctx.lineWidth = lit ? 1.6 : 1;
      ctx.shadowColor = lit ? `rgba(${lineRGB},0.9)` : "transparent";
      ctx.shadowBlur = lit ? 10 : 0;
      ctx.setLineDash(kind === "discontinued" ? [3, 6] : []);
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(x2, y2); ctx.stroke();
    });
    ctx.setLineDash([]);

    // light pulses along lit edges
    for (let k = pulses.length - 1; k >= 0; k--) {
      const pl = pulses[k];
      pl.t += 0.025;
      if (pl.t >= 1 || focus < 0) { pulses.splice(k, 1); continue; }
      const A = nodes[pl.from], B = nodes[pl.to];
      const x = A.x + (B.x - A.x) * pl.t, y = A.y + (B.y - A.y) * pl.t;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
      g.addColorStop(0, `rgba(255,255,255,${1 - pl.t})`);
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
