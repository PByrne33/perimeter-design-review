// Writes first-screen.html (and the earlier study) from src/ and facts.json.
// {{f:key}}  -> <data> element carrying the fact, its condition and its source
// {{t:key}}  -> the fact's display text only (for SVG text; mark the element data-fact="key")
// {{v:key}}  -> the fact's raw value (for attributes and script)
// {{sources}} -> the source list
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const { facts, sources } = JSON.parse(readFileSync(join(here, "facts.json"), "utf8"));
const pages = { "first-screen.html": "src/first-screen.html", "studies/drawn-to-scale.html": "src/study-drawn-to-scale.html" };
for (const [out, src] of Object.entries(pages)) {
let html = readFileSync(join(here, src), "utf8");

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const need = (key) => {
  if (!facts[key]) throw new Error(`Unknown fact "${key}". Add it to facts.json with a source, or remove it from the page.`);
  return facts[key];
};

html = html
  .replace(/\{\{f:(\w+)\}\}/g, (_, k) => {
    const f = need(k);
    const src = sources[f.source];
    if (!src) throw new Error(`Fact "${k}" has no known source.`);
    return `<data class="dim" data-fact="${k}" value="${esc(f.value)}" title="${esc(f.condition)}. Source: ${esc(src.label)}.">${esc(f.display)}</data>`;
  })
  .replace(/\{\{t:(\w+)\}\}/g, (_, k) => esc(need(k).display))
  .replace(/\{\{v:(\w+)\}\}/g, (_, k) => esc(need(k).value))
  .replace("{{sources}}", Object.values(sources).map((s) => `<li><a href="${esc(s.url)}">${esc(s.label)}</a>, read ${esc(s.read)}</li>`).join("\n        "));

const left = html.match(/\{\{[^}]+\}\}/);
if (left) throw new Error(`Unresolved token ${left[0]}`);

writeFileSync(join(here, out), html);
console.log(`${out} written from ${Object.keys(facts).length} sourced facts.`);
}

// Copy what the public sees into dist/. Working notes stay out.
import { cpSync, mkdirSync, rmSync } from "node:fs";
const dist = join(here, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, "studies"), { recursive: true });
mkdirSync(join(dist, "preview"), { recursive: true });
for (const f of ["index.html", "404.html", "first-screen.html", "system.html", "research.html", "site.css", "facts.json", "kinds.js", "studies/drawn-to-scale.html", "studies/buildings.html", "studies/copper.html", "studies/motion.html",
  "preview/first-screen.jpg", "preview/still-room.jpg", "preview/still-street.jpg", "preview/still-building.jpg", "preview/still-city.jpg", "preview/still-network.jpg", "preview/still-country.jpg", "preview/city.jpg", "preview/country.jpg", "preview/ai-teams.jpg", "preview/buildings.jpg"]) cpSync(join(here, f), join(dist, f));
writeFileSync(join(dist, "_headers"), "/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n");
console.log("dist/ ready.");
