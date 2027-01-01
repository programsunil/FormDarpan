// Compares the website people actually see with the copy we made. A hacked host often shows changed pages only to phones,
// only to people coming from Google, or only to Google itself, so every page is asked for in four ways.   node tools/check-live.mjs
import { readFileSync, existsSync, appendFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headersFor } from '../src/lib/headers.mjs';
import { sha256 } from '../src/lib/scan.mjs';
import { runGit, compareTree, plantedIn } from './git.mjs';
import { plain } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PHONE = 'Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Mobile Safari/537.36';
const WAYS = {
  computer: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' },
  mobile: { 'User-Agent': PHONE },
  'coming from Google': { 'User-Agent': PHONE, Referer: 'https://www.google.com/' },
  'Google itself': { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
};
const PRIVATE = ['/.git/config', '/data/admin.json', '/site.config.json', '/admin/', '/wp-login.php', '/_worker.js', '/_headers', '/default.php'];
/** The trial addresses of the two hosts we have a guide for. */
export const TRIAL = /^https:\/\/[a-z0-9.-]+\.(pages\.dev|hostingersite\.com)$/;
/** A host may add this rule to ours; both then hold, so it takes nothing away. Anything else beside our rule is a fault. */
const sameRule = (got, ours) => {
  const parts = got.split(',').map((x) => x.trim());
  return parts.includes(ours) && parts.every((x) => x === ours || x === 'upgrade-insecure-requests');
};
/** On its trial addresses Hostinger answers robots.txt itself and keeps Google away. At the real address this would be a fault. */
const TRIAL_ROBOTS = 'User-agent: Googlebot|Disallow: /|User-agent: *|Allow: /';
/** Seconds a browser may keep the answer without asking again. */
const kept = (v) => (/no-store|no-cache/i.test(v) ? 0 : Number(/max-age=(\d+)/i.exec(v)?.[1] ?? 0));
/** Read by the host itself and never served, or served only under another name. */
/** Words of the waiting page a host can put before a site. Anyone can write them, so they are a hint and never an all-clear. */
const WAITING = 'Checking your browser';
const NOT_SERVED = new Set(['_headers', '_redirects', '.htaccess', '404.html']);

export async function checkLive({
  root = ROOT,
  dir = join(root, 'live'),
  base,
  sample = 10,
  fetchFn = fetch,
  pick = Math.random,
  git = runGit,
} = {}) {
  const site = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));
  const real = !base; // a trial address may differ in the few things named below
  base ??= new URL(site.url).origin;
  const bad = [],
    note = [];
  // Compared is what was really sent. Without that record (nothing sent from here yet) the prepared folder has to do.
  const sentFile = join(root, 'data', 'sent.json'),
    sent = existsSync(sentFile) ? JSON.parse(readFileSync(sentFile, 'utf8')).files : null,
    markOf = (f) => (sent ? sent[f][0] : sha256(readFileSync(join(dir, f))));
  if (!sent && !existsSync(dir + '.build-files.json')) throw new Error('First prepare the live folder (node tools/publish.mjs)');
  if (!sent)
    note.push(
      'There is no record of sending from this computer, so the prepared folder was used for comparing. If the last sending was not finished, a difference does not mean a hack.',
    );
  const made = sent ? Object.keys(sent) : JSON.parse(readFileSync(dir + '.build-files.json', 'utf8')),
    list = made.filter((f) => !NOT_SERVED.has(f));
  const pages = list.filter((f) => f.endsWith('index.html') && f !== 'index.html');
  const some = ['index.html', ...list.filter((f) => !f.endsWith('.html'))];
  const take = (f) => {
    const i = pages.indexOf(f);
    if (i >= 0) some.push(...pages.splice(i, 1));
  };
  take('privacy-policy/index.html');
  for (let i = 0; i < sample && pages.length; i++) some.push(...pages.splice(Math.floor(pick() * pages.length), 1));
  const get = (p, headers, redirect = 'manual') =>
      fetchFn(base + p, { headers, redirect, cache: 'no-store', signal: AbortSignal.timeout(20000) }),
    once = new Set(),
    tell = (l, m) => {
      if (!once.has(m)) {
        once.add(m);
        l.push(m);
      }
    };
  // Faults that say "we got no answer" and not "the answer is wrong". If there is nothing else, the check is unfinished.
  const soft = new Set(),
    hold = (m) => {
      soft.add(m);
      tell(bad, m);
    },
    busy = () => hold('The hosting refused because there were too many questions at once (429). Often this is not a hack; check again after 15 minutes.'),
    waiting = (where) => {
      hold(`${where}: a page with "${WAITING}" came instead of our page`);
      hold(
        'This can be a page of the hosting itself, or a false page of a hacker. ' +
          (base.endsWith('.hostingersite.com')
            ? 'The CDN cannot be switched off on this trial address; check again after 15 minutes.'
            : 'See in the panel of the hosting that the CDN is off, then check again. If the same comes with the CDN off, take it as a hack.'),
      );
    };
  let asked = 0,
    looked = 0;
  try {
    await get('/', WAYS['mobile']);
  } catch {
    return {
      ok: false,
      asked: 1,
      looked: 0,
      bad: [`${base} did not open at all. Look at three things: the internet is on, the address in Settings is correct, and the site was sent live once.`],
      note,
    };
  }

  const headers = (h, path, isPage) => {
    if (h.get('refresh'))
      tell(bad, `${path}: the server sends people somewhere else by itself (Refresh: ${plain(h.get('refresh')).slice(0, 80)})`);
    if (h.get('set-cookie'))
      tell(bad, `A cookie is being set, our site sets no cookie: ${plain(h.get('set-cookie').split('=')[0]).slice(0, 40)}`);
    // A page kept for long goes on showing an old last date, and nothing we send later can call it back.
    if ((isPage || path === '/sw.js') && kept(h.get('cache-control') || '') > 3600)
      tell(bad, `The browser will keep the page for a very long time, so new dates will not reach the reader (Cache-Control: ${plain(h.get('cache-control')).slice(0, 60)})`);
    if (real && /noindex|none/i.test(h.get('x-robots-tag') || '')) tell(bad, 'The server forbids Google to show the site (X-Robots-Tag)');
    if (isPage)
      for (const [k, v] of Object.entries(headersFor(site, path))) {
        const got = h.get(k);
        if (!got) tell(bad, `Security header not found: ${k}`);
        else if (k === 'Content-Security-Policy' ? !sameRule(got, v) : got.trim() !== v)
          tell(k === 'Content-Security-Policy' ? bad : note, `Security header is different: ${k}`);
      }
  };
  const check = async (f) => {
    const isPage = f.endsWith('.html'),
      want = markOf(f),
      path = '/' + f.replace(/index\.html$/, '');
    looked++;
    for (const [way, h] of Object.entries(isPage ? WAYS : { computer: WAYS.computer })) {
      asked++;
      try {
        const r = await get(path, h);
        const body = Buffer.from(await r.arrayBuffer());
        if (r.status === 429) {
          busy();
          continue;
        }
        if (body.includes(WAITING) && sha256(body) !== want) {
          waiting(`${path} (${way})`);
          continue;
        }
        if (r.status !== 200) {
          bad.push(`${path} (${way}): ${r.status} came, the page did not open`);
          continue;
        }
        if (sha256(body) !== want) {
          // The trial address of Hostinger packs pictures anew, and that cannot be switched off there.
          const known =
            !real &&
            base.endsWith('.hostingersite.com') &&
            (f.endsWith('.png') || (f === 'robots.txt' && body.toString().trim().split(/\s*\n\s*/).join('|') === TRIAL_ROBOTS));
          (known ? note : bad).push(`${path} (${way}): different from the file we built`);
        }
        headers(r.headers, path, isPage);
      } catch (e) {
        bad.push(`${path} (${way}): did not open (${e.message})`);
      }
    }
  };
  const todo = [...some];
  await Promise.all(
    Array.from({ length: 5 }, async () => {
      while (todo.length) await check(todo.shift());
    }),
  ); // five at a time: quick, and gentle on the host

  try {
    const lost = markOf('404.html'),
      read = async (p) => {
        const r = await get(p, WAYS['mobile']),
          body = Buffer.from(await r.arrayBuffer());
        // Only this one answer is left out, never the whole check: else one false waiting page would hide the rest.
        if (r.status === 429) return busy();
        if (body.includes(WAITING) && sha256(body) !== lost) return waiting(p);
        return { code: r.status, same: sha256(body) === lost };
      };
    const none = await read(`/aisa-koi-page-nahin-${Math.floor(pick() * 1e9)}/`);
    if (none && (none.code !== 404 || !none.same))
      bad.push(`Something opens even for a page that does not exist (${none.code}). This is how false pages look on a hacked site.`);
    const gone = await get('/assets/nahin.0123456789.css', WAYS['mobile']);
    if (gone.status !== 200 && kept(gone.headers.get('cache-control') || '') > 3600)
      bad.push('The browser would also keep for a long time the answer for a file that does not exist; during a sending, pages can get stuck without their design');
    for (const p of PRIVATE) {
      const r = await read(p);
      if (r?.code === 200 && !r.same) bad.push(`${p}: this address must not open`);
    }
    // Both side doors are tried in every way: a changed one is often shown to phones or to people from Google only.
    const host = new URL(base).host,
      ours = new Set([host, 'www.' + host, host.replace(/^www\./, ''), new URL(site.url).host]),
      door = (u, h) => fetchFn(u, { headers: h, redirect: 'manual', signal: AbortSignal.timeout(20000) }),
      goes = (r, from) => {
        const to = r.headers.get('location');
        return r.status >= 301 && r.status <= 308 && to && URL.canParse(to, from) ? new URL(to, from) : null;
      };
    for (const [way, h] of base.startsWith('https://') ? Object.entries(WAYS) : []) {
      const from = base.replace('https:', 'http:') + '/',
        r = await door(from, h),
        to = goes(r, from);
      if (r.status === 429) busy();
      else if (to && !ours.has(to.host)) bad.push(`${from} (${way}): leads to the site of somebody else: ${plain(to.host).slice(0, 80)}`);
      else if (to?.protocol !== 'https:') tell(bad, 'The http:// address does not lead to https://');
    }
    if (real && !host.startsWith('www.')) {
      const www = base.replace('https://', 'https://www.'),
        from = www + '/privacy-policy/';
      for (const [way, h] of Object.entries(WAYS)) {
        const r = await door(from, h).catch(() => null),
          to = r && goes(r, from),
          body = r?.status === 200 ? Buffer.from(await r.arrayBuffer()) : null;
        if (!r) tell(note, `${www} did not open. People who type www will not reach the site.`);
        else if (r.status === 429) busy();
        else if (to && !ours.has(to.host)) bad.push(`${www} (${way}): leads to the site of somebody else: ${plain(to.host).slice(0, 80)}`);
        else if (to?.href === base + '/privacy-policy/') continue;
        else if (to || (body && sha256(body) === markOf('privacy-policy/index.html')))
          tell(note, `${www} does not lead to the main address, so the site will be seen at two addresses.`);
        else if (body?.includes(WAITING)) waiting(`${www} (${way})`);
        else if (body) bad.push(`${www} (${way}): something else opens, not our page`);
        else tell(note, `${www} did not open (${r.status}). People who type www will not reach the site.`);
      }
    }
  } catch (e) {
    bad.push('The rest of the check was not finished: ' + e.message);
  }

  if (real && bad.length && bad.every((x) => /^\/\S+\.png \(/.test(x)))
    note.push('Only pictures are different. First see that the CDN of the hosting is off, because it makes pictures smaller by itself.');

  // A stolen GitHub login shows up as files there that we never made.
  if (existsSync(join(dir, '.git'))) {
    const planted = plantedIn(dir);
    if (planted.length) {
      bad.push(`The git settings of the live folder have something we did not put there: ${planted.join(', ')}`);
      return { ok: false, asked, looked, bad, note };
    } // git is not started with such settings
    const got = git(['fetch', '-q'], dir),
      all = new Map(made.map((f) => [f, sent ? sent[f][1] : readFileSync(join(dir, f))])),
      t = got.code ? null : compareTree(git, dir, '@{u}', all);
    if (!t) note.push('Could not compare with the copy on GitHub: ' + plain(got.out.trim()).slice(0, 200));
    else {
      if (t.extra.length) bad.push(`GitHub has files that we did not make: ${t.extra.slice(0, 10).join(', ')}`);
      if (t.changed.length || t.missing.length)
        bad.push(`The copy on GitHub is different from our copy: ${[...t.changed, ...t.missing].slice(0, 10).join(', ')}`);
    }
  }
  return { ok: !bad.length, unfinished: bad.length > 0 && bad.every((x) => soft.has(x)), asked, looked, bad, note };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    // --base: the trial address of the host, before the real one is connected. Only such an address is taken.
    const i = process.argv.indexOf('--base'),
      base = i > 0 ? process.argv[i + 1] : undefined;
    if (i > 0 && !TRIAL.test(base ?? '')) throw new Error('Give --base an address such as https://some-name.pages.dev or https://some-name.hostingersite.com');
    const r = await checkLive({ base }),
      log = join(ROOT, 'data', 'releases.jsonl');
    if (existsSync(log))
      appendFileSync(
        log,
        JSON.stringify({
          at: new Date().toISOString(),
          what: 'checked',
          url: base ?? 'site',
          ok: r.ok,
          looked: r.looked,
          bad: r.bad.length,
        }) + '\n',
      );
    r.note.forEach((x) => console.log('Note: ' + x));
    console.log(
      r.ok
        ? `All ${r.looked} pages and files that were checked are fine (looked ${r.asked} times). Other pages are chosen each time.\nIf somebody added a page under a completely new address, it is not seen here; for that, also look at "Pages" and "Security issues" in Google Search Console.`
        : r.unfinished
          ? `The check was not finished, so it can be called neither fine nor bad now:\n${r.bad.slice(0, 30).join('\n')}\n\nCheck again after 15 minutes. If the same comes the second time, show it to Claude.`
          : `Trouble found:\n${r.bad.slice(0, 30).join('\n')}\n\nIf you have sent it just now, check again after 5 minutes. If the same still comes, open the guide "If you are hacked" in 06-Security.`,
    );
    process.exitCode = r.ok ? 0 : 1;
  } catch (e) {
    console.error('The check did not run: ' + e.message);
    process.exitCode = 1;
  }
}
