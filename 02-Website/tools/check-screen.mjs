// Opens the finished pages in Edge without a window, on a phone and on a computer screen, and touches every link and button:
// is anything lying on top of it, is it big enough for a thumb, does the page move sideways, does a script complain?
//   node tools/check-screen.mjs [folder] [page ...]      for example: node tools/check-screen.mjs dist result/ state/bihar/
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs';
import { join, dirname, resolve, relative } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { previewServer } from '../preview.mjs';
import { closeBrowser } from './browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(existsSync);
/** Runs inside the page. */
const look = async () => {
  const bad = [],
    seen = (e) => e.checkVisibility({ visibilityProperty: true }) && !(e.closest('details:not([open])') && e.tagName !== 'SUMMARY'),
    name = (e) => (e.textContent || e.getAttribute('aria-label') || e.name || '').replace(/\s+/g, ' ').trim().slice(0, 40);
  let n = 0;
  // Long lists repeat the same row: after the first 60 things, a sample of the rest is enough.
  const all = [...document.querySelectorAll('a[href],button,input,select,summary')],
    step = Math.max(1, Math.ceil((all.length - 120) / 60)),
    end = performance.now() + 5000;
  for (const e of all.filter((_, i) => i < 60 || i >= all.length - 60 || i % step === 0)) {
    if (performance.now() > end) break;
    if (!seen(e) || e.classList.contains('skip') || e.disabled) continue;
    e.scrollIntoView({ block: 'center', inline: 'center', behavior: 'instant' });
    const box = e.closest('h3')?.getBoundingClientRect(); // lines of a long title that are cut off are not on the screen
    const b = [...e.getClientRects()]
      .filter((r) => !box || r.y + r.height / 2 < box.bottom)
      .sort((x, y) => y.width * y.height - x.width * x.height)[0];
    if (!b || b.width < 2 || b.height < 2) continue;
    const x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    if (y < 0 || y > innerHeight || x < 0 || x > innerWidth) {
      bad.push(`not seen: ${name(e)}`);
      continue;
    }
    n++;
    const hit = document.elementFromPoint(x, y),
      label = e.closest('label');
    if (
      !(hit && (hit === e || e.contains(hit) || hit.closest('a,button,summary,select') === e || (label && hit.closest('label') === label)))
    )
      bad.push(`something else is on top of it: ${name(e)} (on top: ${hit ? name(hit.closest('a,button') || hit) : 'nothing'})`);
    else if (
      innerWidth < 500 &&
      !e.closest('p,li,article,details,.foot') &&
      Math.max(b.height, label?.getBoundingClientRect().height || 0) < 40
    )
      bad.push(`small button (${Math.round(b.height)}): ${name(e)}`);
  }
  scrollTo(0, 0);
  // a part drawn only near the screen hides what sticks out of it; for the measuring it is plain again
  const parts = document.querySelectorAll('.post>section');
  for (const x of parts) x.style.contentVisibility = 'visible';
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) bad.push('the page moves sideways');
  for (const x of parts) x.style.contentVisibility = '';
  return { n, bad, at: location.href };
};
/** Where a part stands after the page has come to rest; -1 when it is not there. "At the very end of the page" counts as right, because nothing can go further up. */
const settled = async (id) => {
  let was = -1;
  for (let i = 0, same = 0; i < 60 && same < 3; i++) {
    await new Promise((r) => {
      setTimeout(r, 50);
    });
    same = document.readyState === 'complete' && scrollY === was ? same + 1 : 0;
    was = scrollY;
  }
  const el = document.getElementById(id);
  if (!el) return -1;
  const top = Math.round(el.getBoundingClientRect().top);
  return scrollY + innerHeight >= document.documentElement.scrollHeight - 2 ? Math.min(top, 200) : top;
};
const walk = (d) =>
  readdirSync(d, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? walk(join(d, e.name)) : e.name === 'index.html' ? [join(d, e.name)] : [],
  );

export async function checkScreen({
  dir = join(ROOT, 'dist'),
  pages = null,
  port = 5700 + (process.pid % 900),
  sizes = [
    [360, 740],
    [768, 1024],
    [1280, 900],
  ],
  browser = EDGE,
} = {}) {
  if (!browser) throw new Error('Edge or Chrome was not found');
  const all =
      pages ??
      walk(resolve(dir))
        .map((f) => '/' + relative(resolve(dir), dirname(f)).replaceAll('\\', '/'))
        .map((p) => (p === '/' ? p : p + '/'))
        .sort(),
    site = previewServer({ dir, port }),
    prof = mkdtempSync(join(tmpdir(), 'screen-'));
  const edge = spawn(
    browser,
    [
      '--headless=new',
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
    const list = await (await fetch(`http://${new URL(ws).host}/json`)).json(),
      c = new WebSocket(list.find((x) => x.type === 'page').webSocketDebuggerUrl);
    await new Promise((r) => {
      c.onopen = r;
    });
    let id = 0;
    const wait = new Map(),
      on = {};
    let said = [];
    c.onmessage = (m) => {
      const j = JSON.parse(m.data);
      if (j.id) {
        const done = wait.get(j.id);
        if (typeof done === 'function') done(j);
        wait.delete(j.id);
      } else {
        if (j.method === 'Runtime.exceptionThrown')
          said.push(j.params.exceptionDetails.exception?.description?.split('\n')[0] || j.params.exceptionDetails.text);
        if (j.method === 'Log.entryAdded' && j.params.entry.level === 'error') said.push(j.params.entry.text);
        const hear = Object.hasOwn(on, j.method) ? on[j.method] : null;
        if (typeof hear === 'function') hear(j.params);
      }
    };
    const go = (method, params = {}) =>
      new Promise((r) => {
        const k = ++id;
        wait.set(k, r);
        c.send(JSON.stringify({ id: k, method, params }));
      });
    for (const m of ['Page', 'Runtime', 'Log', 'Network']) await go(m + '.enable');
    await go('Network.setCacheDisabled', { cacheDisabled: false });
    const out = [];
    let n = 0;
    for (const [w, h] of sizes) {
      await go('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
      for (const p of all) {
        said = [];
        const loaded = new Promise((r) => {
          on['Page.loadEventFired'] = r;
        });
        await go('Page.navigate', { url: `http://127.0.0.1:${port}${p}` });
        await Promise.race([
          loaded,
          new Promise((r) => {
            setTimeout(r, 8000);
          }),
        ]);
        await new Promise((r) => {
          setTimeout(r, /\?/.test(p) ? 500 : 60);
        });
        const r = await Promise.race([
            go('Runtime.evaluate', { expression: `(${look})()`, awaitPromise: true, returnByValue: true }),
            new Promise((x) => {
              setTimeout(() => x({ late: true }), 9000);
            }),
          ]),
          v = r.result?.result?.value;
        n += v?.n || 0;
        if (v && !v.at.startsWith(`http://127.0.0.1:${port}/`)) v.bad.push('the page did not open');
        const bad = [...(v?.bad ?? ['the check did not run: ' + JSON.stringify(r).slice(0, 200)]), ...said.map((x) => 'error message: ' + x)];
        if (bad.length) out.push({ page: p, width: w, bad });
      }
    }
    // An address with # has to open at its part. Parts of a long post are drawn only near the screen, so a browser could guess their height wrong: the five heaviest posts are opened that way, and in the heaviest one the entries of the small menu are tapped.
    const file = (p) => join(resolve(dir), p.replace(/[?#].*$/, ''), 'index.html'),
      long = all
        .filter((p) => existsSync(file(p)))
        .map((p) => [p, readFileSync(file(p), 'utf8')])
        .filter(([, h]) => h.includes('id="h-links"'))
        .sort((x, y) => y[1].length - x[1].length)
        .slice(0, 5);
    await go('Emulation.setDeviceMetricsOverride', { width: 390, height: 800, deviceScaleFactor: 1, mobile: true });
    for (const [p, h] of long)
      for (const id of ['h-links', 'h-en', 'h-faq'].filter((x) => h.includes(`id="${x}"`))) {
        await go('Page.navigate', { url: 'about:blank' });
        await go('Page.navigate', { url: `http://127.0.0.1:${port}${p.replace(/[?#].*$/, '')}#${id}` });
        const land = async (first = '') =>
            (await go('Runtime.evaluate', { expression: `(async () => { ${first} return (${settled})('${id}'); })()`, awaitPromise: true, returnByValue: true })).result?.result?.value,
          right = (top) => top >= 0 && top < 260,
          opened = await land(),
          tapped = p !== long[0][0] ? 0 : await land(`history.replaceState(null, '', location.pathname); scrollTo({ top: 0, behavior: 'instant' }); await new Promise((r) => { setTimeout(r, 100); }); document.querySelector('.toc a[href="#${id}"]')?.click();`);
        n++;
        if (!right(opened)) out.push({ page: p, width: 390, bad: [`the address with #${id} opens at the wrong place (${opened}px)`] });
        if (h.includes(`href="#${id}"`) && !right(tapped)) out.push({ page: p, width: 390, bad: [`#${id} in the menu leads to the wrong place (${tapped}px)`] });
      }
    c.close();
    return { pages: all.length, touched: n, out };
  } finally {
    site.close();
    site.closeAllConnections?.();
    await closeBrowser(edge, prof);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [dir, ...pages] = process.argv.slice(2),
    r = await checkScreen({ ...(dir ? { dir } : {}), pages: pages.length ? pages.map((p) => '/' + p.replace(/^\/+/, '')) : null });
  console.log(`${r.pages} pages, ${r.touched} links and buttons looked at (mobile, tablet and computer).`);
  for (const x of r.out)
    console.log(
      `\n${x.page} (${x.width}):\n${[...new Set(x.bad)]
        .slice(0, 8)
        .map((b) => '  - ' + b)
        .join('\n')}`,
    );
  if (!r.out.length) console.log('Everything is fine.');
  setTimeout(() => process.exit(r.out.length ? 1 : 0), 1700);
}
