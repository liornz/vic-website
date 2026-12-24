#!/usr/bin/env node
// End-to-end PWA check against a production build, in headless Chrome.
//
//   pnpm build && node scripts/check-pwa.mjs
//
// Starts `next start`, checks registration + caches while online, then stops the
// server (real offline, unlike DevTools emulation, which the SW ignores) and checks
// cached pages, images, video, client-side navigation and the offline fallback.
// Env: PORT (default 3457), CHROME_PATH.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = Number(process.env.PORT ?? 3457);
const BASE = `http://localhost:${PORT}`;
const CDP_PORT = 9335;
const CHROME =
  process.env.CHROME_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => {
  results.push({ name, ok });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`);
};

async function waitFor(fn, timeoutMs = 15000, stepMs = 250) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    try {
      const v = await fn();
      if (v) return v;
    } catch {}
    await sleep(stepMs);
  }
  return null;
}

function startServer() {
  const server = spawn('pnpm', ['exec', 'next', 'start', '-p', String(PORT)], {
    stdio: 'ignore',
    detached: true,
  });
  return server;
}
const stopServer = (server) => {
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {}
};

async function connect() {
  const tabs = await waitFor(async () => (await fetch(`http://127.0.0.1:${CDP_PORT}/json`)).json());
  const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((r) => {
      const i = ++id;
      pending.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  const evaluate = async (expression) =>
    (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result?.result
      ?.value;
  const goto = async (path, waitMs = 2500) => {
    await send('Page.navigate', { url: BASE + path });
    await sleep(waitMs);
  };
  await send('Page.enable');
  return { send, evaluate, goto, close: () => ws.close() };
}

const bodyText = `document.body?.innerText ?? ''`;
// Images in the first viewport that finished loading with real pixels.
const visibleImages = `(() => {
  const imgs = [...document.images].filter(i => { const r = i.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight; });
  return { total: imgs.length, loaded: imgs.filter(i => i.complete && i.naturalWidth > 0).length };
})()`;
// Plays the video and reports whether it actually advanced.
const videoPlays = `(async () => {
  const v = document.querySelector('video');
  if (!v) return { found: false };
  v.muted = true;
  // play() never settles if the media can't load (e.g. offline and not cached).
  await Promise.race([v.play().catch(() => {}), new Promise(r => setTimeout(r, 3000))]);
  const t0 = v.currentTime;
  await new Promise(r => setTimeout(r, 2500));
  return { found: true, readyState: v.readyState, advanced: v.currentTime > t0, error: v.error?.code ?? null };
})()`;

async function main() {
  const profile = mkdtempSync(join(tmpdir(), 'check-pwa-'));
  const chrome = spawn(
    CHROME,
    ['--headless=new', `--remote-debugging-port=${CDP_PORT}`, `--user-data-dir=${profile}`, '--no-first-run', '--autoplay-policy=no-user-gesture-required', 'about:blank'],
    { stdio: 'ignore' },
  );
  let server = startServer();
  try {
    const up = await waitFor(async () => (await fetch(`${BASE}/en`)).ok, 30000);
    if (!up) throw new Error(`server did not start on ${BASE}`);
    const page = await connect();

    // ---- Online ----
    await page.goto('/en', 1000);
    const reg = await waitFor(
      () => page.evaluate(`navigator.serviceWorker.getRegistration().then(r => r?.active?.state === 'activated')`),
    );
    check('SW registers and activates', !!reg);

    await page.goto('/en');
    check('page controlled by SW after reload', await page.evaluate(`!!navigator.serviceWorker.controller`));

    const precached = await page.evaluate(`(async () => {
      const k = (await caches.keys()).find(k => k.includes('precache'));
      return k ? (await (await caches.open(k)).keys()).map(r => new URL(r.url).pathname) : [];
    })()`);
    check('precache has offline pages', precached.includes('/en/offline') && precached.includes('/es/offline'), `${precached.length} entries`);

    // Visit pages so they land in the runtime caches.
    const online = await page.evaluate(videoPlays);
    check('home video plays online', online.found && online.advanced, JSON.stringify(online));
    for (const p of ['/en/works', '/en/works/sculptures', '/en/press', '/es']) await page.goto(p);
    await page.goto('/en');
    await sleep(2000);
    const keys = await page.evaluate(`caches.keys()`);
    check('runtime caches populated', ['pages', 'others', 'static-image-assets'].every((k) => keys.includes(k)), keys.join(', '));
    // RSC prefetches overflow `others`; expiry must actually remove them (Vary headers).
    const othersCount = await waitFor(
      () => page.evaluate(`caches.open('others').then(c => c.keys()).then(k => k.length <= 32 && k.length)`),
      10000,
    );
    check('others cache trimmed to maxEntries (32)', !!othersCount, `${othersCount || 'over limit'}`);

    // ---- Offline (server stopped) ----
    stopServer(server);
    server = null;
    await waitFor(async () => {
      try {
        await fetch(`${BASE}/en`);
        return false;
      } catch {
        return true;
      }
    });

    await page.goto('/en');
    check('offline: visited /en loads', /about me/i.test(await page.evaluate(bodyText)));
    const offlineVideo = await page.evaluate(videoPlays);
    check('offline: home video plays', offlineVideo.found && offlineVideo.advanced, JSON.stringify(offlineVideo));

    await page.goto('/en/works/sculptures');
    const imgs = await page.evaluate(visibleImages);
    check('offline: visited category shows images', imgs.total > 0 && imgs.loaded === imgs.total, `${imgs.loaded}/${imgs.total}`);

    // Client-side navigation (RSC fetch) to a visited page via the navbar.
    await page.goto('/en');
    await page.evaluate(`[...document.querySelectorAll('a')].find(a => a.textContent.trim() === 'Press')?.click()`);
    await sleep(2500);
    const nav = await page.evaluate(`({ path: location.pathname, text: document.body.innerText.slice(0, 2000) })`);
    check('offline: client-side nav to visited /en/press', nav.path === '/en/press' && !nav.text.includes('We are very sorry'), nav.path);

    await page.goto('/en/never-visited');
    check('offline: unvisited /en/* shows en offline page', (await page.evaluate(bodyText)).includes('We are very sorry'));
    await page.goto('/es/nunca-visitada');
    check('offline: unvisited /es/* shows es offline page', (await page.evaluate(bodyText)).includes('Lo sentimos mucho'));

    page.close();
  } finally {
    if (server) stopServer(server);
    chrome.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true });
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
