import { html, inr, isDate, daysBetween } from '../lib/util.mjs';
import { qualFull, channelsOf } from '../lib/taxonomy.mjs';
import { LEVELS } from '../lib/vacancies.mjs';
import { layout, band, moreLinks } from './layout.mjs';
import { icon, rows, brief, newsItem, shortDay, weekday, longDay, duo, stateText } from './parts.mjs';
import { LIST, EDU, LEVEL_NAME, countBy, stateCounts, eligible, shutPart } from './vacancies.mjs';
import { siteLd } from '../lib/seo.mjs';

const forms = (n) => `${inr(n)} ${n === 1 ? 'Job' : 'Jobs'}`;

/** How many forms close on each of the next four weeks' days. */
function skyline(ctx) {
  const per = countBy(ctx.rows, (r) => r.applyEnd),
    days = Array.from({ length: 28 }, (_, i) => new Date(Date.parse(ctx.today + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10)),
    most = Math.max(1, ...days.map((d) => per.get(d) || 0));
  return html`<nav class="sky" aria-label="Jobs by Last Date"><ol>${days.map((d, i) => {
    const n = per.get(d) || 0,
      bar = html`<b class="h${n ? Math.max(1, Math.round(Math.sqrt(n / most) * 12)) : 0}"><i>${n || ''}</i></b><span>${i === 0 ? 'Today' : weekday(d)}</span><em>${i === 0 || d.endsWith('-01') ? shortDay(d) : +d.slice(8)}</em>`;
    return html`<li data-d="${d}">${n ? html`<a href="${LIST}#on=${d}">${bar}<span class="vh"> forms close on ${longDay(ctx, d)}</span></a>` : html`<span class="z">${bar}</span>`}</li>`;
  })}</ol></nav>`;
}

/** For somebody who fills in a form for the first time: what to do, and what the words mean. */
const STEPS = [
  ['Choose your schooling', 'Tap a button above. The list of jobs for you opens.'],
  ['Read the notice', 'The age limit, fee and Last Date are written there for certain.'],
  ['Press Apply', 'The official website opens. Fill in the form there and pay only there.'],
];
const WORDS = [
  ['Notice', 'The official paper with every condition of the recruitment.'],
  ['Last Date', 'The last day to fill in the form.'],
  ['Admit Card', 'The pass for the exam. Without it you are not let in.'],
  ['Answer Key', 'The right answers of the exam, so that you can count your marks.'],
  ['Walk-in', 'No form beforehand: go straight to the interview on the given day.'],
];
/** What most people come for, one tap away. Only what has something to read. */
const QUICK = [
  ['/admit-card/', 'Admit Card'],
  ['/result/', 'Result'],
  ['/answer-key/', 'Answer Key'],
  ['/syllabus/', 'Syllabus'],
  ['/last-date/', 'Last Date'],
  ['/exam-calendar/', 'Exam Calendar'],
];
const howTo = html`<section class="how"><h2>${duo('How to Apply', 'first time here? Just 3 steps')}</h2><ol>${STEPS.map(([h, t]) => html`<li><b>${h}</b><p>${t}</p></li>`)}</ol>
<details><summary>What these words mean: Notice, Admit Card, Answer Key</summary><dl>${WORDS.map(([w, t]) => html`<dt>${w}</dt><dd>${t}</dd>`)}</dl></details></section>`;

export function homePage(ctx) {
  const all = ctx.rows,
    now = all.filter((r) => !(r.applyStart > ctx.today)).length,
    states = stateCounts(all),
    levels = countBy(all, (r) => r.level),
    by = (...t) => ctx.posts.filter((p) => t.includes(p.type));
  const big = (a, b) => (b.posts || 0) - (a.posts || 0),
    week = all.filter((r) => r.applyEnd && daysBetween(ctx.today, r.applyEnd) <= 7 && !(r.applyStart > ctx.today));
  const soon = [...week]
    .sort((a, b) => !!b.page - !!a.page || big(a, b))
    .slice(0, 7)
    .sort((a, b) => a.applyEnd.localeCompare(b.applyEnd) || big(a, b));
  const recent = (r) => daysBetween(r.applyStart, ctx.today) <= 5; // among the forms of the last days the ones with many posts come first
  const fresh = all
    .filter((r) => isDate(r.applyStart) && r.applyStart <= ctx.today && !soon.includes(r))
    .sort((a, b) => recent(b) - recent(a) || (recent(a) ? big(a, b) : b.applyStart.localeCompare(a.applyStart)))
    .slice(0, 6);
  const most = all
    .filter((r) => r.posts && !(r.applyStart > ctx.today) && !soon.includes(r) && !fresh.includes(r))
    .sort(big)
    .slice(0, 6);
  const top = ctx.posts.filter((p) => p.featured && !p.cancelled && !['job', 'admission'].includes(p.type)).slice(0, 5);
  const came = (p) => p.dates.resultDate || p.updatedOn || p.createdOn;
  const news = (id, h, list, more, limit) =>
    list.length
      ? html`<section class="news" id="${id}"><h2>${duo(...h)}</h2><ul>${list.slice(0, limit).map((p) => newsItem(ctx, p))}</ul>${list.length > limit || more[2] ? html`<p class="all"><a href="${more[0]}">${more[1]}</a></p>` : ''}</section>`
      : '';
  const there = new Set(moreLinks(ctx).map(([h]) => h)),
    quick = QUICK.filter(([h]) => there.has(h));
  const st = ([s, n]) => html`<li><a href="/state/${s}/"><span>${stateText(s)}</span><b>${inr(n)}</b></a></li>`;
  const body = html`<section class="hero"><div class="w">
<div class="say"><h1>Find a government job you can apply for</h1>
<p class="now"><b>${inr(now)}</b> <span>government jobs are open now${all.length > now ? `, ${inr(all.length - now)} more start soon` : ''}</span></p></div>
${
  all.length
    ? html`<section class="edu"><h2>${duo('How far did you study?')}</h2><p class="sub">Tap one.</p><ul class="omr">${EDU.filter((q) => !['law', 'phd'].includes(q)).map((q) => html`<li><a href="${LIST}#edu=${q}"><b>${qualFull(q)}</b><span>${inr(eligible(all, q).length)}</span> <small>Jobs</small></a></li>`)}</ul></section>`
    : ''
}
<form class="ask" action="/search/" method="get" role="search"><label class="vh" for="q">Search for a post, office, district or exam</label>${icon('find')}<input id="q" name="q" type="search" placeholder="Post, district, exam" autocomplete="off" enterkeyhint="search" maxlength="60"><button>Search</button></form>
<nav class="quick" aria-label="Go straight to"><ul>${quick.map(([h, t]) => html`<li><a href="${h}">${t}</a></li>`)}</ul></nav>
</div></section>
<div class="w cols">
${
  all.length
    ? html`<section class="soon"><h2>${duo('Last Date Alert', 'fill these in first')}</h2><p class="sub">${inr(week.length)} forms close within 7 days.</p>${rows(ctx, soon)}<a class="more" href="${LIST}">See all ${forms(all.length)}</a></section>`
    : html`<p class="empty">No form is open at the moment. New updates will appear here.</p>`
}
${
  all.length
    ? html`<div class="side2"><section class="steps5"><h2>${duo('Job Level', 'from panchayat to central')}</h2><ul>${Object.keys(LEVELS)
        .reverse()
        .filter((k) => levels.get(k))
        .map(
          (k) =>
            html`<li><a href="${LIST}#level=${k}"><span>${LEVEL_NAME[k][0]} <small>${LEVEL_NAME[k][1]}</small></span><b>${inr(levels.get(k))}</b></a></li>`,
        )}</ul></section>
<section class="states"><h2>${duo('Jobs by State', 'choose your state')}</h2><ul>${states.slice(0, 12).map(st)}</ul>${states.length > 12 ? html`<details><summary>See the other ${states.length - 12} states</summary><ul>${states.slice(12).map(st)}</ul></details>` : ''}</section></div>
<section class="when"><h2>${duo('Last Date', 'how many forms close on which day')}</h2>${skyline(ctx)}</section>
`
    : ''
}
<div class="board">${fresh.length ? html`<section class="news"><h2>${duo('New Form', 'just started')}</h2>${brief(ctx, fresh)}<p class="all"><a href="${LIST}#sort=new">See all new forms</a></p></section>` : ''}
${most.length ? html`<section class="news"><h2>${duo('Big Jobs', 'with the most posts')}</h2>${brief(ctx, most)}<p class="all"><a href="${LIST}#sort=posts">See all, most posts first</a></p></section>` : ''}
${news(
  'admit',
  ['Admit Card', 'and exam dates'],
  by('admit-card').filter((p) => !top.includes(p)),
  ['/admit-card/', 'See all admit cards', false],
  6,
)}
${news(
  'result',
  ['Result, Answer Key', 'after the exam'],
  by('result', 'answer-key')
    .filter((p) => !top.includes(p))
    .sort((a, b) => came(b).localeCompare(came(a))),
  ['/result/', 'See all results', true],
  7,
)}</div>
<div class="side3">
${news('top', ['Important Update', 'most important now'], top, ['/', '', false], 5)}
${news(
  'help',
  ['Syllabus', 'and useful guides'],
  by('syllabus', 'yojana', 'service', 'admission').filter((p) => !top.includes(p)),
  ['/syllabus/', 'See all syllabus pages', false],
  6,
)}
</div>
${all.length ? howTo : ''}
${channelsOf(ctx.site).length ? html`<section class="links2"><h2>${duo('Follow Us', 'get new jobs where you like to read')}</h2><ul>${channelsOf(ctx.site).map(([, u, name, words]) => html`<li><a href="${u}" rel="noopener me" target="_blank"><span><b>${name}</b> <small>${words}</small></span></a></li>`)}</ul></section>` : ''}
${shutPart(ctx, 6)}
<section class="about"><h2>${duo('About Us', `why you can trust ${ctx.site.name}`)}</h2>
<p>${ctx.site.name} is a private website. Every job is compared with its official notice, and the notice is linked beside it. We do not fill in forms, take no fee and do not ask for your mobile number or e-mail address. If somebody asks for money in our name, <a href="/contact/">tell us</a>.</p></section>
</div>`;
  return layout(ctx, {
    cls: 'home',
    title: `${ctx.site.name}: Government Jobs, Admit Card, Result ${ctx.year}`,
    desc: `${ctx.site.tagline}. From panchayat to central: ${now ? inr(now) + ' ' : ''}open government jobs with Last Date and a direct link to the official notice.`,
    path: '/',
    body,
    ld: siteLd(ctx),
  });
}

export function lastDatePage(ctx) {
  const begun = ctx.rows.filter((r) => r.applyEnd && !(r.applyStart > ctx.today)),
    coming = ctx.rows.filter((r) => r.applyStart > ctx.today).sort((a, b) => a.applyStart.localeCompare(b.applyStart)),
    now = begun.slice(0, 100),
    later = coming.slice(0, 20); // 120 rows in all: with 140 the page grew over the 40 KB it may weigh on a slow phone
  const cut = (all, l) => (all.length > l.length ? ' cut' : ''),
    rest = (all, l, t) => (all.length > l.length ? html`<p class="note rest">${t} <a href="${LIST}">See the full list</a></p>` : ''); // "cut": the full list holds more of them; the number in the heading counts them all
  const body = html`${band(duo('Last Date', 'forms that are open now'), 'Official websites are slow on the last day, so fill in the form two or three days earlier.', [['/last-date/', 'Last Date']])}
<div class="w">${now.length ? html`<section class="lvl${cut(begun, now)}"><h2>${duo('Last Date Alert', 'closing first', inr(begun.length))}</h2>${rows(ctx, now)}${rest(begun, now, 'The ones with the nearest Last Date are here.')}<a class="more" href="${LIST}">See all ${forms(ctx.rows.length)}</a></section>` : html`<p class="empty">No form is open at the moment.</p>`}
${later.length ? html`<section class="lvl${cut(coming, later)}"><h2>${duo('Coming Soon', 'forms that start soon', inr(coming.length))}</h2>${rows(ctx, later)}${rest(coming, later, 'The ones that start first are here.')}</section>` : ''}</div>`;
  return layout(ctx, {
    title: 'Last Date: Open Government Forms and Their Last Dates',
    desc: 'All open government job and admission forms in order of their Last Date.',
    path: '/last-date/',
    body,
    crumbs: [['/last-date/', 'Last Date']],
    noindex: !now.length,
  });
}
