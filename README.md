# Intelligence Node — Icon System

155 duotone line icons on a 96px grid. Extracted and normalised from `icons_product page.ai` (184 artboards).

This file is the entry point for anything reading this folder as a design system, including **Claude Design**.

---

## The rules

| Rule | Value |
|---|---|
| Grid | 96 × 96 viewBox |
| Stroke weight | **3px** — canonical, single value |
| Line cap / join | `round` / `round` |
| Ink colour | `#4D4F5C`, emitted as `currentColor` |
| Accent colour | `#FF6666`, emitted as `var(--icon-accent, #FF6666)` |
| Accent dot radius | 7.5px — exactly 5× the stroke |
| Content margin | 2px inside the grid |
| Minimum size | **48px** |

**Two colours, never three.** Ink carries the structure; accent marks the subject of the icon — the thing it's *about*, not decoration. In `global-coverage` the accent is the data matrix; in `support-headset` it's the ear pads; in `multilingual` it's the 大 and A glyphs.

**Dark mode is one line.** Ink flips, accent does not:

```css
.icon { color: #4D4F5C; --icon-accent: #FF6666; }
@media (prefers-color-scheme: dark) { .icon { color: #E8E9ED; } }
```

**Monochrome is one line.** `--icon-accent: currentColor`.

---

## Files

| File | What it is |
|---|---|
| `design-system.json` | Machine-readable manifest — tokens, geometry, constraints, and an index of all 155 icons. **Read this first.** 47 KB, no path data. |
| `tokens.json` | W3C design-tokens format. For Tokens Studio / Figma variables. |
| `icons.jsx` | 155 React components, no dependencies. 462 KB — import it, don't paste it. |
| `icons.css` | CSS custom properties and the `.icon` base class. |
| `svg/` | 155 individual SVGs, already bound to `currentColor` and `--icon-accent`. |
| `icon-library.html` | Standalone browser: search, weight, colour, dark mode, exports, and an import panel. No server needed. |
| `figma-import-sheet.svg` | All 155 on one canvas, named groups, for a single drag into Figma. |
| `REVIEW-184-icons.csv` | Per-artboard decisions — **names are proposals and need correcting.** |
| `MASTER-AUDIT.md` | What was wrong with the source file and what was fixed. |
| `TRANSFER-GUIDE.md` | Routes into Figma, code, and Claude. |

---

## Usage

```jsx
import { IconTruckClock, Icons, iconMeta } from './icons.jsx';

<IconTruckClock size={48} />                        // ink inherited from CSS colour
<IconTruckClock size={48} accent="currentColor" />  // monochrome
const Dynamic = Icons['shield-check'];              // lookup by slug
iconMeta['shield-check'].cat                        // "Status & Markers"
```

```html
<svg class="icon"><use href="icon-sprite.svg#i-truck-clock"/></svg>
```

---

## Categories

Commerce & Retail (25) · Status & Markers (19) · Analytics (17) · Finance (13) · Actions & Navigation (12) · Logistics (12) · People & Support (11) · Media & Files (10) · Data (9) · Shapes & Layout (9) · Time (6) · Devices (5) · Illustrations (4) · Developer (3)

---

## Known constraints — please respect these

1. **Do not render below 48px.** A 3px stroke on a 96 grid becomes 0.75px at 24px and disintegrates. A 24px tier needs an optical redraw at 2px on a pixel grid, not a scale-down.

2. **Stroke weight is only partly adjustable.** 153 of the 166 source icons had their outlines expanded in Illustrator, so thickness is baked into geometry. Weight can be *increased* on all 155 but *decreased* on only 82. `design-system.json` flags each icon with `parametric` and `minStroke`.

3. **There is an unresolved ink decision.** The source file used `#4D4F5C` on 88 icons and pure `#000000` on 65 — two parallel themes of the same library. This system declares `#4D4F5C` canonical and `tokens.json` keeps `#000000` as `ink-alt` for reference. **If you are generating designs from this system, use `#4D4F5C` and ignore `ink-alt`.**

4. **Icon names are unverified.** They were inferred from artwork, not read from the file — the source artboards were all left as Illustrator defaults (`Artboard 5 copy 2`). Treat slugs as provisional until `REVIEW-184-icons.csv` is signed off.

5. **Four icons in the `Illustrations` category are not icons.** They're mockups that survived the filter. Don't treat them as part of the icon vocabulary.

---

## Changelog

### 2026-08-06 — upload files + publish to the live app

**Create icon** gained an **Upload files** tab: drag in (or pick) one or many `.svg` files and they auto-conform to the 96 grid / 3px stroke and are added instantly. A single file opens the per-part colour editor; a batch is added straight away with a per-file result list. Everything saves to this browser's `localStorage` first, so it works offline.

**Publishing to the live app.** A static GitHub Pages site can't write to itself, so imported icons now live in a runtime **overlay**: `data/imported.json` in the repo, which the app fetches on load and merges on top of the 155 baked-in icons. Anything in that file shows up for every visitor with no rebuild. Two ways to fill it:

- **Auto** — paste a fine-grained GitHub token (Contents: write on this repo) into the Upload tab once; it's stored only in your browser (never in the code) and the *Publish to live app* button commits `data/imported.json` via the GitHub API. Live in ~1 min.
- **Manual** — *Export bundle* downloads the JSON; hand it over and it gets committed for you.

Imported icons use the `raw` model (`raw.parts[]`), kept entirely separate from `data/icons.json` (still the source of truth for the shipped 155). `build.js` and `verify.js` are untouched. `data/imported.json` starts as `[]`.

### 2026-08-06 — per-part colour editor in Create icon

The **Create icon** panel now lets you recolour imported artwork part by part. After conforming an SVG (Iconify, Paste SVG, or URL), click any shape in the preview and assign it **Ink** (follows text colour), **Accent** (the brand token), or a **custom hex** — with *apply to all* and the existing accent-dot as a toggle. Colour roles persist into the grid, detail view, and every export (SVG, JSX, usage).

Under the hood: `conform()` now keeps each shape as an addressable part (`raw.parts[] = {tag, attrs, paint, role}`) instead of flattening to one `raw.inner` string, baking nested-group transforms into each part so geometry never shifts. `rawSVG()` renders per part and still reads legacy `raw.inner` icons. Parsing moved from `DOMParser('image/svg+xml')` + `importNode` to an HTML-context `innerHTML` parse — the old path produced SVG nodes some engines never lay out, so `getBBox()` read 0 and imports failed with *"could not measure"*.

Flaticon now fails gracefully: on the hosted HTTPS page it explains that a `localhost` proxy is blocked by mixed-content rules and points you to Iconify / Paste SVG, instead of surfacing a raw fetch error. All of this is app-only (`icon-library.html`); it does not touch `data/icons.json` or the shipped 155.

### 2026-07-29 — `realtime-clock` replaced

Redrawn version supplied as `realtime clock.svg` (internally named *historical data*): circle, four tick marks, centre dot, and a check mark.

The source was drawn at **~4.9px** — ring 4.94, check 4.76 — against the system's 3px canon, with tick marks at 2.2px. Installed as filled outlines it would have locked at a 5px minimum and been permanently out of step.

It was instead **rebuilt as live strokes**, with centrelines derived from the supplied geometry:

| Element | Derivation |
|---|---|
| Ring | r = 45.53, the midline between outer 48 and inner 43.06 |
| Tick marks | centrelines of the four rectangles, round caps |
| Check mark | midpoints of the outline's paired vertices |
| Centre dot | kept at the drawn r = 10.77, not the library median |

`#fe7774` was mapped to the accent token. The result is **fully parametric — the only icon in the set that renders correctly from 1px to 8px**, taking the parametric count from 82 to 83 of 155.

Updated in: `icon-library.html`, `svg/`, `icons.jsx`, `design-system.json`, `figma-import-sheet.svg`, `REVIEW-184-icons.csv`.
