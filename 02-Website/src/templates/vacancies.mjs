import { html, raw, inr, dateHi } from '../lib/util.mjs';
import { QUALS, QUAL_NAME, canApply } from '../lib/taxonomy.mjs';
import { KINDS, LEVELS } from '../lib/vacancies.mjs'; // their Hindi words belong to the panel and its Excel table; readers get the names below
import { layout, trail } from './layout.mjs';
import { icon, row, brief, weekday, longDay, shortMonth, duo, stateText, newSince, RULE } from './parts.mjs';

export const PAGE = 100;
export const EDU = ['8th', '10th', '12th', 'iti', 'diploma', 'graduate', 'btech', 'bed', 'medical', 'law', 'pg', 'phd'];
export const LIST = '/sabhi-bharti/';
/** Fields of work people look for: the word that is searched in the name of the vacancy, and what is shown. */
export const WORK = [
  ['police', 'Police'],
  ['teacher', 'Teacher'],
  ['railway', 'Railway'],
  ['bank', 'Bank'],
  ['nurse', 'Nurse'],
  ['anganwadi', 'Anganwadi आँगनवाड़ी'],
  ['clerk', 'Clerk'],
  ['engineer', 'Engineer'],
  ['driver', 'Driver'],
  ['doctor', 'Doctor'],
  ['apprentice', 'Apprentice'],
  ['kotwal', 'Kotwal कोतवाल'],
];
/** Level of a job: [the everyday name, what belongs to it]. */
export const LEVEL_NAME = {
  central: ['Central Govt', 'केंद्र सरकार'],
  state: ['State Govt', 'राज्य सरकार'],
  district: ['District', 'जिला'],
  city: ['Nagar Nigam', 'नगर निगम, नगर पालिका'],
  village: ['Panchayat', 'पंचायत, वार्ड, आँगनवाड़ी'],
};
const KIND_NAME = {
  regular: 'Permanent (पक्की)',
  contract: 'Contract (संविदा)',
  apprentice: 'Apprentice',
  walkin: 'Walk-in Interview',
  exam: 'Exam Form (पात्रता)',
  admission: 'Admission',
};
export const countBy = (list, f) => {
  const m = new Map();
  for (const x of list) {
    const k = f(x);
    m.set(k, (m.get(k) || 0) + 1);
  }
  return m;
};
/** States with open vacancies, the ones with most of them first. */
export const stateCounts = (list) => [...countBy(list, (r) => r.state)].sort((a, b) => b[1] - a[1]);
const opt = (type, name, v, t, n = null, on = false) =>
  html`<label><input type="${type}" name="${name}" value="${v}"${on ? raw(' checked') : ''}><span>${t}${n === null ? '' : html` <i>${inr(n)}</i>`}</span></label>`;

/** The days on which forms close. Without the script each day leads to the plain list. */
export function dayStrip(ctx, list) {
  const days = [
      ...countBy(
        list.filter((r) => r.applyEnd),
        (r) => r.applyEnd,
      ),
    ].slice(0, 60),
    posts = new Map(),
    late = new Map(); // forms of this day that go on with a late fee, each as "last day, posts": list.js keeps them in the totals until then
  for (const r of list) if (r.lateEnd) late.set(r.applyEnd, [...(late.get(r.applyEnd) ?? []), `${r.lateEnd} ${r.posts || 0}`]);
  for (const r of list) posts.set(r.applyEnd, (posts.get(r.applyEnd) || 0) + (r.posts || 0)); // data-n: list.js takes the days that are over off the totals
  return html`<nav class="strip" aria-label="Last Date चुनें"><a class="all" href="${LIST}"><b id="total">${inr(list.length)}</b><span>Jobs</span></a><ol>${days.map(([d, n], i) => html`<li data-n="${posts.get(d)}"${late.has(d) ? raw(` data-late="${late.get(d).join(',')}"`) : ''}${!i || days[i - 1][0].slice(0, 7) !== d.slice(0, 7) ? html` class="m" data-m="${shortMonth(d)}"` : ''}><a href="${LIST}#on=${d}" data-d="${d}"><span>${weekday(d)}</span><b>${+d.slice(8)}</b><i>${n} Form</i><span class="vh">, ${longDay(ctx, d)} को बंद होंगे</span></a></li>`)}</ol></nav>`;
}

function filters(ctx, list) {
  const kinds = countBy(list, (r) => r.kind),
    levels = countBy(list, (r) => r.level);
  return html`<dialog id="sift" aria-labelledby="sift-h"><form method="dialog" id="f">
<div class="sh"><h2 id="sift-h">${duo('Filter', 'अपने लायक Jobs छाँटें')}</h2><button class="x" aria-label="बंद करें">${icon('x')}</button></div>
<div class="sb">
<fieldset><legend>${duo('State', 'राज्य')}</legend><select name="state" aria-label="State"><option value="">All States, सभी</option>${stateCounts(
    list,
  )
    .filter(([s]) => s !== 'all-india')
    .map(
      ([s, n]) => html`<option value="${s}">${stateText(s)} (${n})</option>`,
    )}</select><label class="sw"><input type="checkbox" name="all" value="1" checked><span>All India वाली Jobs भी दिखाएँ</span></label><label class="sw"><input type="checkbox" name="anyone" value="1"><span>"${RULE}" वाली Jobs छिपाएँ</span></label><p class="note">यह शर्त तब लिखी है जब Notice में उसी राज्य या इलाके का निवास, पढ़ाई या पंजीकरण माँगा हो। <i lang="en">Hides jobs that ask for residence, schooling or registration in that state.</i></p></fieldset>
<fieldset><legend>${duo('Qualification', 'मैंने यहाँ तक पढ़ा है')}</legend><div class="omrs">${EDU.map((q) => opt('radio', 'edu', q, QUAL_NAME[q]))}</div></fieldset>
<fieldset><legend>${duo('Post', 'किस काम की')}</legend><div class="keys">${WORK.map(([v, t]) => opt('radio', 'work', v, t))}</div></fieldset>
<fieldset><legend>${duo('Job Level', 'पंचायत से केंद्र तक')}</legend><div class="keys two">${Object.keys(LEVELS)
    .reverse()
    .filter((k) => levels.get(k))
    .map((k) => opt('checkbox', 'level', k, LEVEL_NAME[k][0], levels.get(k)))}</div></fieldset>
<fieldset><legend>${duo('Last Date', 'आखिरी तारीख')}</legend><div class="keys two">${[
    ['', 'Any Day, कभी भी'],
    ['3', '3 Days के अंदर'],
    ['7', '7 Days के अंदर'],
    ['30', '30 Days के अंदर'],
  ].map(([v, t]) => opt('radio', 'within', v, t, null, !v))}</div></fieldset>
<fieldset><legend>${duo('Job Type', 'नौकरी का प्रकार')}</legend><div class="keys two">${[...Object.keys(KINDS), 'admission'].filter((k) => kinds.get(k)).map((k) => opt('checkbox', 'kind', k, KIND_NAME[k], kinds.get(k)))}</div></fieldset>
<fieldset><legend>${duo('Sort', 'पहले क्या दिखे')}</legend><div class="keys two">${[
    ['', 'Last Date पास वाली'],
    ['posts', 'ज़्यादा Posts वाली'],
    ['new', 'New Form'],
  ].map(([v, t]) => opt('radio', 'sort', v, t, null, !v))}</div></fieldset>
</div>
<div class="sf"><button type="button" class="b2" id="clear">हटाएँ, Clear</button><button class="b1" id="show">${inr(list.length)} Jobs देखें</button></div>
</form></dialog>`;
}

/** Every open vacancy, 100 on a page. With the script the same page searches and sorts all of them. */
export function vacancyPages(ctx) {
  const all = ctx.rows,
    n = Math.max(1, Math.ceil(all.length / PAGE)),
    url = (i) => (i === 1 ? LIST : `${LIST}page/${i}/`),
    posts = all.reduce((s, r) => s + (r.posts || 0), 0),
    levels = countBy(all, (r) => r.level),
    newest = all.map((r) => newSince(r, ctx.today)).sort().at(-1);
  return Array.from({ length: n }, (_, k) => {
    const i = k + 1,
      part = all.slice(k * PAGE, i * PAGE);
    const body = html`<div class="ph lh"><div class="w">${trail([[LIST, 'सभी Jobs']])}<h1>${duo('All Jobs', 'सभी सरकारी भर्तियाँ')}</h1><p>कुल <b id="posts">${inr(posts)}</b> Posts। Last Date पास वाली ऊपर। जिनके Form आगे शुरू होंगे, वे Jobs भी इसमें हैं।</p><p lang="en">Government jobs that are open now or open soon, from panchayat to central government. The nearest last date comes first.</p><p id="on" hidden><span></span> <button type="button">हटाएँ</button></p></div></div>
<div class="w lp">
<form class="dock" role="search" action="/search/" method="get"><a class="hm" href="/">${icon('home')}<span>Home</span></a><div class="ask"><label class="vh" for="q">Post, विभाग, जिला या State Search करें</label>${icon('find')}<input id="q" name="q" type="search" placeholder="Post, जिला, Exam" autocomplete="off" enterkeyhint="search" maxlength="60"></div><button type="button" class="hm" id="open" aria-haspopup="dialog">${icon('sift')}<span>Filter</span></button></form>
${dayStrip(ctx, all)}
${filters(ctx, all)}
<div class="lv" id="lv" hidden>${[
      ['', 'सभी Jobs', all.length],
      ...Object.keys(LEVELS)
        .reverse()
        .map((k) => [k, LEVEL_NAME[k][0], levels.get(k) || 0]),
    ]
      .filter((x) => x[2])
      .map(
        ([k, t, c]) => html`<button type="button" data-l="${k}" aria-pressed="${k ? 'false' : 'true'}">${t} <i>${inr(c)}</i></button>`,
      )}</div>
<p class="note" id="again" hidden><span></span> <button type="button" class="mini">फिर लगाएँ, Apply</button></p>
${newest ? html`<p class="note" id="fresh" hidden data-in="${newest}"><span></span> <button type="button" class="mini">देखें, Show</button></p>` : ''}
<noscript><p class="note">Search और Filter के लिए ब्राउज़र में JavaScript चालू करें। पूरी List नीचे है, हर Page पर ${PAGE} Jobs।</p></noscript>
<p id="found" class="vh" role="status"></p>
<h2 class="vh">Jobs की List</h2>
${part.length ? html`<ol class="rows" id="rows" data-src="${ctx.data}">${part.map((r) => row(ctx, r))}</ol>` : html`<p class="empty">अभी List में कोई खुली भर्ती नहीं है।</p>`}
<p class="none" id="none" hidden><b>इस Filter में अभी कोई Job खुली नहीं है।</b> कोई एक शर्त हटाकर देखें। <i lang="en">No open job fits this filter. Remove one condition.</i> <button type="button" class="mini">Filter हटाएँ, सभी Jobs देखें</button></p>
<p class="note" id="more" hidden><span></span> <i lang="en">Some more jobs name the qualification only in the notice.</i> <button type="button">उन्हें देखें, Show</button></p>
${n > 1 ? html`<nav class="pages" id="pages" aria-label="Pages">${i > 1 ? html`<a href="${url(i - 1)}" rel="prev">पिछला Page</a>` : ''}<span>Page ${i} / ${n}</span>${i < n ? html`<a href="${url(i + 1)}" rel="next">अगला Page</a>` : ''}</nav>` : ''}
<p class="note">हर भर्ती उसके सरकारी Notice से मिलाई गई है। यह List ${dateHi(ctx.today)} को बनी। कोई भर्ती छूटी हो या गलत हो तो <a href="/contact/">हमें बताएँ</a>। <i lang="en">Every entry has been compared with its official notice. Read the notice before you apply.</i></p>
${i === 1 ? shutPart(ctx, 8) : ''}
</div>`;
    return {
      path: url(i),
      html: layout(ctx, {
        cls: 'list',
        title:
          i > 1
            ? `All Sarkari Jobs: सभी सरकारी भर्तियाँ (Page ${i})`
            : `All Sarkari Jobs ${ctx.year}: ${inr(all.length)} भर्तियाँ और Last Date`,
        desc: `पंचायत, नगर निगम, जिला, राज्य और केंद्र की ${inr(all.length)} खुली और जल्द खुलने वाली Sarkari Jobs, Last Date के क्रम में, सीधे सरकारी Notice के Link के साथ।`,
        path: url(i),
        body,
        crumbs: [[LIST, 'सभी Jobs']],
        scripts: ['lookup.js', 'list.js'],
        ads: false,
        noindex: !all.length || i > 1,
      }),
    };
  });
}

/** Forms that are over. They stand below everything that is open, in a quiet colour, and have no Apply button. */
export const shutPart = (ctx, n) =>
  ctx.closed?.length
    ? html`<section class="news shut"><h2>${duo('Closed Jobs', 'बंद हो चुके Form')}</h2><p class="sub">इनकी Last Date निकल चुकी है। अब Admit Card और Result देखें।</p>${brief(ctx, ctx.closed.slice(0, n), true)}<p class="all"><a href="${SHUT}">बंद हो चुके सभी Form देखें</a></p></section>`
    : '';
export const SHUT = '/band-bharti/';
export function closedPage(ctx) {
  const all = ctx.closed ?? [],
    l = all.slice(0, 120); // more would make the page heavy on a slow phone
  return layout(ctx, {
    title: 'Closed Jobs: बंद हो चुके सरकारी Form',
    desc: 'जिन सरकारी भर्तियों की Last Date पिछले दिनों निकल गई, उनकी सूची, सबसे नई ऊपर।',
    path: SHUT,
    crumbs: [[SHUT, 'बंद Form']],
    noindex: true,
    body: html`<div class="ph"><div class="w">${trail([[SHUT, 'बंद Form']])}<h1>${duo('Closed Jobs', 'बंद हो चुके Form')}</h1><p>इन भर्तियों की Last Date निकल चुकी है, अब Form नहीं भर सकते।</p><p lang="en">The last date of these jobs is over. Open jobs are in the full list.</p></div></div>
<div class="w"><a class="more" href="${LIST}">अभी खुली ${inr(ctx.rows.length)} Jobs देखें</a><section class="news shut">${l.length ? brief(ctx, l, true) : html`<p class="empty">पिछले 15 दिनों में कोई Form बंद नहीं हुआ। <i lang="en">No form closed in the last 15 days.</i></p>`}</section>${all.length > l.length ? html`<p class="note">सबसे नए ${l.length} Form यहाँ हैं।</p>` : ''}</div>`,
  });
}

/** Rows of one state, from the village up to the centre. A level of which `all` holds more than `list` is marked "cut": the number is that of the whole state, a line says that the rest stands in the full list, and app.js says so when its rows are over. */
export function byLevel(ctx, list, all = list) {
  const has = countBy(all, (r) => r.level);
  return Object.keys(LEVELS)
    .reverse()
    .map((k) => [k, list.filter((r) => r.level === k)])
    .filter(([, l]) => l.length)
    .map(
      ([k, l]) =>
        html`<section class="lvl${has.get(k) > l.length ? ' cut' : ''}"><h2>${duo(...LEVEL_NAME[k], inr(has.get(k)))}</h2><ol class="rows">${l.map((r) => row(ctx, r))}</ol>${has.get(k) > l.length ? html`<p class="note rest">जिनकी Last Date पहले है, वे यहाँ हैं। बाकी Jobs पूरी List में हैं। <i lang="en">The rest is in the full list.</i></p>` : ''}</section>`,
    );
}
export const eligible = (list, q) => list.filter((r) => canApply(q, r.quals));
export { QUALS, longDay };
