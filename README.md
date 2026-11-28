# Perimeter Compute: design review

A design exercise by Pierre Byrne for Perimeter Compute, November 2026. Not Perimeter's site.

The brief was one coded opening screen for AI teams buying compute, in a brand that feels steady and trustworthy. This repo holds that screen and the thinking around it.

## What is here

| Page | What it is |
|---|---|
| `index.html` | The review start page. Begin here. |
| `first-screen.html` | The answer. You start inside the room and scroll out to the building, the city and the country. The header switch shows the same screen for a building owner. |
| `system.html` | Type, colour, motion, the three things the brand never does, and what was cut. |
| `research.html` | What was read, the trust problem, the site today, and where the brand could go. |
| `studies/drawn-to-scale.html` | An earlier flat study, kept as a cut. |
| `studies/buildings.html` | A study of four kinds of building in the same model. `kinds.js` draws them, and the first screen uses it for the sites on the network. |

## How it is built

- Plain HTML and CSS. The model on the first screen is three.js, loaded from a CDN. No framework.
- Every figure on the first screen is defined once in `facts.json`, with its unit, condition and source. `node build.mjs` writes the page from `src/first-screen.html` and that file, and copies the public pages to `dist/`.
- The three brand rules are checks that fail: `node check.mjs`.

```bash
node build.mjs
```

```bash
node check.mjs
```

To view it locally, serve the folder with any static server and open `index.html`.

## Making a change

1. Words and layout: edit `src/first-screen.html`. Do not edit `first-screen.html` directly; it is generated.
2. A figure: edit `facts.json`. Each fact needs a unit, a condition and a source, and is used in the page as `{{f:key}}`.
3. The model: the scene is the module script at the bottom of `src/first-screen.html`. `KEYS` holds one camera position per chapter.
4. Run `node build.mjs`, then `node check.mjs`.

## The three rules

1. Never a number without its unit, its condition and its source.
2. Never motion the reader did not start, or that is not showing distance or time.
3. Never hide the building.

## Sources

All figures are Perimeter's own, from perimetercompute.com (Performance and For Building Owners pages) and David Hall's interview with Latitude Media, 3 August 2026. `facts.json` records which figure came from where.
