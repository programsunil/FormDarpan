import { html, raw, dateHi, jsonForScript, langOf } from '../lib/util.mjs';
import { TYPES } from '../lib/taxonomy.mjs';
import { icon, comingExams } from './parts.mjs';

/** The mark: a form with its box ticked. Drawn here, used nowhere else. */
export const mark = raw(
  '<svg class="mark" viewBox="0 0 40 40" aria-hidden="true"><path fill="#fff" d="M7 4h18l8 8v24H7z"/><path fill="#d9c3cf" d="M25 4v8h8z"/><path stroke="#47102f" stroke-width="2.6" d="M12 16h11M12 22h7"/><path fill="#ffd21f" d="M20 24h17v13H20z"/><path stroke="#47102f" stroke-width="2.6" fill="none" d="m24.5 30.5 3 3 5.5-6"/></svg>',
);

/** The five places people go to most; on a phone they sit at the thumb. Everything else is one tap away at the foot of every page. */
const TABS = [
  ['/', 'home', 'Home'],
  ['/sabhi-bharti/', 'list', 'Jobs'],
  ['/admit-card/', 'card', 'Admit Card'],
  ['/result/', 'done', 'Result'],
  ['/tools/', 'save', 'मेरी List'],
];
const MORE = [
  ['/sabhi-bharti/', 'सभी Jobs'],
  ['/admit-card/', 'Admit Card'],
  ['/result/', 'Result'],
  ['/search/', 'Search करें'],
  ['/tools/', 'My List, मेरी List और Tools'],
  ...['answer-key', 'admission', 'syllabus', 'yojana', 'service'].map((t) => [`/${TYPES[t].path}/`, TYPES[t].name]),
  ['/last-date/', 'Last Date की List'],
  ['/exam-calendar/', 'Exam Calendar'],
  ['/mere-liye/', 'Job Finder, मेरे लिए Jobs'],
  ['/tools/umar-calculator/', 'Age Calculator'],
  ['/tools/photo-resize/', 'Photo Resize करें'],
  ['/asli-site/', 'Website Check, असली या नकली'],
];

/** The way back: shown on every inner page. */
export const trail = (crumbs) =>
  html`<nav class="crumbs" aria-label="आप यहाँ हैं"><a href="/">Home</a>${crumbs.map(([p, n], i) => (i === crumbs.length - 1 ? html` <span aria-hidden="true">›</span> <span aria-current="page">${n}</span>` : html` <span aria-hidden="true">›</span> <a href="${p}">${n}</a>`))}</nav>`;

/** Only places where there is something to read: a kind without a single post is not offered. */
const kindsOf = new WeakMap(),
  kinds = (ctx) => {
    if (!kindsOf.has(ctx)) kindsOf.set(ctx, new Set(ctx.posts.map((p) => p.type)));
    return kindsOf.get(ctx);
  }; // asked for on every page, counted once
export const moreLinks = (ctx) =>
  MORE.filter(([h]) => {
    if (h === '/exam-calendar/') return comingExams(ctx).length > 0;
    const t = Object.keys(TYPES).find((k) => `/${TYPES[k].path}/` === h);
    return !t || kinds(ctx).has(t);
  });

/** What the five tabs do not show, under one button in the header, sorted by what somebody came for. It opens without a script; app.js only closes it again. */
const at = (type) => `/${TYPES[type].path}/`;
const GROUPS = [
  [
    ['Find Jobs', 'नौकरी ढूँढें'],
    [
      ['/mere-liye/', 'Job Finder', 'उम्र और पढ़ाई से'],
      ['/last-date/', 'Last Date', 'पहले बंद होने वाले'],
      ['/band-bharti/', 'Closed Jobs', 'बंद हो चुके Form'],
      ['/search/', 'Search', 'Post या जिला लिखें'],
      [at('admission'), 'Admission', 'दाखिले के Form'],
    ],
  ],
  [
    ['Exam', 'परीक्षा की तैयारी'],
    [
      ['/exam-calendar/', 'Exam Calendar', 'कौन-सी परीक्षा कब'],
      [at('syllabus'), 'Syllabus', 'क्या-क्या पढ़ना है'],
      [at('answer-key'), 'Answer Key', 'सही जवाब मिलाएँ'],
    ],
  ],
  [
    ['Tools', 'Form भरते समय काम के'],
    [
      ['/tools/umar-calculator/', 'Age Calculator', 'अपनी सही उम्र निकालें'],
      ['/tools/photo-resize/', 'Photo Resize', 'Photo और Sign छोटा करें'],
      ['/asli-site/', 'Website Check', 'असली है या नकली'],
      [at('service'), 'Certificate', 'जाति, आय, निवास'],
      [at('yojana'), 'Yojana', 'सरकारी योजनाएँ'],
    ],
  ],
  [
    ['Help', 'मदद और भरोसा'],
    [
      ['/about/', 'About Us', 'हम कौन हैं'],
      ['/privacy-policy/', 'Privacy Policy', 'आपकी जानकारी का क्या होता है'],
      ['/contact/', 'Contact', 'गलती या शिकायत बताएँ'],
    ],
  ],
];
const menu = (ctx) => {
  const listed = new Set(MORE.map(([h]) => h)),
    there = new Set(moreLinks(ctx).map(([h]) => h));
  return html`<div class="menu"><details><summary>Menu</summary><nav aria-label="और Pages, ऊपर वाला Menu"><div class="w">${GROUPS.map(([[en, hi], links]) => {
    const on = links.filter(([h]) => there.has(h) || !listed.has(h));
    return on.length ? html`<section><p><b lang="en">${en}</b> <small>${hi}</small></p><ul>${on.map(([h, t, what]) => html`<li><a href="${h}"><b>${t}</b> <small>${what}</small></a></li>`)}</ul></section>` : '';
  })}</div></nav></details></div>`;
};

const SOCIAL = {
  telegram: 'Telegram',
  whatsapp: 'WhatsApp Channel',
  youtube: 'YouTube',
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  linkedin: 'LinkedIn',
};

const AD_NAMES = { postTop: 'तारीख और फीस के बाद', postMid: 'टेबल के बाद', postEnd: 'सवाल-जवाब के बाद' };
/** An ad position, on post pages only. Off: nothing. Preview: a labelled grey box. Live: the AdSense unit with its space reserved. */
export function adSlot(ctx, id) {
  const { ads } = ctx.site;
  if (ads.mode === 'preview')
    return html`<aside class="ad ad-demo" aria-label="विज्ञापन की जगह"><span>विज्ञापन की जगह: ${AD_NAMES[id]}</span></aside>`;
  if (ads.mode !== 'live' || !ads.client || !ads.slots?.[id]) return '';
  // Fixed sizes come from style.css. Age treatment 2 asks Google for ads that are fit for teenagers.
  return html`<aside class="ad" aria-label="विज्ञापन"><small>विज्ञापन</small><ins class="adsbygoogle" data-ad-client="${ads.client}" data-ad-slot="${ads.slots[id]}" data-tag-for-age-treatment="2"></ins></aside>`;
}

/** The dark band on top of an inner page: the way back, the name of the page, one line about it in Hindi and the same in English. */
export const band = (h1, sub = '', crumbs = [], en = '') =>
  html`<div class="ph"><div class="w">${crumbs.length ? trail(crumbs) : ''}<h1${langOf(String(h1))}>${h1}</h1>${sub ? html`<p>${sub}</p>` : ''}${en ? html`<p lang="en">${en}</p>` : ''}</div></div>`;

export function layout(
  ctx,
  {
    title,
    desc,
    path,
    body,
    ld = [],
    crumbs = [],
    noindex = false,
    scripts = [],
    ogType = 'website',
    ads = true,
    modified = '',
    cls = 'plain',
  },
) {
  const { site, asset } = ctx;
  const abs = (p) => ctx.base + p;
  const crumbLd = crumbs.length
    ? [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [['/', 'Home'], ...crumbs].map(([p, n], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(p) })),
        },
      ]
    : [];
  const adsLive = ads && site.ads.mode === 'live' && site.ads.client && String(body).includes('class="adsbygoogle"'); // no ad on the page, no ad company on the page
  const fullTitle = path === '/' || [...title].length > 55 ? title : `${title} | ${site.name}`; // a long title needs its room for itself
  // A page that counts days says in its foot on which day it was made: app.js and lookup.js never count from an earlier one, whatever the clock of the phone says.
  const counts = path === '/' || / data-(?:end|to|left|big|ics|on|src)="/.test(String(body));
  return (
    '<!doctype html>\n' +
    html`<html lang="hi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${fullTitle}</title>
<meta name="description" content="${desc}">
${
  noindex
    ? html`<meta name="robots" content="noindex, follow">`
    : html`<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${abs(path)}">`
}
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${abs('/og.png')}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="hi_IN">
${modified ? html`<meta property="article:modified_time" content="${modified}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#47102f">
${site.googleVerification ? html`<meta name="google-site-verification" content="${site.googleVerification}">` : ''}
${site.bingVerification ? html`<meta name="msvalidate.01" content="${site.bingVerification}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="/icon-192.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="alternate" type="application/rss+xml" title="${site.name}" href="/feed.xml">
<link rel="stylesheet" href="${asset('style.css')}">
<script src="${asset('app.js')}" defer></script>
${scripts.map((s) => html`<script src="${asset(s)}" defer></script>\n`)}
${
  adsLive
    ? html`<script src="${asset('ads-first.js')}"></script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.ads.client}" crossorigin="anonymous"></script>
<script src="${asset('ads.js')}" defer></script>`
    : ''
}
${site.cloudflareAnalyticsToken ? html`<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon="${JSON.stringify({ token: site.cloudflareAnalyticsToken })}"></script>` : ''}
${[...ld, ...crumbLd].map((o) => html`<script type="application/ld+json">${raw(jsonForScript(o))}</script>\n`)}
</head>
<body class="${cls}${ads && site.ads.mode !== 'off' ? ' has-ads' : ''}">
<a class="skip" href="#main">सीधे जानकारी पर जाएँ</a>
<header class="top"><div class="w">
<a class="brand" href="/">${mark}<span>${site.name}</span></a>
<nav class="tabs" aria-label="मुख्य मेनू">${TABS.map(([h, i, t]) => html`<a href="${h}"${(h === '/' ? path === '/' : h === '/tools/' ? path === h : path.startsWith(h)) ? raw(' aria-current="page"') : ''}>${icon(i)}<span>${t}</span></a>`)}</nav>
<p class="notgov">निजी वेबसाइट, <b>सरकारी नहीं</b> <i lang="en">Private, not government</i></p>
${menu(ctx)}
</div></header>
<main id="main">
${body}
</main>
<p class="vh" id="said" role="status"${ctx.remarks && String(body).includes('class="rows"') ? raw(` data-en="${ctx.remarks}"`) : ''}></p>
<footer class="foot"><div class="w">
<div><p><b>यह सरकारी वेबसाइट नहीं है।</b> ${site.name} एक निजी सूचना सेवा है। किसी सरकार, आयोग या बोर्ड से हमारा कोई संबंध नहीं है। हम सरकारी Notice पढ़कर Last Date, Posts और Qualification लिखते हैं और उसी Notice का Link देते हैं।</p>
<p lang="en">${site.nameEn} is a private website, not a government website. Dates can change, so compare with the official notice before you apply. Fill in the form and pay the fee only on the official website.</p>
<p>तारीख बदल सकती है। Form और Fee हमेशा सरकारी Website पर ही भरें, और भरने से पहले Notice एक बार ज़रूर मिला लें।</p>
${
  Object.entries(site.social).some(([, u]) => u)
    ? html`<p>${Object.entries(site.social)
        .filter(([, u]) => u)
        .map(([k, u]) => html`<a href="${u}" rel="noopener me" target="_blank">${SOCIAL[k]}</a> `)}</p>`
    : ''
}</div>
<nav aria-label="और Pages"><ul>${moreLinks(ctx).map(([h, t]) => html`<li><a href="${h}">${t}</a></li>`)}</ul></nav>
<nav aria-label="हमारे बारे में और नियम"><ul>
<li><a href="/about/">About Us</a></li><li><a href="/editorial-policy/">How We Check, जाँच का तरीका</a></li><li><a href="/correction-policy/">Corrections, गलती सुधार नीति</a></li><li><a href="/contact/"${site.email.includes('CHANGE-ME') ? '' : html` data-mail="${site.email}"`}>Contact और शिकायत</a></li><li><a href="/privacy-policy/">Privacy Policy</a></li><li><a href="/cookies-and-ads/">Cookie और विज्ञापन नीति</a></li><li><a href="/disclaimer/">Disclaimer</a></li><li><a href="/terms/">Terms और शर्तें</a></li><li><a href="/copyright/">Copyright, हटाने का अनुरोध</a></li><li><a href="/accessibility/">Accessibility, सबके लिए आसान</a></li><li><a href="/advertise/">Advertise, विज्ञापन दें</a></li><li><a href="/feed.xml">RSS Feed</a></li></ul></nav>
<p class="end">© ${ctx.year} ${site.name} (${site.nameEn})${counts ? html`. यह Page <time datetime="${ctx.today}">${dateHi(ctx.today)}</time> को बना।` : ''}</p>
</div></footer>
</body>
</html>`
  );
}
