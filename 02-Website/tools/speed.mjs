// How long does a reader wait on a cheap phone? Opens the finished pages in Edge without a window, with the processor four times
// slower and the line as slow as weak 4G (1.6 Mbit/s, 150 ms). The files are sent packed, as Cloudflare sends them.
//   node tools/speed.mjs [folder]
// Every visit gets a fresh profile, so nothing is remembered. Three visits, the middle one counts. The limits are Google's
// "good" values: main content 2.5 s, movement 0.1, answer to a touch 0.2 s. Real phones and lines differ; this shows whether we got worse.
import http from 'node:http';
import { spawn } from 'node:child_process';
import { readFileSync, existsSync, statSync, mkdtempSync, readdirSync } from 'node:fs';
import { join, dirname, resolve, extname, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants } from 'node:zlib';
import { closeBrowser } from './browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  rest = (ms) =>
    new Promise((r) => {
      setTimeout(r, ms);
    }),
  mid = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(existsSync);
const TYPE = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};
export const LIMITS = { main: 2500, moves: 0.1, touch: 200, kb: 150 };

/** Sends the finished folder the way the host will: packed with brotli, files with a fingerprint for a year. Only to this computer. */
export function packedServer(dir) {
  const base = resolve(dir),
    ready = new Map();
  return http.createServer((q, r) => {
    let f = resolve(base, '.' + decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (f !== base && !f.startsWith(base + sep)) {
      r.writeHead(403);
      return r.end();
    }
    if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
    if (!existsSync(f)) {
      r.writeHead(404);
      return r.end();
    }
    const e = extname(f),
      png = e === '.png';
    if (!ready.has(f))
      ready.set(f, png ? readFileSync(f) : brotliCompressSync(readFileSync(f), { params: { [constants.BROTLI_PARAM_QUALITY]: 4 } }));
    const b = ready.get(f);
    r.writeHead(200, {
      'Content-Type': TYPE[e] || 'text/plain',
      'Content-Length': b.length,
      ...(png ? {} : { 'Content-Encoding': 'br' }),
      'Cache-Control': f.includes(sep + 'assets' + sep) ? 'public, max-age=31536000, immutable' : 'no-cache',
    });
    r.end(b);
  });
}

export async function speed({ dir = join(ROOT, 'dist'), visits = 3, browser = EDGE, pages = null } = {}) {
  if (!browser) throw new Error('Edge or Chrome was not found');
  // Of the posts the heaviest one is opened: if that is quick enough, all are.
  const size = (d) => statSync(join(dir, d.name, 'index.html')).size,
    post = readdirSync(dir, { withFileTypes: true })
      .filter(
        (d) =>
          d.isDirectory() &&
          existsSync(join(dir, d.name, 'index.html')) &&
          /data-slug="/.test(readFileSync(join(dir, d.name, 'index.html'), 'utf8')),
      )
      .sort((a, b) => size(b) - size(a))[0]?.name;
  const list =
    pages ??
    [
      ['home', '/'],
      ['All jobs', '/sabhi-bharti/'],
      ...(post ? [['heaviest post', `/${post}/`]] : []),
      ['page of a state', '/state/bihar/'],
    ].filter(([, p]) => existsSync(join(dir, p, 'index.html')));
  const srv = packedServer(dir);
  await new Promise((r) => {
    srv.listen(0, '127.0.0.1', r);
  });
  const port = srv.address().port,
    prof = mkdtempSync(join(tmpdir(), 'speed-'));
  // The hidden window must be larger than the pretended phone: whatever lies below its edge is not drawn, and then every key seems to take a second.
  const edge = spawn(
    browser,
    [
      '--headless=new',
      '--window-size=500,1000',
      '--disable-gpu',
      '--no-first-run',
      '--disable-extensions',
      '--remote-debugging-port=0',
      '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1',
      `--user-data-dir=${prof}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  try {
    const ws = await new Promise((ok, no) => {
      let t = '';
      const late = setTimeout(() => no(new Error('the browser did not open')), 20000);
      edge.stderr.on('data', (d) => {
        t += d;
        const m = /ws:\/\/[^\s]+/.exec(t);
        if (m) {
          clearTimeout(late);
          ok(m[0]);
        }
      });
    });
    const link = async (url) => {
      const c = new WebSocket(url),
        wait = new Map(),
        on = {};
      let id = 0;
      await new Promise((r) => {
        c.onopen = r;
      });
      c.onmessage = (m) => {
        const j = JSON.parse(m.data);
        if (j.id) {
          const done = wait.get(j.id);
          if (typeof done === 'function') done(j.result ?? {});
          wait.delete(j.id);
        } else {
          const hear = Object.hasOwn(on, j.method) ? on[j.method] : null;
          if (typeof hear === 'function') hear(j.params);
        }
      };
      return {
        on,
        close: () => c.close(),
        go: (method, params = {}) =>
          new Promise((r) => {
            const k = ++id;
            wait.set(k, r);
            c.send(JSON.stringify({ id: k, method, params }));
          }),
      };
    };
    const top = await link(ws);
    const phone = async () => {
      const { browserContextId } = await top.go('Target.createBrowserContext'),
        { targetId } = await top.go('Target.createTarget', { url: 'about:blank', browserContextId }),
        p = await link(`ws://${new URL(ws).host}/devtools/page/${targetId}`);
      let bytes = 0,
        n = 0;
      p.on['Network.loadingFinished'] = (x) => {
        bytes += x.encodedDataLength;
        n++;
      };
      for (const m of ['Page', 'Runtime', 'Network']) await p.go(m + '.enable');
      await p.go('Emulation.setDeviceMetricsOverride', { width: 360, height: 740, deviceScaleFactor: 2, mobile: true });
      await p.go('Emulation.setCPUThrottlingRate', { rate: 4 });
      await p.go('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 2e5, uploadThroughput: 93750 });
      await p.go('Page.addScriptToEvaluateOnNewDocument', {
        source: `window.__m = { main: 0, moves: 0, touch: 0 }; const see = (type, f, o = {}) => new PerformanceObserver((l) => l.getEntries().forEach(f)).observe({ type, buffered: true, ...o }); see('largest-contentful-paint', (x) => { __m.main = x.startTime; }); see('layout-shift', (x) => { if (!x.hadRecentInput) __m.moves += x.value; }); see('event', (x) => { __m.touch = Math.max(__m.touch, x.duration); }, { durationThreshold: 16 });`,
      });
      const js = async (x) =>
        (await p.go('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true, userGesture: true })).result?.value;
      return {
        js,
        open: (x) => p.go('Page.navigate', { url: `http://127.0.0.1:${port}${x}` }),
        seen: () => [bytes / 1024, n],
        key: async (ch) => {
          for (const type of ['keyDown', 'keyUp'])
            await p.go('Input.dispatchKeyEvent', { type, key: ch, ...(type === 'keyDown' ? { text: ch } : {}) });
        },
        tap: async (sel) => {
          const r = await js(
            `(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; e.scrollIntoView({ block: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; })()`,
          );
          if (r)
            for (const type of ['mousePressed', 'mouseReleased'])
              await p.go('Input.dispatchMouseEvent', { type, x: r[0], y: r[1], button: 'left', clickCount: 1 });
        },
        end: async () => {
          p.close();
          await top.go('Target.disposeBrowserContext', { browserContextId });
        },
      };
    };
    const rows = [];
    for (const [name, path] of list) {
      const got = [];
      for (let i = 0; i < visits; i++) {
        const t = await phone();
        await t.open(path);
        let m,
          still = 0,
          was = -1;
        for (let k = 0; k < 60 && still < 4; k++) {
          await rest(200);
          m = (await t.js('({ ...__m, done: document.readyState })')) ?? {};
          still = m.done === 'complete' && m.main > 0 && t.seen()[1] === was ? still + 1 : 0;
          was = t.seen()[1];
        }
        got.push([m.main, m.moves, ...t.seen()]);
        await t.end();
      }
      const [main, moves, kb, files] = [0, 1, 2, 3].map((k) => mid(got.map((g) => g[k])));
      rows.push({ name, path, main, moves, kb, files });
    }
    // The big list: the first search with nothing downloaded yet, then the filters.
    const work = [];
    if (existsSync(join(dir, 'sabhi-bharti', 'index.html')))
      for (let i = 0; i < visits; i++) {
        const t = await phone();
        await t.open('/sabhi-bharti/');
        await rest(1800);
        await t.tap('#q');
        await rest(500);
        await t.js(
          `__m.touch = 0; window.__done = 0; new MutationObserver(() => { if (/police/.test(document.querySelector('#on span').textContent)) __done ||= performance.now(); }).observe(document.querySelector('#on'), { subtree: true, childList: true, characterData: true, attributes: true }); 0`,
        );
        for (const ch of 'police') {
          await t.key(ch);
          await rest(110);
        }
        const last = await t.js('performance.now()');
        let d = 0;
        for (let k = 0; k < 80 && !(d = await t.js('__done')); k++) await rest(100);
        await rest(250);
        const typed = await t.js('__m.touch');
        await t.js(`document.querySelector('#on button').click(); 0`);
        await rest(400);
        await t.js('__m.touch = 0');
        for (const s of ['#lv button:nth-child(2)', '#lv button:nth-child(1)', '.strip li:nth-child(3) a', '#open']) {
          await t.tap(s);
          await rest(300);
        }
        work.push([d ? Math.max(0, d - last) : Infinity, typed, await t.js('__m.touch')]);
        await t.end();
      }
    const [answer, key, touch] = work.length ? [0, 1, 2].map((k) => mid(work.map((x) => x[k]))) : [0, 0, 0],
      bad = [
        ...rows.flatMap((r) => [
          r.main > LIMITS.main && `${r.name}: main thing seen after ${Math.round(r.main)} ms`,
          r.moves > LIMITS.moves && `${r.name}: the page moves while it opens (${r.moves.toFixed(2)})`,
          r.kb > LIMITS.kb && `${r.name}: ${Math.round(r.kb)} KB, too heavy`,
        ]),
        key > LIMITS.touch && `a letter in the search is seen after ${Math.round(key)} ms`,
        touch > LIMITS.touch && `the filter button answers after ${Math.round(touch)} ms`,
        answer > 3000 && `the answer of the first search ${answer === Infinity ? 'did not come at all' : 'came after ' + Math.round(answer) + ' ms'}`,
      ].filter(Boolean);
    return { rows, answer, key, touch, bad };
  } finally {
    srv.close();
    srv.closeAllConnections();
    await closeBrowser(edge, prof);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await speed(process.argv[2] ? { dir: process.argv[2] } : {});
  console.log('On a cheap phone and slow 4G (imitated, measured on this computer):\n');
  for (const x of r.rows)
    console.log(
      `${x.name}: main thing in ${(x.main / 1000).toFixed(1)} seconds, movement ${x.moves.toFixed(2)}, ${Math.round(x.kb)} KB, ${x.files} files`,
    );
  console.log(
    `First search in the list: answer ${(r.answer / 1000).toFixed(1)} seconds after the last letter. A letter in ${Math.round(r.key)} ms, the filter button in ${Math.round(r.touch)} ms.`,
  );
  console.log(r.bad.length ? '\nLook at these:\n' + r.bad.map((x) => '  - ' + x).join('\n') : '\nEverything is within the limits.');
  setTimeout(() => process.exit(r.bad.length ? 1 : 0), 900);
}
