/* Background constellation: Aquilolamna milarcae, the Cretaceous "eagle shark",
   seen from above, after the Vallecillo fossil and its reconstructions:
   a short, broad, blunt head with a wide terminal mouth; very long, slender,
   scythe-shaped pectoral fins (wider in span than the body is long) that
   leave the body just behind the head and sweep back; a long tapering body;
   tiny pelvic fins; and a shark's tail with a longer upper lobe.
   Stars are the outline's vertices; lines draw themselves in once on load.
   Purely decorative. */

function drawAquilolamna(svg) {
  const NS = "http://www.w3.org/2000/svg";
  const CY = 350; // body centre line

  // Top half of the outline, snout -> tail stalk. [x, y, star size]
  const top = [
    [150, 350, 2.6], // snout: broad and blunt
    [151, 331, 1.1],
    [160, 314, 1.4],
    [182, 302, 1.2],
    [218, 298, 1.6], // widest part of the head
    [248, 306, 1.2],
    // pectoral fin, leading edge: out from the body, then swept back
    [262, 268, 1.2],
    [284, 205, 1.5],
    [318, 145, 1.2],
    [362, 95, 1.6],
    [420, 58, 1.2],
    [488, 36, 1.5],
    [560, 30, 1.2],
    [612, 42, 3],    // fin tip, curling back towards the tail
    // trailing edge: close behind the leading edge, the fin is narrow
    [556, 50, 1],
    [494, 62, 1.2],
    [436, 88, 1],
    [384, 132, 1.4],
    [346, 190, 1],
    [322, 252, 1.2],
    [316, 306, 1.6], // fin root, trailing edge
    // body, tapering
    [400, 309, 1.1],
    [500, 316, 1.4],
    [600, 326, 1.1],
    [648, 330, 1],
    [664, 318, 1.6], // small pelvic fin
    [680, 335, 1],
    [770, 341, 1.3],
    [860, 345, 1.6]  // tail stalk
  ];
  const mirror = p => [p[0], 2 * CY - p[1], p[2]];
  const bottom = top.slice(1).map(mirror).reverse(); // tail stalk -> just after snout

  // tail: tall upper lobe, short lower lobe
  const tail = [
    [972, 262, 3],   // upper lobe tip
    [952, 300, 1],
    [914, 350, 1.4], // notch
    [936, 386, 1],
    [944, 414, 2.2]  // lower lobe tip
  ];

  // closed outline: snout -> top -> tail -> bottom -> snout
  const outline = [...top, ...tail, ...bottom, top[0]];

  // faint inner lines: the backbone, and the long radials down each fin
  const spine = [[164, 350], [300, 350, 1], [480, 350, 1.2], [700, 350, 1], [914, 350]];
  const finRay = [[300, 318], [304, 230, 1], [338, 158, 1.1], [400, 100, 1], [480, 62, 1.1], [584, 38]];
  const finRayB = finRay.map(mirror);
  // wide mouth across the front of the head, and the eyes
  const mouth = [[174, 318], [167, 350, 1], [174, 382]];
  const eyes = [[196, 318, 1.8], [196, 382, 1.8]];

  svg.setAttribute("viewBox", "100 0 900 700");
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
  addLine(finRay, "aq-spine");
  addLine(finRayB, "aq-spine");
  addLine(mouth, "aq-outline aq-mouth");
  svg.appendChild(g);

  const stars = document.createElementNS(NS, "g");
  stars.setAttribute("class", "aq-stars");
  const seen = new Set();
  [...outline, ...spine, ...finRay, ...finRayB, ...mouth, ...eyes].forEach((p, i) => {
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
