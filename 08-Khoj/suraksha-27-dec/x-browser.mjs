import test from 'node:test';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { build } from '../build.mjs';
import { previewServer } from '../preview.mjs';
import { todayIST } from '../src/lib/util.mjs';
import { sandbox, post } from './helpers.mjs';
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const add = (n) => new Date(Date.parse(todayIST()) + n * 864e5).toISOString().slice(0, 10), rest = (ms) => new Promise((r) => { setTimeout(r, ms); });
test('crafted addresses', { timeout: 100000 }, async (t) => {
  const dir = sandbox(t, { posts: [post({ dates: { applyStart: add(-3), applyEnd: add(20) }, checkedOn: todayIST(), createdOn: todayIST(), updatedOn: todayIST() })] }), rows = Array.from({ length: 5 }, (_, i) => ({ id: 'row-' + i, org: 'Office ' + i, orgHi: 'दफ्तर ' + i, title: 'Driver ' + i, titleHi: 'चालक ' + i, state: 'bihar', quals: ['10th'], kind: 'regular', mode: 'online', applyEnd: add(5 + i), notice: `https://a${i}.bihar.gov.in/n.pdf`, apply: '', checkedOn: todayIST(), note: i ? '' : '<img src=x onerror=alert(1)>' }));
  writeFileSync(join(dir, 'content/vacancies.json'), JSON.stringify({ updatedOn: '', items: rows })); const out = join(dir, 'dist'); build({ root: dir, out });
  const port = 49900 + (process.pid % 90), site = previewServer({ dir: out, port }), asked = []; site.on('request', (q) => asked.push(q.url)); await once(site, 'listening');
  const prof = mkdtempSync(join(tmpdir(), 'edge-')), edge = spawn(EDGE, ['--headless=new', '--disable-gpu', '--no-first-run', '--disable-extensions', '--remote-debugging-port=0', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', `--user-data-dir=${prof}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  t.after(async () => { const gone = once(edge, 'exit'); edge.kill(); site.close(); site.closeAllConnections(); await gone; try { rmSync(prof, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }); } catch {} });
  const ws = await new Promise((ok) => { let s = ''; edge.stderr.on('data', (d) => { s += d; const m = /ws:\/\/[^\s]+/.exec(s); if (m) ok(m[0]); }); }), page = (await (await fetch(`http://${new URL(ws).host}/json`)).json()).find((x) => x.type === 'page'), c = new WebSocket(page.webSocketDebuggerUrl); await once(c, 'open');
  let id = 0; const wait = new Map(), events = []; c.onmessage = (m) => { const j = JSON.parse(m.data); if (j.id) { wait.get(j.id)?.(j); wait.delete(j.id); } else if (/dialogOpening|exceptionThrown|Log.entryAdded/.test(j.method)) { events.push(j.method.split('.')[1] + ': ' + JSON.stringify(j.params).slice(0, 160)); if (/dialog/.test(j.method)) go('Page.handleJavaScriptDialog', { accept: false }); } };
  const go = (method, params = {}) => new Promise((r) => { const k = ++id; wait.set(k, r); c.send(JSON.stringify({ id: k, method, params })); }), js = async (e) => (await go('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true })).result?.result?.value;
  for (const m of ['Page', 'Runtime', 'Log']) await go(m + '.enable');
  const X = encodeURIComponent('"><img src=x onerror=alert(1)><script>alert(2)</script>');
  for (const path of [`/search/?q=${X}`, `/search/?q=${encodeURIComponent('Fee refund: call 9xxxxxxxxx now')}`, `/sabhi-bharti/#q=${X}&state=__proto__&id=${X}&edu=${X}&on=2026-02-31&sort=constructor`, '/sabhi-bharti/#state=constructor&kind=__proto__&level=toString', '/sabhi-bharti/?q=chalak', '/sabhi-bharti/#q=chalak&state=bihar', `/mere-liye/#qual=10th&state=${X}&relax=1`, `/tools/umar-calculator/?on=${X}`, `/asli-site/?addr=${X}#${X}`, `/tools/#saved=${X}`, '/test-board-clerk/#h-src']) {
    asked.length = 0; events.length = 0; await go('Page.navigate', { url: 'about:blank' }); await go('Page.navigate', { url: `http://127.0.0.1:${port}${path}` }); await rest(1500);
    const r = await js(`JSON.stringify({ bad: document.querySelectorAll('img[src=x],script:not([src]):not([type])').length, out: [...document.querySelectorAll('#found,#on span,#out')].map((e) => e.textContent.trim()).filter(Boolean).join(' / ').slice(0, 150), url: location.pathname + location.search + location.hash.slice(0, 60), keep: Object.keys(localStorage).join(), cookie: document.cookie })`);
    console.log(path.slice(0, 60), '\n  ', r, '\n   asked of the server:', asked.filter((u) => !/\.(css|js|svg|png|webmanifest)$/.test(u)).join(' ').slice(0, 220), events.length ? '\n   events: ' + events.join(' || ') : '');
  }
});
