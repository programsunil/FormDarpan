// Prepares the live website and, with --send, puts it online.
//   node tools/publish.mjs            build for live + scan + write into live/
//   node tools/publish.mjs --send     the same, then send live/ to GitHub, from where the host picks it up
//   --accept <code>                   go on after reading the questions; the code belongs to exactly those questions
// Exit codes: 0 done, 1 stopped by a problem, 2 needs the owner's confirmation.
import { readFileSync, writeFileSync, appendFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { build, writeChanged } from '../build.mjs';
import { scanFiles, sha256 } from '../src/lib/scan.mjs';
import { runGit, compareTree, treeOk, plantedIn, originOf, blob } from './git.mjs';
import { createStore } from '../admin/store.mjs';
import { dateHi, todayIST, plain } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const walk = (d, rel = '') => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (rel === '' && e.name === '.git' ? [] : e.isDirectory() ? walk(join(d, e.name), rel + e.name + '/') : [rel + e.name])) : []);
const show = (s) => String(s).split(/\r?\n/).map(plain).join('\n'); // git's own words, with any screen commands taken out
const few = (l, n = 12) => l.slice(0, n).join(', ') + (l.length > n ? ` और ${l.length - n} और` : '');

/** Fingerprints of our programs, the policy pages, each setting and each published post. */
const MOVES = 'content/pages/redirects.json';
export function identity(root) {
  const code = {}, cfg = JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8'));
  for (const d of ['src', 'tools', 'admin', 'content/pages']) for (const f of walk(join(root, d))) if (`${d}/${f}` !== MOVES) code[`${d}/${f}`] = sha256(readFileSync(join(root, d, f)));
  for (const f of readdirSync(root).filter((x) => /^(build\.mjs|preview\.mjs|package\.json)$|\.bat$/i.test(x))) code[f] = sha256(readFileSync(join(root, f)));
  if (existsSync(join(root, 'ask-first.json'))) code['content/ask-first.json'] = sha256(readFileSync(join(root, 'ask-first.json'))); // without it the sites that want to be asked would go online unnoticed
  const settings = {}; for (const [k, v] of Object.entries(cfg)) if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k2, v2] of Object.entries(v)) settings[`${k}.${k2}`] = v2; else settings[k] = v;
  const posts = {}; for (const f of walk(join(root, 'content/posts'))) { const b = readFileSync(join(root, 'content/posts', f)); if (JSON.parse(b).status === 'published') posts[f.replace(/\.json$/, '')] = sha256(b); }
  const list = join(root, 'content/vacancies.json'); if (existsSync(list)) posts._vacancies = sha256(readFileSync(list)); // the list of vacancies counts as one more piece of content
  const exams = join(root, 'content/exams.json'); if (existsSync(exams)) posts._exams = sha256(readFileSync(exams));
  if (existsSync(join(root, MOVES))) posts._redirects = sha256(readFileSync(join(root, MOVES))); // written by the panel, so it is compared like a post and not like the program
  return { code, settings, posts };
}
/** One fingerprint for all programs together; run-tests.mjs writes it down when every test has passed. */
export const codeMark = (code) => sha256(JSON.stringify(Object.entries(code).filter(([k]) => !k.startsWith('content/')).sort()));
/** "old-post → /result/", for the first sending. */
const oldWays = (root) => Object.entries(existsSync(join(root, MOVES)) ? JSON.parse(readFileSync(join(root, MOVES), 'utf8')) : {}).map(([a, b]) => `${a} → ${b}`).slice(0, 20).join(', ') || 'कोई नहीं';
const plainName = (k) => ({ _vacancies: 'भर्ती सूची', _exams: 'Exam Calendar', _redirects: 'पुराने पतों की सूची (redirects.json)' }[k] ?? k);
const differs = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).sort();
/** The policy text as readers see it, without its date. */
const policyOf = (files, date) => sha256(['privacy-policy', 'cookies-and-ads', 'terms', 'disclaimer', 'copyright'].map((s) => /<main[\s\S]*<\/main>/.exec(files.get(`${s}/index.html`)?.toString('utf8') ?? '')?.[0] ?? '').join('').replaceAll(date, ''));

/** Does the name server system know the domain of the site? 'yes', 'no' (never registered, or lapsed), or 'unsure' (no internet). Asked in a program of its own, because publish() goes step by step. */
export function domainState(url, run = spawnSync) {
  const code = "require('dns').promises.resolve(process.argv[1], 'SOA').then(() => 'yes', (e) => (e.code === 'ENODATA' ? 'yes' : e.code === 'ENOTFOUND' ? 'no' : 'unsure')).then((x) => process.stdout.write(x))";
  const r = run(process.execPath, ['-e', code, new URL(url).hostname.replace(/^www\./, '')], { encoding: 'utf8', timeout: 20000, windowsHide: true }); return ['yes', 'no'].includes(r.stdout) ? r.stdout : 'unsure';
}

export function publish({ root = ROOT, send = false, accept = '', today, git = runGit, message = 'content update', domain = () => 'yes' } = {}) {
  const out = join(root, 'live'), seenFile = join(root, 'data', 'published.json'), say = [], json = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d), stop = (...m) => ({ code: 1, text: [...say, ...m].join('\n') });
  const r = build({ root, out, production: true, write: false, ...(today ? { today } : {}) });
  r.warnings.forEach((w) => say.push('ध्यान दें: ' + w));
  const site = json(join(root, 'site.config.json')), listed = json(join(root, 'official-domains.json'), { domains: [] }).domains.map((d) => d.domain), last = json(seenFile, { hosts: [], pages: 0 }), seen = send ? last.release ?? { hosts: [], pages: 0, policy: last.policy } : last, now = identity(root), policy = { text: policyOf(r.files, site.policyDate), date: site.policyDate };
  // Two memories: what was prepared last, and what was really sent last. A yes given while preparing does not count for sending.
  const day = dateHi(today ?? todayIST()), wrote = json(join(root, 'data', 'posts-seen.json'), {}), first = !seen.settings || !seen.listed || !seen.code || !seen.posts;
  const s = scanFiles(r.files, { site, base: new URL(site.url).origin, listed });
  for (const f of walk(out)) if (!r.files.has(f) && !json(out + '.build-files.json', []).includes(f)) s.problems.push(`live/${f}: यह फाइल हमने नहीं बनाई। देखें कि यह कहाँ से आई, फिर हटाएँ।`);
  if (seen.policy && seen.policy.text !== policy.text && seen.policy.date === policy.date && policy.date !== day) s.problems.push(`प्राइवेसी या कुकी नीति बदली है, पर उसकी तारीख पुरानी है। एडमिन की सेटिंग में "नीति की तारीख" में यह लिखें: ${day}`);
  if (seen.posts?._vacancies && !now.posts._vacancies) s.problems.push('भर्ती सूची की फाइल (content/vacancies.json) नहीं मिली, जबकि पिछली बार थी। 5-backup-wapas-layen.bat से बैकअप वापस लाएँ');
  if (seen.posts?._exams && !now.posts._exams) s.problems.push('Exam Calendar की फाइल (content/exams.json) नहीं मिली, जबकि पिछली बार थी। 5-backup-wapas-layen.bat से बैकअप वापस लाएँ');
  if (s.problems.length) return stop('रोका गया, कुछ भी ऑनलाइन नहीं गया:', ...s.problems);
  if (r.files.size > 18000) say.push(`ध्यान दें: ${r.files.size} फाइलें हो गई हैं। Cloudflare के मुफ्त प्लान की सीमा 20,000 है; बहुत पुरानी पोस्ट हटाने या प्लान बदलने की तैयारी करें।`);

  const heavy = [...r.files].filter(([f]) => /^assets\/bharti\./.test(f)).map(([, b]) => Math.round(gzipSync(b).length / 1024))[0]; if (heavy > 450) say.push(`ध्यान दें: भर्ती सूची की फाइल दबकर भी ${heavy} KB की है। धीमे फोन पर देर लगेगी; सूची को राज्यों में बाँटने का समय आ गया है।`);
  const polite = ['esic.gov.in', 'esic.nic.in', 'ctet.nic.in', 'jac.jharkhand.gov.in', 'rrb.indianrailways.gov.in', 'rrbapply.gov.in'].filter((h) => [...r.files].some(([f, b]) => /\.(html|json)$/.test(f) && b.includes(h + '/'))); if (polite.length) say.push(`ध्यान दें: ये साइटें लिंक से पहले अनुमति माँगती हैं: ${polite.join(', ')}। अनुमति या वकील की राय अभी न ली हो तो 05-Legal की सूची देखें।`);

  const untested = (first || differs(seen.code, now.code).some((k) => !k.startsWith('content/'))) && json(join(root, 'data', 'tests.json'), {}).code !== codeMark(now.code), testWord = 'इस प्रोग्राम पर सारे टेस्ट अभी नहीं चले हैं। पहले 3-sab-test-chalayen.bat चलाएँ और "sab thik hai" (सब ठीक है) आने पर भेजें।';
  if (untested && send) return stop('रोका गया, कुछ भी ऑनलाइन नहीं गया:', testWord);
  const known = send ? domain(site.url) : 'yes', name = new URL(site.url).hostname; if (known === 'no') return stop('रोका गया, कुछ भी ऑनलाइन नहीं गया:', `${name} इंटरनेट पर दर्ज नहीं है। सेटिंग में पता सही है या नहीं, देखें; सही हो तो डोमेन चालू होने तक रुकें (03-Hosting/04)। पहले चालू था तो देखें कि उसकी तारीख तो नहीं निकल गई।`);
  const origin = originOf(out), ask = [], fresh = s.hosts.filter((h) => !seen.hosts.includes(h));
  if (fresh.length) ask.push(`ये साइटें पहली बार हमारे पेजों में आई हैं। हर एक खोलकर पक्का करें कि सही है: ${fresh.join(', ')}`);
  if (seen.open > 20 && r.open < seen.open * 0.6) ask.push(`खुली भर्तियाँ अचानक घट गईं: ${seen.open} से ${r.open}। तारीख निकलने से इतनी एक साथ कम हुई हों तो ठीक है; वरना पैनल में भर्ती सूची देखें`);
  if (seen.pages && r.pages < seen.pages * 0.8 && seen.pages - r.pages > 5) ask.push(`पेज अचानक घट गए: ${seen.pages} से ${r.pages}`);
  if (seen.pages && r.pages > seen.pages * 1.5 && r.pages - seen.pages > 60) ask.push(`पेज अचानक बढ़ गए: ${seen.pages} से ${r.pages}`);
  if (first) { // Nothing to compare with: the first launch, a new computer, or somebody removed the memory. Then every line that matters is shown.
    const c = site.ads || {}; ask.push(`इस कंप्यूटर से पहली बार भेज रहे हैं, इसलिए ये बातें एक बार मिला लें। एक लाइन भी अनजान या गलत लगे तो आगे न बढ़ें।
   पता: ${site.url}\n   संचालक: ${site.ownerName}, ${site.city}\n   ईमेल: ${[...new Set([site.email, site.grievanceEmail, site.securityEmail])].join(', ')}\n   विज्ञापन: ${c.mode === 'live' ? c.client : 'बंद'}${c.extraAdsTxt?.length ? `, ads.txt की और लाइनें: ${c.extraAdsTxt.join(' / ')}` : ''}
   सोशल: ${Object.values(site.social || {}).filter(Boolean).join(', ') || 'कोई नहीं'}\n   गिनती वाला टूल: ${site.cloudflareAnalyticsToken || 'बंद'}\n   Google और Bing के कोड: ${[site.googleVerification, site.bingVerification].filter(Boolean).join(', ') || 'कोई नहीं'}\n   .gov.in के बाहर की मानी हुई साइटें (${listed.length}; IBPS, LIC जैसी, पूरी सूची पैनल में है): ${listed.length ? few(listed, 40) : 'कोई नहीं'}\n   पोस्ट (${Object.keys(now.posts).filter((k) => !k.startsWith('_')).length}): ${few(Object.keys(now.posts).filter((k) => !k.startsWith('_')), 40)}\n   भर्ती सूची: ${now.posts._vacancies ? 'है, सबसे ऊपर की कुछ भर्तियाँ "सभी सरकारी भर्तियाँ" पेज पर देख लें' : 'खाली'}\n   Exam Calendar: ${now.posts._exams ? 'है, पेज खोलकर देख लें' : 'खाली'}\n   पुराने पते जो कहीं और जाते हैं: ${oldWays(root)}
   नीति और संपर्क वाले पेज: एडमिन के "बनी हुई साइट देखें" से "संपर्क और शिकायत" और "हमारे बारे में" खोलकर पढ़ लें`);
  } else {
    const odd = Object.keys(now.posts).filter((k) => now.posts[k] !== wrote[k] && now.posts[k] !== seen.posts[k]);
    if (odd.length) ask.push(`ये पोस्ट एडमिन पैनल के बाहर से बदली या जोड़ी गई हैं (बैकअप वापस लाने पर भी ऐसा दिखता है): ${few(odd.map((k) => plainName(k)))}\nहर एक खोलकर देखें। बदलाव आपका न हो तो आगे न बढ़ें।`);
  }
  if (seen.listed) { const more = listed.filter((d) => !seen.listed.includes(d)); if (more.length) ask.push(`"जाँची हुई साइट" की सूची में ये नई जुड़ी हैं। क्या आपने जोड़ी हैं? ${more.join(', ')}`); }
  if (seen.settings) { const d = differs(seen.settings, now.settings); if (d.length) ask.push(`ये सेटिंग पिछली बार से बदली हैं। क्या आपने बदली हैं?\n${d.map((k) => `   ${k}: ${JSON.stringify(now.settings[k] ?? '') || '(खाली)'}`).join('\n')}`); }
  if (seen.code) { const d = differs(seen.code, now.code); if (d.length) ask.push(`वेबसाइट का प्रोग्राम या नीति वाले पेज बदले हैं: ${few(d)}\nआपने खुद या किसी जानकार से नहीं बदलवाया तो "रुकें" दबाएँ और 06-Security की गाइड देखें।`); }
  if (send && seen.origin && origin !== seen.origin) ask.push(`भेजने का पता बदला है। पहले: ${plain(seen.origin)}\nअब: ${plain(origin)}\nआपने खुद नहीं बदला तो आगे न बढ़ें।`);
  // A name is quickly chosen, but until the owner has made the account anybody else may take it, and our readers would land there.
  const channels = Object.entries(site.social || {}).filter(([k, u]) => u && u !== seen.settings?.[`social.${k}`]).map(([k, u]) => `   ${k}: ${u}`);
  if (send && channels.length) ask.push(`ये चैनल पाठकों को दिखेंगे। हर एक को अभी ब्राउज़र में खोलकर देखें: क्या वह बन चुका है और आपका ही है? जो न बना हो, उसका खाना सेटिंग में खाली कर दें।\n${channels.join('\n')}`);
  if (send && first && origin) ask.push(`साइट यहाँ भेजी जाएगी: ${plain(origin)}\nयह आपका अपना GitHub पता होना चाहिए।`);
  if (send && first) ask.push('पहली बार ऑनलाइन जाने से पहले ये तीन काम हो चुके हों: नाम की ट्रेडमार्क खोज (03-Hosting/01), वकील से बात (05-Legal/01), Windows के अपडेट और फोल्डर पर ताला (06-Security/01)। एक भी बाकी हो तो रुकें।');
  if (known === 'unsure') ask.push(`${name} चालू है या नहीं, यह अभी पता नहीं चला (इंटरनेट धीमा या बंद हो सकता है)। ब्राउज़र में देख लें, तभी आगे बढ़ें।`);
  if (untested) ask.push(testWord);
  const key = sha256(JSON.stringify([ask, now, listed])).slice(0, 12);
  if (ask.length && accept !== key) return { code: 2, key, text: [...(accept ? ['सवाल पूछने के बाद कुछ और बदला है, इसलिए दोबारा पूछ रहा हूँ।'] : []), ...ask, ...say].join('\n\n') };

  const w = writeChanged(out, r.files); say.push(`लाइव फोल्डर तैयार: ${r.pages} पेज, ${r.posts} पोस्ट; ${w.written} फाइलें बदलीं, ${w.removed} हटीं। स्कैन में कोई गड़बड़ी नहीं मिली।`);
  if (seen.posts) { const d = differs(seen.posts, now.posts); if (d.length) say.push(`पिछली बार के बाद बदली पोस्ट: ${few(d.map(plainName), 20)}`); }
  const remember = (sent) => { mkdirSync(join(root, 'data'), { recursive: true }); const state = { hosts: [...new Set([...seen.hosts, ...s.hosts])], pages: r.pages, open: r.open, listed, origin, settings: now.settings, code: now.code, posts: now.posts, policy: sent ? policy : last.policy, at: new Date().toISOString() }; writeFileSync(seenFile, JSON.stringify({ ...state, sent: sent ? now.posts : last.sent, release: sent ? state : last.release })); };
  if (!send) { remember(false); return { code: 0, text: say.join('\n') }; }

  if (!existsSync(join(out, '.git'))) return stop('live फोल्डर अभी GitHub से नहीं जुड़ा है। 03-Hosting फोल्डर की गाइड देखें।');
  const planted = plantedIn(out); if (planted.length) return stop('रोका गया, कुछ भी ऑनलाइन नहीं गया: live फोल्डर की git सेटिंग में ऐसी चीज़ है जो हमने नहीं डाली:', ...planted, '06-Security की "हैक हो जाए तो" गाइड देखें।');
  if (git === runGit && !origin) return stop('रोका गया, कुछ भी ऑनलाइन नहीं गया: भेजने का पता नहीं मिला। 03-Hosting की गाइड का clone वाला कदम दोहराएँ।');
  createStore(root).backup(json(join(root, 'data', 'prefs.json'), {}).backupDir); // what is about to go out can be brought back, also when it was changed outside the panel
  if (git(['rev-parse', '-q', '--verify', 'HEAD'], out).code) git(['symbolic-ref', 'HEAD', 'refs/heads/main'], out); // a fresh clone may start on another name, but the host listens to main
  const add = git(['add', '-A'], out); if (add.code) return stop(show(add.out));
  if (git(['diff', '--cached', '--quiet'], out).code) { const c = git(['commit', '-q', '-m', String(message).replace(/[\r\n]+/g, ' ').slice(0, 120)], out); if (c.code) return stop(show(c.out)); } else say.push('पिछली बार से कुछ नहीं बदला।');
  // The last look before sending: what git holds must be the scanned files, no more, no less, byte for byte.
  const t = compareTree(git, out, 'HEAD', r.files); if (!treeOk(t)) return stop('रोका गया, कुछ भी ऑनलाइन नहीं गया: git में रखी फाइलें हमारी जाँची हुई फाइलों से अलग हैं।', ...(t ? [t.extra.length && `फालतू फाइलें: ${few(t.extra)}`, t.changed.length && `बदली हुई: ${few(t.changed)}`, t.missing.length && `गायब: ${few(t.missing)}`].filter(Boolean) : []), 'किसी ने live फोल्डर के अंदर छेड़छाड़ की हो सकती है। 06-Security की "हैक हो जाए तो" गाइड देखें।');
  // The branch is named, so a planted rule in live/.git/config cannot send something else.
  const on = (git(['symbolic-ref', '--short', 'HEAD'], out).text ?? '').trim() || 'main'; if (on !== 'main') return stop('GitHub पर मुख्य शाखा "main" नहीं है, इसलिए नहीं भेजा। GitHub → site-live → Settings में Default branch को main करें, live फोल्डर का नाम बदलें और 03-Hosting की गाइड का clone वाला कदम दोहराएँ।');
  const p = git(['push', '-u', 'origin', `HEAD:refs/heads/${on}`], out); if (p.code) return stop('GitHub पर नहीं गया:', ...(/rejected|fetch first|non-fast-forward/.test(p.out) ? ['GitHub पर ऐसा बदलाव है जो इस कंप्यूटर से नहीं गया। आपने किसी और जगह से नहीं भेजा तो किसी ने आपका GitHub खाता खोला हो सकता है: पासवर्ड बदलें और 06-Security की "हैक हो जाए तो" गाइड देखें।'] : []), show(p.out));
  if (!treeOk(compareTree(git, out, '@{u}', r.files))) return stop('GitHub पर पहुँची फाइलें हमारी जाँची हुई फाइलों से अलग हैं। 06-Security की "हैक हो जाए तो" गाइड देखें।');
  remember(true);
  // What is online now, for the live check and for the question "which version was up that day". live/ itself may already hold the next one.
  const at = new Date().toISOString(), commit = (git(['rev-parse', 'HEAD'], out).text ?? '').trim();
  writeFileSync(join(root, 'data', 'sent.json'), JSON.stringify({ at, commit, files: Object.fromEntries([...r.files].map(([f, b]) => [f, [sha256(b), blob(b)]])) }));
  appendFileSync(join(root, 'data', 'releases.jsonl'), JSON.stringify({ at, what: 'भेजा', url: site.url, commit, pages: r.pages, posts: r.posts, open: r.open, code: codeMark(now.code).slice(0, 12), node: process.version }) + '\n');
  say.push(/Everything up-to-date/.test(p.out) ? 'GitHub पर पहले से यही रूप था, इसलिए नया कुछ नहीं गया। ऑनलाइन साइट पर पुराना रूप दिख रहा हो (जैसे वापस लौटाने के बाद), तो कोई पोस्ट बदलकर दोबारा भेजें।' : 'GitHub पर भेज दिया। करीब दो मिनट बाद "लाइव साइट जाँचें" दबाएँ।'); return { code: 0, text: say.join('\n') };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), after = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : undefined; };
  try {
    const m = after('--message'), r = publish({ domain: domainState, send: a.includes('--send'), accept: after('--accept') ?? '', ...(m ? { message: m } : {}) });
    console.log(r.text); if (r.code === 2) console.log(`पुष्टि कोड: ${r.key}`); process.exitCode = r.code;
  } catch (e) { console.error('साइट तैयार नहीं हुई: ' + e.message); process.exitCode = 1; }
}
