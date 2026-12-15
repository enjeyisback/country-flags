// Fails if the flags, the country data, the page's embedded copy or the generated flag pages disagree.
// Run: npm run check (CI runs it on every push and pull request).
const fs = require("fs");
const path = require("path");
const { embed } = require("./embed-countries");

const root = path.join(__dirname, "..");
const MAX_SVG_BYTES = 400 * 1024; // the largest flag today is mp.svg at 388 KB
const names = require("../countries.json");
const info = require("../country-info.json");
const svgs = fs.readdirSync(path.join(root, "svg")).filter((f) => f.endsWith(".svg"));
const problems = [];

const codes = new Set(Object.keys(names));
for (const f of svgs) if (!codes.has(f.slice(0, -4).toUpperCase())) problems.push(`svg/${f} has no name in countries.json`);
for (const code of codes) {
  const slug = code.toLowerCase(), svg = path.join(root, "svg", `${slug}.svg`);
  if (!fs.existsSync(svg)) { problems.push(`${code} has no svg/${slug}.svg`); continue; }
  if (fs.statSync(svg).size > MAX_SVG_BYTES) problems.push(`svg/${slug}.svg is over ${MAX_SVG_BYTES / 1024} KB`);
  if (!info[code]) problems.push(`${code} is missing from country-info.json`);
  if (!fs.existsSync(path.join(root, "flag", slug, "index.html")) || !fs.existsSync(path.join(root, "flag", slug, "preview.png")))
    problems.push(`flag/${slug}/ is missing: run npm run build-pages`);
}
for (const [code, i] of Object.entries(info)) {
  if (!codes.has(code)) problems.push(`country-info.json has ${code}, which countries.json does not`);
  for (const l of i.lookalikes || []) if (!codes.has(l.code)) problems.push(`${code} lists unknown look-alike ${l.code}`);
}
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
if (embed(html) !== html) problems.push("index.html's embedded data is out of date: run npm run embed");

if (problems.length) { console.error(problems.join("\n")); process.exit(1); }
console.log(`All ${codes.size} flags check out`);
