import { html, raw, dateEn, daysBetween, EN_MONTHS } from '../lib/util.mjs';
import { md } from '../lib/markdown.mjs';
import { STATES, qualFull, MOVED_LIST } from '../lib/taxonomy.mjs';
import { isMonth, monthOf, openEnd } from '../lib/exams.mjs';
import { layout, band } from './layout.mjs';
import { icon, comingExams, shortDay, shortMonth, weekday, duo, stateText } from './parts.mjs';
import { EDU } from './vacancies.mjs';

/** An inner page: the band with its name and one line about it, then the text. */
const inner = (h1, sub, crumbs, body) => html`${band(h1, sub, crumbs)}<div class="w">${body}</div>`;

export function textPage(ctx, { slug, name, desc, text }) {
  const crumbs = [[`/${slug}/`, name]];
  return layout(ctx, {
    title: name,
    desc,
    path: `/${slug}/`,
    body: inner(name, '', crumbs, html`<article class="prose page">${md(text)}</article>`),
    crumbs,
    ads: false,
  });
}

const noscript = html`<noscript><p class="warn">This part needs JavaScript. Turn on JavaScript in your browser, or see the <a href="/sabhi-bharti/">list of all jobs</a>.</p></noscript>`;

export function searchPage(ctx) {
  return layout(ctx, {
    cls: 'find',
    title: 'Search: Jobs, Admit Card, Result',
    desc: 'Search for a job, admit card or result by name.',
    path: '/search/',
    noindex: true,
    scripts: ['lookup.js', 'search.js'],
    ads: false,
    crumbs: [['/search/', 'Search']],
    body: inner(
      duo('Search', 'by name'),
      'Type the name of a post, district, office or exam.',
      [['/search/', 'Search']],
      html`<form class="ask big-ask" action="/search/" method="get" role="search"><label class="vh" for="q">What are you looking for</label>${icon('find')}<input id="q" name="q" type="search" placeholder="Post, district, exam" autocomplete="off" enterkeyhint="search" maxlength="60"><button>Search</button></form>
${noscript}<p class="note">Do not type your name or roll number here.</p><p id="found" class="lead" role="status">Type the name of a post, district, office or exam.</p><section class="news"><ul id="hits"></ul></section><h2 class="vh">List of jobs</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">See all jobs</a></p>`,
    ),
  });
}

export function finderPage(ctx) {
  const states = Object.keys(STATES).filter((s) => s !== 'all-india');
  return layout(ctx, {
    title: 'Job Finder: Government Jobs by Age and Qualification',
    desc: 'Choose your date of birth, qualification and state and see which government forms you can fill in now.',
    path: '/mere-liye/',
    scripts: ['lookup.js', 'finder.js'],
    ads: false,
    crumbs: [['/mere-liye/', 'Jobs for me']],
    body: inner(
      duo('Job Finder', 'which job is for me?'),
      'Choose three things to find jobs that match your qualification. The age limit is checked only for jobs that have a full page here; for the others see the notice. It is worked out on your phone; your date of birth is not sent to us.',
      [['/mere-liye/', 'Jobs for me']],
      html`${noscript}
<form id="finder" class="panel" autocomplete="off">
<p><label for="dob">${duo('Date of Birth')}</label><input id="dob" type="date" min="1950-01-01" max="${ctx.today}"></p>
<fieldset><legend>${duo('Qualification', 'fill in the circle of everything you have passed')}</legend><p id="qual-err" class="bad" role="alert" hidden></p><div class="omrs">${EDU.map((k) => html`<label><input type="checkbox" value="${k}" aria-describedby="qual-err"><span>${qualFull(k)}</span></label>`)}</div></fieldset>
<p><label for="st">${duo('State')}</label><select id="st"><option value="">All States</option>${states.map((s) => html`<option value="${s}">${stateText(s)}</option>`)}</select></p>
<p><label class="inline"><input type="checkbox" id="relax"> <span>I get reservation or another age relaxation (show jobs for older people too)</span></label></p>
<p><button class="btn" type="submit">Show jobs for me</button></p></form>
<p id="found" class="lead" role="status"></p><section class="news"><ul id="hits"></ul></section><h2 class="vh">List of jobs</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">See all jobs</a></p>
<p class="note">This is only a help. Only the official notice decides whether you can fill in the form.</p>
<section class="links2"><h2>${duo('Jobs by Qualification')}</h2><ul>${EDU.filter((q) => ctx.groups.qual[q]).map((q) => html`<li><a href="/yogyata/${q}/">${qualFull(q)}</a></li>`)}</ul></section>`,
    ),
  });
}

export function toolsPage(ctx) {
  return layout(ctx, {
    title: 'My List, Photo Resize and Age Calculator: Tools for Forms',
    desc: 'Your saved jobs, an age calculator and a tool that makes photo and signature smaller. The file does not leave your phone.',
    path: '/tools/',
    ads: false,
    crumbs: [['/tools/', 'My List']],
    scripts: ['lookup.js', 'saved.js'],
    body: inner(
      duo('My List', 'jobs you saved'),
      'This list is kept only on this phone or computer.',
      [['/tools/', 'My List']],
      html`<ol class="rows" id="rows" data-src="${ctx.data}"></ol><section class="news"><ul id="saved"></ul></section><p id="saved-none" class="empty">Nothing is saved yet. Open a job and press "Keep in My List".</p>
<section class="links2"><h2>${duo('Tools', 'help with filling in forms')}</h2><ul><li><a href="/mere-liye/">Job Finder, which job is for me</a></li><li><a href="/tools/umar-calculator/">Age Calculator</a></li><li><a href="/tools/photo-resize/">Resize photo and signature</a></li><li><a href="/last-date/">Last Date List</a></li></ul></section>
<p class="note">Is this somebody else's phone or a cyber cafe? <button type="button" class="mini" id="wipe" hidden>Delete My List and viewed pages from this phone</button></p>`,
    ),
  });
}

export function agePage(ctx) {
  return layout(ctx, {
    title: 'Age Calculator: Your Age on the Date of the Form',
    desc: 'Enter your date of birth and the cut-off date of the form, and see your age in years, months and days.',
    path: '/tools/umar-calculator/',
    ads: false,
    scripts: ['age.js'],
    crumbs: [
      ['/tools/', 'My List and Tools'],
      ['/tools/umar-calculator/', 'Age Calculator'],
    ],
    body: inner(
      duo('Age Calculator', 'find your age'),
      'The notice says on which day your age is counted. Enter that day in the second field. It is worked out on your phone; your date of birth is not sent to us.',
      [
        ['/tools/', 'My List and Tools'],
        ['/tools/umar-calculator/', 'Age Calculator'],
      ],
      html`${noscript}
<form id="age" class="panel" autocomplete="off"><p><label for="dob">${duo('Date of Birth', 'as in your 10th certificate')}</label><input id="dob" type="date" required></p><p><label for="on">${duo('Cut Off Date', 'the day on which the age is counted')}</label><input id="on" type="date" value="${ctx.today}" required></p><p><button class="btn">Find the age</button></p></form><p id="out" class="answer" role="status"></p>`,
    ),
  });
}

export function photoPage(ctx) {
  return layout(ctx, {
    title: 'Photo Resize: Make Photo and Signature Smaller in KB',
    desc: 'Bring photo and signature to the KB and pixels a government form asks for. The photo stays in your phone.',
    path: '/tools/photo-resize/',
    ads: false,
    scripts: ['photo.js'],
    crumbs: [
      ['/tools/', 'My List and Tools'],
      ['/tools/photo-resize/', 'Photo Resize'],
    ],
    body: inner(
      duo('Photo Resize', 'make photo and signature smaller'),
      'The photo is changed on your own phone or computer. It is not sent over the internet.',
      [
        ['/tools/', 'My List and Tools'],
        ['/tools/photo-resize/', 'Photo Resize'],
      ],
      html`${noscript}
<form id="photo" class="panel" autocomplete="off"><p><label for="file">${duo('Photo', 'JPG, PNG or WebP')}</label><input id="file" type="file" accept="image/jpeg,image/png,image/webp" required></p>
<p class="row"><span><label for="w">Width (pixels)</label><input id="w" type="number" min="20" max="4000" value="200" required></span><span><label for="h">Height (pixels)</label><input id="h" type="number" min="20" max="4000" value="230" required></span><span><label for="kb">Maximum KB</label><input id="kb" type="number" min="3" max="5000" value="50" required></span></p>
<p class="note">The numbers above are only a start. Enter the size written in the notice of your form.</p><p><button class="btn">Resize</button></p></form>
<p id="out" class="lead" role="status"></p><p><img id="prev" alt="The changed photo" hidden></p><p><a id="dl" class="btn" download="photo.jpg" hidden>Download</a></p>`,
    ),
  });
}

/** Is this address really the government's? The check runs in the browser against the two lists printed on this page. */
export function realSitePage(ctx) {
  const crumbs = [['/asli-site/', 'Website Check']];
  return layout(ctx, {
    title: 'Official Website: Real or Fake? How to Tell',
    desc: 'Check the address of a government website: what .gov.in and .nic.in mean, tricks of fake addresses, old addresses that changed and other checked websites.',
    path: '/asli-site/',
    ads: false,
    scripts: ['check.js'],
    crumbs,
    body: inner(
      duo('Website Check', 'is it the real government site?'),
      'Check the address of a website before you fill in a form or pay a fee. What you type here stays on your phone.',
      crumbs,
      html`${noscript}
<form id="check" class="panel" autocomplete="off"><p><label for="addr">${duo('Website', 'enter the address here')}</label><input id="addr" type="text" inputmode="url" spellcheck="false" autocomplete="off" maxlength="600" placeholder="for example ssc.gov.in" required></p><p><button class="btn">Check</button></p></form><p id="out" class="answer" role="status"></p>
<article class="prose page"><h2>${duo('Fake Website', 'three things to look at')}</h2><ol>
<li><strong>Read the last part of the address.</strong> If .gov.in or .nic.in stands right before the first /, the address belongs to the government. Only government bodies get such a name.</li>
<li><strong>gov.in in the middle proves nothing.</strong> ssc.gov.in.example.com is not a government site, because its owner is example.com.</li>
<li><strong>The lock sign is not enough.</strong> It only says that the connection is safe. Fake websites have a lock too.</li></ol>
<p>Never tell anybody an OTP, UPI PIN or the password of your form on the phone. If money is taken, call 1930 at once.</p></article>
<section class="lvl"><h2>${duo('New Address', 'addresses that changed', MOVED_LIST.length)}</h2><p class="sub">Old notices and messages still show these addresses. Use only the new one, in bold letters.</p><ul class="line" id="moved">${MOVED_LIST.map(([h, to, dead]) => html`<li data-h="${h}" data-now="${to}"${dead ? raw(' data-dead="true"') : ''}><span>${h}${dead ? ' (do not use any more)' : ''}</span><b>${to}</b></li>`)}</ul></section>
<section class="lvl"><h2>${duo('Checked Websites', 'with other endings, checked by us', ctx.sites.length)}</h2><p class="sub">Many banks, boards and universities use other names. We compared their addresses with a government page or a printed notice.</p><details><summary>See the full list</summary><ul class="line" id="hosts">${ctx.sites.map((s) => html`<li data-h="${s.domain}"><span>${s.name}</span><b>${s.domain}</b></li>`)}</ul></details></section>`,
    ),
  });
}

/** "10 February, Wed", "2 to 6 February, Tue to Sat", "May to June, month fixed, day not yet". The heading above has said the year; another one is written out. */
function examWhen(l, month) {
  const name = (s) => EN_MONTHS[+s.slice(5, 7) - 1] + (s.slice(0, 4) === month.slice(0, 4) ? '' : ` ${s.slice(0, 4)}`),
    to = l.to > l.from ? l.to : '',
    guess = l.tentative ? ' (expected)' : '';
  if (isMonth(l.from)) return `${to ? `${name(l.from)} to ${name(to)}, ` : ''}month ${l.tentative ? 'expected' : 'fixed'}, day not yet`;
  const day = (s) => `${+s.slice(8)} ${name(s)}`;
  if (openEnd(l)) return `from ${day(l.from)}, ${weekday(l.from)}${guess}`;
  if (!to) return `${day(l.from)}, ${weekday(l.from)}${guess}`;
  const span = `${l.from.slice(0, 7) === to.slice(0, 7) ? +l.from.slice(8) : day(l.from)} to ${day(to)}`;
  return `${span}${daysBetween(l.from, to) < 7 ? `, ${weekday(l.from)} to ${weekday(to)}` : ''}${guess}`; // over several weeks "Tuesday to Saturday" would say something else
}
/** The same in few letters for the list by state: "23 May 2027 (expected)", "Mar 2027", and for an exam that has begun "until 31 Dec". */
function examShort(ctx, l) {
  const year = (s) => (s.slice(0, 4) === ctx.today.slice(0, 4) ? '' : ` ${s.slice(0, 4)}`),
    day = (s) => (isMonth(s) ? shortMonth(s) : shortDay(s)) + year(s);
  if (openEnd(l) && l.from < ctx.today) return `from ${day(l.from)}${l.tentative ? ' (expected)' : ''}`;
  return `${l.from < ctx.today.slice(0, l.from.length) && l.to ? `until ${day(l.to)}` : day(l.from)}${l.tentative ? ' (expected)' : ''}`;
}
/** Exams still to come, month by month. With a post of our own the name leads there, otherwise the official notice stands beside it. */
export function examPage(ctx) {
  const list = comingExams(ctx),
    months = Map.groupBy(list, (l) => monthOf(l, ctx.today)),
    states = [...Object.keys(STATES).filter((s) => s !== 'all-india'), 'all-india']
      .map((s) => [s, list.filter((l) => l.state === s)])
      .filter(([, l]) => l.length);
  const years = [...Map.groupBy(list, (l) => monthOf(l, ctx.today).slice(0, 4))].sort((a, b) => b[1].length - a[1].length),
    name = `Exam Calendar ${years[0]?.[0] ?? ctx.year}`,
    crumbs = [['/exam-calendar/', 'Exam Calendar']]; // the year most of them fall in: in December that is the next one
  const line = (l, month) =>
    html`<li id="v-${l.id}"><b>${examWhen(l, month)}</b><div><h3>${l.page ? html`<a href="${l.page}">${l.name}</a>` : l.name}</h3><p>${l.state === 'all-india' || l.org.includes(STATES[l.state]) ? '' : `${STATES[l.state]}, `}${l.org}</p>${l.note ? html`<p>${l.note}</p>` : ''}</div>${l.page ? '' : html`<a href="${l.notice}" rel="noopener" target="_blank">Official notice<span class="vh">: ${l.name}</span></a>`}</li>`;
  return layout(ctx, {
    title: `${name}: Dates of Coming Government Exams`,
    desc: 'Dates of coming government exams in order of the month. Every exam has a link to the official notice or to the full information.',
    path: '/exam-calendar/',
    ads: false,
    crumbs,
    noindex: list.length < 3,
    body: inner(
      duo(name, 'dates of coming exams'),
      'Only exams whose date or month has appeared in an official notice are listed here.',
      crumbs,
      html`${
        list.length
          ? html`${states.length > 1 ? html`<div class="states"><details><summary>Exams by state</summary><dl class="by">${states.map(([s, own]) => html`<dt>${stateText(s)}</dt>${own.map((l) => html`<dd><a href="#v-${l.id}"><i>${l.name}</i><b>${examShort(ctx, l)}</b></a></dd>`)}`)}</dl></details></div>` : ''}
${[...months].map(([m, own]) => html`<section class="lvl"><h2>${duo(`${EN_MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}`)}</h2><ul class="cal">${own.map((l) => line(l, m))}</ul></section>`)}`
          : html`<p class="empty">We do not have the date of any coming exam at the moment. It will appear here as soon as the official notice is out. Until then, see the <a href="/sabhi-bharti/">open jobs</a>.</p>`
      }
<p class="note">"expected" means: the notice does not call this date final, it can change. "from" means: the exam takes several days and the last day is not in the notice yet. Where only one day is written for a longer exam, it is the first day. See your own day, time and exam centre on your admit card. ${list.length ? `Every line was compared with an official notice; the oldest check is of ${dateEn(list.reduce((a, l) => (l.seen < a ? l.seen : a), list[0].seen))}. A date may have changed since then, so open the notice once.` : ''}</p>`,
    ),
  });
}

/** Kept on the phone by sw.js and shown when there is no connection and no copy of the page that was asked for. */
export function offlinePage(ctx) {
  return layout(ctx, {
    title: 'Offline: No Internet',
    desc: 'There is no internet, so this page did not open.',
    path: '/offline/',
    noindex: true,
    ads: false,
    body: inner(
      duo('Offline', 'no internet'),
      'You have not opened this page before, so there is no copy of it on your phone. Switch the internet on and open it again.',
      [],
      html`<p class="note">Pages you have seen before can open offline too. The Last Date in them may be old.</p><section class="links2"><ul><li><a href="/">Home Page</a></li><li><a href="/sabhi-bharti/">List of all jobs</a></li></ul></section>`,
    ),
  });
}

export function notFoundPage(ctx) {
  return layout(ctx, {
    title: 'Page Not Found (404)',
    desc: 'This page does not exist.',
    path: '/404.html',
    noindex: true,
    ads: false,
    body: inner(
      duo('Page Not Found'),
      'The address may be wrong, or this update has been removed.',
      [],
      html`<section class="links2"><ul><li><a href="/">Go to the home page</a></li><li><a href="/sabhi-bharti/">See all jobs</a></li><li><a href="/search/">Search by name</a></li></ul></section>`,
    ),
  });
}
