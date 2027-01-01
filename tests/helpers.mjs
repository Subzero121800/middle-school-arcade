// Shared test helpers: a tiny static file server and a headless browser.
// The arcade has no build step, so the tests serve the repository folder as it is.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GAMES = fs.readdirSync(path.join(ROOT, 'games')).filter(d => fs.existsSync(path.join(ROOT, 'games', d, 'index.html'))).sort();

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.json': 'application/json' };

export function serve() {
  const server = http.createServer((req, res) => {
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (rel.endsWith('/')) rel += 'index.html';
    const file = path.join(ROOT, rel);
    if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({ server, url: 'http://127.0.0.1:' + server.address().port })));
}

// Uses the Chrome that is already installed. Set ARCADE_BROWSER to another channel
// ("msedge", "chromium") or ARCADE_BROWSER_PATH to a browser binary to change that.
export async function launch() {
  const opts = { headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] };
  if (process.env.ARCADE_BROWSER_PATH) opts.executablePath = process.env.ARCADE_BROWSER_PATH;
  else opts.channel = process.env.ARCADE_BROWSER || 'chrome';
  return chromium.launch(opts);
}

// Opens a page and records everything that counts as a failure: uncaught errors,
// console errors, and requests that leave the local test server.
export async function openPage(browser, base, rel, { allowHosts = [] } = {}) {
  const context = await browser.newContext({ viewport: { width: 900, height: 700 } });
  const page = await context.newPage();
  const problems = [];
  page.on('pageerror', e => problems.push('uncaught error: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') problems.push('console error: ' + m.text()); });
  page.on('requestfailed', r => { if (r.url().startsWith(base)) problems.push('request failed: ' + r.url()); });
  await context.route('**/*', route => {
    const u = new URL(route.request().url());
    if (route.request().url().startsWith(base) || u.protocol === 'data:' || u.protocol === 'about:' || u.protocol === 'blob:') return route.continue();
    // Allowed hosts get an empty answer, so the tests themselves never touch the network.
    if (allowHosts.includes(u.hostname)) return route.fulfill({ status: 200, contentType: 'text/css', body: '' });
    problems.push('network call to ' + u.hostname);
    return route.abort();
  });
  await page.goto(base + rel, { waitUntil: 'load' });
  return { page, context, problems };
}

// True when the WebGL canvas has drawn something other than one flat colour.
export async function canvasHasPicture(page) {
  const png = await page.locator('canvas').first().screenshot();
  return page.evaluate(async b64 => {
    const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode();
    const c = document.createElement('canvas'); c.width = 64; c.height = 64;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, 64, 64);
    const d = g.getImageData(0, 0, 64, 64).data, seen = new Set();
    for (let i = 0; i < d.length; i += 4) seen.add((d[i] >> 4) + ',' + (d[i + 1] >> 4) + ',' + (d[i + 2] >> 4));
    return seen.size;
  }, png.toString('base64')).then(n => n >= 4);
}

// Runs fn(state) in the page on every animation frame until it returns a value, or the time runs out.
export function until(page, fn, arg, ms = 15000) {
  return page.evaluate(([src, a, limit]) => new Promise((resolve, reject) => {
    const f = new Function('return (' + src + ')')(), t0 = performance.now();
    const tick = () => {
      let v; try { v = f(a); } catch (e) { return reject(e); }
      if (v !== undefined && v !== false && v !== null) return resolve(v);
      if (performance.now() - t0 > limit) return reject(new Error('timed out after ' + limit + ' ms: ' + src.slice(0, 120)));
      requestAnimationFrame(tick);
    };
    tick();
  }), [fn.toString(), arg, ms]);
}

// Press and release a key inside the page, the way the games read it (by event.code).
export const KEY = `(code => { window.dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code, bubbles: true })); })`;
