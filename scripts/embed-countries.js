// Copies countries.json into index.html so the gallery also works when opened straight from disk.
// Run after editing countries.json: node scripts/embed-countries.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const countries = JSON.parse(fs.readFileSync(path.join(root, "countries.json"), "utf8"));
const file = path.join(root, "index.html");
const html = fs.readFileSync(file, "utf8");
const out = html.replace(/\/\*COUNTRIES\*\/[\s\S]*?\/\*END\*\//, `/*COUNTRIES*/${JSON.stringify(countries)}/*END*/`);
if (out === html && !html.includes("/*COUNTRIES*/")) throw new Error("Embed markers not found in index.html");
fs.writeFileSync(file, out);
console.log(`Embedded ${Object.keys(countries).length} countries into index.html`);
