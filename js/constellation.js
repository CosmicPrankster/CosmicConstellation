/* A loose scatter of project cards. The projects aren't related, so nothing
   joins one card to another: instead every card is its own small
   constellation, like a star sign.
   - at rest, a few faint stars twinkle around each card;
   - bring the cursor close and that card's figure starts drawing itself,
     star to star, outward from the card;
   - hover (or tab to) a card and it comes forward, its figure is drawn in
     full with light running along it, and the other cards and their stars
     fall back;
   - discontinued figures are dashed, with some stars burnt out. */

function buildConstellation(root, items, opts) {
  const kind = opts.kind; // "active" | "discontinued"
  const dead = kind === "discontinued";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouch = matchMedia("(hover: none)").matches;

  /* ---- layout: given x/y (%), otherwise scattered ---------------------- */
  const rand = seeded(hashStr(kind));
  const placed = [];
  items.forEach(p => {
    if (p.x != null && p.y != null) { placed.push({ x: p.x, y: p.y }); return; }
    let best, bestD = -1;
    for (let t = 0; t < 40; t++) {
      const c = { x: 15 + rand() * 70, y: 20 + rand() * 60 };
      const d = Math.min(...placed.map(q => Math.hypot(q.x - c.x, q.y - c.y)), 999);
      if (d > bestD) { bestD = d; best = c; }
    }
    placed.push(best);
  });

  /* ---- nodes ----------------------------------------------------------- */
  const nodes = items.map((p, i) => {
    const r = seeded(hashStr(p.id));
    // a project with "flip" has no page: its card turns over instead
    const flip = p.flip && typeof p.flip === "object" ? p.flip : null;
    const link = !dead && !flip;
    const el = document.createElement(link ? "a" : "div");
    el.className = "node node--" + kind + (flip ? " node--flip" : "");
    if (link) el.href = "project.html?p=" + encodeURIComponent(p.id);
    else el.tabIndex = 0;
    if (flip) { el.setAttribute("role", "button"); el.setAttribute("aria-pressed", "false"); }
    el.setAttribute("aria-label",
      (dead ? `${p.title} (discontinued): ${p.reason || ""}` : `${p.title}: ${p.summary || ""}`) +
      (flip ? " — flip the card to read more" : link ? " — open project" : ""));

    const img = imgTag(projectImage(kind, p.id, p.image), p.title, { mono: dead, noLabel: true });
    el.style.setProperty("--size", Math.round(250 + r() * 40) + "px");
    el.style.setProperty("--rot", (r() * 6 - 3).toFixed(1) + "deg");
    el.style.setProperty("--delay", (i * 90) + "ms");

    // collaborators: a quiet "with …" line under the caption (and on the card's back)
    const withLine = p.collaborators && p.collaborators.length
      ? `<small class="collab">with ${esc(listWords([].concat(p.collaborators)))}</small>` : "";
    const caption = `
        <figcaption>
          <strong>${esc(p.title)}</strong>
          ${p.summary ? `<span>${esc(p.summary)}</span>` : ""}
          ${withLine}
        </figcaption>`;
    const front = flip ? `
      <figure class="card card--flip">
        <div class="flip-inner">
          <div class="flip-face flip-front">${img}${caption}</div>
          <div class="flip-face flip-back">
            <strong>${esc(flip.heading || p.title)}</strong>
            ${[].concat(flip.text || []).map(t => `<p>${richText(t)}</p>`).join("")}
            ${withLine}
          </div>
        </div>
      </figure>` : `<figure class="card">${img}${caption}</figure>`;
    el.innerHTML = front +
      (dead ? `<span class="reason" role="tooltip">${esc(p.reason)}</span>` : "");
    root.appendChild(el);

    return {
      el, px: placed[i].x, py: placed[i].y, figure: makeFigure(r),
      depth: 0.4 + r() * 0.8, phase: r() * Math.PI * 2, amp: 3 + r() * 4,
      x: 0, y: 0, size: 0, scale: 1, reveal: 0, rest: 0, run: 0
    };
  });

  /* Each card's own figure, generated from its id so it never changes:
     a chain of 4–6 stars curling part-way round the card, starting at the
     card's edge, with one short branch. Star positions are stored as an
     angle round the card and a distance out from its edge. */
  function makeFigure(r) {
    const n = 4 + Math.floor(r() * 3);
    const a0 = r() * Math.PI * 2;
    const span = (0.8 + r() * 0.6) * Math.PI * (r() < 0.5 ? -1 : 1);
    const stars = [];
    for (let k = 0; k < n; k++) {
      stars.push({
        ang: a0 + span * k / (n - 1) + (r() - 0.5) * 0.35,
        out: 22 + r() * 62 + (k === 0 ? 0 : 10),
        mag: 0.5 + r() * 0.5,                   // brightness
        burnt: dead && k > 0 && r() < 0.35,     // discontinued: some stars gone out
        tw: r() * Math.PI * 2, sp: 0.8 + r() * 1.6
      });
    }
    // a branch off a middle star, further out
    const m = 1 + Math.floor(r() * (n - 2));
    stars.push({
      ang: stars[m].ang + (r() < 0.5 ? -1 : 1) * (0.25 + r() * 0.2),
      out: stars[m].out + 45 + r() * 30, mag: 0.4 + r() * 0.4,
      burnt: dead && r() < 0.35, tw: r() * Math.PI * 2, sp: 0.8 + r() * 1.6
    });
    // segments in drawing order: card edge → s0 → … → s(n-1), then the branch
    const segs = [[-1, 0]];
    for (let k = 1; k < n; k++) segs.push([k - 1, k]);
    segs.push([m, n]);
    return { stars, segs };
  }

  const canvas = document.createElement("canvas");
  canvas.className = "constellation-lines";
  root.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  /* ---- interaction ----------------------------------------------------- */
  let focus = -1;
  function setFocus(i) {
    if (focus === i) return;
    focus = i;
    root.classList.toggle("has-focus", i >= 0);
    nodes.forEach((n, j) => {
      n.el.classList.toggle("is-focus", j === i);
      if (j !== i) setFlipped(n, false); // turn a flipped card back when focus moves on
    });
    if (i >= 0) nodes[i].run = 0;
  }
  function setFlipped(n, on) {
    if (!n.el.classList.contains("node--flip")) return;
    if (on) {
      // the back can be taller than the card: measure it, and shrink the
      // enlarged card if it wouldn't otherwise fit the section's height
      n.backH = Math.max(n.el.querySelector(".flip-back").offsetHeight, n.size * 2 / 3);
      n.flipScale = Math.min(flipScale, (H - 24) / n.backH);
      n.el.style.setProperty("--flip-scale", n.flipScale.toFixed(3));
    }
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
    // Touch: first tap brings the card forward, second tap opens / flips it.
    // (Checked at pointerdown, because focus fires before click on tap.)
    let wasFocused = false, touched = false;
    n.el.addEventListener("pointerdown", e => {
      touched = e.pointerType === "touch" || isTouch;
      wasFocused = focus === i;
    });
    n.el.addEventListener("click", e => {
      if (touched && !wasFocused) { e.preventDefault(); setFocus(i); }
      else if (flips) {
        // let links / scrolling on the back of the card work
        if (e.target.closest("a")) return;
        setFocus(i); setFlipped(n, !n.el.classList.contains("is-flipped"));
      }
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

  let visible = false;
  new IntersectionObserver((ents, obs) => {
    if (ents[0].isIntersecting) { root.classList.add("is-visible"); visible = true; obs.disconnect(); }
  }, { threshold: 0.2 }).observe(root);

  /* ---- sizing ---------------------------------------------------------- */
  let W, H, dpr, focusScale = 1.3, flipScale = 1.75, unit = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    nodes.forEach(n => { n.size = parseFloat(getComputedStyle(n.el).getPropertyValue("--size")) || 260; });
    const cs = getComputedStyle(root);
    focusScale = parseFloat(cs.getPropertyValue("--focus-scale")) || 1.3;
    flipScale = parseFloat(cs.getPropertyValue("--flip-scale")) || focusScale;
    unit = Math.min(1, W / 900); // figures shrink a little on narrow screens
  }
  addEventListener("resize", resize);
  resize();

  /* distance from a card's centre to its edge along direction (dx, dy) */
  function edgeDist(n, dx, dy) {
    const w = n.size * n.scale / 2, h = n.size * (2 / 3) * n.scale / 2;
    const ax = Math.abs(dx) || 1e-6, ay = Math.abs(dy) || 1e-6;
    return Math.min(w / ax, h / ay);
  }
  function starPos(n, s) {
    const dx = Math.cos(s.ang), dy = Math.sin(s.ang);
    const d = edgeDist(n, dx, dy) + s.out * unit;
    return { x: n.x + dx * d, y: n.y + dy * d };
  }

  const RGB = dead ? "185,185,195" : "190,210,255";
  const NEAR = 220; // px from a card's edge at which its figure starts to draw

  function glow(x, y, a, r) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(255,255,255,${a})`);
    g.addColorStop(0.35, `rgba(${RGB},${a * 0.55})`);
    g.addColorStop(1, `rgba(${RGB},0)`);
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  function star(x, y, a, s) {
    if (a < 0.01) return;
    if (s && s.burnt) {           // a burnt-out star: a faint empty ring
      ctx.strokeStyle = `rgba(${RGB},${a * 0.5})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.stroke();
      return;
    }
    const mag = s ? s.mag : 1;
    glow(x, y, a, 3 + mag * 4);
    ctx.fillStyle = `rgba(255,255,255,${a})`;
    ctx.beginPath(); ctx.arc(x, y, 0.7 + mag * 0.9, 0, Math.PI * 2); ctx.fill();
  }

  /* ---- render loop ----------------------------------------------------- */
  const t0 = performance.now();
  let last = t0;
  function frame(now) {
    const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    par.x += (par.tx - par.x) * 0.05;
    par.y += (par.ty - par.y) * 0.05;

    nodes.forEach((n, i) => {
      const fx = reduce ? 0 : Math.sin(t * 0.5 + n.phase) * n.amp;
      const fy = reduce ? 0 : Math.cos(t * 0.4 + n.phase * 1.3) * n.amp;
      // keep the whole card on screen (at its current size) whatever the container size;
      // a flipped card's back may reach further down than the card itself
      const flipped = n.el.classList.contains("is-flipped");
      const hw = Math.min(n.size * n.scale / 2 + 8, W / 2);
      const up = n.size / 3 * n.scale + 8;
      const down = ((flipped ? n.backH : n.size * 2 / 3) - n.size / 3) * n.scale + 8;
      const bx = Math.min(Math.max((n.px / 100) * W, hw), W - hw);
      const by = up + down > H ? up : Math.min(Math.max((n.py / 100) * H, up), H - down);
      n.x = bx + fx - par.x * n.depth * 16;
      n.y = by + fy - par.y * n.depth * 16;
      n.el.style.transform = `translate3d(${n.x.toFixed(1)}px, ${n.y.toFixed(1)}px, 0)`;
      // track the CSS scale so the figure sits just outside the card
      const target = focus === i ? (flipped ? n.flipScale : focusScale)
        : focus >= 0 ? 0.92 : 1;
      n.scale += (target - n.scale) * 0.14;

      // how much of the figure is drawn: all of it on focus, some of it
      // when the cursor comes close, none otherwise
      let rv = 0;
      if (focus === i) rv = 1;
      else if (focus < 0 && cursor) {
        const dEdge = Math.max(0, Math.hypot(cursor.x - n.x, cursor.y - n.y) - n.size / 2);
        rv = Math.max(0, 1 - dEdge / NEAR) * 0.7;
      }
      n.reveal += (rv - n.reveal) * (rv > n.reveal ? 0.07 : 0.05);
      // resting stars: on once the section has been seen, dim when another card is in focus
      const rest = !visible ? 0 : focus >= 0 && focus !== i ? 0.12 : 0.45;
      n.rest += (rest - n.rest) * 0.05;
    });

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    nodes.forEach((n, i) => {
      const F = n.figure;
      const pts = F.stars.map(s => starPos(n, s));
      const S = F.segs.length;
      const drawn = n.reveal * S; // segments drawn so far, fractional

      // lines, drawn progressively from the card outward
      if (n.reveal > 0.005) {
        const a = Math.min(1, n.reveal * 1.3) * (focus === i ? 0.85 : 0.6);
        ctx.strokeStyle = `rgba(${RGB},${a})`;
        ctx.lineWidth = focus === i ? 1.2 : 1;
        ctx.setLineDash(dead ? [3, 5] : []);
        ctx.beginPath();
        F.segs.forEach(([p, q], j) => {
          const f = Math.min(1, Math.max(0, drawn - j));
          if (f <= 0) return;
          const B = pts[q];
          let A;
          if (p < 0) { // start on the card's edge, facing the first star
            const dx = B.x - n.x, dy = B.y - n.y, L = Math.hypot(dx, dy);
            const e = edgeDist(n, dx / L, dy / L);
            A = { x: n.x + dx / L * e, y: n.y + dy / L * e };
          } else A = pts[p];
          ctx.moveTo(A.x, A.y);
          ctx.lineTo(A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f);
        });
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // stars: faint and twinkling at rest, brighter as their line reaches them
      F.stars.forEach((s, k) => {
        const segIdx = k === F.stars.length - 1 ? S - 1 : k; // the segment that ends at this star
        const reached = Math.min(1, Math.max(0, drawn - segIdx));
        const tw = reduce ? 1 : 0.65 + 0.35 * Math.sin(t * s.sp + s.tw);
        const a = Math.max(n.rest * s.mag * tw, reached * (focus === i ? 1 : 0.8));
        star(pts[k].x, pts[k].y, a, s);
      });

      // light running out along the chain while in focus
      if (focus === i && !reduce) {
        n.run = (n.run + dt * 0.45) % 1;
        const chain = S - 1;                // card edge … last chain star
        const pos = n.run * chain, j = Math.floor(pos), f = pos - j;
        const A = j === 0 ? null : pts[j - 1], B = pts[j];
        if (A) star(A.x + (B.x - A.x) * f, A.y + (B.y - A.y) * f, 0.9 * (1 - n.run * 0.5));
      }
    });

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
