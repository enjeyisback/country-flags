// Copies countries.json and country-info.json into index.html so the gallery also works when opened straight from disk.
// Run after editing either file: npm run embed. Pass --check to only report whether the copies are current.
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const file = path.join(root, "index.html");
const read = (name) => JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, name), "utf8")));

function embed(html) {
  let out = html;
  for (const [marker, name] of [["COUNTRIES", "countries.json"], ["INFO", "country-info.json"]]) {
    const re = new RegExp(`/\\*${marker}\\*/[\\s\\S]*?/\\*END\\*/`);
    if (!re.test(out)) throw new Error(`/*${marker}*/ marker not found in index.html`);
    out = out.replace(re, () => `/*${marker}*/${read(name)}/*END*/`);
  }
  return out;
}

module.exports = { embed };

if (require.main === module) {
  const html = fs.readFileSync(file, "utf8"), out = embed(html);
  if (process.argv.includes("--check")) {
    if (out !== html) { console.error("index.html is out of date: run npm run embed"); process.exit(1); }
    console.log("index.html data is current");
  } else {
    fs.writeFileSync(file, out);
    console.log("Embedded countries.json and country-info.json into index.html");
  }
}
