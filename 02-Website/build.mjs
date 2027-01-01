// Turns content/ into a finished website in dist/.   node build.mjs [--production] [--ads-preview] [--out folder]
import { askFirst } from './src/lib/ask.mjs';
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { join, dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { loadPosts, checkPost, byNewest } from './src/lib/content.mjs';
import { html, inr, todayIST, isDate, esc, examKey, examName, isSlug, bodyLinks, isLate, lastDay, lastKey } from './src/lib/util.mjs';
import { TYPES, STATES, STATES_EN, QUALS, QUAL_NAME, QUAL_EN, qualFull, nameProblem, unsafe } from './src/lib/taxonomy.mjs';
import { png, emblem } from './src/lib/png.mjs';
import { loadVacancies, openVacancies, closedVacancies, withPosts, toColumns } from './src/lib/vacancies.mjs';
import { loadExams, openExams, examLines } from './src/lib/exams.mjs';
import { cloudflareHeaders, htaccess, redirectText, NO_AD_PATHS, SPECULATION } from './src/lib/headers.mjs';
import { homePage, lastDatePage } from './src/templates/home.mjs';
import { postPage } from './src/templates/post.mjs';
import { listPages } from './src/templates/list.mjs';
import { vacancyPages, closedPage, SHUT, eligible, EDU } from './src/templates/vacancies.mjs';
import { packed, duo, stateText, stateOf } from './src/templates/parts.mjs';
import * as pages from './src/templates/pages.mjs';

export const ROOT = dirname(fileURLToPath(import.meta.url));
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));
const hasPlaceholder = (v) => JSON.stringify(v).includes('CHANGE-ME');

/** @returns {{pages:number, posts:number, drafts:number, warnings:string[], out:string}} */
export function build({
  root = ROOT,
  out = join(root, 'dist'),
  production = false,
  adsPreview = false,
  today = todayIST(),
  source = null,
  vacancies = null,
  exams = null,
  write = true,
} = {}) {
  const site = readJson(join(root, 'site.config.json'));
  const sites = existsSync(join(root, 'official-domains.json'))
      ? readJson(join(root, 'official-domains.json')).domains.map((d) => ({
          domain: d.domain,
          name: String(d.note || d.domain)
            .split(';')[0]
            .trim(),
        }))
      : [],
    listed = sites.map((d) => d.domain);
  const warnings = [];
  if (hasPlaceholder(site)) {
    const missing = Object.entries(site)
      .filter(([, v]) => hasPlaceholder(v))
      .map(([k]) => k)
      .join(', ');
    if (production) throw new Error(`site.config.json में ये चीजें अभी भरी नहीं हैं: ${missing}`);
    warnings.push(`लाइव करने से पहले site.config.json में भरें: ${missing}`);
  }
  if (production) {
    const empty = ['name', 'nameEn', 'ownerName', 'city', 'email', 'grievanceEmail', 'securityEmail'].filter(
      (k) => !String(site[k] ?? '').trim(),
    );
    if (empty.length) throw new Error(`site.config.json में ये खाली हैं: ${empty.join(', ')}। एडमिन की सेटिंग में भरें`);
  }
  const adsOn = site.ads.mode === 'live';
  if ((adsPreview || adsOn) && !production) site.ads.mode = 'preview'; // on this computer only empty boxes: looking at one's own ads can cost the AdSense account
  if (production && site.ads.mode === 'preview')
    throw new Error('ads.mode "preview" सिर्फ देखने के लिए है; लाइव साइट के लिए "off" या "live" रखें');
  if (adsOn && !/^ca-pub-\d{16}$/.test(site.ads.client)) throw new Error('ads.client "ca-pub-" और 16 अंकों का होना चाहिए');
  const base = hasPlaceholder(site.url) ? 'http://127.0.0.1:4701' : new URL(site.url).origin;
  if (production)
    for (const v of [site.name, site.nameEn, new URL(base).hostname])
      if (nameProblem(v)) throw new Error(`वेबसाइट का नाम बदलें: ${nameProblem(v)}`);
  if (production && !base.startsWith('https://')) throw new Error('site.config.json में url https:// से शुरू होना चाहिए');

  if (production) {
    // The site is made only from our own code. Other people's packages are the usual way in for attackers.
    const pk = existsSync(join(root, 'package.json')) ? readJson(join(root, 'package.json')) : {};
    if (
      ['dependencies', 'devDependencies', 'optionalDependencies', 'peerDependencies'].some((k) => Object.keys(pk[k] || {}).length) ||
      existsSync(join(root, 'node_modules'))
    )
      throw new Error('बाहर का कोड (npm package या node_modules) मिला। लाइव साइट सिर्फ अपने कोड से बनती है; पहले उसे हटाएँ');
  }

  // Posts: published ones must pass every check, drafts are left out.
  // A sentence that would be cut off on the page may hold a condition: better no page than half a rule.
  const all =
    source ??
    loadPosts(join(root, 'content', 'posts'), null, (slug, gone, draft) => {
      if (draft) return warnings.push(`ड्राफ्ट ${slug}: छापने से पहले ठीक करें: ${gone.join('; ')}`);
      throw new Error(`${slug}: यह पोस्ट में पूरा नहीं दिखेगा, इसलिए साइट नहीं बनी। पैनल में छोटा करें: ${gone.join('; ')}`);
    });
  const posts = [];
  for (const p of all) {
    if (p.status !== 'published') continue;
    if (p.sample && production) {
      warnings.push(`${p.slug}: नमूना पोस्ट लाइव साइट में नहीं डाली गई`);
      continue;
    }
    const r = checkPost(p, { today, listed });
    if (r.errors.length) throw new Error(`${p.slug}: ${r.errors.join('; ')}`);
    r.warnings.forEach((w) => warnings.push(`${p.slug}: ${w}`));
    posts.push(p.createdOn ? p : { ...p, createdOn: p.updatedOn || p.checkedOn }); // a post written by hand may lack it, and feeds need a date
  }
  posts.sort(byNewest);
  // The list of all open vacancies: the short rows and our own full posts together.
  const known = vacancies ?? loadVacancies(join(root, 'content', 'vacancies.json'), (id, gone) => warnings.push(`भर्ती सूची, ${id}: पूरा नहीं दिखेगा: ${gone.join('; ')}`));
  const open = openVacancies(known, {
    today,
    listed,
    warn: (m) => warnings.push(m),
  });
  const ask = askFirst(root),
    waiting = open.filter((r) => ask(r.notice, r.apply)),
    strict = site.askFirst !== 'show',
    closed = closedVacancies(known, { today, listed }).filter((r) => !(production && strict && ask(r.notice, r.apply)));
  if (waiting.length)
    warnings.push(
      `${waiting.length} भर्तियाँ ऐसी सरकारी साइटों की हैं जो लिंक लगाने से पहले पूछने को कहती हैं। ${strict ? 'इजाज़त आने तक वे लाइव साइट पर नहीं जातीं' : 'सेटिंग के हिसाब से वे लाइव साइट पर भी दिखेंगी'} (05-Legal/05-link-ki-anumati.md)`,
    );
  for (const p of posts) {
    const h = ask(...[...p.links, ...p.sources].map((l) => l.url));
    if (h) warnings.push(`${p.slug}: ${h} लिंक लगाने से पहले पूछने को कहती है`);
  }
  const rows = withPosts(
    production && strict ? open.filter((r) => !waiting.includes(r)) : open,
    posts.filter((p) => !p.sample || !production),
    today,
    (m) => warnings.push(m),
  );
  // Dates of coming exams: rows of the file and exams of our own posts, each once. Made here once, because the menu of every page asks for it.
  const dates = openExams(exams ?? loadExams(join(root, 'content', 'exams.json')), { today, listed, warn: (m) => warnings.push(m) }),
    held = dates.filter((e) => ask(e.notice));
  if (held.length)
    warnings.push(
      `Exam Calendar की ${held.length} लाइनों का नोटिस ऐसी सरकारी साइटों पर है जो लिंक लगाने से पहले पूछने को कहती हैं (${held
        .map((e) => e.id)
        .slice(0, 5)
        .join(
          ', ',
        )}${held.length > 5 ? ' ...' : ''})। ${strict ? 'इजाज़त आने तक वे लाइव साइट पर नहीं जातीं' : 'सेटिंग के हिसाब से वे लाइव साइट पर भी दिखेंगी'}`,
    );
  const calendar = examLines(production && strict ? dates.filter((e) => !held.includes(e)) : dates, posts, today, (m) => warnings.push(m));

  // Everything is prepared in memory first. If any page fails, the finished site on disk stays untouched.
  const files = new Map();
  const urls = [];
  let count = 0;
  const put = (path, body) => {
    const p = path.replace(/^\//, '');
    if (!p || p.split('/').includes('..')) throw new Error('गलत पता: ' + path);
    if (files.has(p)) throw new Error(`एक ही पते पर दो पेज: ${path}`);
    files.set(p, Buffer.isBuffer(body) ? body : Buffer.from(body, 'utf8'));
  };
  const page = (path, body, { sitemap = true, mod = '' } = {}) => {
    put(path.endsWith('/') ? path + 'index.html' : path, body);
    count++;
    if (sitemap && !body.includes('content="noindex')) urls.push([path, mod]);
  };

  // Scripts and styles get a fingerprint in their name, so browsers can keep them for a year.
  const names = {};
  for (const f of readdirSync(join(root, 'src', 'assets'))) {
    if (!/^[a-z-]+\.(js|css)$/.test(f)) throw new Error(`src/assets/${f}: इस फोल्डर की हर फाइल सबको दिखती है। यहाँ सिर्फ .js और .css रखें`);
    // Remarks on lines of their own are for us, not for a reader's phone: 2 KB less. A remark with something behind it on its line stays.
    const raw = readFileSync(join(root, 'src', 'assets', f)),
      body = Buffer.from(raw.toString('utf8').replace(f.endsWith('.css') ? /^\/\*(?:(?!\*\/)[\s\S])*\*\/[ \t]*\r?\n/gm : /^[ \t]*(?:\/\/[^\r\n]*|\/\*\*(?:(?!\*\/)[^\r\n])*\*\/)[ \t]*\r?\n/gm, ''));
    if (f === 'sw.js') {
      put('sw.js', body);
      continue;
    }
    const h = createHash('sha256').update(body).digest('hex').slice(0, 10);
    names[f] = `/assets/${f.replace(/(\.\w+)$/, `.${h}$1`)}`;
    put(names[f].slice(1), body);
  }
  const pack = Buffer.from(JSON.stringify(toColumns(rows.map((r) => packed(r, today)))), 'utf8'),
    data = `/assets/bharti.${createHash('sha256').update(pack).digest('hex').slice(0, 10)}.json`;
  put(data.slice(1), pack);
  // The remarks in English, by the id of the row: fetched only when somebody opens a vacancy, so the lists do not get heavier.
  const said = Object.fromEntries(rows.filter((r) => r.note && r.noteEn && !r.page).map((r) => [r.id, r.noteEn])),
    sentences = Buffer.from(JSON.stringify(said), 'utf8'),
    remarks = Object.keys(said).length ? `/assets/shart.${createHash('sha256').update(sentences).digest('hex').slice(0, 10)}.json` : '';
  if (remarks) put(remarks.slice(1), sentences);
  const groups = { state: {}, qual: {}, exam: {} };
  for (const p of posts) {
    (groups.state[p.state] ??= []).push(p);
    if (['job', 'admission'].includes(p.type)) for (const q of p.quals) if (EDU.includes(q)) (groups.qual[q] ??= []).push(p);
  }
  const near = { state: Object.groupBy(rows, (r) => r.state), qual: Object.fromEntries(EDU.map((q) => [q, eligible(rows, q)])) };
  for (const s of Object.keys(near.state)) groups.state[s] ??= [];
  for (const q of EDU) if (near.qual[q].length) groups.qual[q] ??= [];
  for (const p of posts) {
    const k = examKey(p.exam);
    if (isSlug(k)) (groups.exam[k] ??= []).push(p);
  }
  for (const k of Object.keys(groups.exam)) if (groups.exam[k].length < 2) delete groups.exam[k];
  const biggest = Object.fromEntries(
    Object.entries(near.state).map(([s, l]) => [s, [...l].sort((a, b) => (b.posts || 0) - (a.posts || 0)).slice(0, 12)]),
  );
  const ctx = {
    site,
    base,
    posts,
    rows,
    closed,
    exams: calendar,
    data,
    remarks,
    biggest,
    groups,
    today,
    listed,
    sites: sites.filter((x) => !unsafe(x.domain)),
    year: Number(today.slice(0, 4)),
    asset: (f) => {
      if (!names[f]) throw new Error('asset ' + f);
      return names[f];
    },
  };

  // When a page last changed, as far as we know it: the newest date among the things it shows. Unknown stays empty, never "today".
  const fresh = (ps, rs = []) =>
    [...ps.map((p) => p.updatedOn || p.createdOn), ...rs.map((r) => r.checkedOn)]
      .filter((d) => isDate(d) && d <= today)
      .reduce((a, b) => (a > b ? a : b), '');
  /** Different things on a list; an open form of our own stands in both lists and counts once. */
  const entries = (ps, rs = []) => {
    const own = new Set(ps.map((p) => `/${p.slug}/`));
    return ps.length + rs.filter((r) => !own.has(r.page)).length;
  };
  const newest = fresh(posts, rows);
  page('/', homePage(ctx), { mod: newest });
  for (const p of posts) {
    let body;
    try {
      body = postPage(ctx, p);
    } catch (e) {
      throw new Error(`${p.slug}: ${e.message}`);
    }
    page(`/${p.slug}/`, body, { mod: p.updatedOn || p.createdOn });
  }
  // What each kind of post is called: [title for search engines after the year, the Hindi half of the heading, description].
  const KIND_WORDS = {
    job: [
      'नई सरकारी भर्ती और Online Form',
      'नई सरकारी भर्ती',
      'नई सरकारी भर्ती की List: Total Posts, Qualification और Last Date, सीधे सरकारी Notice के Link के साथ।',
    ],
    'admit-card': [
      'एडमिट कार्ड Download और Exam Date',
      'और परीक्षा की तारीख',
      'नए Admit Card, Exam Date और Download का सरकारी Link, हर सूचना Notice से मिलाई हुई।',
    ],
    result: [
      'सरकारी परीक्षा का रिजल्ट और Cut Off',
      'रिजल्ट और कटऑफ',
      'सरकारी परीक्षाओं के नए Result, Cut Off और आगे का तरीका, सरकारी Link के साथ।',
    ],
    'answer-key': ['आंसर की और आपत्ति की Last Date', 'आंसर की और आपत्ति', 'नई Answer Key, आपत्ति की Last Date और Fee, सरकारी Link के साथ।'],
    syllabus: [
      'सिलेबस, Exam Pattern और Model Paper',
      'सिलेबस और परीक्षा का तरीका',
      'सरकारी परीक्षाओं का Syllabus, Exam Pattern और Model Paper, सरकारी Notice से।',
    ],
    admission: ['एडमिशन Form और Last Date', 'एडमिशन के Form', 'चालू Admission Form, Fee और Last Date, सरकारी Notice के Link के साथ।'],
    yojana: [
      'Online Form और ज़रूरी कागज़',
      'किसे मिलेगी, Form कैसे भरें',
      'सरकारी योजना: किसे मिलेगी, कौन-से Documents लगेंगे और Form कहाँ भरें।',
    ],
    service: ['Online कैसे बनवाएँ', 'Online कैसे करें', 'Certificate, OTR और दूसरी सरकारी सेवाएँ Online कैसे करें, एक-एक Step में।'],
  };
  /** "Bihar Sarkari Jobs 2027: बिहार सरकारी भर्ती"; where both names are long, the Hindi one stays in the heading only. */
  const stateTitle = (s) => {
    const t = `${STATES_EN[s]} Sarkari Jobs ${ctx.year}: `,
      long = t + (s === 'all-india' ? 'पूरे भारत की भर्ती' : `${STATES[s]} सरकारी भर्ती`);
    return [...long].length > 65 ? `${t}सरकारी भर्ती और Result` : long;
  };
  const lists = [
    ...Object.entries(TYPES).map(([k, T]) => ({
      base: `/${T.path}/`,
      title: `${T.name} ${ctx.year}: ${KIND_WORDS[k][0]}`,
      h1: /^[A-Z][a-zA-Z ]+$/.test(T.name) ? duo(`${T.name} ${ctx.year}`, KIND_WORDS[k][1]) : `${T.name} ${ctx.year}`,
      crumb: T.name,
      desc: KIND_WORDS[k][2],
      intro:
        k === 'job'
          ? 'Last Date के क्रम में। पंचायत से केंद्र तक सभी भर्तियाँ "Jobs" वाले Page पर हैं।'
          : 'सबसे नई Update सबसे ऊपर है। हर Page पर सरकारी Source का Link और मिलान की तारीख लिखी है।',
      introEn:
        k === 'job'
          ? 'In order of the last date. All vacancies, from panchayat to central government, are on the Jobs page.'
          : 'The newest update comes first. Every page links to the official source and names the day it was compared with it.',
      posts: ['result', 'answer-key'].includes(k)
        ? posts
            .filter((p) => p.type === k)
            .sort((a, b) =>
              (b.dates.resultDate || b.updatedOn || b.createdOn).localeCompare(a.dates.resultDate || a.updatedOn || a.createdOn),
            )
        : posts.filter((p) => p.type === k),
      rows: k === 'job' ? rows.filter((r) => r.page && r.kind !== 'admission') : [],
      thin: k !== 'job' && posts.filter((p) => p.type === k).length < 3,
    })),
    ...Object.keys(groups.state).map((s) => ({
      base: `/state/${s}/`,
      title: stateTitle(s),
      h1: duo(`${STATES_EN[s]} Jobs`, `${stateOf(s)} की सरकारी भर्तियाँ`),
      crumb: stateText(s),
      desc: `${STATES_EN[s]} Sarkari Jobs: ${stateOf(s)} की खुली सरकारी भर्तियाँ, पंचायत और जिले से लेकर राज्य तक, Last Date के साथ। Admit Card और Result भी।`,
      intro: near.state[s]
        ? html`<span class="count">${inr(near.state[s].length)}</span> Jobs खुली हैं, पंचायत से ऊपर की ओर।`
        : `${stateOf(s)} से जुड़ी सभी Updates, नई सबसे ऊपर।`,
      introEn: near.state[s]
        ? s === 'all-india'
          ? 'Government jobs that do not belong to one state. A few still ask for residence in certain states, so read the notice.'
          : `Government jobs in ${STATES_EN[s]}, from panchayat level upwards.`
        : `All updates for ${STATES_EN[s]}, the newest first.`,
      posts: groups.state[s],
      rows: near.state[s] || [],
      grouped: true,
      query: `#state=${s}`,
      thin: entries(groups.state[s], near.state[s]) < 5,
    })),
    ...Object.keys(groups.qual).map((q) => ({
      base: `/yogyata/${q}/`,
      title: `${qualFull(q)} Sarkari Jobs ${ctx.year}: ${QUALS[q].hi} के लिए भर्ती`,
      h1: duo(`${QUAL_NAME[q]} Jobs`, `${QUALS[q].hi} के लिए सरकारी भर्ती`),
      crumb: qualFull(q),
      desc: `${qualFull(q)} उम्मीदवारों के लिए Sarkari Jobs की List, Last Date के साथ।`,
      intro: `जो Form ${qualFull(q)} वाले भर सकते हैं, Last Date के क्रम में।`,
      introEn: q === 'none' ? 'Forms without a condition on schooling, in order of the last date.' : `Jobs that ask for this qualification (${QUAL_EN[q]}) or for less, in order of the last date.`,
      posts: groups.qual[q],
      rows: near.qual[q],
      query: `#edu=${q}`,
      thin: true,
    })), // for readers; search engines would see twelve pages that are nearly the same
    // One lasting address per exam, whatever the year: links and trust collect here instead of starting again each time.
    ...Object.keys(groups.exam).map((k) => ({
      base: `/pariksha/${k}/`,
      title: `${examName(k)}: Vacancy, Admit Card, Result और Syllabus`,
      h1: duo(examName(k), 'की सभी सूचनाएँ'),
      crumb: examName(k),
      desc: `${examName(k)} की सभी सूचनाएँ एक जगह: Apply Online, Exam Date, Admit Card, Answer Key और Result।`,
      intro: `${examName(k)} से जुड़ी हर Update यहीं जुड़ती रहेगी, नई सबसे ऊपर। पुराने साल की Updates भी यहीं मिलेंगी।`,
      introEn: `Every update about ${examName(k)} is collected here, the newest first, earlier years included.`,
      posts: groups.exam[k],
      thin: groups.exam[k].length < 3,
    })),
  ];
  for (const l of lists) for (const x of listPages(ctx, l)) page(x.path, x.html, { mod: fresh(l.posts, l.rows) });
  for (const x of vacancyPages(ctx)) page(x.path, x.html, { mod: fresh([], rows) });
  page(SHUT, closedPage(ctx), { mod: newest });
  page('/last-date/', lastDatePage(ctx), { mod: newest });
  page('/search/', pages.searchPage(ctx));
  page('/mere-liye/', pages.finderPage(ctx));
  page('/tools/', pages.toolsPage(ctx));
  page('/tools/umar-calculator/', pages.agePage(ctx));
  page('/tools/photo-resize/', pages.photoPage(ctx));
  page('/asli-site/', pages.realSitePage(ctx));
  page('/exam-calendar/', pages.examPage(ctx), { mod: fresh([], calendar) });
  page('/404.html', pages.notFoundPage(ctx), { sitemap: false });
  page('/offline/', pages.offlinePage(ctx), { sitemap: false });

  // Text pages: first line "# English name | Hindi name", second line "> description", {{name}} is filled from site.config.json.
  const dir = join(root, 'content', 'pages');
  for (const f of existsSync(dir)
    ? readdirSync(dir)
        .filter((x) => x.endsWith('.md'))
        .sort()
    : []) {
    const flags = { ads: adsOn, analytics: !!site.cloudflareAnalyticsToken };
    // {{#ads}}...{{/ads}} stays only when ads are on, {{^ads}}...{{/ads}} only when they are off: the policy always matches the settings.
    const text = readFileSync(join(dir, f), 'utf8')
      .replace(/\r\n/g, '\n')
      .replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (m, how, k, body) => {
        if (!(k in flags)) throw new Error(`${f}: ${k}`);
        return flags[k] === (how === '#') ? body : '';
      })
      .replace(/\{\{(\w+)\}\}/g, (m, k) => {
        // the name and the town in English letters are optional; without them the English text takes the ones it has
        const v = k === 'host' ? new URL(base).host : k === 'ownerNameEn' ? site[k] || site.ownerName : k === 'cityEn' ? site[k] || site.city : site[k];
        if (typeof v !== 'string' && typeof v !== 'number') throw new Error(`${f}: ${m} site.config.json में नहीं है`);
        return String(v).includes('CHANGE-ME') ? '(यहाँ आपकी जानकारी आएगी)' : v;
      });
    const m = /^# (.+?)(?: \| (.+))?\n+> (.+)\n([\s\S]*)$/.exec(text.trim()); // one name only: a page out of a backup from before 28 December 2026
    if (!m) throw new Error(`${f}: पहली लाइन "# English नाम | हिंदी नाम" और दूसरी "> विवरण" होनी चाहिए`);
    const slug = f.slice(0, -3);
    if (!NO_AD_PATHS.includes(`/${slug}/`)) throw new Error(`${f}: नया नीति पेज पहले src/lib/headers.mjs की NO_AD_PATHS सूची में जोड़ें`);
    page(`/${slug}/`, pages.textPage(ctx, { slug, name: m[1], hi: m[2], desc: m[3], text: m[4] }));
  }

  put(
    'search-index.json',
    JSON.stringify(
      posts
        .filter((p) => !p.sample || !production)
        .slice(0, 6000)
        .map((p) => ({
          s: p.slug,
          t: p.title,
          n: (/[\u0900-\u097f]/.test(p.title) && p.en.title) || undefined, // the English name, where the other one has Hindi in it
          o2: p.org,
          k: [p.titleHi, p.shortTitle, p.org, p.advtNo, STATES[p.state], TYPES[p.type].hi, TYPES[p.type].en].filter(Boolean).join(' '),
          c: p.type,
          r: p.state,
          q: p.quals,
          e: lastDay(p.dates, today),
          z: (!isLate(p.dates, today) && p.dates.lateEnd) || undefined,
          j: isLate(p.dates, today) || undefined,
          a: [p.age.min, p.age.max],
          y: (p.age.max === null && !!p.age.note) || undefined, // what the notice says about the upper limit, or that there is none, stands in words only
          o: p.age.asOn,
          m: p.age.maxOn || undefined,
          b: p.dates.applyStart || undefined,
          bt: p.tentative.includes('applyStart') || undefined,
          x: p.cancelled || undefined,
          l: p.tentative.includes(lastKey(p.dates, today)) || undefined,
          zt: (p.dates.lateEnd && p.tentative.includes('lateEnd')) || undefined, // that later day is a guess
          u: p.updatedOn || p.createdOn,
        })),
    ),
  );
  put(
    'feed.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${esc(site.name)}</title><link>${base}/</link><description>${esc(site.tagline)}</description><language>hi</language><atom:link href="${base}/feed.xml" rel="self" type="application/rss+xml"/>${posts
      .filter((p) => !p.sample)
      .slice(0, 40)
      .map(
        (p) =>
          `<item><title>${esc(p.cancelled ? `भर्ती रद्द: ${p.title}` : p.title)}</title><link>${base}/${p.slug}/</link><guid isPermaLink="true">${base}/${p.slug}/</guid><pubDate>${new Date((p.updatedOn || p.createdOn) + 'T03:30:00Z').toUTCString()}</pubDate><description>${esc(p.summary)}</description></item>`,
      )
      .join('')}</channel></rss>`,
  );
  const maps = [];
  for (let i = 0; i * 5000 < urls.length; i++) maps.push(urls.slice(i * 5000, (i + 1) * 5000));
  maps.forEach((m, i) =>
    put(
      maps.length === 1 ? 'sitemap.xml' : `sitemap-${i + 1}.xml`,
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${m.map(([u, d]) => `<url><loc>${base}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('')}</urlset>`,
    ),
  );
  if (maps.length > 1)
    put(
      'sitemap.xml',
      `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${maps.map((_, i) => `<sitemap><loc>${base}/sitemap-${i + 1}.xml</loc></sitemap>`).join('')}</sitemapindex>`,
    );
  const training = [
    'GPTBot',
    'CCBot',
    'Google-Extended',
    'Applebot-Extended',
    'ClaudeBot',
    'meta-externalagent',
    'Bytespider',
    'Amazonbot',
  ];
  put(
    'robots.txt',
    `User-agent: *\nAllow: /\n${site.blockAiTraining ? `\n# These collect text to train AI models. Search engines are not affected.\n${training.map((b) => `User-agent: ${b}`).join('\n')}\nDisallow: /\n` : ''}\nSitemap: ${base}/sitemap.xml\n`,
  );
  if (site.ads.mode === 'live')
    put(
      'ads.txt',
      [`google.com, ${site.ads.client.replace(/^ca-/, '')}, DIRECT, f08c47fec0942fa0`, ...site.ads.extraAdsTxt].join('\n') + '\n',
    );
  if (!hasPlaceholder(site.securityEmail))
    put(
      '.well-known/security.txt',
      `Contact: mailto:${site.securityEmail}\nExpires: ${new Date(Date.parse(today) + 330 * 864e5).toISOString()}\nPreferred-Languages: hi, en\nCanonical: ${base}/.well-known/security.txt\n`,
    );
  // Old addresses of posts that were renamed, merged or removed: content/pages/redirects.json, { "old-slug": "/new-page/" }.
  const moveFile = join(root, 'content', 'pages', 'redirects.json'),
    moves = [];
  if (existsSync(moveFile)) {
    let j = null;
    try {
      j = readJson(moveFile);
    } catch {
      /* said below */
    }
    if (!j || typeof j !== 'object' || Array.isArray(j))
      throw new Error(
        'पुराने पतों वाली फाइल (redirects.json) टूटी है, इसलिए साइट नहीं बनी। "5-backup-wapas-layen.bat" से पुराना रूप वापस लाएँ',
      );
    moves.push(...Object.entries(j));
  }
  for (const [from, to] of moves)
    if (!isSlug(from) || files.has(`${from}/index.html`) || !/^\/(?:[a-z0-9-]+\/)*$/.test(to) || !files.has(`${to.slice(1)}index.html`))
      throw new Error(
        `redirects.json: "${from}" से "${to}" नहीं भेज सकते। पुराना पता किसी चालू पेज का न हो, और नया पता हमारा ही चालू पेज हो`,
      );
  if (moves.length) put('_redirects', redirectText(moves));
  put('speculation.json', JSON.stringify(SPECULATION));
  put('_headers', cloudflareHeaders(site));
  put('.htaccess', htaccess(site, moves));
  put(
    'site.webmanifest',
    JSON.stringify({
      name: site.name,
      short_name: site.name,
      start_url: '/',
      scope: '/',
      display: 'minimal-ui',
      lang: 'hi',
      background_color: '#47102f',
      theme_color: '#47102f',
      icons: [192, 512].map((s) => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png', purpose: 'any maskable' })),
    }),
  );
  for (const s of [192, 512]) put(`icon-${s}.png`, png(s, s, '#47102f', emblem(s * 0.2, s * 0.2, s * 0.6)));
  // The picture for shared links carries the name, so it belongs to that name only: after a new name the drawn mark is used until a new picture is made.
  const shared = join(root, 'src', `og-${site.nameEn.replace(/[^\w-]/g, '')}.png`);
  put(
    'og.png',
    existsSync(shared) ? readFileSync(shared) : png(1200, 630, '#47102f', [['#ffd21f', 0, 606, 1200, 24], ...emblem(430, 135, 340)]),
  );
  put(
    'favicon.svg',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="8" fill="#47102f"/><path fill="#fff" d="M9 6h15l7 7v21H9z"/><path stroke="#47102f" stroke-width="2.6" d="M13 17h11M13 23h7"/><path fill="#ffd21f" d="M20 23h15v12H20z"/><path stroke="#47102f" stroke-width="2.6" fill="none" d="m23.5 29 3 3 5.5-6"/></svg>',
  );

  for (const p of posts)
    for (const u of bodyLinks(p.body)) {
      const f = /^\/([^?#]*)/.exec(u)?.[1];
      if (f !== undefined && !files.has(f) && !files.has(f.replace(/\/?$/, '/index.html').replace(/^\//, '')))
        warnings.push(`${p.slug}: इसमें हमारे ऐसे पेज का लिंक है जो अब नहीं है: ${u}`);
    }

  const changed = write ? writeChanged(out, files) : { files };
  return { pages: count, posts: posts.length, open: rows.length, drafts: all.length - posts.length, warnings, out, ...changed };
}

const LIST = '.build-files.json';
/** Writes only files whose content changed, and removes only files that an earlier build made. */
export function writeChanged(out, files) {
  let written = 0,
    removed = 0;
  const base = resolve(out);
  mkdirSync(base, { recursive: true });
  const made = new Set();
  for (const [p, body] of files) {
    const f = join(base, p);
    let same = false;
    try {
      same = readFileSync(f).equals(body);
    } catch {
      /* new file */
    }
    if (same) continue;
    const d = dirname(f);
    if (!made.has(d)) {
      mkdirSync(d, { recursive: true });
      made.add(d);
    }
    writeFileSync(f, body);
    written++;
  }
  const listFile = base + LIST;
  let old = [];
  try {
    old = JSON.parse(readFileSync(listFile, 'utf8'));
  } catch {
    /* first build */
  }
  for (const p of old) {
    const f = resolve(base, String(p));
    if (!files.has(p) && f.startsWith(base + sep) && existsSync(f)) {
      rmSync(f);
      removed++;
    }
  }
  writeFileSync(listFile, JSON.stringify([...files.keys()]));
  return { written, removed };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2);
  try {
    const t = performance.now();
    const o = a.indexOf('--out');
    const r = build({
      production: a.includes('--production'),
      adsPreview: a.includes('--ads-preview'),
      ...(o >= 0 ? { out: resolve(a[o + 1]) } : {}),
    });
    r.warnings.forEach((w) => console.log('ध्यान दें: ' + w));
    console.log(
      `साइट बन गई: ${r.pages} पेज, ${r.posts} पोस्ट, ${r.drafts} ड्राफ्ट, ${r.written} फाइलें बदलीं (${Math.round(performance.now() - t)} ms)\n${r.out}`,
    );
  } catch (e) {
    console.error('साइट नहीं बनी: ' + e.message);
    process.exitCode = 1;
  }
}
