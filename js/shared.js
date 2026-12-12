/* Shared helpers: placeholder images + fullscreen starfield background. */

/* Deterministic hash → number, so each project gets a stable look. */
function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seeded(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Generated SVG placeholder (data URI) — a little nebula with the title. */
function placeholderImage(label, opts = {}) {
  const rand = seeded(hashStr(label));
  const hue = opts.mono ? 230 : Math.floor(rand() * 360);
  const sat = opts.mono ? 8 : 55;
  const w = opts.w || 640, h = opts.h || 420;
  let dots = "";
  for (let i = 0; i < 40; i++) {
    const r = (rand() * 1.6 + 0.3).toFixed(2);
    dots += `<circle cx="${(rand() * w).toFixed(1)}" cy="${(rand() * h).toFixed(1)}" r="${r}" fill="#fff" opacity="${(rand() * 0.7 + 0.2).toFixed(2)}"/>`;
  }
  const cx = (30 + rand() * 40).toFixed(0), cy = (30 + rand() * 40).toFixed(0);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">` +
    `<defs><radialGradient id="n" cx="${cx}%" cy="${cy}%" r="80%">` +
    `<stop offset="0" stop-color="hsl(${hue},${sat}%,55%)"/>` +
    `<stop offset=".45" stop-color="hsl(${(hue + 40) % 360},${sat}%,25%)"/>` +
    `<stop offset="1" stop-color="hsl(${(hue + 80) % 360},${sat}%,8%)"/></radialGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#n)"/>${dots}` +
    (opts.noLabel ? "" : `<text x="${w / 2}" y="${h / 2 + 10}" fill="#fff" font-family="sans-serif" font-size="${Math.round(w / 16)}" ` +
    `text-anchor="middle" opacity=".85">${label.replace(/[<&]/g, "")}</text>`) + `</svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

/* Fullscreen twinkling starfield. Stars near the cursor link to it with
   faint lines, and layers drift with scroll for depth. */
function startStarfield(canvas) {
  const ctx = canvas.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, dpr, stars = [];
  const mouse = { x: -9999, y: -9999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width = innerWidth * dpr;
    H = canvas.height = innerHeight * dpr;
    canvas.style.width = innerWidth + "px";
    canvas.style.height = innerHeight + "px";
    const count = Math.round((innerWidth * innerHeight) / 5000);
    const rand = seeded(42);
    stars = Array.from({ length: count }, () => ({
      x: rand() * W, y: rand() * H,
      r: (rand() * 1.1 + 0.25) * dpr,
      depth: rand() * 0.6 + 0.1,
      tw: rand() * Math.PI * 2,
      sp: rand() * 0.02 + 0.005
    }));
  }
  addEventListener("resize", resize);
  addEventListener("pointermove", e => { mouse.x = e.clientX * dpr; mouse.y = e.clientY * dpr; });
  addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  resize();

  const LINK = 130;
  function frame() {
    ctx.clearRect(0, 0, W, H);
    const scroll = scrollY * dpr;
    for (const s of stars) {
      s.tw += reduce ? 0 : s.sp;
      const y = ((s.y - scroll * s.depth * 0.35) % H + H) % H;
      const a = 0.35 + Math.sin(s.tw) * 0.3 + s.depth * 0.4;
      const dx = s.x - mouse.x, dy = y - mouse.y;
      const d = Math.hypot(dx, dy);
      if (d < LINK * dpr) {
        ctx.strokeStyle = `rgba(160,190,255,${(1 - d / (LINK * dpr)) * 0.35})`;
        ctx.lineWidth = dpr * 0.6;
        ctx.beginPath(); ctx.moveTo(s.x, y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = `rgba(220,230,255,${Math.max(0.05, Math.min(1, a))})`;
      ctx.beginPath(); ctx.arc(s.x, y, s.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
}
