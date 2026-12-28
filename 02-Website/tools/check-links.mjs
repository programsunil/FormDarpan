// Opens every outside link of the published posts, once a week. Government sites move, and a name they give up can end up
// with somebody else, so a link that was right in one month can be wrong in the next.
//   node tools/check-links.mjs         as many as two minutes allow: the posts first, then those looked at longest ago
//   node tools/check-links.mjs --sab   all of them, however long it takes
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadPosts } from '../src/lib/content.mjs';
import { loadVacancies, checkVacancy } from '../src/lib/vacancies.mjs';
import { checkExam, isOver, loadExams } from '../src/lib/exams.mjs';
import { LINK_KINDS, officialKind, movedTo } from '../src/lib/taxonomy.mjs';
import { hostOf, safeUrl, publicUrl, bodyLinks, plain, isShut } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
/** What our own reader says when a certificate is over, made for another name or signed by the site itself. A missing step in between is left to curl. */
const EXPIRED = /^(CERT_HAS_EXPIRED|ERR_TLS_CERT_ALTNAME_INVALID|DEPTH_ZERO_SELF_SIGNED_CERT)$/;
const titleOf = (b) => plain((/<title[^>]*>([^<]{1,300})/i.exec(b)?.[1] ?? '').replace(/\s+/g, ' ').trim()).slice(0, 120);

/** First way: our own reader. Follows forwarding by hand and keeps cookies, because some sites loop without them.
 *  `ok(host)` says whether a stop on the way is trusted; at the first strange one we stop, without opening it. */
async function viaFetch(url, fetchFn, ok) {
  const jar = new Map(),
    signal = AbortSignal.timeout(30000);
  let u = url;
  for (let i = 0; i < 9; i++) {
    const h = new URL(u).host,
      r = await fetchFn(u, {
        redirect: 'manual',
        headers: {
          'User-Agent': UA,
          'Accept-Language': 'hi,en;q=0.8',
          ...(jar.has(h) ? { Cookie: [...jar.get(h)].map(([k, v]) => `${k}=${v}`).join('; ') } : {}),
        },
        signal,
      });
    for (const c of r.headers.getSetCookie?.() ?? []) {
      const m = /^([^=;\s]+)=([^;]*)/.exec(c);
      if (m) {
        if (!jar.has(h)) jar.set(h, new Map());
        jar.get(h).set(m[1], m[2]);
      }
    }
    const to = r.status >= 300 && r.status < 400 && r.headers.get('location');
    if (to) {
      await r.body?.cancel();
      const next = safeUrl(new URL(to, u).href);
      if (!next) throw new Error('गलत पते पर भेज रहा है');
      if (!ok(hostOf(next))) return { strange: hostOf(next) };
      u = next;
      continue;
    }
    const html = /html/.test(r.headers.get('content-type') || '');
    let body = '';
    if (html) {
      const d = new TextDecoder();
      for await (const c of r.body ?? []) {
        body += d.decode(c, { stream: true });
        if (body.length > 60000) break;
      }
    } else await r.body?.cancel();
    return { code: r.status, final: u, title: titleOf(body), html };
  }
  throw new Error('बार-बार इधर-उधर भेज रहा है');
}
const curlOnce = (url, cookies, left) =>
  new Promise((done) =>
    execFile(
      join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'curl.exe'),
      [
        '-gsS',
        '--proto',
        '=http,https',
        '--max-time',
        String(Math.max(1, Math.ceil(left / 1000))),
        '--max-filesize',
        '300000',
        '-r',
        '0-60000',
        '-A',
        UA,
        '-b',
        cookies,
        '-D',
        '-',
        '-o',
        'NUL',
        '-w',
        '\n%{http_code} %{redirect_url}',
        url,
      ],
      { timeout: left + 3000, windowsHide: true, maxBuffer: 4e6 },
      (e, out) => {
        const m = /\n(\d{3}) (\S*)\s*$/.exec(out || '');
        done({
          exit: e && e.code !== 63 ? (typeof e.code === 'number' ? e.code : 1) : 0,
          code: Number(m?.[1] || 0),
          next: m?.[2] || '',
          cookies: [...(out || '').matchAll(/^set-cookie:[ \t]*([^=;\s]+)=([^;\r\n]*)/gim)].map((c) => [c[1], c[2]]),
        });
      },
    ),
  );
/** Second way: Windows' own curl, which trusts the same certificates as the browser. Exit code 60 means a bad certificate,
 *  28 too slow; 63 only says that the file was bigger than we wanted. Each stop is checked before it is opened. */
export async function runCurl(url, ok = () => true) {
  const jar = new Map(),
    end = Date.now() + 25000;
  let u = url;
  for (let i = 0; i < 9 && Date.now() < end; i++) {
    const h = new URL(u).host,
      r = await curlOnce(u, [...(jar.get(h) ?? [])].map(([k, v]) => `${k}=${v}`).join('; '), end - Date.now());
    if (r.exit) return { exit: r.exit, code: 0, final: u };
    if (!jar.has(h)) jar.set(h, new Map());
    for (const [k, v] of r.cookies) jar.get(h).set(k, v);
    if (!r.next) return { exit: 0, code: r.code, final: u };
    const next = safeUrl(r.next);
    if (!next || !ok(hostOf(next))) return { exit: 0, code: 0, final: u, strange: hostOf(r.next) || 'किसी अनजान पते' };
    u = next;
  }
  return { exit: 28, code: 0, final: u };
}

export async function checkLinks({ root = ROOT, fetchFn = fetch, curl = runCurl, today = new Date().toISOString(), limit = 110e3 } = {}) {
  const until = Date.now() + limit,
    skipped = new Map(),
    slow = new Map(); // the panel waits three minutes at most, so no new link is started after this
  let late = 0; // left for the next run only because the time was over
  const domFile = join(root, 'official-domains.json'),
    listed = existsSync(domFile) ? JSON.parse(readFileSync(domFile, 'utf8')).domains.map((d) => d.domain) : [];
  const stateFile = join(root, 'data', 'links.json');
  let old = {};
  try {
    old = JSON.parse(readFileSync(stateFile, 'utf8'));
  } catch {
    /* first time */
  }
  const where = new Map(); // address -> the places it is used
  for (const p of loadPosts(join(root, 'content', 'posts'))) {
    if (p.status !== 'published' || p.sample) continue;
    const add = (url, name) => {
      const u = publicUrl(url);
      if (u) where.set(u, [...(where.get(u) ?? []), `${p.shortTitle || p.title} › ${name}`]);
    };
    p.links.forEach((l) => add(l.url, l.label || LINK_KINDS[l.kind]));
    p.sources.forEach((s) => add(s.url, `स्रोत: ${s.name || hostOf(s.url)}`));
    for (const u of bodyLinks(p.body)) add(u, 'पोस्ट के अंदर');
  }
  const first = new Set(where.keys()); // a post is read by most, so its links are looked at in every run
  for (const v of loadVacancies(join(root, 'content', 'vacancies.json'))) {
    // the open rows of the vacancy list; those that are over are not shown any more
    if (v.hidden || isShut(v, today.slice(0, 10)) || checkVacancy(v, { listed }).errors.length) continue; // a row with a mistake is not on the site, and its address may be anybody's
    for (const [u, n] of [
      [v.notice, 'नोटिस'],
      [v.apply, 'आवेदन'],
    ])
      if (safeUrl(u)) where.set(safeUrl(u), [...(where.get(safeUrl(u)) ?? []), `भर्ती सूची: ${v.titleHi} › ${n}`]);
  }
  for (const e of loadExams(join(root, 'content', 'exams.json'))) {
    // the exams that are still to come
    if (isOver(e, today.slice(0, 10)) || checkExam(e, { listed }).errors.length) continue;
    const u = safeUrl(e.notice);
    where.set(u, [...(where.get(u) ?? []), `Exam Calendar: ${e.exam}`]);
  }
  const bad = [],
    note = [],
    state = {};
  const look = async (url) => {
    const was = old[url] ?? {},
      from = hostOf(url),
      ok = (h) => h === from || !!officialKind(h, listed);
    let r = null,
      err = '';
    const site = new URL(url).host;
    if (Date.now() > until || slow.get(site) > 1) {
      if (!(slow.get(site) > 1)) late++;
      skipped.set(site, (skipped.get(site) || 0) + 1);
      if (old[url]) state[url] = was;
      return;
    } // two time-outs: leave this site for today
    try {
      r = await viaFetch(url, fetchFn, ok);
    } catch (e) {
      err = e.name === 'TimeoutError' ? 'समय पर जवाब नहीं' : plain(e.cause?.code || e.message);
    }
    if (!r?.strange && (!r || r.code >= 400)) {
      const c = await curl(url, ok);
      if (c.exit === 28) slow.set(site, (slow.get(site) || 0) + 1);
      if (c.strange) r = { strange: c.strange };
      else if (c.exit === 60 || (c.exit && EXPIRED.test(err))) err = 'certificate';
      else if (c.exit === 0 && c.code) {
        r = { title: '', ...c };
        err = '';
      }
    }
    const say = (l, m) => l.push({ m, url, at: where.get(url)[0], more: where.get(url).length - 1 }),
      h = hostOf(r?.final ?? url);
    if (r?.strange) {
      state[url] = { ...was, on: today };
      return say(
        officialKind(from, listed) ? bad : note,
        `यह लिंक अब ${plain(r.strange)} पर या उससे होकर जाता है, जो सरकारी या जाँची हुई साइट नहीं है। लिंक तुरंत हटाएँ और नया पता ढूँढें`,
      );
    }
    const down = !r || r.code >= 500,
      fails = down || err ? (was.fails || 0) + 1 : 0;
    state[url] = { title: r?.title || was.title || '', fails, on: today };
    if (err === 'certificate')
      return say(bad, 'साइट का सुरक्षा प्रमाणपत्र खराब या खत्म है। लोगों को चेतावनी लिखें; कभी न कहें कि चेतावनी पार कर लो');
    if (!r && err === 'ECONNRESET') return say(note, 'साइट प्रोग्राम को बीच में ही काट देती है। ब्राउज़र में खुद खोलकर देखें'); // a dead site does not answer at all; this one hangs up on programs
    if (down)
      return fails > 1
        ? say(bad, `पिछली बार भी नहीं खुला था (${r ? r.code : err})`)
        : say(note, `अभी नहीं खुला (${r ? r.code : err})। कुछ घंटे बाद दोबारा जाँचें`);
    if (r.code === 404 || r.code === 410) return say(bad, `यह पेज अब नहीं है (${r.code})। नया लिंक ढूँढें`);
    if (r.code >= 400) return say(note, `साइट ने प्रोग्राम को रोका (${r.code})। ब्राउज़र में खुद खोलकर देखें`);
    const m = movedTo(from);
    if (m) say(note, `${from} पुराना पता है; नया ${m.to} है`);
    else if (h !== from) say(note, `अब ${h} पर खुलता है। वहीं का सीधा लिंक डालें`);
    else if (new URL(url).pathname.length > 1 && new URL(r.final).pathname === '/' && !new URL(r.final).search)
      say(note, 'अंदर के पेज की जगह साइट का मुख्य पेज खुल रहा है');
    else if (was.title && r.html && !r.title) say(note, `पहले इस पेज का नाम "${was.title}" था, अब कोई नाम नहीं है। खोलकर देखें`);
    else if (was.title && r.title && was.title !== r.title) say(note, `पेज का नाम बदला है: "${was.title}" से "${r.title}"। खोलकर देखें`);
  };
  // The posts come first, then the links looked at longest ago, so none is left out for ever. One site gets at most two questions at a time; different sites are asked together.
  const hosts = Map.groupBy(
      [...where.keys()].sort((a, b) => first.has(b) - first.has(a) || (old[a]?.on ?? '').localeCompare(old[b]?.on ?? '')),
      (u) => new URL(u).host,
    ),
    lanes = [...hosts.values()].flatMap((l) => [l.filter((_, i) => i % 2 === 0), l.filter((_, i) => i % 2)]).filter((l) => l.length);
  await Promise.all(
    Array.from({ length: 8 }, async () => {
      while (lanes.length) for (const u of lanes.shift()) await look(u);
    }),
  );
  mkdirSync(join(root, 'data'), { recursive: true });
  writeFileSync(stateFile, JSON.stringify(state, null, 1));
  const left = [...skipped.values()].reduce((a, b) => a + b, 0); // A broken link stays on the list until it was opened again or is not used any more: this run may not have reached it.
  let last = {};
  try {
    last = JSON.parse(readFileSync(join(root, 'data', 'links-last.json'), 'utf8'));
  } catch {
    /* first time */
  }
  const seen = new Set(Object.keys(state).filter((u) => state[u].on === today)),
    still = (last.bad ?? []).filter((x) => where.has(x.url) && !seen.has(x.url)).map((x) => ({ ...x, at: where.get(x.url)[0] }));
  const never = [...where.keys()].filter((u) => !state[u]?.on).length;
  writeFileSync(
    join(root, 'data', 'links-last.json'),
    JSON.stringify({ on: today, total: where.size - left, skipped: left, never, all: where.size, bad: [...bad, ...still], note }, null, 1),
  );
  return { ok: !bad.length, total: where.size - left, skipped: left, late, slow: [...slow].filter(([, n]) => n > 1).map(([h]) => h), sites: [...skipped.keys()], bad, note };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const r = await checkLinks(process.argv.includes('--sab') ? { limit: Infinity } : {}),
      show = (l) => l.map((x) => `- ${x.at}${x.more ? ` (और ${x.more} जगह)` : ''}\n  ${x.m}\n  ${x.url}`).join('\n');
    console.log(
      `${r.total} लिंक खोले।${r.late ? ` एक बार में दो मिनट ही लगते हैं, इसलिए ${r.late} लिंक बचे। अगली बार पहले छपी पोस्ट के, फिर यही बचे हुए खुलेंगे। सारे एक साथ: node tools/check-links.mjs --sab` : ''}${r.slow.length ? ` इन साइटों ने समय पर जवाब नहीं दिया, कुछ घंटे बाद दोबारा जाँचें: ${r.slow.join(', ')}।` : ''}`,
    );
    if (r.bad.length) console.log(`\nठीक करें (${r.bad.length}):\n${show(r.bad)}`);
    if (r.note.length) console.log(`\nएक बार देख लें (${r.note.length}):\n${show(r.note)}`);
    if (!r.bad.length && !r.note.length && !r.skipped) console.log('सब ठीक खुले।');
    console.log(
      '\nलिंक खुलने का मतलब यह नहीं कि उसके अंदर की तारीख नहीं बदली। जिन भर्तियों की आखिरी तारीख पास है, उनका नोटिस पेज खुद देखें।',
    );
    process.exitCode = r.ok ? 0 : 1;
  } catch (e) {
    console.error('जाँच नहीं हुई: ' + e.message);
    process.exitCode = 1;
  }
}
