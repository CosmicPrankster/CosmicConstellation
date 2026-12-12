/* ==========================================================================
   CONTENT — the only file you need to edit to fill in the site.
   Everything below is filler. Replace text, add/remove projects freely.

   Images: put files in /assets and set `image: "assets/your-file.jpg"`.
   Leave `image` out (or null) and a generated placeholder is used.

   Layout: `x` / `y` are optional positions (0–100, % of the constellation
   area). Leave them out and the stars are scattered automatically.
   ========================================================================== */

window.SITE = {
  name: "Your Name",
  role: "Founder · PASI",
  tagline: "A short one-liner about what you make and why. Filler text.",
  portrait: "assets/portrait-placeholder.svg",
  about: [
    "Filler paragraph about you. Who you are, where you're based, what you care about. Two or three sentences is plenty.",
    "Filler paragraph about PASI. What it stands for, what it does, and how these projects connect to it."
  ],
  pasi: {
    label: "PASI",
    expansion: "P___ A___ S___ I___" // what the acronym stands for
  },
  links: [
    { label: "GitHub", href: "https://github.com/CosmicPrankster" },
    { label: "Email",  href: "mailto:you@example.com" }
  ]
};

/* --------------------------------------------------------------------------
   ACTIVE — ongoing concepts / ideas. Clicking one opens its slide deck.

   Slide types:
     { type: "title",     title, subtitle, image }
     { type: "split",     heading, bullets: [...], image }
     { type: "statement", text, attribution }
     { type: "image",     image, caption }
     { type: "stats",     heading, stats: [{ value, label }] }
     { type: "end",       heading, text, links: [{ label, href }] }
   -------------------------------------------------------------------------- */
window.ACTIVE = [
  {
    id: "project-alpha",
    title: "Project Alpha",
    summary: "One-line summary of the idea.",
    status: "Concept",
    x: 28, y: 42,
    slides: [
      { type: "title", title: "Project Alpha", subtitle: "A one-line pitch for this concept goes here." },
      { type: "split", heading: "The problem", bullets: ["Filler point one", "Filler point two", "Filler point three"] },
      { type: "split", heading: "The idea", bullets: ["What it does", "Who it's for", "Why now"] },
      { type: "stats", heading: "By the numbers", stats: [
        { value: "00", label: "Filler metric" },
        { value: "0×", label: "Filler metric" },
        { value: "$0", label: "Filler metric" }
      ] },
      { type: "statement", text: "A big, quotable sentence that sums up the vision.", attribution: "Your Name" },
      { type: "end", heading: "Next steps", text: "What you're working on now and what you need.", links: [
        { label: "Get in touch", href: "mailto:you@example.com" }
      ] }
    ]
  },
  {
    id: "project-beta",
    title: "Project Beta",
    summary: "One-line summary of the idea.",
    status: "Prototype",
    x: 42, y: 26,
    slides: [
      { type: "title", title: "Project Beta", subtitle: "Filler pitch line." },
      { type: "split", heading: "Overview", bullets: ["Filler", "Filler", "Filler"] },
      { type: "image", caption: "A screenshot or render goes here." },
      { type: "end", heading: "Thanks", text: "Filler closing line.", links: [] }
    ]
  },
  {
    id: "project-gamma",
    title: "Project Gamma",
    summary: "One-line summary of the idea.",
    status: "Research",
    x: 55, y: 50,
    slides: [
      { type: "title", title: "Project Gamma", subtitle: "Filler pitch line." },
      { type: "split", heading: "Overview", bullets: ["Filler", "Filler", "Filler"] },
      { type: "end", heading: "Thanks", text: "Filler closing line.", links: [] }
    ]
  },
  {
    id: "project-delta",
    title: "Project Delta",
    summary: "One-line summary of the idea.",
    status: "Concept",
    x: 70, y: 30,
    slides: [
      { type: "title", title: "Project Delta", subtitle: "Filler pitch line." },
      { type: "split", heading: "Overview", bullets: ["Filler", "Filler", "Filler"] },
      { type: "end", heading: "Thanks", text: "Filler closing line.", links: [] }
    ]
  },
  {
    id: "project-epsilon",
    title: "Project Epsilon",
    summary: "One-line summary of the idea.",
    status: "Building",
    x: 38, y: 72,
    slides: [
      { type: "title", title: "Project Epsilon", subtitle: "Filler pitch line." },
      { type: "split", heading: "Overview", bullets: ["Filler", "Filler", "Filler"] },
      { type: "end", heading: "Thanks", text: "Filler closing line.", links: [] }
    ]
  },
  {
    id: "project-zeta",
    title: "Project Zeta",
    summary: "One-line summary of the idea.",
    status: "Concept",
    x: 66, y: 74,
    slides: [
      { type: "title", title: "Project Zeta", subtitle: "Filler pitch line." },
      { type: "split", heading: "Overview", bullets: ["Filler", "Filler", "Filler"] },
      { type: "end", heading: "Thanks", text: "Filler closing line.", links: [] }
    ]
  }
];

/* --------------------------------------------------------------------------
   DISCONTINUED — hover shows `reason` (keep it short: a few words).
   -------------------------------------------------------------------------- */
window.DISCONTINUED = [
  { id: "old-one",   title: "Old Project One",   reason: "Filler: market moved on.",       x: 28, y: 42 },
  { id: "old-two",   title: "Old Project Two",   reason: "Filler: too costly to build.",   x: 43, y: 64 },
  { id: "old-three", title: "Old Project Three", reason: "Filler: merged into Alpha.",     x: 57, y: 36 },
  { id: "old-four",  title: "Old Project Four",  reason: "Filler: tech wasn't ready.",     x: 72, y: 60 }
];
