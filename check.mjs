// The three things this brand never does, written as checks that fail.
// Run: node check.mjs   (exit code 1 on any failure)
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(here, process.argv[2] || "first-screen.html"), "utf8");
const { facts } = JSON.parse(readFileSync(join(here, "facts.json"), "utf8"));
const fails = [];
const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [, ""])[1].replace(/\/\*[\s\S]*?\*\//g, "");
const js = [...html.matchAll(/<script(?![^>]*importmap)[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join("\n");
const body = html.replace(/<head>[\s\S]*?<\/head>/, "").replace(/<script[^>]*>[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");

// 1. Never a number without its unit, its condition and its source.
//    Why: a buyer who catches one loose figure stops believing the rest.
for (const m of body.matchAll(/data-fact="([^"]+)"/g))
  for (const k of m[1].split(" ")) if (!facts[k]) fails.push(`1 numbers: "${k}" is on the page but not in facts.json`);
for (const [k, f] of Object.entries(facts))
  if (!f.unit || !f.condition || !f.source) fails.push(`1 numbers: fact "${k}" is missing a unit, a condition or a source`);
const loose = body
  .replace(/<title[\s\S]*?<\/title>/g, "")
  .replace(/<(\w+)\b[^>]*\bdata-(?:fact|computed|input|meta)\b[^>]*>[\s\S]*?<\/\1>/g, "")
  .replace(/<[^>]+>/g, " ");
for (const m of loose.matchAll(/[^.\n]*\d[^.\n]*/g)) fails.push(`1 numbers: a figure with no fact behind it: "${m[0].trim().slice(0, 80)}"`);

// 2. Never motion that is not measuring something, or that the reader did not start.
//    Why: on a page asking for trust, movement with no meaning reads as salesmanship.
for (const m of css.matchAll(/(transition|animation)\s*:\s*([^;}]+)/g)) {
  const v = m[2].trim();
  if (v === "none") continue;
  if (m[1] === "animation") fails.push(`2 motion: CSS animation "${v}". Drawn-in-time motion belongs in the one script function.`);
  else if (!/var\(--t-state\)\s+linear/.test(v)) fails.push(`2 motion: transition "${v}" must be "var(--t-state) linear"`);
}
if (/@keyframes/.test(css)) fails.push("2 motion: @keyframes found");
if (/cubic-bezier|ease-|spring|bounce|infinite|autoplay|setInterval/i.test(css + js)) fails.push("2 motion: easing, looping or self-starting motion");
if ((js.match(/\.animate\(/g) || []).length > 1) fails.push("2 motion: more than one timed animation");
if (/<canvas id="model"/.test(body) && !/addEventListener\("scroll"/.test(js)) fails.push("2 motion: the camera must move only when the reader scrolls");

// 3. Never hide the building.
//    Why: the product is a real floor in a real building near the user. A globe, a cloud or a region code throws that away.
if (!/<(canvas id="model"|svg class="elev")/.test(body)) fails.push("3 building: the building is missing from the page");
if (/<canvas id="model"/.test(body) && !/<figure class="still hero"[^>]*>\s*<img data-for="buyers"[^>]*>\s*<img data-for="owners"/.test(body)) fails.push("3 building: no still of the building for either reader when the model cannot be drawn");
if (/<(canvas id="model"|svg class="elev")[^>]*data-for=/.test(body)) fails.push("3 building: the building is hidden for one of the two readers");
for (const who of ["buyers", "owners"])
  if (!new RegExp(`<(text|span)[^>]*data-for="${who}"[^>]*>[^]{0,60}?(floor|room)`).test(body)) fails.push(`3 building: the ${who} view does not name the floor`);
const words = loose.match(/\b(?:[a-z]{2}-[a-z]+-\d|blazing|lightning|revolutionary|seamless(?:ly)?|unleash|supercharge|next-gen|cutting-edge|world-class)\b/gi);
if (words) fails.push(`3 building: abstract or inflated wording: ${[...new Set(words)].join(", ")}`);

if (fails.length) { console.error(fails.map((f) => "FAIL " + f).join("\n")); process.exit(1); }
console.log(`PASS  ${Object.keys(facts).length} facts, 3 rules, 0 failures`);
