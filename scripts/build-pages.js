// Writes flag/<code>/index.html and flag/<code>/preview.png for every flag, plus the app icons.
// Run after adding or changing a flag: npm run build-pages
const fs = require("fs");
const path = require("path");
const { Resvg } = require("@resvg/resvg-js");

const SITE = "https://flags.jaiswal.cc/"; // link previews need absolute image URLs
const root = path.join(__dirname, "..");
const names = require("../countries.json");
const info = require("../country-info.json");
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const png = (svg, width) => new Resvg(svg, { fitTo: { mode: "width", value: width } }).render().asPng();

function preview(flagSvg) {
  const href = "data:image/svg+xml;base64," + Buffer.from(flagSvg).toString("base64");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#f3efec"/>
<filter id="s"><feDropShadow dx="10" dy="9" stdDeviation="10" flood-color="#5a4637" flood-opacity="0.28"/></filter>
<image href="${href}" x="150" y="95" width="900" height="440" preserveAspectRatio="xMidYMid meet" filter="url(#s)"/>
</svg>`;
}

function page(code, name) {
  const slug = code.toLowerCase(), i = info[code];
  const desc = `Download the flag of ${name} as an SVG or PNG. Accurate to its flag law, free to use.`;
  const facts = [["ISO code", code], ["3-letter code", i.alpha3], ["Capital", i.capital], ["Region", i.region]].filter(([, v]) => v);
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Flag of ${esc(name)}: SVG download</title>
<meta name="description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:title" content="Flag of ${esc(name)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}flag/${slug}/preview.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<script>(function () { var m = localStorage.getItem("flags-mode"); if (m === "dark" || m === "light") document.documentElement.dataset.mode = m; })();</script>
<link href="https://api.fontshare.com/v2/css?f[]=general-sans@400,500,600&display=swap" rel="stylesheet">
<link href="https://fonts.googleapis.com/css2?family=Geist+Mono:wght@400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../site/gallery.css">
<link rel="icon" href="../../site/icon-192.png">
</head>
<body>
<main class="container flagpage">
  <p><a href="../../">All flags</a></p>
  <h1>Flag of ${esc(name)}</h1>
  <div class="sheet__flag"><img src="../../svg/${slug}.svg" alt="Flag of ${esc(name)}" width="640" height="427"></div>
  <dl class="facts">${facts.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
  <p><a class="btn btn--ink" href="../../svg/${slug}.svg" download="${slug}.svg">Download SVG</a> <a class="btn btn--card" href="../../#${slug}">More downloads</a></p>
</main>
</body>
</html>
`;
}

for (const [code, name] of Object.entries(names)) {
  const slug = code.toLowerCase(), dir = path.join(root, "flag", slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), page(code, name));
  fs.writeFileSync(path.join(dir, "preview.png"), png(preview(fs.readFileSync(path.join(root, "svg", slug + ".svg"), "utf8")), 1200));
}

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" fill="#2b2522"/><path d="M8 18V6h8l-1.5 3 1.5 3H8" fill="none" stroke="#f6f2ee" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
for (const w of [192, 512]) fs.writeFileSync(path.join(root, "site", `icon-${w}.png`), png(icon, w));

console.log(`Wrote ${Object.keys(names).length} flag pages and the app icons`);
