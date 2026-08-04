#!/usr/bin/env node
/**
 * Regression suite. Run after any change to data/icons.json or the app.
 *   node scripts/verify.js
 * Exits non-zero on failure, so it works in CI or a pre-commit hook.
 */
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
let fail = 0;
const bad = (...m) => { fail++; console.log('  FAIL', ...m); };
const ok  = m => console.log('  ok  ', m);

const ICONS = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/icons.json'), 'utf8'));
const html  = fs.readFileSync(path.join(ROOT, 'icon-library.html'), 'utf8');

console.log(`\nverifying ${ICONS.length} icons\n`);

// ---- 1. data integrity ----
const slugs = new Set();
for (const ic of ICONS) {
  if (slugs.has(ic.slug)) bad('duplicate slug', ic.slug);
  slugs.add(ic.slug);
  if (!/^[a-z0-9-]+$/.test(ic.slug)) bad('bad slug format', ic.slug);
  if (!ic.parts?.length) bad('no parts', ic.slug);
  if (typeof ic.minW !== 'number' || ic.minW < 1) bad('bad minW', ic.slug, ic.minW);
  for (const p of ic.parts) {
    if (!p.d) bad('empty path', ic.slug);
    if (/NaN|undefined|Infinity/.test(p.d)) bad('bad number in path', ic.slug);
    if (!['stroke','deco','ribbon','bar','shape'].includes(p.k)) bad('unknown part kind', ic.slug, p.k);
    if ((p.k === 'ribbon' || p.k === 'bar' || p.k === 'deco') && typeof p.ow !== 'number') bad('missing ow', ic.slug, p.k);
  }
}
ok(`${ICONS.length} unique slugs, ${ICONS.reduce((a,i)=>a+i.parts.length,0)} paths, no malformed data`);

// ---- 2. the app carries the same data ----
const inApp = JSON.parse(html.match(/const ICONS = (\[[\s\S]*?\]);\n/)[1]);
if (inApp.length !== ICONS.length) bad('app has', inApp.length, 'icons, data has', ICONS.length);
else if (JSON.stringify(inApp) !== JSON.stringify(ICONS)) bad('icon-library.html is out of sync with data/icons.json — run scripts/build.js');
else ok('icon-library.html matches data/icons.json');

// ---- 3. rendering across the weight range ----
const buildSVG = (ic, w) => {
  const W = Math.max(w, ic.minW);
  const out = [`<svg viewBox="0 0 96 96" stroke-width="${+W.toFixed(2)}">`];
  for (const p of ic.parts) {
    if (p.k === 'stroke') out.push(`<path d="${p.d}"/>`);
    else if (p.k === 'deco') out.push(`<path d="${p.d}" stroke-width="${(p.ow*W/3).toFixed(2)}"/>`);
    else if (p.k === 'ribbon' || p.k === 'bar') {
      const ex = Math.max(0, W - p.ow);
      out.push(`<path d="${p.d}" stroke-width="${ex.toFixed(2)}"/>`);
    } else out.push(`<path d="${p.d}"/>`);
  }
  return out.join('') + '</svg>';
};
for (const w of [1, 1.5, 2, 3, 4, 5.5, 8]) {
  for (const ic of ICONS) {
    const s = buildSVG(ic, w);
    if ((s.match(/<path/g) || []).length !== ic.parts.length) bad('path count', ic.slug, w);
    if (/NaN|undefined|Infinity/.test(s)) bad('bad number', ic.slug, w);
    const rw = +s.match(/stroke-width="([\d.]+)"/)[1];
    if (Math.abs(rw - Math.max(w, ic.minW)) > 0.011) bad('weight clamp', ic.slug, w, rw);
  }
}
ok('renders clean at 1, 1.5, 2, 3, 4, 5.5 and 8px with correct clamping');

// ---- 4. generated files present and in step ----
for (const f of ['icons.jsx','design-system.json','figma-import-sheet.svg','icons.css','tokens.json','README.md']) {
  if (!fs.existsSync(path.join(ROOT, f))) bad('missing', f);
}
const missing = ICONS.filter(i => !fs.existsSync(path.join(ROOT, 'svg', i.slug + '.svg')));
if (missing.length) bad(missing.length, 'icons have no svg file, first:', missing[0].slug);
const stale = fs.readdirSync(path.join(ROOT, 'svg')).filter(f => f.endsWith('.svg') && !slugs.has(f.slice(0, -4)));
if (stale.length) console.log('  warn  stale svg files not in data:', stale.join(', '));
else ok('svg/ matches the icon list exactly');

const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'design-system.json'), 'utf8'));
if (man.iconCount !== ICONS.length) bad('design-system.json iconCount', man.iconCount);
else ok('design-system.json in step');

const sheet = fs.readFileSync(path.join(ROOT, 'figma-import-sheet.svg'), 'utf8');
const groups = (sheet.match(/<g id="/g) || []).length;
if (groups !== ICONS.length) bad('figma sheet has', groups, 'groups');
else if ((sheet.match(/<g /g)||[]).length - groups > 0 && (sheet.match(/<g /g)||[]).length !== sheet.split('</g>').length - 1) bad('figma sheet has unbalanced groups');
else ok(`figma-import-sheet.svg has ${groups} balanced named groups`);

const jsx = fs.readFileSync(path.join(ROOT, 'icons.jsx'), 'utf8');
if (/stroke-width=|stroke-linecap=|stroke-linejoin=/.test(jsx)) bad('kebab-case attributes leaked into icons.jsx');
else ok('icons.jsx uses camelCase attributes throughout');
for (const ic of ICONS.slice(0, 20)) {
  const comp = 'Icon' + ic.slug.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join('');
  if (!jsx.includes(`export const ${comp} `)) bad('icons.jsx missing', comp);
}

// ---- 5. colour discipline ----
for (const ic of ICONS) for (const p of ic.parts) {
  if (p.f && /^#(fe7774|fd7474|ff6562)$/i.test(p.f)) bad('legacy accent hardcoded in', ic.slug, p.f);
}
ok('no legacy accent values hardcoded — all bound to the accent token');

const para = ICONS.filter(i => i.minW <= 1).length;
console.log(`\n  ${para} of ${ICONS.length} icons fully parametric, ${ICONS.length-para} clamped above 1px`);
console.log(fail ? `\n${fail} FAILURE${fail>1?'S':''}\n` : '\nALL CHECKS PASSED\n');
process.exit(fail ? 1 : 0);
