# Product Icon Set — Audit & Usage

Source: `icons_product page.ai` — Adobe Illustrator 24.0, created 23 Jan 2020, 12 artboards at 96 × 96 pt.

> **On the file's contents:** this `.ai` contains **12 icons and nothing else**. The full native artwork was decompressed and parsed directly (see §6) — 116 painted objects, all inside the 4 × 3 artboard grid, zero objects outside it. If you're expecting ~200 icons, they are in a different file.

---

## 1. What was wrong with the source file

The set was built by several designers over time, and the file shows it. Every issue below was measured directly from the vector data, not eyeballed.

| Issue | Detail | Impact |
|---|---|---|
| **Two near-identical inks** | `#4D4F5C` and `#4D4F5D` | One value apart — invisible on screen, but two separate tokens in every downstream tool |
| **Two different accents** | `#FE7774` and `#FF6562` | Visibly different coral. Icons placed side by side didn't match |
| **Four stroke weights** | 2, 3, 4 and 6 px | No single canonical weight. 3 px is dominant (25 of 28 stroked paths) |
| **Three construction methods** | live strokes, expanded outlines, thin filled rectangles | The core problem — see below |
| **Stray artboard background** | Icon 11 carried an opaque white `96×96` rect | Would have shown as a white box on any dark surface |
| **Inconsistent caps & joins** | mixed `round`/`butt` caps, `miter`/`round` joins | Corners and line ends didn't match across the set |

### The construction problem

A stroke can be stored two ways, and this file uses both:

- **Live stroke** — a centreline path with a `stroke-width`. Editable. Change one number, the weight changes.
- **Expanded outline** — someone ran *Object → Path → Outline Stroke*. The stroke became a filled shape. There is no longer a width to change; the thickness is baked into the geometry.

Across 99 paths in the set:

| Construction | Paths | Behaviour |
|---|---|---|
| Live stroke | 25 | Fully parametric — any weight |
| Expanded outline (ribbon) | 23 | Can be thickened, **cannot be thinned** |
| Thin filled rectangle acting as a stroke | 10 | Same limitation |
| Heavy decorative stroke (6 px) | 3 | Scales proportionally |
| Genuine solid shape (dots, ear pads, glyphs) | 38 | Correctly solid — left alone |

**Only 3 of 12 icons are fully parametric.** The other 9 contain at least one expanded outline.

---

## 2. What was fixed

- **Two colours, two tokens.** The duplicate inks merged into a single **ink** token and the two corals into a single **accent** token. Ink defaults to `currentColor` so it inherits the text colour; accent defaults to `#FF6666`. Duotone is the primary style; a mono toggle collapses both to one colour when you need it.
- **One weight.** The 2 px and 4 px outliers normalised to **3 px**, the set's dominant weight. The 6 px header bars in `dashboard-report` were kept as deliberate decoration and now scale proportionally with the weight setting rather than being pinned.
- **Consistent caps and joins** — `round` by default, with per-path overrides preserved only where the original geometry depends on them (mitred corners).
- **Transforms flattened.** Illustrator's PDF export wrapped paths in `matrix(1,0,0,-1,…)` flips. All baked into the path data, so coordinates are now directly readable and editable.
- **Stray white background removed.**
- **Coordinates rounded** to 2 decimals. Roughly 60% smaller files with no visible change.
- **Named and tagged.** Slugs are `kebab-case`, each icon has search keywords and a category.

Every normalised icon was rendered and compared against the original — geometry is unchanged.

---

## 3. How stroke weight works

The library's weight slider handles each construction type differently, which is why it works at all on a set this inconsistent:

| Type | Treatment |
|---|---|
| Live stroke | `stroke-width` set to the target weight |
| Expanded outline | A same-colour stroke of `(target − baked width)` is added, growing the shape symmetrically |
| Thin filled bar | Same as above |
| Heavy decoration | Scaled proportionally: `baked × target ÷ 3` |
| Solid shape | Untouched — dots and pads keep their designed size |

The consequence: **weight can go up on every icon, but down on only three.** Each icon declares a `minW`; the library clamps to it and flags the icon with a `!` badge so you know you're not seeing what you asked for.

| Icon | Category | Min weight | Fully parametric |
|---|---|---|---|
| `click-action` | Interaction | 1 px | ✅ |
| `team-network` | People | 1 px | ✅ |
| `database-sync` | Data | 1 px | ✅ |
| `shapes-variants` | Attributes | 3 px | — |
| `dashboard-report` | Analytics | 3 px | — |
| `support-headset` | Support | 3 px | — |
| `realtime-clock` | Time | 3 px | — |
| `api-braces` | Developer | 3 px | — |
| `global-coverage` | Coverage | 3 px | — |
| `radar-insights` | Insights | 3 px | — |
| `analytics-growth` | Analytics | 3 px | — |
| `multilingual` | Localization | 3 px | — |

---

## 4. Using the library

Open **`icon-library.html`** in any browser. No server, no internet, no dependencies.

- **Search** — `/` jumps to the box. Matches names, tags and categories.
- **Weight** — slider or Light / Regular / Medium / Bold presets. Applies to previews *and* exports.
- **Style** — Duotone (default) or Mono.
- **Ink** — `currentColor`, black, the original `#4D4F5C`, white, or a custom picker.
- **Accent** — `#FF6666` (default), either source coral, a CSS token, or a custom picker.
- **Backdrop** — light / grid / dark, to check the set on a dark UI.
- **Click any icon** for a detail panel: 16/24/32/48 px preview strip, size input, and exports.

### Export options

| Export | Notes |
|---|---|
| SVG | Single icon at any pixel size |
| PNG 1× / 2× / 4× | Rendered via canvas. `currentColor` resolves to `#4D4F5C` |
| Download all SVG | ZIP of everything currently filtered, at the current weight |
| Export sprite | One `<svg>` of `<symbol>` elements — reference with `<use href="#i-api-braces">` |
| Copy SVG | Raw markup |
| Copy React | `export const IconApiBraces = ({ size = 24, accent = '#FF6666', ...props }) => …` with camelCased attributes |
| Copy Usage | HTML snippet showing token inheritance |

The **accent swatch marked `$`** emits `var(--icon-accent, #FF6666)` instead of a literal hex — use it when you want the accent themeable from CSS. The static files in `svg/` are already built this way, so they render black + `#FF6666` when opened standalone and pick up your tokens when embedded.

### In code

Ink follows `currentColor`, accent comes from a CSS variable — so both are controlled from CSS with no SVG editing:

```html
<span class="icon">
  <svg viewBox="0 0 96 96" width="48" height="48" fill="none" stroke="currentColor" …>
    <path d="…"/>                                       <!-- ink -->
    <path d="…" fill="var(--icon-accent, #FF6666)"/>     <!-- accent -->
  </svg>
</span>
```

```css
.icon { color: #000; --icon-accent: #FF6666; }

/* Dark mode: ink flips to white, accent is unchanged. */
@media (prefers-color-scheme: dark) {
  .icon { color: #FFF; }
}

.icon.is-mono { --icon-accent: currentColor; }   /* collapse to one colour */
```

Two things fall out of this for free:

- **Dark mode is one line.** Because ink is `currentColor` and the accent is a separate variable, flipping the ink to white leaves `#FF6666` alone — exactly the behaviour you want. No second asset, no `.dark` variants in the SVG.
- **Mono is one line too.** `--icon-accent: currentColor` collapses the set to a single colour at runtime.

The library's **Dark** backdrop demonstrates this live. Note that it only works while ink is set to `currentColor` — if you pick a fixed ink like black, it stays black on dark, and the library will warn you.

---

## 5. What still needs a designer

**This is a feature/spot illustration set, not a UI icon set.** A 3 px stroke on a 96 px grid becomes 0.75 px at 24 px — too thin to hold. The set works at **48 px and above**. It does not work as toolbar or menu icons.

Ranked by value:

1. **Redraw the 9 non-parametric icons with live strokes.** Unlocks the full weight range and makes the set genuinely maintainable. Roughly a day's work for someone in the original file. Rule going forward: *never expand strokes in a source file* — expand only on export.
2. **Add a 24 px tier**, optically redrawn rather than scaled — fewer details, 2 px stroke, snapped to a pixel grid. This is what Material and Carbon do, and it's the only honest way to get small sizes.
3. **Delete the duplicate colours from the Illustrator swatches** so the next designer can't reintroduce them. Define exactly two: ink and accent.
4. **Grow the set.** 12 icons is a starting point, not a library. Decide the categories first, then commission to fill the gaps.
5. **Publish it** — the library page is a static file, so GitHub Pages, Netlify or Vercel will host it free. Pair with an npm package generated from the React export if developers will consume it.

### A note on the accent

49 of the 99 paths are accent-coloured, and they are **not all dots** — the accent also carries the triangle in `shapes-variants`, the click rays, the headset ear pads, the clock tick marks, the growth arrow, and the 大/A glyphs in `multilingual`. That's a real system: the accent marks *the thing the icon is about*, not just decoration.

Worth documenting explicitly as a drawing rule, because it's the part a new designer is most likely to get wrong when adding icons. Two things to watch as the set grows:

- **`global-coverage` uses 11 accent dots and `dashboard-report` uses 1.** That's a wide spread. Consider capping accent usage per icon so the emphasis stays meaningful.
- **The accent must survive mono.** Anything that only reads in duotone will break in a single-colour context. Check each new icon with `--icon-accent: currentColor`.

---

## 6. How the file was inspected (and why there are only 12 icons)

Worth recording, because "some icons aren't on artboards" is a reasonable worry and the check is not obvious.

An `.ai` file saved with PDF compatibility has two layers of content:

1. **The PDF part** — one page per artboard, containing only what's visible on that artboard. Art sitting on the canvas *outside* an artboard never appears here. This is what most tools read, so off-artboard work genuinely can go missing.
2. **The native part** — Illustrator's own artwork, stored in `/AIPrivateData` streams. This holds *everything*, on-artboard or not.

So the PDF part alone can't answer the question. The native part was extracted instead:

| Step | Finding |
|---|---|
| Concatenated the 5 `/AIPrivateData` streams | 304,018 bytes |
| Header | `%AI24_ZStandard_Data` — Zstandard-compressed |
| Decompressed | 1,560,724 bytes of native PostScript |
| Located the artwork | `%AI5_BeginLayer` … `%AI5_EndLayer` — **101,322 bytes, 1 layer** |
| Parsed every painting operator | **116 painted objects** (81 `f`, 18 `S`, 12 `s`, 15 compound paths, 21 groups) |
| Computed the bounding box of all art | `x 0 → 445`, `y −367 → 0` — a 4 × 3 grid of 96 pt cells |
| Binned every object into grid cells | **12 cells occupied, 5–18 objects each** |
| Objects outside the artboard grid | **0** |

The remaining ~1.35 MB is not artwork. It's non-printing data: the same 201 × 106 px raster stored **five times**, positioned around `(−8026, +8058)` — roughly 8,000 pt off-canvas — inside `%AI5_Begin_NonPrinting` blocks. Harmless bloat, but it makes the file look ~14× more substantial than it is.

**If ~200 icons exist, they're elsewhere.** Likely candidates:

- A different, later file — this one is from **January 2020** and is named for a single product page.
- A master library file that this one was excerpted *from*.
- Separate per-icon files, or a Figma/Sketch document.
- An Illustrator **Symbols** or **CC Library** panel rather than the canvas (those live outside the document art and wouldn't show up in either layer above).

Send whichever file that is and the same pipeline applies to it — the extraction and normalisation are scripted, so a 200-icon set is not meaningfully more work than 12. What *does* scale is naming, categorising, and de-duplicating, which is where the real effort will go.
