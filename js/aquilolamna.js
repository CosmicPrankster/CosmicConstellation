/* Background constellation: Aquilolamna milarcae, the Cretaceous "eagle shark"
   (top-down view: broad head, long swept wing-like pectoral fins, slim body,
   small pelvic fins, forked tail). Stars are the outline's vertices; lines
   draw themselves in once on load. Purely decorative. */

function drawAquilolamna(svg) {
  const NS = "http://www.w3.org/2000/svg";
  const CY = 350; // body centre line

  // Top half of the outline, snout → tail stalk. [x, y, star size]
  const top = [
    [140, 350, 3],   // snout
    [152, 326, 1.2],
    [180, 310, 1.6], // broad, short head
    [232, 298, 2],   // wing root, leading edge
    [300, 248, 1.4],
    [378, 178, 1.8],
    [452, 112, 1.4],
    [512, 70, 1.3],
    [560, 52, 3],    // wing tip, swept back like a scythe
    [520, 104, 1.3],
    [468, 168, 1.6], // trailing edge
    [415, 240, 1.3],
    [372, 300, 2],   // wing root, trailing edge
    [470, 318, 1.5],
    [540, 323, 1.3],
    [574, 292, 2],   // pelvic fin tip
    [592, 327, 1.3],
    [690, 339, 1.6],
    [790, 345, 2]    // tail stalk
  ];
  const mirror = p => [p[0], 2 * CY - p[1], p[2]];
  const bottom = top.slice(1).map(mirror).reverse(); // tail stalk → just after snout

  // Forked tail (upper lobe longer, as in sharks)
  const tail = [
    [962, 236, 3],   // upper lobe tip
    [884, 350, 1.6], // notch
    [908, 442, 2.4]  // lower lobe tip
  ];

  // closed outline: snout → top → tail → bottom → snout
  const outline = [...top, ...tail, ...bottom, top[0]];

  // a faint spine through the body
  const spine = [[140, 350], [300, 350, 1.2], [480, 350, 1.4], [700, 350, 1.2], [884, 350]];

  svg.setAttribute("viewBox", "100 20 900 660");
  svg.innerHTML = "";

  const g = document.createElementNS(NS, "g");
  g.setAttribute("class", "aq-lines");
  const addLine = (pts, cls) => {
    const pl = document.createElementNS(NS, "polyline");
    pl.setAttribute("points", pts.map(p => p[0] + "," + p[1]).join(" "));
    pl.setAttribute("class", cls);
    pl.setAttribute("pathLength", "1");
    g.appendChild(pl);
  };
  addLine(outline, "aq-outline");
  addLine(spine, "aq-spine");
  svg.appendChild(g);

  const stars = document.createElementNS(NS, "g");
  stars.setAttribute("class", "aq-stars");
  const seen = new Set();
  [...outline, ...spine].forEach((p, i) => {
    const k = p[0] + "," + p[1];
    if (seen.has(k) || !p[2]) return;
    seen.add(k);
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", p[0]); c.setAttribute("cy", p[1]); c.setAttribute("r", p[2]);
    c.style.setProperty("--tw", ((i * 0.37) % 3).toFixed(2) + "s");
    stars.appendChild(c);
  });
  svg.appendChild(stars);
}
