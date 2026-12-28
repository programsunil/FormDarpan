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
  कंप्यूटर: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36' },
  मोबाइल: { 'User-Agent': PHONE },
  'Google से आया': { 'User-Agent': PHONE, Referer: 'https://www.google.com/' },
  'Google खुद': { 'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)' },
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
  if (!sent && !existsSync(dir + '.build-files.json')) throw new Error('पहले live फोल्डर तैयार करें (node tools/publish.mjs)');
  if (!sent)
    note.push(
      'इस कंप्यूटर से भेजने का रिकॉर्ड नहीं है, इसलिए तैयार फोल्डर से मिलाया। आखिरी बार भेजना पूरा न हुआ हो तो फर्क दिखना हैक नहीं है।',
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
    busy = () => hold('होस्टिंग ने एक साथ बहुत सारे सवाल रोक दिए (429)। यह अक्सर हैक नहीं होता; 15 मिनट बाद दोबारा जाँचें।'),
    waiting = (where) => {
      hold(`${where}: हमारे पेज की जगह "${WAITING}" लिखा पन्ना आया`);
      hold(
        'यह होस्टिंग का अपना पन्ना हो सकता है, या किसी हैकर का नकली पन्ना। ' +
          (base.endsWith('.hostingersite.com')
            ? 'इस परीक्षण वाले पते पर CDN बंद नहीं किया जा सकता; 15 मिनट बाद दोबारा जाँचें।'
            : 'होस्टिंग के पैनल में देखें कि CDN बंद है, फिर दोबारा जाँचें। CDN बंद होने पर भी यही आए तो इसे हैक मानें।'),
      );
    };
  let asked = 0,
    looked = 0;
  try {
    await get('/', WAYS['मोबाइल']);
  } catch {
    return {
      ok: false,
      asked: 1,
      looked: 0,
      bad: [`${base} खुली ही नहीं। तीन बातें देखें: इंटरनेट चालू है, सेटिंग में पता सही लिखा है, और साइट एक बार लाइव भेजी जा चुकी है।`],
      note,
    };
  }

  const headers = (h, path, isPage) => {
    if (h.get('refresh'))
      tell(bad, `${path}: सर्वर लोगों को अपने-आप कहीं और भेज रहा है (Refresh: ${plain(h.get('refresh')).slice(0, 80)})`);
    if (h.get('set-cookie'))
      tell(bad, `कुकी रखी जा रही है, हमारी साइट कोई कुकी नहीं रखती: ${plain(h.get('set-cookie').split('=')[0]).slice(0, 40)}`);
    // A page kept for long goes on showing an old last date, and nothing we send later can call it back.
    if ((isPage || path === '/sw.js') && kept(h.get('cache-control') || '') > 3600)
      tell(bad, `पेज ब्राउज़र में बहुत देर तक रखा जाएगा, इसलिए नई तारीखें पाठक तक नहीं पहुँचेंगी (Cache-Control: ${plain(h.get('cache-control')).slice(0, 60)})`);
    if (real && /noindex|none/i.test(h.get('x-robots-tag') || '')) tell(bad, 'सर्वर Google को साइट दिखाने से मना कर रहा है (X-Robots-Tag)');
    if (isPage)
      for (const [k, v] of Object.entries(headersFor(site, path))) {
        const got = h.get(k);
        if (!got) tell(bad, `सुरक्षा हेडर नहीं मिला: ${k}`);
        else if (k === 'Content-Security-Policy' ? !sameRule(got, v) : got.trim() !== v)
          tell(k === 'Content-Security-Policy' ? bad : note, `सुरक्षा हेडर अलग है: ${k}`);
      }
  };
  const check = async (f) => {
    const isPage = f.endsWith('.html'),
      want = markOf(f),
      path = '/' + f.replace(/index\.html$/, '');
    looked++;
    for (const [way, h] of Object.entries(isPage ? WAYS : { कंप्यूटर: WAYS['कंप्यूटर'] })) {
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
          bad.push(`${path} (${way}): ${r.status} आया, पेज नहीं खुला`);
          continue;
        }
        if (sha256(body) !== want) {
          // The trial address of Hostinger packs pictures anew, and that cannot be switched off there.
          const known =
            !real &&
            base.endsWith('.hostingersite.com') &&
            (f.endsWith('.png') || (f === 'robots.txt' && body.toString().trim().split(/\s*\n\s*/).join('|') === TRIAL_ROBOTS));
          (known ? note : bad).push(`${path} (${way}): हमारी बनाई फाइल से अलग है`);
        }
        headers(r.headers, path, isPage);
      } catch (e) {
        bad.push(`${path} (${way}): नहीं खुला (${e.message})`);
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
        const r = await get(p, WAYS['मोबाइल']),
          body = Buffer.from(await r.arrayBuffer());
        // Only this one answer is left out, never the whole check: else one false waiting page would hide the rest.
        if (r.status === 429) return busy();
        if (body.includes(WAITING) && sha256(body) !== lost) return waiting(p);
        return { code: r.status, same: sha256(body) === lost };
      };
    const none = await read(`/aisa-koi-page-nahin-${Math.floor(pick() * 1e9)}/`);
    if (none && (none.code !== 404 || !none.same))
      bad.push(`जो पेज है ही नहीं उस पर भी कुछ और खुल रहा है (${none.code})। हैक हुई साइट में ऐसे ही नकली पेज दिखते हैं।`);
    const gone = await get('/assets/nahin.0123456789.css', WAYS['मोबाइल']);
    if (gone.status !== 200 && kept(gone.headers.get('cache-control') || '') > 3600)
      bad.push('जो फाइल है ही नहीं उसका जवाब भी ब्राउज़र लंबे समय तक रखेगा; भेजते समय पेज बिना डिज़ाइन के अटक सकते हैं');
    for (const p of PRIVATE) {
      const r = await read(p);
      if (r?.code === 200 && !r.same) bad.push(`${p}: यह पता खुलना नहीं चाहिए`);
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
      else if (to && !ours.has(to.host)) bad.push(`${from} (${way}): किसी और की साइट पर भेज रहा है: ${plain(to.host).slice(0, 80)}`);
      else if (to?.protocol !== 'https:') tell(bad, 'http:// वाला पता https:// पर नहीं भेज रहा');
    }
    if (real && !host.startsWith('www.')) {
      const www = base.replace('https://', 'https://www.'),
        from = www + '/privacy-policy/';
      for (const [way, h] of Object.entries(WAYS)) {
        const r = await door(from, h).catch(() => null),
          to = r && goes(r, from),
          body = r?.status === 200 ? Buffer.from(await r.arrayBuffer()) : null;
        if (!r) tell(note, `${www} नहीं खुला। जो लोग www लिखकर आएँगे वे साइट तक नहीं पहुँचेंगे।`);
        else if (r.status === 429) busy();
        else if (to && !ours.has(to.host)) bad.push(`${www} (${way}): किसी और की साइट पर भेज रहा है: ${plain(to.host).slice(0, 80)}`);
        else if (to?.href === base + '/privacy-policy/') continue;
        else if (to || (body && sha256(body) === markOf('privacy-policy/index.html')))
          tell(note, `${www} मुख्य पते पर नहीं भेज रहा, इसलिए साइट दो पतों पर दिखेगी।`);
        else if (body?.includes(WAITING)) waiting(`${www} (${way})`);
        else if (body) bad.push(`${www} (${way}): हमारा पेज नहीं, कुछ और खुल रहा है`);
        else tell(note, `${www} नहीं खुला (${r.status})। जो लोग www लिखकर आएँगे वे साइट तक नहीं पहुँचेंगे।`);
      }
    }
  } catch (e) {
    bad.push('बाकी जाँच पूरी नहीं हुई: ' + e.message);
  }

  if (real && bad.length && bad.every((x) => /^\/\S+\.png \(/.test(x)))
    note.push('सिर्फ तस्वीरें अलग हैं। पहले देखें कि होस्टिंग का CDN बंद है, क्योंकि वह तस्वीरें अपने-आप छोटी कर देता है।');

  // A stolen GitHub login shows up as files there that we never made.
  if (existsSync(join(dir, '.git'))) {
    const planted = plantedIn(dir);
    if (planted.length) {
      bad.push(`live फोल्डर की git सेटिंग में ऐसी चीज़ है जो हमने नहीं डाली: ${planted.join(', ')}`);
      return { ok: false, asked, looked, bad, note };
    } // git is not started with such settings
    const got = git(['fetch', '-q'], dir),
      all = new Map(made.map((f) => [f, sent ? sent[f][1] : readFileSync(join(dir, f))])),
      t = got.code ? null : compareTree(git, dir, '@{u}', all);
    if (!t) note.push('GitHub की कॉपी से मिलान नहीं हो पाया: ' + plain(got.out.trim()).slice(0, 200));
    else {
      if (t.extra.length) bad.push(`GitHub पर ऐसी फाइलें हैं जो हमने नहीं बनाईं: ${t.extra.slice(0, 10).join(', ')}`);
      if (t.changed.length || t.missing.length)
        bad.push(`GitHub की कॉपी हमारी कॉपी से अलग है: ${[...t.changed, ...t.missing].slice(0, 10).join(', ')}`);
    }
  }
  return { ok: !bad.length, unfinished: bad.length > 0 && bad.every((x) => soft.has(x)), asked, looked, bad, note };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    // --base: the trial address of the host, before the real one is connected. Only such an address is taken.
    const i = process.argv.indexOf('--base'),
      base = i > 0 ? process.argv[i + 1] : undefined;
    if (i > 0 && !TRIAL.test(base ?? '')) throw new Error('--base में https://कुछ-नाम.pages.dev या https://कुछ-नाम.hostingersite.com जैसा पता दें');
    const r = await checkLive({ base }),
      log = join(ROOT, 'data', 'releases.jsonl');
    if (existsSync(log))
      appendFileSync(
        log,
        JSON.stringify({
          at: new Date().toISOString(),
          what: 'जाँचा',
          url: base ?? 'site',
          ok: r.ok,
          looked: r.looked,
          bad: r.bad.length,
        }) + '\n',
      );
    r.note.forEach((x) => console.log('ध्यान दें: ' + x));
    console.log(
      r.ok
        ? `जाँचे गए सभी ${r.looked} पेज और फाइलें ठीक हैं (${r.asked} बार देखा)। हर बार अलग पेज चुने जाते हैं।\nकिसी ने बिल्कुल नए पते पर पेज जोड़ा हो तो वह यहाँ नहीं दिखेगा; उसके लिए Google Search Console में "Pages" और "Security issues" भी देखें।`
        : r.unfinished
          ? `जाँच पूरी नहीं हुई, इसलिए अभी न ठीक कह सकते हैं न खराब:\n${r.bad.slice(0, 30).join('\n')}\n\n15 मिनट बाद दोबारा जाँचें। दूसरी बार भी यही आए तो Claude को दिखाएँ।`
          : `गड़बड़ी मिली:\n${r.bad.slice(0, 30).join('\n')}\n\nअभी-अभी भेजा है तो 5 मिनट बाद दोबारा जाँचें। फिर भी यही आए तो 06-Security की "हैक हो जाए तो" गाइड खोलें।`,
    );
    process.exitCode = r.ok ? 0 : 1;
  } catch (e) {
    console.error('जाँच नहीं हुई: ' + e.message);
    process.exitCode = 1;
  }
}
