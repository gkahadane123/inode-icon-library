# CLAUDE.md

Project context for Claude Code. Read this before changing anything.

## What this is

An icon design system for Intelligence Node: **155 duotone line icons**, extracted and normalised from `icons_product page.ai` (184 Illustrator artboards), plus a standalone browser app for searching, restyling and exporting them.

## Build

```bash
node scripts/build.js     # regenerate every derived artifact
node scripts/verify.js    # regression suite — run after any change
```

No dependencies. Node 18+.

## Source of truth

**`data/icons.json` is the only source of truth.** Everything else is generated:

| Generated | From |
|---|---|
| `svg/*.svg` | `data/icons.json` |
| `icons.jsx` | `data/icons.json` |
| `design-system.json` | `data/icons.json` |
| `figma-import-sheet.svg` | `data/icons.json` |
| the `ICONS` array in `icon-library.html` | `data/icons.json` |

**Never hand-edit a generated file** — the next build overwrites it. To change an icon, edit `data/icons.json` and rebuild.

`icon-library.html` is hand-maintained *except* for its `ICONS` array, which `build.js` splices in. Its `buildSVG()` mirrors the one in `scripts/build.js`; **if you change one, change both** or the app and the exports diverge.

## The data model

Each icon: `{ slug, cat, tags, minW, parts[], src }`

Each part is one of five kinds, and the kind determines how stroke weight is applied:

| kind | meaning | weight behaviour |
|---|---|---|
| `stroke` | live centreline stroke | `stroke-width` set to target `W` |
| `deco` | deliberately heavy stroke (≥5px) | scales proportionally: `ow × W ÷ 3` |
| `ribbon` | a stroke that was expanded to a filled outline in Illustrator | same-colour stroke of `W − ow` added; **can thicken, cannot thin** |
| `bar` | thin filled rectangle standing in for a stroke | same as ribbon |
| `shape` | genuine solid form (dot, pad, glyph) | untouched |

Part flags: `a: 1` = accent-coloured. `f: "#RRGGBB"` = literal colour (white knockouts, off-palette illustrations). `ow` = measured original width.

`minW` is the floor below which an icon cannot render, derived from its thickest ribbon/bar. **83 of 155 icons are fully parametric (`minW = 1`); 72 clamp higher.**

## Invariants — don't break these

1. **Two colour tokens, never three.** Ink is emitted as `currentColor`; accent as `var(--icon-accent, #FF6666)`. Never hardcode `#4D4F5C` or a coral into icon data. The legacy corals `#FE7774`, `#FD7474`, `#FF6562` are retired — `verify.js` fails if one reappears.
2. **96 × 96 viewBox, 3px canonical stroke, round caps and joins.**
3. **Accent is semantic**, not decoration — it marks what the icon is *about*. 
4. **Never render below 48px.** 3px on a 96 grid is 0.75px at 24px.
5. **Slugs are kebab-case and unique.** Renaming one means rebuilding, because filenames and component names derive from it.

## Adding or replacing an icon

The `realtime-clock` replacement (2026-07-29) is the worked example — see the README changelog.

1. Measure the incoming artwork before trusting it. Expanded outlines have a thickness of `2 × area ÷ perimeter`.
2. If it's drawn off-canon (that one arrived at ~4.9px against a 3px system), prefer **reconstructing centrelines** over installing filled outlines — a live-stroke icon is parametric, an expanded one is stuck forever.
3. Map colours to tokens. Never carry a literal coral through.
4. Add to `data/icons.json`, run `build.js`, then `verify.js`.

## Known issues, in priority order

1. **The ink is undecided.** The source used `#4D4F5C` on 88 icons and `#000000` on 65 — two parallel themes. `tokens.json` declares `#4D4F5C` canonical and keeps `#000000` as `ink-alt`. This is a design decision awaiting a human, not a bug to fix.
2. **92% of the set has expanded outlines**, so weight can only increase on 72 icons. Fixing it means redrawing with live strokes. This is the root cause of most limitations here.
3. **131 icon-sized clusters sit off-artboard in the source `.ai`** and were never extracted. Recovering them needs a native-Illustrator→SVG converter, or the artwork promoted to artboards in Illustrator first. See `MASTER-AUDIT.md` §5.
4. **Icon names are unverified.** Inferred from artwork — the source artboards were all Illustrator defaults. `REVIEW-184-icons.csv` is the review sheet; treat slugs as provisional.
5. **No 24px tier.** Needs optical redraw at 2px, not scaling.
6. **`icons.jsx` is one 460 KB module**, so importing one icon pulls all 155. Split per-icon before publishing as a package.
7. **`svg/dashboard-report.svg` is stale** (renamed to `dashboard-settings`). `verify.js` warns about it. Safe to delete.

## Docs

| File | Contents |
|---|---|
| `README.md` | The rules, the file map, the changelog |
| `MASTER-AUDIT.md` | What was wrong in the source `.ai` and how it was measured |
| `TRANSFER-GUIDE.md` | Routes into Claude Design, Figma and code |
| `AUDIT-AND-USAGE.md` | Earlier audit of the 12-icon file — historical |
| `REVIEW-184-icons.csv` | Per-artboard decisions, needs sign-off |

## Optional

`flaticon-proxy.js` backs the Flaticon tab in the import panel. It needs `FLATICON_API_KEY` in the environment and is not required for anything else — Iconify import works with no setup. **Never commit an API key**; it stays in the shell environment.
