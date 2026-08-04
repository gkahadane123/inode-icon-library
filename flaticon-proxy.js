#!/usr/bin/env node
/**
 * Flaticon proxy for the icon library — optional.
 *
 * WHY THIS EXISTS
 * The Flaticon API is server-to-server: it sends no CORS headers and requires a
 * private API key. A page opened from disk therefore cannot call it directly, and
 * putting your key in the HTML would expose it. This tiny proxy holds the key in
 * an environment variable, adds CORS headers, and exchanges your key for the
 * 24-hour bearer token the API expects.
 *
 * Iconify needs none of this — it works in the browser with no key and no proxy.
 * Start this only when you want Flaticon results.
 *
 * USAGE
 *   export FLATICON_API_KEY=your_private_key_here
 *   node flaticon-proxy.js
 *   # then open icon-library.html and set the proxy URL to http://localhost:8787
 *
 * Get a key by requesting one at https://api.flaticon.com (Flaticon's docs say to
 * contact info@flaticon.com). Note their API is a premium product.
 *
 * LICENSING — READ THIS
 * Flaticon content carries licence obligations. Free-tier icons require
 * attribution wherever they appear. Importing them into a company design system
 * means every product that ships them inherits that obligation. Check your plan
 * before you rely on anything imported through this proxy.
 *
 * No dependencies. Node 18+ (uses global fetch).
 */

const http = require('http');

const PORT = process.env.PORT || 8787;
const API_KEY = process.env.FLATICON_API_KEY;
const BASE = 'https://api.flaticon.com/v3';

if (!API_KEY) {
  console.error('\n  FLATICON_API_KEY is not set.\n');
  console.error('    export FLATICON_API_KEY=your_key_here');
  console.error('    node flaticon-proxy.js\n');
  process.exit(1);
}

// ---- token cache. Flaticon tokens last 24h; refresh at 23h. ----
let token = null;
let tokenExpires = 0;

async function getToken() {
  if (token && Date.now() < tokenExpires) return token;
  const body = new FormData();
  body.append('apikey', API_KEY);
  const r = await fetch(`${BASE}/app/authentication`, { method: 'POST', body });
  if (!r.ok) throw new Error(`auth failed: ${r.status} ${await r.text()}`);
  const j = await r.json();
  if (!j.token) throw new Error('auth response had no token');
  token = j.token;
  tokenExpires = Date.now() + 23 * 3600 * 1000;
  console.log('[auth] token acquired, valid ~23h');
  return token;
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  // Flaticon's docs require that SVG results are not cached beyond 15 minutes.
  res.setHeader('Cache-Control', 'no-store');
}

function send(res, code, obj, type = 'application/json') {
  cors(res);
  res.writeHead(code, { 'Content-Type': type });
  res.end(typeof obj === 'string' ? obj : JSON.stringify(obj));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { cors(res); res.writeHead(204); return res.end(); }

  let url;
  try { url = new URL(req.url, `http://localhost:${PORT}`); }
  catch { return send(res, 400, { error: 'bad url' }); }

  // health must not require auth, so it can be used to test connectivity
  if (url.pathname === '/health') return send(res, 200, { ok: true, tokenCached: !!token, keySet: !!API_KEY });

  try {
    const t = await getToken();
    const auth = { Authorization: `Bearer ${t}` };

    // ---- search ----
    if (url.pathname === '/flaticon/search') {
      const q = url.searchParams.get('q');
      if (!q) return send(res, 400, { error: 'q is required' });
      const qs = new URLSearchParams({ q, limit: url.searchParams.get('limit') || '40' });
      // Default to outline + black: the only Flaticon styles that conform to a
      // 3px line house style. Filled or multicolour icons cannot be converted.
      qs.set('styleShape', url.searchParams.get('shape') || 'outline');
      const colour = url.searchParams.get('color') || 'black';
      if (colour !== 'any') qs.set('styleColor', colour);
      const page = url.searchParams.get('page'); if (page) qs.set('page', page);

      const order = url.searchParams.get('orderBy') || 'priority';
      const r = await fetch(`${BASE}/search/icons/${order}?${qs}`, { headers: auth });
      const text = await r.text();
      if (!r.ok) return send(res, r.status, { error: 'flaticon search failed', status: r.status, body: text.slice(0, 400) });
      return send(res, 200, text);
    }

    // ---- download one icon as SVG ----
    if (url.pathname === '/flaticon/svg') {
      const id = url.searchParams.get('id');
      if (!id) return send(res, 400, { error: 'id is required' });
      // The docs describe `format` for this endpoint; try query first, then the
      // path-style variant, since the spec is ambiguous about which it wants.
      const attempts = [
        `${BASE}/item/icon/download/${id}?format=svg`,
        `${BASE}/item/icon/download/${id}/svg`,
      ];
      let last = '';
      for (const u of attempts) {
        const r = await fetch(u, { headers: auth });
        const body = await r.text();
        if (r.ok && body.includes('<svg')) return send(res, 200, body, 'image/svg+xml');
        last = `${r.status} ${body.slice(0, 200)}`;
      }
      return send(res, 502, { error: 'could not fetch svg', detail: last });
    }

    // ---- fetch an arbitrary SVG url (convenience; same-origin CORS bypass) ----
    if (url.pathname === '/fetch') {
      const target = url.searchParams.get('url');
      if (!target) return send(res, 400, { error: 'url is required' });
      let u;
      try { u = new URL(target); } catch { return send(res, 400, { error: 'bad target url' }); }
      if (!['http:', 'https:'].includes(u.protocol)) return send(res, 400, { error: 'only http(s)' });
      const r = await fetch(u, { headers: { 'User-Agent': 'icon-library-import/1.0' } });
      const body = await r.text();
      if (!r.ok) return send(res, r.status, { error: 'fetch failed', status: r.status });
      return send(res, 200, body, r.headers.get('content-type') || 'text/plain');
    }

    return send(res, 404, { error: 'unknown route', routes: ['/flaticon/search', '/flaticon/svg', '/fetch', '/health'] });
  } catch (e) {
    return send(res, 500, { error: String(e.message || e) });
  }
});

server.listen(PORT, () => {
  console.log(`\n  Flaticon proxy listening on http://localhost:${PORT}`);
  console.log('  Set this as the proxy URL in the icon library import panel.');
  console.log('  Routes: /flaticon/search  /flaticon/svg  /fetch  /health\n');
});
