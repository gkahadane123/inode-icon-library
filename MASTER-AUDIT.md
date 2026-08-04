# Master File Audit — 184 Artboards

Source: `icons_product page.ai` — Adobe Illustrator **30.6**, saved **21 July 2026**, 9,071,576 bytes, **184 artboards**, **2 layers**.

This supersedes the 12-icon file from January 2020. See `AUDIT-AND-USAGE.md` for how the library app itself works — that guidance is unchanged.

---

## 1. What shipped

**155 unique icons**, 14 categories, in `icon-library.html` and `svg/`.

| | Count |
|---|---|
| Artboards in file | 184 |
| Excluded — illustrations, mockups, embedded photos | 17 |
| Excluded — empty artboard (page 107) | 1 |
| Removed — confirmed duplicates | 11 |
| **Unique icons shipped** | **155** |

Every decision is itemised per artboard in **`REVIEW-184-icons.csv`** — page number, proposed slug, category, tags, keep/duplicate/illustration status, path count, construction type, dominant ink, and artboard size. That's the file to correct; names were inferred from artwork, so some will be wrong.

---

## 2. The construction problem is now systemic

In the 12-icon file, 3 of 12 icons were fully parametric. At full scale:

| | Icons |
|---|---|
| **Fully expanded — zero live strokes** | **153 of 166** |
| Retains some live strokes | 13 of 166 |

**92% of the library has no editable stroke width.** Every outline was run through *Outline Stroke* at some point, baking thickness into geometry.

What this means in the library: 73 of 155 icons clamp at a minimum weight and show the `!` badge; 82 are fully parametric. Weight can be increased on all 155, decreased on 82. That is the ceiling of what's achievable without redrawing.

---

## 3. Colour: 60 distinct values where there should be 2

| Role | Values found | Detail |
|---|---|---|
| **Ink** | **6** | `#4D4F5C` (88 icons), `#000000` (65), `#485863` (5), `#4D4F5D` (2), `#1D1D1B` (2), `#2A1631` (1) |
| **Accent** | **4** | `#FE7774` (242 paths), `#FF6666` (43), `#FD7474` (13), `#FF6562` (7) |
| Whites / greys | 6 | `#FFFFFF`, `#FEFEFE`, `#F5F5F5`, `#E0E0E0`, `#606060` … |
| Off-palette | ~44 | yellows, golds, blues, greens, purples — from illustrations, not icons |

The ink split is the significant one. **88 icons use `#4D4F5C` and 65 use pure `#000000`** — that isn't drift, it's two parallel themes of the same library, and it's a large part of why the set looks bigger than it is. All ink values are now bound to a single `currentColor` token and all four accents to `--icon-accent`.

### Stroke widths

Eight distinct values in the live-stroke paths: **0.25, 0.5, 1, 2, 2.5, 3, 4, 4.5**. Normalised to 3px, with weights ≥5px preserved as deliberate decoration.

### Artboard sizes

Five: 96×96 (174), 80×80 (5), 340×340 (3), 440.7×307.9 (1), 16×16 (1). All scaled proportionally to a 96 viewBox and centred.

---

## 4. Duplicates

Detection ran in two passes: MD5 over normalised path geometry for exact matches, then pixel IoU over 64×64 mono renders to catch the same icon in a different colour or weight. Mono rendering is essential — otherwise an ink change hides a duplicate completely.

**11 artboards removed** (see `review_duplicates.png` and `review_variants.png`):

| Keep | Drop | Reason |
|---|---|---|
| 25 | 39, 40 | Laptop, three identical copies |
| 56 | 130 | Padlock, identical |
| 61 | 178 | Code window, identical |
| 69 | 109 | Coins + dollar, identical |
| 72 | 73, 74 | Barcode, same icon in three colourways |
| 8 | 16 | API braces — grey vs black ink |
| 93 | 68 | Calendar + clock — grey vs black ink |
| 18 | 120 | Duplicate-shape — grey vs black ink |
| 1 | 116 | Shapes-variants — grey vs black ink |

### False positives the algorithm flagged and I rejected

Worth listing, because these are exactly the cases where auto-merge would have destroyed real icons:

- **70 vs 78** — crosshair numbered "1" vs "2". Geometry identical apart from the digit.
- **94 / 95 / 96** — LHR, SF and MUM badges. Same ring; only the knocked-out white text differs. My first pass skipped white paths and reported these as identical — a real bug, since white knockouts carry meaning.
- **21 vs 27**, **27 vs 89**, **152 vs 175**, **167 vs 176** — coincidental silhouettes (dollar-target vs donut, package vs browser, trousers vs phone). High pixel overlap, unrelated meaning.
- **20 vs 65** — growth arrows with different tails, kept as weight variants.

---

## 5. Still outstanding: 2,140 off-artboard objects

This is the part you flagged, and it's substantial.

An `.ai` file's PDF layer contains only what sits on an artboard. Art parked on the canvas beside the artboards exists **only** in the native `/AIPrivateData` streams. I decompressed those (88 streams → 38.8 MB of native PostScript) and parsed every painting operator across both layers:

| | Objects |
|---|---|
| Layer 1 | 3,767 |
| Layer 2 | 415 |
| **Total painted objects** | **4,182** |
| On an artboard | 2,041 |
| **Off-artboard** | **2,140 — 51%** |

Clustering the off-artboard objects by proximity gives **190 clusters**:

| Cluster type | Count | Likely content |
|---|---|---|
| Icon-sized (40–130pt, roughly square) | **131** | Real icons never placed on an artboard |
| ~96×96 exactly | 80 | Almost certainly finished icons |
| Large (>150pt) | 27 | Layout mockups, reference sheets |
| Tiny (<40pt) | 26 | Fragments, strays, construction leftovers |
| Other | 6 | — |

The artboard grid spans 4,676 × 4,535pt; the artwork spans 8,224 × 5,425pt. Roughly **half the canvas area is outside any artboard.**

**These 131 icon-sized clusters are not yet extracted.** Recovering them needs a native-Illustrator→SVG converter — parsing AI's own path and paint operators (`m`/`l`/`c`/`v`/`y`, `f`/`s`/`b`, `Xa`/`XA`/`k`/`K`/`g`/`G`, `w`, `*u`) rather than reading the PDF layer. The geometry parser already works, which is how the counts above were produced; what's missing is colour and stroke attribution and compound-path handling.

**The cheaper alternative is one action in Illustrator on your side:** select the loose artwork and run *Object → Artboards → Convert to Artboards*, or use the Artboards panel to generate artboards from selection, then re-save. Those icons then appear in the PDF layer and the existing pipeline picks them up with no new code. If that's awkward for 131 clusters, say so and I'll build the converter.

---

## 6. What needs a designer, ranked

1. **Decide whether `#000000` or `#4D4F5C` is the ink.** 65 icons say one thing, 88 say the other. Until that's settled the library has two personalities. Everything is tokenised now, so this is a one-line change once you decide — but it needs deciding.
2. **Recover or discard the 131 off-artboard icons.** Half the file is sitting outside the artboards. Either promote them to artboards or accept they're lost work.
3. **Review `REVIEW-184-icons.csv`.** 155 names and 14 categories inferred from artwork. Expect a meaningful error rate on ambiguous ones — page 29 (`balloon-lantern`) and page 92 (`dotted-journey`) are guesses.
4. **Stop expanding strokes.** 92% expanded is the root cause of every limitation in the weight control. Expand on export, never in source.
5. **Separate the illustrations.** 17 artboards are mockups, product photos and coloured graphics living in an icon file. They belong in a different document.
6. **Add a 24px tier.** Unchanged from the earlier finding: 3px on a 96 grid is 0.75px at 24px. This set works at 48px and above.

---

## 7. Create icon — import & conform

The **+ Create icon** button opens an import panel with five sources.

| Source | Status | Notes |
|---|---|---|
| **Iconify** | Works immediately | 200,000+ icons from 150+ open-source sets (Lucide, Tabler, Phosphor, Carbon, Material Symbols). No key, no proxy, permissive licences. |
| **Flaticon** | Needs the proxy running | See below. Results forced to `styleShape=outline` + `styleColor=black`. |
| **Paste SVG** | Works immediately | Paste markup from anywhere. |
| **From URL** | Needs the proxy | Browsers block cross-origin fetches from a file — this is CORS, not a bug. |
| **Trace image** | Deliberately not built | See below. |

### What "conform" actually does

1. Measures the artwork's true bounding box in the browser.
2. Scales it to fill the 96 grid with a 2px margin and centres it — matched to your library's measured mean padding of ~1.7px.
3. Sets the stroke to your target weight. Because the artwork is scaled by `s`, the group's `stroke-width` is set to `W ÷ s`, so the *rendered* weight is exactly `W` regardless of whether the source was a 16, 24 or 512 grid. Verified exact across six source sizes.
4. Strips all source paint so ink flows from `currentColor` and the accent from `--icon-accent`.
5. Suggests accent-dot positions and waits for you. Top-right is marked recommended because it's your set's most common placement. The dot radius defaults to **7.5px** — the measured median across your 173 accent shapes, which is exactly 5× the 3px stroke.

### The style-match score

Out of 100, with reasons shown:

| Points | Test |
|---|---|
| 40 | Source is line-based, not filled |
| 20 | Source uses a single stroke weight |
| 15 | Aspect ratio between 0.75 and 1.34 |
| 15 | 12 or fewer shapes (your median is 6) |
| 10 | An accent dot has been placed |

**A filled source caps at 60 and that's correct** — there is no reliable way to turn a solid icon into single-weight line art. The score is telling you it needs a redraw, not that the tool failed.

### Flaticon setup

```bash
export FLATICON_API_KEY=your_private_key
node flaticon-proxy.js          # http://localhost:8787
```

Then set the proxy URL in the panel. The key stays in your shell environment and never enters the HTML. The proxy exchanges it for Flaticon's 24-hour bearer token and caches that for 23 hours.

Request a key at `api.flaticon.com`; Flaticon's docs say to contact `info@flaticon.com`, and note the API is a premium product.

**Licence warning, repeated because it matters:** Flaticon free-tier icons require attribution wherever they appear. Importing one into this library pushes that obligation into every product that ships it. Iconify's sets are MIT/Apache/CC-BY and carry no such per-use burden — prefer them unless Flaticon has something you genuinely can't find elsewhere. Their docs also forbid caching SVG results beyond 15 minutes, so the proxy sends `Cache-Control: no-store`.

### Why there's no image tracer

Converting a bitmap to 3px line art needs **centreline** tracing. `potrace` and `autotrace` are native binaries that can't run in a browser, and the raster tracers that can produce *filled outlines* — a blobby silhouette, not an icon in your style. Rather than ship something that looks like it works and doesn't, the tab explains the problem and points you at me: send a reference image in chat, I'll trace and conform it, and hand back SVG you paste into the **Paste SVG** tab.

### Persistence

Imported icons are saved in your browser's local storage, so they survive a reload — but they are **not** in `icon-library.html` or `svg/`. A page opened from disk can't write files. Use **Export imported** and send me the JSON; I'll bake them into the shipped file and the SVG folder permanently.

### SVGRepo

Not integrated. They have no public API, and the only route would be scraping their pages — against their terms and liable to break without warning. Iconify covers most of the same ground legitimately.

---

## 8. Using the set when designing with Claude

The icons are plain SVG bound to `currentColor` and `--icon-accent`, so they drop into anything — a Claude artifact, an HTML page, a React app. The only real obstacle is **size**.

| Payload | Size | Approx. tokens |
|---|---|---|
| All 155 icons, JSON | 393 KB | ~101,000 |
| All 155 icons, React module | 462 KB | ~115,000 |
| 10 icons, React | 24 KB | ~6,100 |
| 10 icons, SVG sprite | 22 KB | ~5,700 |

**Never paste the full set into a conversation.** It would consume most of a context window before any design work started. Icons here are unusually heavy because 92% are expanded outlines — a filled ribbon needs both an outer and an inner contour, so `dollar-network` alone is 12 KB where a live-stroke icon like `duplicate-shape` is 0.29 KB.

### Select mode

Click **Select** in the toolbar, tick the icons you need, and a bar appears showing a **live token estimate**. Four exports:

| Export | Use for |
|---|---|
| **Copy React** | Paste into a Claude conversation or artifact. Each icon becomes `<IconTruckClock size={24} />`. |
| **Copy sprite** | HTML pages. One `<svg>` of `<symbol>`s, referenced with `<use href="#i-truck-clock">`. Cheapest if you reuse icons. |
| **Copy SVGs** | Raw markup, one per icon. |
| **Download zip** | Files for a repo. |

A realistic working set of 15–20 icons costs roughly 9,000–12,000 tokens — comfortable to hand to Claude alongside a design brief.

### For a real codebase

`icons.jsx` holds all 155 as React components with no dependencies:

```jsx
import { IconTruckClock, Icons, iconMeta } from './icons.jsx';

<IconTruckClock size={32} />                      // ink from currentColor
<IconTruckClock size={32} accent="#FF6666" />     // explicit accent
<IconTruckClock size={32} accent="currentColor" /> // monochrome

const Dynamic = Icons['shield-check'];             // lookup by slug
iconMeta['shield-check']                           // { cat, tags }
```

Import it as a file — don't paste it.

### Claude artifact constraints

Two things to remember when Claude builds UI for you:

- **React artifacts allow only Tailwind's core utility classes** (no compiler, so no arbitrary values). Inline SVG with `currentColor` is unaffected — set colour with `text-*` classes or an inline `style`.
- **Artifacts can't use `localStorage`.** Doesn't affect the icons, but it does mean an artifact can't remember which ones you picked.

The accent still works through CSS in an artifact:

```jsx
<div style={{ color: '#000', '--icon-accent': '#FF6666' }}>
  <IconTruckClock size={32} />
</div>
```

---

### One stale file

`svg/dashboard-report.svg` is from v1 and has been renamed `dashboard-settings.svg`. I don't have delete permission in that folder, so remove it manually.
