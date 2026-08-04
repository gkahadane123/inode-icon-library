# Transferring the icon set into a design system

Three destinations, three routes. Pick by where your design system actually lives.

| Destination | Use | Files |
|---|---|---|
| **Claude Design** | Design system for prompt-to-prototype work | Point it at this whole folder |
| **Figma** | Designers work here | `figma-import-sheet.svg` or the `svg/` folder |
| **Code** (React / web) | Engineers consume here | `icons.jsx`, `icons.css`, `tokens.json`, sprite |
| **Claude chat / artifacts** | Ad-hoc | Select mode → Copy React |

---

## Route 0 — Claude Design (probably what you want)

Claude Design builds a design system during onboarding **by reading your codebase and design files**, and its import options include pointing it at a codebase. So the route is not "upload icons" — it's "hand it a codebase that describes the icon system", which is what this folder now is.

### What to do

1. In Claude Design, start the design-system step and **point it at this folder** (`icon-library/`).
2. It should pick up, in rough order of usefulness:
   - `README.md` — the rules, written to be read
   - `design-system.json` — machine-readable manifest: tokens, geometry, constraints, and an index of all 155 icons with categories, tags, component names and file paths. **47 KB, no path data**, so it's cheap to read.
   - `tokens.json` — colours and dimensions in W3C design-tokens format
   - `icons.css` — the `.icon` contract and dark-mode rule
   - `icons.jsx` — the actual components
   - `svg/` — the 155 assets
3. Then check what it inferred, and correct it by conversation. The announcement notes you can refine the system over time and keep more than one.

### Why the packaging matters

Claude Design infers a system from what it reads, so **ambiguity in the folder becomes ambiguity in every design it generates.** Three things are stated explicitly to prevent that:

- **The ink decision.** `#4D4F5C` is declared canonical and `#000000` is parked as `ink-alt` with a note saying to ignore it. Without that, a system reading both would pick arbitrarily — and 65 of your source icons use the black.
- **The 48px floor.** Otherwise it will happily place these in a 16px toolbar.
- **The stroke limitation.** Each icon carries `parametric` and `minStroke`, so nothing tries to thin an expanded outline.

### Alternative: web capture

Claude Design has a web capture tool for grabbing elements from a live site. If you host `icon-library.html` anywhere (it's a single static file — GitHub Pages, Netlify, an internal URL), you can capture the grid directly. Useful as a visual reference, but the codebase route is better because it carries the rules, not just the pictures.

### Worth knowing

- Claude Design is in **research preview** for Pro, Max, Team and Enterprise.
- **On Enterprise it's off by default** — an admin has to enable it in Organization settings. If you can't find it, that's likely why.
- Designs export to URL, folder, Canva, PDF, PPTX or standalone HTML, and there's a **handoff bundle for Claude Code** when something's ready to build.

I'm working from Anthropic's announcement here, not from having driven the onboarding flow myself, so confirm the exact import step in the product. If the folder route isn't offered where you expect, tell me what options it *does* give you and I'll reshape the package to match.

---

## Before you transfer: settle the ink

**Don't move 155 icons into a shared system before deciding this.** The source file used `#4D4F5C` on 88 icons and pure `#000000` on 65. If you transfer without choosing, you're importing the ambiguity into a place where it's much harder to fix — every consuming team will pick one and you'll be back here in a year.

`tokens.json` ships `#4D4F5C` as `color.icon.ink` and `#000000` as `color.icon.ink-alt`, both documented. Delete the loser before publishing.

Same for the accent: `#FF6666` is canonical; `#FE7774`, `#FD7474` and `#FF6562` are marked legacy and should be retired.

---

## Route A — Figma

### Option 1: drag the folder (recommended)

1. Select all 155 files inside `svg/` and drag them onto a Figma canvas.
2. Figma creates one frame per file, **named after the filename** — so your slugs become layer names automatically.
3. Select all → right-click → **Create multiple components**.
4. Publish as a library.

This is the cleanest route because naming comes for free and each icon lands as its own object.

### Option 2: one import sheet

`figma-import-sheet.svg` — all 155 on a 10-column grid, 1392 × 4064px, blocked by category with gaps between blocks. Every top-level group carries `id="slug"`, which Figma reads as the layer name.

Use this when you want them arranged and grouped by category in one drop. Verified: 155 top-level groups, no nesting, well-formed XML.

### What to expect in Figma — read this

The icons arrive as **filled vector paths, not editable strokes**. That's not the export's fault: 153 of 166 source icons were already expanded in Illustrator. In Figma this means:

- Designers **cannot change stroke weight** with the stroke panel. The thickness is geometry.
- Colour still works normally — set fills, and the accent shapes are separate paths you can select.
- Scaling works, but see the 48px floor below.

If you want designers to have real weight control in Figma, the 153 expanded icons have to be redrawn with live strokes. There's no import setting that fixes it.

### Figma variables

Import `tokens.json` via Tokens Studio, or create variables manually:

| Variable | Value |
|---|---|
| `icon/ink` | `#4D4F5C` |
| `icon/accent` | `#FF6666` |
| `icon/grid` | `96` |
| `icon/stroke` | `3` |
| `icon/size-sm` · `md` · `lg` | `48` · `64` · `96` |

Bind fills to `icon/ink` and `icon/accent` so a theme change is one edit.

### Direct push via Claude

I can create the Figma components programmatically — variables, component sets, the whole library — but the **Figma connector isn't authorised in this session**. To enable it, connect Figma in your claude.ai connector settings (or `/mcp` in an interactive session). Once it's authorised, say so and I'll build the library in a Figma file directly instead of you dragging files.

---

## Route B — Code

```
icons.jsx      155 React components, no dependencies (462 KB — import, don't paste)
icons.css      CSS custom properties + .icon base class + dark mode
tokens.json    W3C design-tokens format
svg/           155 individual files, currentColor + var(--icon-accent)
```

### React

```jsx
import { IconTruckClock, Icons, iconMeta } from './icons.jsx';

<IconTruckClock size={48} />                        // ink from currentColor
<IconTruckClock size={48} accent="currentColor" />  // monochrome
const Dyn = Icons['shield-check'];                  // lookup by slug
iconMeta['shield-check'].cat                        // "Status & Markers"
```

### Sprite (cheapest if icons repeat)

Use **Export sprite** in the library, then:

```html
<link rel="stylesheet" href="icons.css">
<svg class="icon"><use href="icon-sprite.svg#i-truck-clock"/></svg>
```

One HTTP request for the whole set, and the browser caches it.

### Publishing as a package

If engineers will consume this properly, wrap it:

```
@intelligencenode/icons/
├─ package.json        { "main": "icons.jsx", "sideEffects": false }
├─ icons.jsx
├─ icons.css
├─ tokens.json
└─ svg/
```

Two things worth doing at that point: split `icons.jsx` into one file per icon so bundlers can tree-shake (importing one icon currently pulls the 462 KB module), and add the slug list to a test so a rename can't silently break a consumer.

---

## Route C — Claude and artifacts

Covered in `MASTER-AUDIT.md` §8. Short version: **Select mode → Copy React**, because the full set is ~115,000 tokens and won't fit in a conversation. 15–20 icons is ~9,000–12,000 tokens.

---

## The 48px floor applies everywhere

Whichever route you take, this set is built on a 96 grid with a 3px stroke. At 24px that stroke renders at 0.75px and falls apart. Document the floor wherever you publish, or someone will drop these into a toolbar and file a bug about blurry icons.

A proper 24px tier means optically redrawing at 2px on a pixel grid with fewer details — not scaling these down.

---

## Suggested order

1. Decide the ink. Retire the loser in `tokens.json`.
2. Correct `REVIEW-184-icons.csv` — names came from reading artwork, so expect errors.
3. Re-export from the library after any renames, so slugs, files and code agree.
4. Transfer to Figma, create components, publish, bind variables.
5. Hand engineers `icons.jsx` + `icons.css` + `tokens.json`.
6. Then tackle the two open items from the audit: the 131 off-artboard icons, and redrawing the 153 expanded ones.
