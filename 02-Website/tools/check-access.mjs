// Can everybody use the finished pages? Opens them in Edge without a window and measures: small and very wide screens, letters
// twice as big, the keyboard (is the reached thing visible?), names of controls, order of headings, contrast in light and dark.
//   node tools/check-access.mjs [folder] [--shots folder] [page/ ...]
// It finds what a program can find. Listening with a real screen reader stays a job for a person.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { previewServer } from '../preview.mjs';
import { closeBrowser } from './browser.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(existsSync);
const PAGES = [
  '/',
  '/sabhi-bharti/',
  '/bpsc-aedo-bharti-2026/',
  '/ssc-je-2026-paper-1-answer-key/',
  '/result/',
  '/exam-calendar/',
  '/yogyata/graduate/',
  '/mere-liye/',
  '/search/?q=police',
  '/tools/photo-resize/',
  '/asli-site/',
  '/privacy-policy/',
  '/404.html',
];
const VIEWS = [
  { name: '320', w: 320, h: 640 },
  { name: '375', w: 375, h: 812, deep: true },
  { name: '375-bade-akshar', w: 375, h: 812, font: 32 },
  { name: '390-larger', w: 390, h: 844, font: 24 },
  { name: 'aada-phone', w: 812, h: 375 },
  { name: '768', w: 768, h: 1024 },
  { name: '960', w: 960, h: 800 },
  { name: '1280-bade-akshar', w: 1280, h: 900, font: 32 },
  { name: '1920', w: 1920, h: 1080 },
  { name: '375-gahra', w: 375, h: 812, dark: true, deep: true },
];

/** Every page of the site is opened once in these, only to see whether it moves sideways: what stands in a list changes daily, and a long date in it can push a page nobody has on a list. */
const EVERY = [
  { name: 'every page, 320', w: 320, h: 640 },
  { name: 'every page, 360', w: 360, h: 740 },
  { name: 'every page, 390-larger', w: 390, h: 844, font: 24 },
];

/** Runs inside the page. What is folded away is opened for the measuring: a reader opens it too. */
export const wide = () => {
  const d = document.documentElement,
    shut = [...document.querySelectorAll('details:not([open])')],
    // The parts of a post are drawn only near the screen (content-visibility), and such a part hides what sticks out of it: for the measuring they are plain again.
    parts = document.querySelectorAll('.post>section'),
    fold = (open) => {
      for (const x of shut) x.open = open;
      for (const x of parts) x.style.contentVisibility = open ? 'visible' : '';
    };
  fold(true);
  if (d.scrollWidth <= d.clientWidth) {
    fold(false);
    return [];
  }
  // Named are the culprits: not what its own box cuts off, and the fixed bars last, for they only grow with a page that is too wide.
  const edge = d.clientWidth + 1,
    cut = (e) => {
      for (let p = e.parentElement; p && p !== document.body; p = p.parentElement)
        if (getComputedStyle(p).overflowX !== 'visible' && p.getBoundingClientRect().right <= edge) return true;
      return false;
    },
    bar = (e) => !!e.closest('.tabs,.dock,.act'),
    out = [...document.querySelectorAll('body *')]
      .filter((e) => e.getBoundingClientRect().right > edge && !e.closest('.vh') && !cut(e))
      .sort((a, b) => bar(a) - bar(b))
      .slice(0, 3)
      .map((e) => `${e.tagName.toLowerCase()}.${e.getAttribute('class') || ''} "${e.textContent.trim().slice(0, 24)}"`);
  const px = d.scrollWidth - d.clientWidth;
  fold(false);
  return [`the page moves sideways by ${px}px (${out.join(', ')})`];
};
/** A name squeezed to nothing makes no page wider, so the check above does not see it. */
const squeezed = () => {
  const n = [...document.querySelectorAll('.rows h3,.news h3,.act .btn')].filter(
    (e) => e.checkVisibility() && (e.getBoundingClientRect().width < 80 || e.scrollWidth > e.clientWidth + 1),
  );
  return n.length ? [`${n.length} names or buttons are squeezed and cannot be read, such as "${n[0].textContent.trim().slice(0, 40)}"`] : [];
};
export const deep = async () => {
  const bad = [],
    shown = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !e.closest('.vh,.skip');
  let last = 0;
  for (const h of document.querySelectorAll('h1,h2,h3,h4')) {
    const n = +h.tagName[1];
    if (n > last + 1) bad.push(`heading h${last} is followed directly by h${n}: ${h.textContent.slice(0, 30)}`);
    last = n;
  }
  for (const e of document.querySelectorAll('a[href],button,input,select')) {
    const name = e.getAttribute('aria-label') || e.labels?.[0]?.textContent || e.textContent;
    if (shown(e) && !name.trim()) bad.push(`button or box without a name: ${e.outerHTML.slice(0, 80)}`);
  }
  const lum = (c) => {
      const [r, g, b] = c.map((v) => {
        v /= 255;
        return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    },
    rgb = (s) => (/[\d.]+/.test(s) ? s.match(/[\d.]+/g).map(Number) : [0, 0, 0, 0]),
    over = (a, b) => {
      const k = a[3] ?? 1;
      return [0, 1, 2].map((i) => a[i] * k + b[i] * (1 - k));
    };
  const ground = (e) => {
    const s = [],
      at = e.getBoundingClientRect(),
      y = at.y + at.height / 2;
    for (let n = e; n; n = n.parentElement) {
      const box = n.getBoundingClientRect();
      if (n !== document.body && n !== document.documentElement && (y < box.top || y > box.bottom)) continue;
      /* a label that stands above its bar is not on the bar */ const c = rgb(getComputedStyle(n).backgroundColor);
      if ((c[3] ?? 1) > 0) {
        s.push(c);
        if ((c[3] ?? 1) === 1) break;
      }
    }
    return s.reverse().reduce((b, a) => over(a, b), [255, 255, 255]);
  };
  const seen = new Set(),
    walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const e = walk.currentNode.parentElement;
    if (!walk.currentNode.data.trim() || !shown(e) || e.closest('[disabled],svg,script,noscript')) continue;
    const st = getComputedStyle(e),
      px = parseFloat(st.fontSize),
      big = px >= 24 || (px >= 18.66 && +st.fontWeight >= 700),
      bg = ground(e),
      fg = over(rgb(st.color), bg),
      a = lum(fg),
      b = lum(bg),
      r = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05),
      k = `${fg.map(Math.round)}|${bg.map(Math.round)}|${big}`;
    if (r < (big ? 3 : 4.5) && !seen.has(k)) {
      seen.add(k);
      bad.push(
        `colour contrast ${r.toFixed(2)}:1, "${walk.currentNode.data.trim().slice(0, 25)}" (${fg.map(Math.round)} / ${bg.map(Math.round)})`,
      );
    }
  }
  return bad;
};
/** The browser's own error page and the page for "not found" can be measured too, and would pass: so first ask what is open. */
export const opened = () => ({ at: location.href, status: performance.getEntriesByType('navigation')[0]?.responseStatus });
export const reached = () => {
  const e = document.activeElement;
  if (!e || e === document.body) return { end: true };
  const r = e.getBoundingClientRect(),
    cs = getComputedStyle(e);
  const id = (e.textContent || e.id || e.name || e.tagName).trim().slice(0, 30),
    x = Math.min(innerWidth - 2, Math.max(1, r.x + Math.min(r.width / 2, 60))),
    // a table longer than the screen is looked at in the middle of what can be seen of it
    y = r.height > innerHeight ? (Math.max(r.top, 0) + Math.min(r.bottom, innerHeight)) / 2 : r.y + r.height / 2;
  if (e.type === 'radio' || e.type === 'checkbox' || e.classList.contains('skip')) return { id };
  const hit = y > 0 && y < innerHeight && document.elementFromPoint(x, y);
  return {
    id,
    hidden:
      !hit || !(e === hit || e.contains(hit) || hit.contains(e) || hit.closest('a,button') === e || (e.closest('li') && hit.closest('li') === e.closest('li'))),
    plain: cs.outlineStyle === 'none' && !e.closest('.rows h3,.ask'),
  };
};

export async function checkAccess({
  dir = join(ROOT, 'dist'),
  pages = PAGES,
  shots = '',
  port = 4720 + (process.pid % 900),
  browser = EDGE,
  keys = 45,
  views = VIEWS,
  every = pages === PAGES,
} = {}) {
  if (!browser) throw new Error('Edge or Chrome was not found');
  const site = previewServer({ dir, port }),
    prof = mkdtempSync(join(tmpdir(), 'access-'));
  if (shots) mkdirSync(shots, { recursive: true });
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
    const c = new WebSocket(
      (await (await fetch(`http://${new URL(ws).host}/json`)).json()).find((x) => x.type === 'page').webSocketDebuggerUrl,
    );
    await new Promise((r) => {
      c.onopen = r;
    });
    let id = 0,
      loaded = () => {};
    const wait = new Map();
    c.onmessage = (m) => {
      const j = JSON.parse(m.data);
      if (j.id) {
        const done = wait.get(j.id);
        if (typeof done === 'function') done(j);
        wait.delete(j.id);
      } else if (j.method === 'Page.loadEventFired') loaded();
    };
    const go = (method, params = {}) =>
        new Promise((r) => {
          const k = ++id;
          wait.set(k, r);
          c.send(JSON.stringify({ id: k, method, params }));
        }),
      run = async (f) =>
        (await go('Runtime.evaluate', { expression: `(${f})()`, awaitPromise: true, returnByValue: true })).result?.result?.value;
    await go('Page.enable');
    const screen = async (v) => {
      await go('Emulation.setDeviceMetricsOverride', { width: v.w, height: v.h, deviceScaleFactor: 1, mobile: v.w < 900 });
      await go('Page.setFontSizes', { fontSizes: { standard: v.font || 16, fixed: 13 } });
      await go('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-color-scheme', value: v.dark ? 'dark' : 'light' },
          { name: 'prefers-reduced-motion', value: 'reduce' },
        ],
      });
    };
    const visit = async (p) => {
      const ready = new Promise((r) => {
        loaded = r;
        setTimeout(r, 8000);
      });
      await go('Page.navigate', { url: `http://127.0.0.1:${port}${p}` });
      await ready;
      await new Promise((r) => {
        setTimeout(r, p.includes('?') ? 500 : 80);
      });
    };
    const out = [];
    let looked = 0;
    for (const v of views) {
      await screen(v);
      for (const p of pages) {
        await visit(p);
        const want = new URL(p, `http://127.0.0.1:${port}`),
          is = await run(opened),
          at = is && new URL(is.at),
          slash = (u) => u.origin + u.pathname.replace(/\/$/, '');
        if (!at || slash(at) !== slash(want) || is.status !== 200) {
          out.push({ page: p, view: v.name, bad: ['the page did not open' + (is?.status ? ` (${is.status})` : '')] });
          continue;
        }
        const bad = [...((await run(wide)) ?? ['the check did not run']), ...((await run(squeezed)) ?? ['the check did not run'])];
        if (v.deep) bad.push(...((await run(deep)) ?? ['the check did not run']));
        looked++;
        if (shots) {
          const s = await go('Page.captureScreenshot', { format: 'jpeg', quality: 60 });
          writeFileSync(
            join(shots, `${p.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'home'}.${v.name}.jpg`),
            Buffer.from(s.result.data, 'base64'),
          );
        }
        if (v.deep && !v.dark)
          for (let i = 0; i < keys; i++) {
            for (const type of ['keyDown', 'keyUp'])
              await go('Input.dispatchKeyEvent', { type, key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
            await run(
              () =>
                new Promise((r) => {
                  requestAnimationFrame(() => requestAnimationFrame(r));
                }),
            );
            let r = await run(reached);
            if (r?.hidden) {
              await new Promise((x) => {
                setTimeout(x, 400);
              });
              r = await run(reached);
            }
            if (!r || r.end) break;
            if (r.hidden) bad.push(`the keyboard reached this, but it is not seen: ${r.id}`);
            if (r.plain) bad.push(`the ring of the keyboard is not seen: ${r.id}`);
          }
        if (bad.length) out.push({ page: p, view: v.name, bad: [...new Set(bad)] });
      }
    }
    const all = every
      ? readdirSync(dir, { recursive: true })
          .map((f) => String(f).replaceAll('\\', '/'))
          .filter((f) => f === 'index.html' || f.endsWith('/index.html'))
          .map((f) => '/' + f.slice(0, -10))
          .sort()
      : [];
    for (const v of all.length ? EVERY : []) {
      await screen(v);
      for (const p of all) {
        await visit(p);
        const is = await run(opened),
          bad = is?.status === 200 ? ((await run(wide)) ?? ['the check did not run']) : [`the page did not open (${is?.status})`];
        looked++;
        if (bad.length) out.push({ page: p, view: v.name, bad });
      }
    }
    c.close();
    return { looked, out };
  } finally {
    site.close();
    site.closeAllConnections?.();
    await closeBrowser(edge, prof);
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    i = a.indexOf('--shots'),
    shots = i >= 0 ? a.splice(i, 2)[1] : '',
    [dir, ...pages] = a;
  const r = await checkAccess({
    ...(dir ? { dir } : {}),
    shots,
    ...(pages.length ? { pages: pages.map((p) => '/' + p.replace(/^\/+/, '')) } : {}),
  });
  console.log(`Pages opened ${r.looked} times: small and large screens, double letters, keyboard, colour contrast, names and headings.`);
  for (const x of r.out)
    console.log(
      `\n${x.page} (${x.view}):\n${x.bad
        .slice(0, 8)
        .map((b) => '  - ' + b)
        .join('\n')}`,
    );
  if (!r.out.length) console.log('Everything is fine.');
  setTimeout(() => process.exit(r.out.length ? 1 : 0), 1700);
}
