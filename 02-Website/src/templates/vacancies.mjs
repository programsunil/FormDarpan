import { html, raw, inr, dateEn } from '../lib/util.mjs';
import { QUALS, QUAL_NAME, canApply } from '../lib/taxonomy.mjs';
import { KINDS, LEVELS } from '../lib/vacancies.mjs'; // their words belong to the panel and its Excel table; readers get the names below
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
  ['anganwadi', 'Anganwadi'],
  ['clerk', 'Clerk'],
  ['engineer', 'Engineer'],
  ['driver', 'Driver'],
  ['doctor', 'Doctor'],
  ['apprentice', 'Apprentice'],
  ['kotwal', 'Kotwal'],
];
/** Level of a job: [the everyday name, what belongs to it]. */
export const LEVEL_NAME = {
  central: ['Central Govt', 'ministries, railways, banks'],
  state: ['State Govt', 'state boards and departments'],
  district: ['District', 'district offices and courts'],
  city: ['City', 'city corporation, municipality'],
  village: ['Panchayat', 'village, ward, anganwadi'],
};
const KIND_NAME = {
  regular: 'Permanent',
  contract: 'Contract',
  apprentice: 'Apprentice',
  walkin: 'Walk-in Interview',
  exam: 'Exam form',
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
  return html`<nav class="strip" aria-label="Choose a Last Date"><a class="all" href="${LIST}"><b id="total">${inr(list.length)}</b><span>Jobs</span></a><ol>${days.map(([d, n], i) => html`<li data-n="${posts.get(d)}"${late.has(d) ? raw(` data-late="${late.get(d).join(',')}"`) : ''}${!i || days[i - 1][0].slice(0, 7) !== d.slice(0, 7) ? html` class="m" data-m="${shortMonth(d)}"` : ''}><a href="${LIST}#on=${d}" data-d="${d}"><span>${weekday(d)}</span><b>${+d.slice(8)}</b><i>${n} ${n === 1 ? 'form' : 'forms'}</i><span class="vh">, closing on ${longDay(ctx, d)}</span></a></li>`)}</ol></nav>`;
}

function filters(ctx, list) {
  const kinds = countBy(list, (r) => r.kind),
    levels = countBy(list, (r) => r.level);
  return html`<dialog id="sift" aria-labelledby="sift-h"><form method="dialog" id="f">
<div class="sh"><h2 id="sift-h">${duo('Filter', 'find jobs for you')}</h2><button class="x" aria-label="Close">${icon('x')}</button></div>
<div class="sb">
<fieldset><legend>${duo('State')}</legend><select name="state" aria-label="State"><option value="">All States</option>${stateCounts(
    list,
  )
    .filter(([s]) => s !== 'all-india')
    .map(
      ([s, n]) => html`<option value="${s}">${stateText(s)} (${n})</option>`,
    )}</select><label class="sw"><input type="checkbox" name="all" value="1" checked><span>Show All India jobs too</span></label><label class="sw"><input type="checkbox" name="anyone" value="1"><span>Hide jobs with "${RULE}"</span></label><p class="note">This is written when the notice asks for residence, schooling or registration in that state or area.</p></fieldset>
<fieldset><legend>${duo('Qualification')}</legend><div class="omrs">${EDU.map((q) => opt('radio', 'edu', q, QUAL_NAME[q]))}</div></fieldset>
<fieldset><legend>${duo('Post', 'what kind of work')}</legend><div class="keys">${WORK.map(([v, t]) => opt('radio', 'work', v, t))}</div></fieldset>
<fieldset><legend>${duo('Job Level', 'from panchayat to central')}</legend><div class="keys two">${Object.keys(LEVELS)
    .reverse()
    .filter((k) => levels.get(k))
    .map((k) => opt('checkbox', 'level', k, LEVEL_NAME[k][0], levels.get(k)))}</div></fieldset>
<fieldset><legend>${duo('Last Date')}</legend><div class="keys two">${[
    ['', 'Any day'],
    ['3', 'within 3 days'],
    ['7', 'within 7 days'],
    ['30', 'within 30 days'],
  ].map(([v, t]) => opt('radio', 'within', v, t, null, !v))}</div></fieldset>
<fieldset><legend>${duo('Job Type')}</legend><div class="keys two">${[...Object.keys(KINDS), 'admission'].filter((k) => kinds.get(k)).map((k) => opt('checkbox', 'kind', k, KIND_NAME[k], kinds.get(k)))}</div></fieldset>
<fieldset><legend>${duo('Sort', 'what comes first')}</legend><div class="keys two">${[
    ['', 'Nearest Last Date'],
    ['posts', 'Most posts'],
    ['new', 'New Form'],
  ].map(([v, t]) => opt('radio', 'sort', v, t, null, !v))}</div></fieldset>
</div>
<div class="sf"><button type="button" class="b2" id="clear">Clear</button><button class="b1" id="show">See ${inr(list.length)} jobs</button></div>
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
    const body = html`<div class="ph lh"><div class="w">${trail([[LIST, 'All Jobs']])}<h1>${duo('All Jobs', 'every open government job we know')}</h1><p>Total <b id="posts">${inr(posts)}</b> posts. The nearest Last Date comes first. Jobs whose forms start later are included.</p><p id="on" hidden><span></span> <button type="button">Clear</button></p></div></div>
<div class="w lp">
<form class="dock" role="search" action="/search/" method="get"><a class="hm" href="/">${icon('home')}<span>Home</span></a><div class="ask"><label class="vh" for="q">Search for a post, office, district or state</label>${icon('find')}<input id="q" name="q" type="search" placeholder="Post, district, exam" autocomplete="off" enterkeyhint="search" maxlength="60"></div><button type="button" class="hm" id="open" aria-haspopup="dialog">${icon('sift')}<span>Filter</span></button></form>
${dayStrip(ctx, all)}
${filters(ctx, all)}
<div class="lv" id="lv" hidden>${[
      ['', 'All Jobs', all.length],
      ...Object.keys(LEVELS)
        .reverse()
        .map((k) => [k, LEVEL_NAME[k][0], levels.get(k) || 0]),
    ]
      .filter((x) => x[2])
      .map(
        ([k, t, c]) => html`<button type="button" data-l="${k}" aria-pressed="${k ? 'false' : 'true'}">${t} <i>${inr(c)}</i></button>`,
      )}</div>
<p class="note" id="again" hidden><span></span> <button type="button" class="mini">Apply again</button></p>
${newest ? html`<p class="note" id="fresh" hidden data-in="${newest}"><span></span> <button type="button" class="mini">Show</button></p>` : ''}
<noscript><p class="note">Turn on JavaScript in your browser for search and filters. The full list is below, ${PAGE} jobs on each page.</p></noscript>
<p id="found" class="vh" role="status"></p>
<h2 class="vh">List of jobs</h2>
${part.length ? html`<ol class="rows" id="rows" data-src="${ctx.data}">${part.map((r) => row(ctx, r))}</ol>` : html`<p class="empty">No open job in the list at the moment.</p>`}
<p class="none" id="none" hidden><b>No job is open for this filter.</b> Remove one condition. <button type="button" class="mini">Clear the filter, see all jobs</button></p>
<p class="note" id="more" hidden><span></span> <button type="button">Show</button></p>
${n > 1 ? html`<nav class="pages" id="pages" aria-label="Pages">${i > 1 ? html`<a href="${url(i - 1)}" rel="prev">Previous page</a>` : ''}<span>Page ${i} / ${n}</span>${i < n ? html`<a href="${url(i + 1)}" rel="next">Next page</a>` : ''}</nav>` : ''}
<p class="note">This list was made on ${dateEn(ctx.today)}. If a job is missing or wrong, <a href="/contact/">tell us</a>. Every entry has been compared with its official notice. Read the notice before you apply.</p>
${i === 1 ? shutPart(ctx, 8) : ''}
</div>`;
    return {
      path: url(i),
      html: layout(ctx, {
        cls: 'list',
        title:
          i > 1
            ? `All Government Jobs (Page ${i})`
            : `All Government Jobs ${ctx.year}: ${inr(all.length)} Jobs with Last Date`,
        desc: `${inr(all.length)} government jobs from panchayat, city, district, state and centre, open now or soon, in order of their Last Date, each with a direct link to the official notice.`,
        path: url(i),
        body,
        crumbs: [[LIST, 'All Jobs']],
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
    ? html`<section class="news shut"><h2>${duo('Closed Jobs', 'form over')}</h2><p class="sub">The Last Date of these is over. Look at Admit Card and Result now.</p>${brief(ctx, ctx.closed.slice(0, n), true)}<p class="all"><a href="${SHUT}">See all closed forms</a></p></section>`
    : '';
export const SHUT = '/band-bharti/';
export function closedPage(ctx) {
  const all = ctx.closed ?? [],
    l = all.slice(0, 120); // more would make the page heavy on a slow phone
  return layout(ctx, {
    title: 'Closed Jobs: Government Forms That Are Over',
    desc: 'Government jobs whose Last Date passed in the last days, the latest first.',
    path: SHUT,
    crumbs: [[SHUT, 'Closed']],
    noindex: true,
    body: html`<div class="ph"><div class="w">${trail([[SHUT, 'Closed']])}<h1>${duo('Closed Jobs', 'form over')}</h1><p>The Last Date of these jobs is over, the form can no longer be filled in.</p></div></div>
<div class="w"><a class="more" href="${LIST}">See ${inr(ctx.rows.length)} jobs open now</a><section class="news shut">${l.length ? brief(ctx, l, true) : html`<p class="empty">No form closed in the last 15 days.</p>`}</section>${all.length > l.length ? html`<p class="note">The latest ${l.length} forms are here.</p>` : ''}</div>`,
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
        html`<section class="lvl${has.get(k) > l.length ? ' cut' : ''}"><h2>${duo(...LEVEL_NAME[k], inr(has.get(k)))}</h2><ol class="rows">${l.map((r) => row(ctx, r))}</ol>${has.get(k) > l.length ? html`<p class="note rest">The ones with the nearest Last Date are here. The rest is in the full list.</p>` : ''}</section>`,
    );
}
export const eligible = (list, q) => list.filter((r) => canApply(q, r.quals));
export { QUALS, longDay };
