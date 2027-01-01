// Does the photo tool keep its word? Opens /tools/photo-resize/ in Edge without a window, gives it pictures made here and measures
// the file that comes out: under the asked KB, exactly the asked width and height, the middle of the picture, white behind transparency.
//   node tools/check-photo.mjs [folder]      ends with 0 = all right, 1 = a fault, 2 = no Edge or Chrome on this computer
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { once } from 'node:events';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { previewServer } from '../preview.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  PAGE = '/tools/photo-resize/';
const EDGE = [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
].find(existsSync);
const RED = [230, 30, 30],
  GREEN = [30, 170, 60],
  WHITE = [255, 255, 255];
/** `from` = the picture that goes in, [w, h, kb] = what is asked for, `edge` and `mid` = colours that must come out at the left edge and in the middle. */
export const CASES = [
  {
    name: 'छोटी फोटो, बड़ी करनी है',
    from: { w: 60, h: 40, kind: 'thirds', type: 'image/jpeg' },
    ask: [200, 230, 50],
    edge: RED,
    mid: GREEN,
  },
  { name: 'बड़ी फोटो (4000 × 3000)', from: { w: 4000, h: 3000, kind: 'noise', type: 'image/jpeg' }, ask: [600, 800, 100], most: 0.6 },
  { name: 'बड़ी फोटो, बहुत कम KB', from: { w: 4000, h: 3000, kind: 'noise', type: 'image/jpeg' }, ask: [200, 230, 10], most: 0.6 },
  { name: 'बहुत चौड़ी फोटो', from: { w: 5000, h: 400, kind: 'thirds', type: 'image/png' }, ask: [200, 230, 20], edge: GREEN, mid: GREEN },
  {
    name: 'हस्ताक्षर, चौड़ा साइज़',
    from: { w: 900, h: 900, kind: 'thirds', type: 'image/webp' },
    ask: [400, 100, 20],
    edge: RED,
    mid: GREEN,
  },
  {
    name: 'PNG, पीछे कुछ नहीं (पारदर्शी)',
    from: { w: 800, h: 800, kind: 'clear', type: 'image/png' },
    ask: [300, 300, 30],
    edge: WHITE,
    mid: RED,
  },
  {
    name: 'नामुमकिन माँग (2000 × 2000, 3 KB)',
    from: { w: 1500, h: 1500, kind: 'noise', type: 'image/jpeg' },
    ask: [2000, 2000, 3],
    refuse: /KB में यह साइज़ नहीं बन रहा/,
  },
  { name: 'फोटो नहीं, दूसरी फाइल', from: { kind: 'text', type: 'image/jpeg' }, ask: [200, 230, 50], refuse: /फोटो नहीं खुली/ },
];

/** Runs inside the page: makes the picture, fills in the form, presses the button, brings back what came out. */
const tryOne = async ({ from, ask }) => {
  const f = document.getElementById('photo'),
    out = document.getElementById('out'),
    prev = document.getElementById('prev'),
    dl = document.getElementById('dl');
  if (!window.made) {
    window.made = new Map();
    const make = URL.createObjectURL;
    URL.createObjectURL = (b) => {
      const u = make.call(URL, b);
      window.made.set(u, b);
      return u;
    };
  }
  let blob = new Blob(['यह फोटो नहीं है'], { type: from.type });
  if (from.kind !== 'text') {
    const c = document.createElement('canvas'),
      g = c.getContext('2d');
    c.width = from.w;
    c.height = from.h;
    if (from.kind === 'thirds')
      ['rgb(230,30,30)', 'rgb(30,170,60)', 'rgb(30,60,220)'].forEach((k, i) => {
        g.fillStyle = k;
        g.fillRect((i * from.w) / 3, 0, from.w / 3 + 1, from.h);
      });
    if (from.kind === 'clear') {
      g.fillStyle = 'rgb(230,30,30)';
      g.fillRect(from.w / 3, from.h / 3, from.w / 3, from.h / 3);
    }
    // Coarse and fine spots of chance colour: hard to press together, also after it has been made smaller.
    if (from.kind === 'noise')
      for (const n of [40, 160, 640]) {
        const s = document.createElement('canvas');
        s.width = s.height = n;
        const x = s.getContext('2d'),
          d = x.createImageData(n, n);
        for (let i = 0; i < d.data.length; i++) d.data[i] = i % 4 === 3 ? 140 : Math.random() * 256;
        x.putImageData(d, 0, 0);
        g.imageSmoothingEnabled = false;
        g.drawImage(s, 0, 0, from.w, from.h);
      }
    blob = await new Promise((ok) => {
      c.toBlob(ok, from.type, 0.9);
    });
  }
  const bag = new DataTransfer();
  bag.items.add(new File([blob], 'photo', { type: from.type }));
  f.file.files = bag.files;
  [f.w.value, f.h.value, f.kb.value] = ask;
  out.textContent = '';
  f.requestSubmit();
  for (let i = 0; i < 400 && !out.textContent; i++)
    await new Promise((r) => {
      setTimeout(r, 25);
    });
  const r = { said: out.textContent, good: out.classList.contains('good'), shown: prev.checkVisibility(), link: dl.checkVisibility() },
    file = window.made.get(dl.href);
  if (!r.link || !file) return r;
  await prev.decode();
  const c = document.createElement('canvas'),
    g = c.getContext('2d');
  c.width = prev.naturalWidth;
  c.height = prev.naturalHeight;
  g.drawImage(prev, 0, 0);
  const at = (x, y) => [...g.getImageData(Math.floor(c.width * x), Math.floor(c.height * y), 1, 1).data].slice(0, 3);
  return {
    ...r,
    same: prev.src === dl.href,
    name: dl.download,
    edge: at(0.03, 0.5),
    mid: at(0.5, 0.5),
    bytes:
      new Uint8Array(await file.arrayBuffer()).toBase64?.() ??
      btoa(Array.from(new Uint8Array(await file.arrayBuffer()), (x) => String.fromCharCode(x)).join('')),
  };
};
/** Width and height as they stand in the file itself, not as the page tells them. */
function jpegSize(b) {
  if (b.readUInt16BE(0) !== 0xffd8) return null;
  for (let i = 2; i + 9 < b.length; i += 2 + b.readUInt16BE(i + 2)) {
    if (b[i] !== 0xff) return null;
    if (b[i + 1] >= 0xc0 && b[i + 1] <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(b[i + 1]))
      return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)];
  }
  return null;
}
function judge({ ask: [w, h, kb], refuse, edge, mid, most }, r) {
  const bad = [];
  if (!r) return ['जाँच नहीं चली'];
  if (refuse) {
    if (!refuse.test(r.said) || r.good) bad.push(`साफ मना नहीं किया: "${r.said}"`);
    if (r.shown || r.link) bad.push('मना करने पर भी फोटो या डाउनलोड दिखता है');
    return bad;
  }
  if (!r.bytes) return [`फोटो नहीं बनी: "${r.said}"`];
  const b = Buffer.from(r.bytes, 'base64'),
    size = jpegSize(b),
    far = (a, c) => a.some((v, i) => Math.abs(v - c[i]) > 45);
  if (b.length > kb * 1024) bad.push(`${kb} KB माँगे थे, फाइल ${(b.length / 1024).toFixed(1)} KB की है`);
  if (most && b.length < kb * 1024 * most)
    bad.push(`${kb} KB तक की छूट थी, फाइल सिर्फ ${(b.length / 1024).toFixed(1)} KB की है: फोटो बेवजह खराब हुई`);
  if (size?.[0] !== w || size?.[1] !== h) bad.push(`${w} × ${h} माँगा था, फाइल ${size ? size.join(' × ') : 'JPG नहीं'} है`);
  if (!r.good || !r.said.includes(`${w} × ${h}`) || !r.said.includes(`${(b.length / 1024).toFixed(1)} KB`))
    bad.push(`पेज कुछ और बता रहा है: "${r.said}"`);
  if (!r.shown || !r.same || !/\.jpe?g$/.test(r.name)) bad.push('दिखी हुई फोटो और डाउनलोड वाली फाइल एक नहीं, या नाम .jpg नहीं');
  for (const [where, want, got] of [
    ['किनारे', edge, r.edge],
    ['बीच', mid, r.mid],
  ])
    if (want && far(got, want)) bad.push(`${where} में रंग ${got} है, ${want} होना था`);
  return bad;
}
const freePort = async () => {
  const s = createServer().listen(0, '127.0.0.1');
  await once(s, 'listening');
  const { port } = s.address();
  s.close();
  await once(s, 'close');
  return port;
};

export async function checkPhoto({ dir = join(ROOT, 'dist'), cases = CASES, browser = EDGE } = {}) {
  if (!browser) throw Object.assign(new Error('Edge या Chrome नहीं मिला, इसलिए फोटो वाला टूल नहीं जाँचा गया'), { code: 'NO_BROWSER' });
  if (!existsSync(join(dir, PAGE, 'index.html'))) throw new Error(`${dir} में ${PAGE} नहीं है। पहले node build.mjs चलाएँ`);
  const port = await freePort(),
    site = previewServer({ dir, port }),
    sent = [];
  site.on('request', (q) => {
    if (q.method !== 'GET') sent.push(`${q.method} ${q.url}`);
  });
  await once(site, 'listening');
  const prof = mkdtempSync(join(tmpdir(), 'photo-')),
    edge = spawn(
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
    ),
    gone = new Promise((r) => {
      edge.once('exit', r).once('error', r);
    });
  let c;
  const soon = (p, ms, what) => {
    let t;
    return Promise.race([
      p,
      new Promise((_, no) => {
        t = setTimeout(() => no(new Error(what)), ms);
      }),
    ]).finally(() => clearTimeout(t));
  };
  try {
    const ws = await soon(
      new Promise((ok) => {
        let t = '';
        edge.stderr.on('data', (d) => {
          t += d;
          const m = /ws:\/\/[^\s]+/.exec(t);
          if (m) ok(m[0]);
        });
      }),
      20000,
      'ब्राउज़र नहीं खुला',
    );
    c = new WebSocket((await (await fetch(`http://${new URL(ws).host}/json`)).json()).find((x) => x.type === 'page').webSocketDebuggerUrl);
    await soon(once(c, 'open'), 5000, 'ब्राउज़र से बात नहीं हुई');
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
      soon(
        new Promise((r) => {
          const k = ++id;
          wait.set(k, r);
          c.send(JSON.stringify({ id: k, method, params }));
        }),
        20000,
        'ब्राउज़र ने जवाब नहीं दिया',
      );
    await go('Page.enable');
    const ready = new Promise((r) => {
      loaded = r;
    });
    await go('Page.navigate', { url: `http://127.0.0.1:${port}${PAGE}` });
    await soon(ready, 10000, 'पेज नहीं खुला');
    const out = [];
    for (const x of cases) {
      const a = await go('Runtime.evaluate', {
          expression: `(${tryOne})(${JSON.stringify({ from: x.from, ask: x.ask })})`,
          awaitPromise: true,
          returnByValue: true,
        }),
        e = a.result?.exceptionDetails;
      out.push({
        name: x.name,
        said: a.result?.result?.value?.said ?? '',
        bad: e ? [e.exception?.description ?? e.text] : judge(x, a.result?.result?.value),
      });
    }
    if (sent.length) out.push({ name: 'फोटो बाहर नहीं जाती', said: '', bad: sent });
    return out;
  } finally {
    c?.close();
    edge.kill();
    site.close();
    site.closeAllConnections();
    await gone;
    try {
      rmSync(prof, { recursive: true, force: true, maxRetries: 20, retryDelay: 100 });
    } catch {
      /* still in use; Windows clears it later */
    }
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const out = await checkPhoto(process.argv[2] ? { dir: process.argv[2] } : {}),
      bad = out.filter((x) => x.bad.length);
    for (const x of out)
      console.log(`${x.bad.length ? 'गड़बड़' : 'ठीक'}: ${x.name}${x.said ? ` (${x.said})` : ''}${x.bad.map((b) => '\n  - ' + b).join('')}`);
    console.log(bad.length ? `\n${bad.length} जगह गड़बड़ है।` : '\nसब ठीक है।');
    process.exitCode = bad.length ? 1 : 0;
  } catch (e) {
    console.error(e.message);
    process.exitCode = e.code === 'NO_BROWSER' ? 2 : 1;
  }
}
