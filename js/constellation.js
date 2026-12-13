/* A loose cluster of image cards. The constellation only appears through
   interaction:
   - move the cursor near cards and faint lines start joining the ones
     around it, with small star points where the lines meet each card;
   - hover a card and it comes to the front, the whole figure surfaces
     faintly, and its own links light up with pulses running along them;
   - move away and it all fades back to just images. */

function buildConstellation(root, items, opts) {
  const kind = opts.kind; // "active" | "discontinued"
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(hover: none)").matches;

  /* ---- layout: given x/y (%), otherwise scattered ---------------------- */
  const rand = seeded(hashStr(kind));
  const placed = [];
  items.forEach(p => {
    if (p.x != null && p.y != null) { placed.push({ x: p.x, y: p.y }); return; }
    let best, bestD = -1;
    for (let t = 0; t < 40; t++) {
      const c = { x: 15 + rand() * 70, y: 18 + rand() * 64 };
      const d = Math.min(...placed.map(q => Math.hypot(q.x - c.x, q.y - c.y)), 999);
      if (d > bestD) { bestD = d; best = c; }
    }
    placed.push(best);
  });

  /* ---- nodes ----------------------------------------------------------- */
  const nodes = items.map((p, i) => {
    const r = seeded(hashStr(p.id));
    // an active project with "flip" has no page: its card turns over instead
    const flip = kind === "active" && p.flip;
    const el = document.createElement(kind === "active" && !flip ? "a" : "div");
    el.className = "node node--" + kind + (flip ? " node--flip" : "");
    if (kind === "active" && !flip) el.href = "project.html?p=" + encodeURIComponent(p.id);
    else el.tabIndex = 0;
    if (flip) { el.setAttribute("role", "button"); el.setAttribute("aria-pressed", "false"); }
    el.setAttribute("aria-label", flip
      ? `${p.title}: flip the card to read more`
      : kind === "active"
      ? `${p.title}: ${p.summary || ""} — open project`
      : `${p.title} (discontinued): ${p.reason || ""}`);

    const img = imgTag(projectImage(kind, p.id, p.image), p.title,
      { mono: kind === "discontinued", noLabel: true });
    el.style.setProperty("--size", Math.round(140 + r() * 45) + "px");
    el.style.setProperty("--rot", (r() * 12 - 6).toFixed(1) + "deg");
    el.style.setProperty("--delay", (i * 70) + "ms");

    const caption = `
        <figcaption>
          <strong>${esc(p.title)}</strong>
          ${kind === "active" ? `<span>${esc(p.summary)}</span>` : ""}
        </figcaption>`;
    if (flip) el.innerHTML = `
      <figure class="card card--flip">
        <div class="flip-inner">
          <div class="flip-face flip-front">${img}${caption}</div>
          <div class="flip-face flip-back">
            <strong>${esc(flip.heading || p.title)}</strong>
            ${[].concat(flip.text || []).map(t => `<p>${esc(t)}</p>`).join("")}
          </div>
        </div>
      </figure>`;
    else el.innerHTML = `
      <figure class="card">
        ${img}
        <figcaption>
          <strong>${esc(p.title)}</strong>
          ${kind === "active" ? `<span>${esc(p.summary)}</span>` : ""}
        </figcaption>
      </figure>
      ${kind === "discontinued" ? `<span class="reason" role="tooltip">${esc(p.reason)}</span>` : ""}`;
    root.appendChild(el);

    return {
      el, px: placed[i].x, py: placed[i].y,
      depth: 0.4 + r() * 0.8, phase: r() * Math.PI * 2, amp: 3 + r() * 4,
      x: 0, y: 0, size: 0, scale: 1, glow: 0
    };
  });

  const canvas = document.createElement("canvas");
  canvas.className = "constellation-lines";
  root.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  /* ---- edges: MST (Prim) + a few short extras -------------------------- */
  const edges = [];
  const dist = (a, b) => Math.hypot(nodes[a].px - nodes[b].px, nodes[a].py - nodes[b].py);
  if (nodes.length > 1) {
    const inTree = new Set([0]), has = new Set();
    while (inTree.size < nodes.length) {
      let best = null;
      inTree.forEach(a => nodes.forEach((_, b) => {
        if (inTree.has(b)) return;
        const d = dist(a, b);
        if (!best || d < best.d) best = { a, b, d };
      }));
      inTree.add(best.b); has.add(best.a + "-" + best.b); has.add(best.b + "-" + best.a);
      edges.push({ a: best.a, b: best.b, alpha: 0 });
    }
    const extras = [];
    nodes.forEach((_, a) => nodes.forEach((_, b) => {
      if (a < b && !has.has(a + "-" + b)) extras.push({ a, b, d: dist(a, b) });
    }));
    extras.sort((p, q) => p.d - q.d).slice(0, Math.floor(nodes.length / 3))
      .forEach(e => edges.push({ a: e.a, b: e.b, alpha: 0 }));
  }

  /* ---- interaction ----------------------------------------------------- */
  let focus = -1;
  const pulses = [];
  function setFocus(i) {
    if (focus === i) return;
    focus = i;
    root.classList.toggle("has-focus", i >= 0);
    nodes.forEach((n, j) => {
      n.el.classList.toggle("is-focus", j === i);
      if (j !== i) setFlipped(n, false); // turn a flipped card back when focus moves on
    });
    if (i >= 0 && !reduce) {
      edges.forEach(e => {
        if (e.a === i) pulses.push({ from: e.a, to: e.b, t: 0 });
        else if (e.b === i) pulses.push({ from: e.b, to: e.a, t: 0 });
      });
    }
  }
  function setFlipped(n, on) {
    if (!n.el.classList.contains("node--flip")) return;
    n.el.classList.toggle("is-flipped", on);
    n.el.setAttribute("aria-pressed", String(on));
  }
  nodes.forEach((n, i) => {
    const flips = n.el.classList.contains("node--flip");
    if (flips) n.el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFlipped(n, !n.el.classList.contains("is-flipped")); }
    });
    n.el.addEventListener("pointerenter", e => { if (e.pointerType !== "touch") setFocus(i); });
    n.el.addEventListener("pointerleave", e => { if (e.pointerType !== "touch") setFocus(-1); });
    n.el.addEventListener("focus", () => setFocus(i));
    n.el.addEventListener("blur", () => setFocus(-1));
    // Touch: first tap brings the card forward, second tap opens it.
    // (Checked at pointerdown, because focus fires before click on tap.)
    let wasFocused = false, touched = false;
    n.el.addEventListener("pointerdown", e => {
      touched = e.pointerType === "touch" || isTouch;
      wasFocused = focus === i;
    });
    n.el.addEventListener("click", e => {
      if (touched && !wasFocused) { e.preventDefault(); setFocus(i); }
      else if (flips) { setFocus(i); setFlipped(n, !n.el.classList.contains("is-flipped")); }
      touched = false;
    });
  });
  document.addEventListener("pointerdown", e => {
    if (e.pointerType === "touch" && !e.target.closest?.(".node")) setFocus(-1);
  });

  // cursor, in container pixels; null when outside
  let cursor = null;
  const par = { x: 0, y: 0, tx: 0, ty: 0 };
  root.addEventListener("pointermove", e => {
    const r = root.getBoundingClientRect();
    cursor = { x: e.clientX - r.left, y: e.clientY - r.top };
    par.tx = (cursor.x / r.width - 0.5) * 2;
    par.ty = (cursor.y / r.height - 0.5) * 2;
  });
  root.addEventListener("pointerleave", () => { cursor = null; par.tx = par.ty = 0; });

  new IntersectionObserver((ents, obs) => {
    if (ents[0].isIntersecting) { root.classList.add("is-visible"); obs.disconnect(); }
  }, { threshold: 0.2 }).observe(root);

  /* ---- sizing ---------------------------------------------------------- */
  let W, H, dpr;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    nodes.forEach(n => { n.size = parseFloat(getComputedStyle(n.el).getPropertyValue("--size")) || 180; });
  }
  addEventListener("resize", resize);
  resize();

  /* distance from a card's centre to its edge along direction (dx, dy) */
  function edgeDist(n, dx, dy) {
    const w = n.size * n.scale / 2, h = n.size * (2 / 3) * n.scale / 2;
    const ax = Math.abs(dx) || 1e-6, ay = Math.abs(dy) || 1e-6;
    return Math.min(w / ax, h / ay);
  }

  const RGB = kind === "active" ? "190,210,255" : "185,185,195";
  const NEAR = 260; // px: how far the cursor "reaches" into the cluster

  function star(x, y, a, big) {
    const r = big ? 7 : 5;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.35, `rgba(${RGB},${a * 0.6})`);
    g.addColorStop(1, `rgba(${RGB},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }

  /* ---- render loop ----------------------------------------------------- */
  const t0 = performance.now();
  function frame(now) {
    const t = (now - t0) / 1000;
    par.x += (par.tx - par.x) * 0.05;
    par.y += (par.ty - par.y) * 0.05;

    nodes.forEach((n, i) => {
      const fx = reduce ? 0 : Math.sin(t * 0.5 + n.phase) * n.amp;
      const fy = reduce ? 0 : Math.cos(t * 0.4 + n.phase * 1.3) * n.amp;
      n.x = (n.px / 100) * W + fx - par.x * n.depth * 16;
      n.y = (n.py / 100) * H + fy - par.y * n.depth * 16;
      n.el.style.transform = `translate3d(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px, 0)`;
      // track the CSS scale so lines meet the card edges
      const target = focus === i ? 1.5 : focus >= 0 ? 0.92 : 1;
      n.scale += (target - n.scale) * 0.14;
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    for (const e of edges) {
      const A = nodes[e.a], B = nodes[e.b];
      const lit = focus >= 0 && (e.a === focus || e.b === focus);
      let target = 0;
      if (focus >= 0) target = lit ? 0.95 : 0.18;               // whole figure surfaces
      else if (cursor) {                                         // local reveal near cursor
        const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
        target = Math.max(0, 1 - Math.hypot(mx - cursor.x, my - cursor.y) / NEAR) * 0.6;
      }
      e.alpha += (target - e.alpha) * (target > e.alpha ? 0.12 : 0.06);
      if (e.alpha < 0.01) continue;

      const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy);
      const ux = dx / len, uy = dy / len;
      const ra = edgeDist(A, ux, uy), rb = edgeDist(B, ux, uy);
      const sx = A.x + ux * ra, sy = A.y + uy * ra;
      const ex = B.x - ux * rb, ey = B.y - uy * rb;
      const gap = len - ra - rb;

      if (gap > 4) {
        ctx.strokeStyle = `rgba(${RGB},${e.alpha})`;
        ctx.lineWidth = lit ? 1.4 : 1;
        ctx.setLineDash(kind === "discontinued" ? [3, 5] : []);
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
        ctx.setLineDash([]);
      }
      star(sx, sy, e.alpha, lit && e.a === focus);
      star(ex, ey, e.alpha, lit && e.b === focus);
    }

    // pulses travel outward from the focused card
    for (let k = pulses.length - 1; k >= 0; k--) {
      const p = pulses[k];
      p.t += 0.022;
      if (p.t >= 1 || focus < 0) { pulses.splice(k, 1); continue; }
      const A = nodes[p.from], B = nodes[p.to];
      const x = A.x + (B.x - A.x) * p.t, y = A.y + (B.y - A.y) * p.t;
      // only visible in the gap between the two cards
      const inA = Math.abs(x - A.x) < A.size * A.scale / 2 && Math.abs(y - A.y) < A.size * A.scale / 3;
      const inB = Math.abs(x - B.x) < B.size * B.scale / 2 && Math.abs(y - B.y) < B.size * B.scale / 3;
      if (!inA && !inB) star(x, y, 1 - p.t * 0.6, true);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
