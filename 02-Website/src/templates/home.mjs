import { html, inr, isDate, daysBetween } from '../lib/util.mjs';
import { qualFull } from '../lib/taxonomy.mjs';
import { LEVELS } from '../lib/vacancies.mjs';
import { layout, band, moreLinks } from './layout.mjs';
import { icon, rows, brief, newsItem, shortDay, weekday, longDay, duo, stateName } from './parts.mjs';
import { LIST, EDU, LEVEL_NAME, countBy, stateCounts, eligible, shutPart } from './vacancies.mjs';
import { siteLd } from '../lib/seo.mjs';

const forms = (n) => `${inr(n)} ${n === 1 ? 'Job' : 'Jobs'}`;

/** How many forms close on each of the next four weeks' days. */
function skyline(ctx) {
  const per = countBy(ctx.rows, (r) => r.applyEnd),
    days = Array.from({ length: 28 }, (_, i) => new Date(Date.parse(ctx.today + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10)),
    most = Math.max(1, ...days.map((d) => per.get(d) || 0));
  return html`<nav class="sky" aria-label="Last Date के हिसाब से Jobs"><ol>${days.map((d, i) => {
    const n = per.get(d) || 0,
      bar = html`<b class="h${n ? Math.max(1, Math.round(Math.sqrt(n / most) * 12)) : 0}"><i>${n || ''}</i></b><span>${i === 0 ? 'आज' : i === 1 ? 'कल' : weekday(d)}</span><em>${i === 0 || d.endsWith('-01') ? shortDay(d) : +d.slice(8)}</em>`;
    return html`<li data-d="${d}">${n ? html`<a href="${LIST}#on=${d}">${bar}<span class="vh"> Form, ${longDay(ctx, d)} को बंद होंगे</span></a>` : html`<span class="z">${bar}</span>`}</li>`;
  })}</ol></nav>`;
}

/** For somebody who fills in a form for the first time: what to do, and what the words mean. */
const STEPS = [
  ['अपनी पढ़ाई चुनें', 'ऊपर वाला बटन दबाएँ। आपके लायक Jobs की List खुल जाएगी।', 'Choose your qualification above. The list of matching jobs opens.'],
  ['Notice पढ़ें', 'Age Limit, Fee और Last Date वहीं पक्की लिखी होती है।', 'Read the notice for the age limit, the fee and the last date.'],
  ['Apply दबाएँ', 'सरकारी Website खुलेगी। Form वहीं भरें और Fee भी सिर्फ वहीं दें।', 'Apply opens the official website. Fill in the form and pay only there.'],
];
const WORDS = [
  ['Notice', 'सरकारी विभाग का कागज़, जिसमें भर्ती की हर शर्त लिखी होती है।', 'The official paper with all conditions of the recruitment.'],
  ['Last Date', 'Form भरने का आखिरी दिन।', 'The last day to fill in the form.'],
  ['Admit Card', 'परीक्षा में बैठने का पास। इसके बिना अंदर नहीं जाने देते।', 'The pass you need to enter the exam hall.'],
  ['Answer Key', 'परीक्षा के सही जवाब, ताकि आप अपने नंबर जोड़ सकें।', 'The correct answers, to count your own marks.'],
  ['Walk-in', 'पहले Form नहीं भरना, तय दिन पर सीधे Interview में जाना।', 'No form beforehand: go to the interview on the given day.'],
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
const howTo = html`<section class="how"><h2>${duo('How to Apply', 'पहली बार आए हैं? बस 3 कदम')}</h2><ol>${STEPS.map(([h, t, en]) => html`<li><b>${h}</b><p>${t} <i lang="en">${en}</i></p></li>`)}</ol>
<details><summary>इन शब्दों का मतलब: Notice, Admit Card, Answer Key</summary><dl>${WORDS.map(([w, t, en]) => html`<dt>${w}</dt><dd>${t} <i lang="en">${en}</i></dd>`)}</dl></details></section>`;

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
  const st = ([s, n]) => html`<li><a href="/state/${s}/"><span>${stateName(s)}</span><b>${inr(n)}</b></a></li>`;
  const body = html`<section class="hero"><div class="w">
<div class="say"><h1>अपने लायक सरकारी Job ढूँढें <small lang="en">Find a government job you can apply for</small></h1>
<p class="now"><b>${inr(now)}</b> <span>सरकारी Jobs अभी खुली हैं</span> <small lang="en">Government jobs open now</small></p></div>
${
  all.length
    ? html`<section class="edu"><h2>${duo('Qualification', 'आपने कहाँ तक पढ़ा है?')}</h2><p class="sub">एक बटन दबाएँ। <i lang="en">Tap one.</i></p><ul class="omr">${EDU.filter((q) => !['law', 'phd'].includes(q)).map((q) => html`<li><a href="${LIST}#edu=${q}"><b>${qualFull(q)}</b><span>${inr(eligible(all, q).length)}</span> <small>Jobs</small></a></li>`)}</ul></section>`
    : ''
}
<form class="ask" action="/search/" method="get" role="search"><label class="vh" for="q">Post, विभाग, जिला या Exam Search करें</label>${icon('find')}<input id="q" name="q" type="search" placeholder="Post, जिला, Exam" autocomplete="off" enterkeyhint="search" maxlength="60"><button>Search</button></form>
<nav class="quick" aria-label="सीधे यहाँ जाएँ"><ul>${quick.map(([h, t]) => html`<li><a href="${h}">${t}</a></li>`)}</ul></nav>
</div></section>
<div class="w cols">
${
  all.length
    ? html`<section class="soon"><h2>${duo('Last Date Alert', 'पहले ये भर लें')}</h2><p class="sub">${inr(week.length)} Form 7 दिन के अंदर बंद हो रहे हैं।</p>${rows(ctx, soon)}<a class="more" href="${LIST}">सभी ${forms(all.length)} देखें</a></section>`
    : html`<p class="empty">अभी कोई Form खुला नहीं है। नई Update आते ही यहीं दिखेगी। <i lang="en">No form is open at the moment.</i></p>`
}
<div class="board">${fresh.length ? html`<section class="news"><h2>${duo('New Form', 'अभी-अभी शुरू हुए')}</h2>${brief(ctx, fresh)}<p class="all"><a href="${LIST}#sort=new">सभी नए Form देखें</a></p></section>` : ''}
${most.length ? html`<section class="news"><h2>${duo('Big Jobs', 'ज़्यादा पद वाली')}</h2>${brief(ctx, most)}<p class="all"><a href="${LIST}#sort=posts">ज़्यादा पद वाली सभी देखें</a></p></section>` : ''}
${news(
  'admit',
  ['Admit Card', 'और परीक्षा की तारीख'],
  by('admit-card').filter((p) => !top.includes(p)),
  ['/admit-card/', 'सभी Admit Card देखें', false],
  6,
)}
${news(
  'result',
  ['Result, Answer Key', 'परीक्षा के बाद'],
  by('result', 'answer-key')
    .filter((p) => !top.includes(p))
    .sort((a, b) => came(b).localeCompare(came(a))),
  ['/result/', 'सभी Result देखें', true],
  7,
)}</div>
${
  all.length
    ? html`${howTo}
<div class="side2"><section class="steps5"><h2>${duo('Job Level', 'पंचायत से केंद्र तक')}</h2><ul>${Object.keys(LEVELS)
        .reverse()
        .filter((k) => levels.get(k))
        .map(
          (k) =>
            html`<li><a href="${LIST}#level=${k}"><span>${LEVEL_NAME[k][0]} <small>${LEVEL_NAME[k][1]}</small></span><b>${inr(levels.get(k))}</b></a></li>`,
        )}</ul></section>
<section class="states"><h2>${duo('State Wise Jobs', 'अपना राज्य चुनें')}</h2><ul>${states.slice(0, 12).map(st)}</ul>${states.length > 12 ? html`<details><summary>बाकी ${states.length - 12} States देखें</summary><ul>${states.slice(12).map(st)}</ul></details>` : ''}</section></div>
<section class="when"><h2>${duo('Last Date', 'किस दिन कितने Form बंद होंगे')}</h2>${skyline(ctx)}</section>
`
    : ''
}
<div class="side3">
${news('top', ['Important Update', 'अभी सबसे ज़रूरी'], top, ['/', '', false], 5)}
${news(
  'help',
  ['Syllabus', 'और काम की जानकारी'],
  by('syllabus', 'yojana', 'service', 'admission').filter((p) => !top.includes(p)),
  ['/syllabus/', 'सभी Syllabus देखें', false],
  6,
)}
</div>
${shutPart(ctx, 6)}
<section class="about"><h2>${duo('About Us', `${ctx.site.name} पर भरोसा क्यों करें`)}</h2>
<p>हर भर्ती उसके सरकारी Notice से मिलाकर लिखी जाती है और Notice का सीधा Link साथ में रहता है। हम Form नहीं भरवाते, Fee नहीं लेते और आपसे मोबाइल नंबर या ईमेल नहीं माँगते। कोई हमारे नाम से पैसे माँगे तो <a href="/contact/">हमें बताएँ</a>।</p>
<p lang="en">${ctx.site.nameEn} is a private website. Every job is compared with its official notice, and the notice is linked beside it. We do not fill in forms, take no fee and do not ask for your mobile number or e-mail address. If somebody asks for money in our name, <a href="/contact/">tell us</a>.</p></section>
</div>`;
  return layout(ctx, {
    cls: 'home',
    title: `${ctx.site.name}: Sarkari Jobs, Admit Card, Result (${ctx.year}) सरकारी भर्ती`,
    desc: `${ctx.site.tagline}. पंचायत से केंद्र तक ${now ? inr(now) + ' ' : ''}खुली Sarkari Jobs, Last Date और सीधे सरकारी Notice का Link।`,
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
    rest = (all, l, t) => (all.length > l.length ? html`<p class="note rest">${t} <a href="${LIST}">पूरी List देखें</a></p>` : ''); // "cut": the full list holds more of them; the number in the heading counts them all
  const body = html`${band(duo('Last Date', 'के हिसाब से चालू Form'), 'आखिरी दिन सरकारी Website धीमी हो जाती है, इसलिए Form 2 से 3 दिन पहले भरें।', [['/last-date/', 'Last Date']], 'Official websites are slow on the last day, so fill in the form two or three days earlier.')}
<div class="w">${now.length ? html`<section class="lvl${cut(begun, now)}"><h2>${duo('Last Date Alert', 'सबसे पहले बंद होने वाले', inr(begun.length))}</h2>${rows(ctx, now)}${rest(begun, now, 'जिनकी Last Date पहले है, वे यहाँ हैं।')}<a class="more" href="${LIST}">सभी ${forms(ctx.rows.length)} देखें</a></section>` : html`<p class="empty">अभी कोई Form चालू नहीं है। <i lang="en">No form is open at the moment.</i></p>`}
${later.length ? html`<section class="lvl${cut(coming, later)}"><h2>${duo('Coming Soon', 'जल्द शुरू होने वाले Form', inr(coming.length))}</h2>${rows(ctx, later)}${rest(coming, later, 'जो पहले शुरू होंगे, वे यहाँ हैं।')}</section>` : ''}</div>`;
  return layout(ctx, {
    title: 'Last Date: चालू सरकारी Form और उनकी आखिरी तारीख',
    desc: 'सभी चालू सरकारी भर्ती और Admission Form, Last Date के क्रम में।',
    path: '/last-date/',
    body,
    crumbs: [['/last-date/', 'Last Date']],
    noindex: !now.length,
  });
}
