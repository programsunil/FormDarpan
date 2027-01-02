// Can everybody use the panel? Starts one on a throwaway copy (own folder, own port, a login made here and thrown away with it), opens it in Edge
// without a window and measures every page: small and wide screens, letters twice as big, the keyboard, names of controls, order of headings, contrast.
//   node tools/check-panel.mjs [--shots folder] [page ...]      pages: see PAGES below; without a name all of them
// The real panel, its login and data/ are never touched. Like check-access.mjs it finds what a program can find.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { createAdmin } from '../admin/server.mjs';
import { codeAt } from '../admin/totp.mjs';
import { todayIST } from '../src/lib/util.mjs';
import { EDGE, wide, deep, opened, reached } from './check-access.mjs';
import { sandbox, post } from '../tests/helpers.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  pause = (ms) =>
    new Promise((r) => {
      setTimeout(r, ms);
    });
/** How to get to a page: `tab` is the button in the head, `ready` what stands there when it can be measured. Some lie behind another one: `first` is waited for, then `then` runs in the page; `last` and `end` likewise afterwards. */
const button = (word, from = '#app') => `[...document.querySelectorAll('${from} button')].find((b) => b.textContent.trim() === '${word}')`;
const EDITOR = `const how = document.querySelector('main select[aria-label="Which posts"]'); how.value = 'published'; how.onchange(); ${button('Open', 'main')}.click();`;
export const PAGES = {
  login: { ready: '.gate input[type=password]' },
  aaj: { tab: 'today', ready: 'main .counts' },
  posts: { tab: 'posts', ready: 'main tbody button' },
  editor: { tab: 'posts', first: 'main tbody button', then: EDITOR, ready: 'main .side .fine,main .side .err' },
  sawal: {
    tab: 'posts',
    first: 'main tbody button',
    then: EDITOR,
    ready: 'main .side .fine,main .side .err',
    last: `document.querySelector('main .side details').open = true; ${button('Put in the trash', 'main')}.click();`,
    end: 'dialog[open]',
  },
  vacancies: { tab: 'vacancies', ready: 'main .vac tbody button' },
  bharti: {
    tab: 'vacancies',
    ready: 'main .vac tbody button',
    last: `${button('Change', 'main')}.click();`,
    end: 'main .side .fine,main .side .err',
  },
  notices: { tab: 'notices', ready: 'main .box select' },
  channels: { tab: 'channels', ready: 'main .todo button' },
  trash: { tab: 'trash', ready: 'main table button' },
  site: { tab: 'site', ready: 'main .box button' },
  settings: { tab: 'settings', ready: 'main form input' },
  safety: { tab: 'safety', ready: 'main table td' },
};
export const VIEWS = [
  { name: '375', w: 375, h: 812, deep: true },
  { name: '1280', w: 1280, h: 900, deep: true },
  { name: '375-bade-akshar', w: 375, h: 812, font: 32 },
  { name: '1280-bade-akshar', w: 1280, h: 900, font: 32 },
  { name: '375-gahra', w: 375, h: 812, dark: true, deep: true },
];

/** Runs inside the page. A select counts as named by its own choices in check-access.mjs, and a text box is not asked there; the panel is made of both. */
const fields = () =>
  [...document.querySelectorAll('input,select,textarea')]
    .filter(
      (e) =>
        e.checkVisibility() &&
        !(
          e.getAttribute('aria-label') ||
          [...(e.labels ?? [])]
            .map((l) =>
              [...l.childNodes]
                .filter((n) => n !== e)
                .map((n) => n.textContent)
                .join(''),
            )
            .join('') ||
          ''
        ).trim(),
    )
    .map((e) => `box without a name: ${e.outerHTML.slice(0, 80)}`);
/** What is squeezed makes no page wider: a button whose words do not fit, a field too narrow to read what is typed, a heading with more lines than words. */
const tight = () => {
  const lines = (e) => {
      const c = getComputedStyle(e),
        r = document.createRange();
      r.selectNodeContents(e);
      return r.getBoundingClientRect().height / parseFloat(c.lineHeight);
    },
    words = (e) => e.innerText.trim().split(/\s+/).length;
  const n = [...document.querySelectorAll('h1,h2,h3,button,.b,select,textarea,input:not([type=checkbox])')].filter(
    (e) =>
      e.checkVisibility() &&
      (e.matches('h1,h2,h3')
        ? lines(e) > words(e) + 0.9
        : e.matches('button,.b')
          ? e.scrollWidth > e.clientWidth + 1 || lines(e) > words(e) + 0.9
          : e.getBoundingClientRect().width < 60),
  );
  return n.length
    ? [
        `${n.length} names, boxes or buttons are squeezed and cannot be read, such as "${(n[0].textContent || n[0].getAttribute('aria-label') || n[0].placeholder || n[0].outerHTML).trim().slice(0, 40)}"`,
      ]
    : [];
};
const hasDark = () => /dark/.test(getComputedStyle(document.documentElement).colorScheme);

/** The owner's posts, list and checked sites, which are public anyway, and something in the trash. */
function fill(root) {
  for (const f of ['content/posts', 'content/vacancies.json', 'official-domains.json', 'district-sites.json'])
    if (existsSync(join(ROOT, f))) cpSync(join(ROOT, f), join(root, f), { recursive: true });
  const d = (n) => new Date(Date.parse(todayIST()) + n * 864e5).toISOString().slice(0, 10),
    full = post({
      slug: 'jaanch-post',
      exam: 'jaanch-2027',
      dates: { applyStart: d(-3), applyEnd: d(20) },
      checkedOn: todayIST(),
      createdOn: todayIST(),
      updatedOn: todayIST(),
      publishedOn: todayIST(),
      tables: [{ title: 'Post', head: ['Post', 'Number'], rows: [['Clerk', '12']] }],
      faq: [{ q: 'What?', a: 'This.' }],
      practice: [{ q: 'Who?', options: ['A', 'B'], answer: 0, why: 'A' }],
    });
  return [full, { ...full, slug: 'jaanch-draft', status: 'draft' }, { ...full, slug: 'jaanch-hati' }];
}

export async function checkPanel({
  pages = Object.keys(PAGES),
  views = VIEWS,
  shots = '',
  browser = EDGE,
  keys = 45,
  port = 44100 + (process.pid % 900),
  before = '',
} = {}) {
  if (!browser) throw Object.assign(new Error('Edge or Chrome was not found'), { code: 'NO_BROWSER' });
  const odd = pages.filter((p) => !Object.hasOwn(PAGES, p));
  if (odd.length) throw new Error(`There is no such page: ${odd.join(', ')}. The names are: ${Object.keys(PAGES).join(', ')}`);
  const undo = [],
    stop = () => {
      edge?.kill();
    };
  let edge = null;
  process.once('SIGINT', stop);
  undo.push(() => process.off('SIGINT', stop));
  try {
    const root = sandbox({ after: (f) => undo.push(f) }, { config: { social: JSON.parse(readFileSync(join(ROOT, 'site.config.json'), 'utf8')).social } }),
      more = fill(root);
    let a = null,
      origin = '';
    const shut = () => {
      for (const s of [a.server, a.server6]) {
        s.closeAllConnections();
        s.close();
      }
      a.stopLook();
    };
    const handDir = join(root, 'by-hand'); // one post for Instagram and WhatsApp, as the community post lays them down
    mkdirSync(handDir);
    writeFileSync(join(handDir, `${todayIST()} 1100 Documents Ready.txt`), 'Keep 6 Things Ready\n\n1. Photo\n2. Signature\n\nhttps://t.me/formdarpan');
    cpSync(join(ROOT, '../03-Hosting/brand/logo-1024.png'), join(handDir, `${todayIST()} 1100 Documents Ready.png`));
    for (let i = 0; !origin; i++) {
      // a port may belong to another program, or to Windows itself
      a = createAdmin({
        root,
        port: port + i,
        cost: { N: 1024, r: 8, p: 1 },
        runBuild: async () => ({ code: 0, out: '' }),
        runTool: async () => ({ code: 1, out: '' }),
        runFind: async () => ({ code: 1, out: '' }),
        handDir,
      });
      try {
        origin = await a.start();
      } catch (e) {
        shut();
        if (i > 8 || !['EADDRINUSE', 'EACCES'].includes(e.code)) throw e;
      }
    }
    undo.push(shut);
    for (const p of more) a.store.save(p, '');
    a.store.trash('jaanch-hati');
    const v = a.store.vacancies(todayIST()).rows[0];
    if (v) a.store.dropVacancy(v.row.id, v.rev);
    const password = randomBytes(18).toString('base64url'),
      { secret, codes } = await a.auth.setupStart(a.auth.setupCode, password);
    a.auth.putSecret(a.auth.session(a.auth.setupFinish(codeAt(secret, Math.floor(Date.now() / 30000))).id), 'audit', a.store.head()); // the guard of the log, as the first set-up leaves it

    const prof = mkdtempSync(join(tmpdir(), 'panel-'));
    undo.push(() => rmSync(prof, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }));
    if (shots) mkdirSync(shots, { recursive: true });
    edge = spawn(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-first-run',
        '--disable-extensions',
        '--remote-debugging-port=0',
        '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE *.localhost , EXCLUDE 127.0.0.1',
        `--user-data-dir=${prof}`,
        'about:blank',
      ],
      { stdio: ['ignore', 'ignore', 'pipe'] },
    );
    const over = new Promise((r) => {
      edge.once('exit', r).once('error', r);
    });
    undo.push(async () => {
      await Promise.race([over, pause(1500)]);
      edge.kill();
      await Promise.race([over, pause(5000)]);
    });
    const ws = await new Promise((ok, no) => {
      let t = '';
      const late = setTimeout(() => no(new Error('the browser did not open')), 20000);
      over.then(() => {
        clearTimeout(late);
        no(new Error('the browser was closed'));
      });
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
    await new Promise((ok, no) => {
      c.onopen = ok;
      c.onerror = () => no(new Error('no connection to the browser'));
    });
    let id = 0,
      loaded = () => {},
      said = [];
    const wait = new Map();
    c.onclose = () => {
      for (const [, no] of wait.values()) no(new Error('the browser was closed'));
      wait.clear();
    };
    c.onmessage = (m) => {
      const j = JSON.parse(m.data);
      if (j.id) {
        wait.get(j.id)?.[0](j);
        wait.delete(j.id);
      } else if (j.method === 'Page.loadEventFired') loaded();
      else if (j.method === 'Page.javascriptDialogOpening') go('Page.handleJavaScriptDialog', { accept: true }).catch(() => {});
      else if (j.method === 'Runtime.exceptionThrown')
        said.push('script stopped: ' + (j.params.exceptionDetails.exception?.description ?? j.params.exceptionDetails.text).split('\n')[0]);
    };
    const go = (method, params = {}) =>
      new Promise((ok, no) => {
        if (c.readyState !== 1) return no(new Error('the browser was closed'));
        const k = ++id;
        wait.set(k, [ok, no]);
        c.send(JSON.stringify({ id: k, method, params }));
      });
    undo.push(async () => {
      await Promise.race([go('Browser.close').catch(() => {}), pause(3000)]);
      c.close();
    });
    const say = async (expression) => {
        const r = (await go('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result;
        if (r?.exceptionDetails)
          throw new Error('trouble in the page: ' + (r.exceptionDetails.exception?.description ?? r.exceptionDetails.text).split('\n')[0]);
        return r?.result?.value;
      },
      run = (f) => say(`(${f})()`);
    const till = async (css, what) => {
      for (let i = 0; i < 400; i++) {
        if (await say(`!!document.querySelector(${JSON.stringify(css)})`)) {
          for (let j = 0; j < 20 && (await say('document.getAnimations().some((x) => x.playState === "running")')); j++) await pause(50); // a colour on its way is not the colour people read
          return;
        }
        await pause(50);
      }
      throw new Error(
        `the page was not ready: ${what}. This is written there: ${String(await say('document.body.innerText'))
          .replace(/\s+/g, ' ')
          .slice(0, 300)}`,
      );
    };
    const press = async (key, vk) => {
        for (const type of ['keyDown', 'keyUp'])
          await go('Input.dispatchKeyEvent', {
            type,
            key,
            code: key,
            windowsVirtualKeyCode: vk,
            ...(key === 'Enter' && type === 'keyDown' ? { text: '\r' } : {}),
          });
      },
      start = async () => {
        const ready = Promise.race([
          new Promise((r) => {
            loaded = r;
          }),
          pause(8000),
        ]);
        await go('Page.navigate', { url: origin + '/' });
        await ready;
        await till('.gate,.tabs', 'panel');
      };
    const view = async (v) => {
      await go('Emulation.setDeviceMetricsOverride', { width: v.w, height: v.h, deviceScaleFactor: 1, mobile: v.w < 900 });
      await go('Page.setFontSizes', { fontSizes: { standard: v.font || 16, fixed: 13 } });
      await go('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-color-scheme', value: v.dark ? 'dark' : 'light' },
          { name: 'prefers-reduced-motion', value: 'reduce' },
        ],
      });
      await start();
    };
    const frame = () =>
        new Promise((r) => {
          requestAnimationFrame(() => requestAnimationFrame(r));
        }),
      out = [];
    let looked = 0;

    /** Measures what stands on the screen now. */
    const measure = async (page, v) => {
      if (before) await say(before);
      await run(frame);
      const is = await run(opened);
      if (!is.at.startsWith(origin + '/') || is.status !== 200) throw new Error('something else is open instead of the panel: ' + is.at);
      const bad = [...(await run(wide)), ...(await run(tight)), ...(await run(fields))];
      if (v.deep) bad.push(...(await run(deep)));
      looked++;
      if (shots) {
        const s = await go('Page.captureScreenshot', { format: 'jpeg', quality: 60 });
        writeFileSync(join(shots, `${page}.${v.name}.jpg`), Buffer.from(s.result.data, 'base64'));
      }
      if (v.deep)
        for (let i = 0; i < keys; i++) {
          await press('Tab', 9);
          await run(frame);
          let r = await run(reached);
          if (r.hidden) {
            await pause(300);
            r = await run(reached);
          }
          if (r.end) {
            if (!i) bad.push('the keyboard does not reach anything');
            break;
          }
          if (r.hidden) bad.push(`the keyboard reached this, but it is not seen: ${r.id}`);
          if (r.plain) bad.push(`the ring of the keyboard is not seen: ${r.id}`);
        }
      bad.push(...said);
      said = [];
      if (bad.length) out.push({ page, view: v.name, bad: [...new Set(bad)] });
    };
    await go('Page.enable');
    await go('Runtime.enable');
    await view(views[0]);
    const see = (await run(hasDark)) ? views : views.filter((v) => !v.dark); // the panel has no dark colours of its own today; as soon as it has, they are measured too
    if (pages.includes('login'))
      for (const v of see) {
        await view(v);
        await till(PAGES.login.ready, 'login');
        await measure('login', v);
      }
    // In with the keyboard alone, as somebody without a mouse does it.
    await view(see[0]);
    await till(PAGES.login.ready, 'login');
    await say('document.querySelector(".gate input[type=password]").focus()');
    await go('Input.insertText', { text: password });
    await press('Tab', 9);
    await go('Input.insertText', { text: codes[0] });
    await press('Enter', 13);
    await till('.tabs', 'the page after the login');
    for (const v of see) {
      await view(v);
      for (const page of pages.filter((p) => p !== 'login')) {
        const { tab, first, then, ready, last, end } = PAGES[page];
        await say(
          `document.querySelector('dialog')?.close(); document.querySelector('main').replaceChildren(); document.querySelector('.tabs [data-id=${tab}]').click()`,
        );
        /* the page before must not be taken for this one */ await till(`.tabs [data-id=${tab}][aria-current]`, page);
        await till(first ?? ready, page);
        if (first) {
          await say(`{ ${then} }`);
          await till(ready, page);
        }
        if (last) {
          await say(`{ ${last} }`);
          await till(end, page);
        }
        await say('scrollTo(0, 0)');
        await measure(page, v);
      }
    }
    return { looked, out };
  } finally {
    for (const f of undo.reverse())
      try {
        await f();
      } catch (e) {
        console.error('the cleaning up was not finished: ' + e.message);
      }
  }
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    i = a.indexOf('--shots'),
    shots = i >= 0 ? a.splice(i, 2)[1] : '';
  try {
    const r = await checkPanel({ shots, ...(a.length ? { pages: a } : {}) });
    console.log(`Pages of the panel looked at ${r.looked} times: width of phone and computer, double letters, keyboard, colour contrast, names and headings.`);
    for (const x of r.out)
      console.log(
        `\n${x.page} (${x.view}):\n${x.bad
          .slice(0, 8)
          .map((b) => '  - ' + b)
          .join('\n')}`,
      );
    if (r.out.length) process.exitCode = 1;
    else console.log('Everything is fine.');
  } catch (e) {
    console.error('the check was not finished: ' + e.message);
    process.exitCode = 1;
  }
}
