import { html, raw, dateHi, dateEn, isDate, inr, hostOf, safeUrl, examKey, examName, daysBetween, brief, isLate, lastDay, isShut } from '../lib/util.mjs';
import { TYPES, STATES_EN, QUAL_NAME, QUAL_EN, LINK_KINDS, DATE_FIELDS, officialKind } from '../lib/taxonomy.mjs';
import { md } from '../lib/markdown.mjs';
import { layout, band, adSlot } from './layout.mjs';
import { icon, chip, newsItem, rows, shortDay, weekday, longDay, duo, stateText, stateOf, LATE } from './parts.mjs';
import { postLd } from '../lib/seo.mjs';

/** On the two big buttons there is room for a short name only. */
const BUTTON = {
  apply: 'Apply Online करें',
  login: 'Login करें',
  admit: 'Admit Card Download',
  result: 'Result देखें',
  key: 'Answer Key देखें',
  syllabus: 'Syllabus देखें',
  notification: 'Notice पढ़ें',
  official: 'Official Website',
};
/** Shorter still when two buttons stand side by side. */
const BESIDE = {
  ...BUTTON,
  apply: 'Apply Online',
  admit: 'Admit Card',
  key: 'Answer Key',
  syllabus: 'Syllabus',
  official: 'Official Site',
};
/** The one button of a phone when both links are of the same kind. */
const TWINS = {
  result: 'Result के Links देखें',
  key: 'Answer Key के Links देखें',
  admit: 'Admit Card के Links देखें',
  notification: 'Notice के Links देखें',
};
const BUTTON_ORDER = ['apply', 'login', 'admit', 'result', 'key', 'notification', 'syllabus', 'official'];

function route(ctx, p, siblings) {
  // Chosen from marks or an interview: an admit card or an exam is only shown when the notice gives its day.
  const merit = p.noExam;
  const stations = [
    ['applyStart', 'Form शुरू', 'job'],
    ['applyEnd', 'Last Date', 'job'],
    ['admitDate', 'Admit Card', 'admit-card'],
    ['examDate', 'Exam', null],
    ['resultDate', merit ? 'Merit List' : 'Result', 'result'],
  ].filter(([k]) => !merit || !['admitDate', 'examDate'].includes(k) || isDate(p.dates[k]));
  const known = stations.filter(([k]) => isDate(p.dates[k]));
  if (known.length < 2 || p.cancelled) return '';
  const next = known.find(([k]) => p.dates[k] >= ctx.today)?.[0];
  // "Date still to come" is only true for what lies ahead: a stage we have no date for is left out once a later one is over,
  // and so are the form dates as soon as the exam or the result has a date.
  const shown = stations.filter(
    ([k, , type], i) =>
      isDate(p.dates[k]) ||
      !stations.slice(i + 1).some(([n]) => isDate(p.dates[n]) && (type === 'job' ? !n.startsWith('apply') : p.dates[n] <= ctx.today)),
  );
  return html`<section class="route" aria-labelledby="h-route"><h2 id="h-route">${duo('Status', 'भर्ती अभी कहाँ तक पहुँची')}</h2><ol>${shown.map(
    ([k, label, type]) => {
      const d = p.dates[k];
      const sib = type && type !== p.type ? siblings.find((s) => s.type === type) : null;
      const cls = !isDate(d) ? 'wait' : d < ctx.today ? 'done' : k === next ? 'now' : 'wait';
      return html`<li class="${cls}"${isDate(d) ? html` data-on="${d}"` : ''}><b>${sib ? html`<a href="/${sib.slug}/">${label}</a>` : label}</b><span>${isDate(d) ? dateHi(d) + (p.tentative.includes(k) ? ' (संभावित)' : '') : 'तारीख आनी बाकी'}</span></li>`;
    },
  )}</ol></section>`;
}

function linkRow(ctx, l, shut = false) {
  const u = safeUrl(l.url);
  const label = l.label || LINK_KINDS[l.kind];
  const waiting = !u || (l.from && l.from > ctx.today);
  if (!u) return html`<li><b>${label}</b><small>${dateHi(l.from)} को चालू होगा</small></li>`;
  const host = hostOf(u);
  const k = officialKind(host, ctx.listed);
  return html`<li><a class="go" href="${u}" target="_blank" rel="noopener"><b>${label}</b><small>${host}${k === 'gov' ? ', सरकारी पता' : k === 'listed' ? ', जाँचा हुआ पता' : ''}${waiting ? `, ${dateHi(l.from)} से चालू` : ''}${shut && l.kind === 'apply' ? ', Form बंद हो चुका' : ''}</small></a></li>`;
}

/** Which ad positions this post may use. Our own rule: short posts carry fewer, and no ad ever touches a button or the list of links. */
export function adSpots(p) {
  const text = [
    p.summary,
    p.feeNote,
    p.age.note,
    p.body,
    ...p.selection,
    ...p.howTo,
    ...p.documents,
    ...p.faq.flatMap((f) => [f.q, f.a]),
    ...p.fees.flatMap((f) => [f.label, f.amount]),
    ...p.otherDates.flatMap((d) => [d.label, d.text]),
    ...p.tables.flatMap((t) => [t.title, ...t.head, ...t.rows.flat()]),
  ];
  const words = text.join(' ').split(/\s+/).filter(Boolean).length,
    after = !!(p.body || p.selection.length || p.howTo.length || p.documents.length);
  const spots = [
    (p.fees.length || p.feeNote) && (p.tables.length || p.age.note || p.age.min !== null || p.age.max !== null || after) && 'postTop',
    p.tables.length && after && 'postMid',
    p.faq.length && 'postEnd',
  ].filter(Boolean);
  return new Set(spots.slice(0, words < 300 ? 1 : words < 600 ? 2 : 3));
}

/** The yellow box: how many days are left to fill in the form. */
/** The form of this post can no longer be filled in. */
const over = (ctx, p) => ['job', 'admission'].includes(p.type) && isShut(p.dates, ctx.today);
function clock(ctx, p) {
  const { applyStart: a, lateEnd } = p.dates,
    late = isLate(p.dates, ctx.today),
    e = lastDay(p.dates, ctx.today),
    day = (d) => `${weekday(d)}वार, ${longDay(ctx, d)}`,
    guess = p.tentative.includes('lateEnd') ? ' (संभावित)' : '';
  if (!p.cancelled && over(ctx, p))
    return html`<div class="big done"><p><b>बंद</b><span>हो चुका</span></p><p class="til">Last Date थी<br><strong>${dateHi(lateEnd || e)}</strong></p></div>`;
  if (p.cancelled || !['job', 'admission'].includes(p.type) || !isDate(e) || e < ctx.today) return '';
  if (a > ctx.today)
    return html`<div class="big soon"><p><b>${+a.slice(8)}</b><span>${dateHi(a).split(' ')[1]} से शुरू${p.tentative.includes('applyStart') ? ' (संभावित)' : ''}</span></p><p class="til">Last Date${p.tentative.includes('applyEnd') ? ' (संभावित)' : ''}<br><strong>${longDay(ctx, e)}</strong></p></div>`;
  if (late) {
    const n = daysBetween(ctx.today, e);
    return html`<div class="big${n ? '' : ' now'}" data-big="${e}"><p><b>${n || 'आज'}</b><span>${n ? 'दिन बाकी' : 'आखिरी दिन'}</span></p><p class="til">${LATE}${guess}<br><strong>${day(e)}</strong></p></div>`;
  }
  const n = daysBetween(ctx.today, e),
    all = isDate(a) ? daysBetween(a, e) : 0;
  return html`<div class="big${n ? '' : ' now'}" data-big="${e}" data-from="${a}"${lateEnd ? raw(` data-late="${lateEnd}" data-then="${day(lateEnd)}${guess}"`) : ''}><p><b>${n || 'आज'}</b><span>${n ? 'दिन बाकी' : 'आखिरी दिन'}</span></p><p class="til">Last Date${p.tentative.includes('applyEnd') ? ' (संभावित)' : ''}<br><strong>${day(e)}</strong></p>${all > 0 ? html`<progress max="${all}" value="${Math.max(0, all - n)}" aria-label="Form भरने का कितना समय निकल गया"></progress><p class="ends"><span>Form शुरू ${shortDay(a)}</span><span>${shortDay(e)} ${lateEnd ? 'तक बिना Late Fee' : 'को बंद'}</span></p>` : ''}</div>`;
}
/** The names of the days in English, in the order of a recruitment. */
const DAY_EN = {
  applyStart: 'Form opens',
  applyEnd: 'Last date for the form',
  lateEnd: 'Last date with late fee',
  feeEnd: 'Last date for the fee',
  correctionEnd: 'Corrections until',
  admitDate: 'Admit card',
  examDate: 'Exam',
  resultDate: 'Result',
};
/** The post once more in English. Days, posts, age and qualification come from the same fields as the Hindi page, so the two can never differ. */
function english(ctx, p, unsure) {
  if (!p.en.lead) return '';
  const { age } = p,
    guess = (k) => (p.tentative.includes(k) ? ' (tentative)' : ''),
    range = age.min !== null && age.max !== null ? `${age.min} to ${age.max} years` : age.max !== null ? `up to ${age.max} years` : age.min !== null ? `${age.min} years or older` : '',
    // some boards count the upper limit on an earlier day: then each limit has its own day
    years = age.max !== null && isDate(age.maxOn) && age.maxOn !== age.asOn
      ? `${age.min !== null ? `at least ${age.min} years${isDate(age.asOn) ? ` on ${dateEn(age.asOn)}` : ''}, ` : ''}at most ${age.max} years on ${dateEn(age.maxOn)}`
      : range && range + (isDate(age.asOn) ? `, counted on ${dateEn(age.asOn)}` : ''),
    has = (...kinds) => p.links.some((l) => kinds.includes(l.kind)),
    form = !p.cancelled && !over(ctx, p) && (has('apply') || (['job', 'admission'].includes(p.type) && has('login'))), // on a page about a result the login leads to an account, not to a form
    where = form && has('notification') ? 'The links to the form and to the official notice are' : has('notification') ? 'The link to the official notice is' : form ? 'The link to the form is' : p.links.length ? 'The official links are' : '';
  const facts = [
    p.en.org && ['Organisation', p.en.org],
    p.advtNo && !/[\u0900-\u097f]/.test(p.advtNo) && ['Advertisement number', p.advtNo],
    p.totalPosts !== null && ['Total posts', inr(p.totalPosts)],
    ...Object.entries(DAY_EN)
      .filter(([k]) => isDate(p.dates[k]))
      .map(([k, n]) => [k === 'resultDate' && p.type === 'answer-key' ? 'Answer key' : n, dateEn(p.dates[k]) + guess(k)]),
    p.quals.length && ['Qualification', p.quals.map((q) => QUAL_EN[q]).join(', ')],
    years && ['Age limit before relaxation', years],
    ['State', STATES_EN[p.state]],
    ['Compared with the notice', dateEn(p.checkedOn) + (p.checkedBy === 'owner' ? '' : ', by computer')],
  ].filter(Boolean);
  return html`<section class="en" aria-labelledby="h-en"><h2 id="h-en">${duo('In English', 'यही जानकारी English में')}</h2>
${p.en.title ? html`<h3 lang="en">${p.en.title}</h3>` : ''}
${p.cancelled ? html`<p lang="en"><b>This recruitment has been cancelled.</b> Do not fill in the form or pay a fee.</p>` : over(ctx, p) ? html`<p lang="en"><b>The form is closed.</b></p>` : ''}
<dl class="pay" lang="en">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
${unsure.length ? html`<p lang="en">We could not confirm: ${unsure.join(', ')}. See the official notice.</p>` : ''}
${p.en.points.length ? html`<div class="prose" lang="en"><ul>${p.en.points.map((s) => html`<li>${s}</li>`)}</ul></div>` : ''}
<p class="note" lang="en">${p.tables.length ? 'The tables stand only once on this page, in the part above. ' : ''}${where ? `${where} under Important Links. ` : ''}${ctx.site.nameEn} is a private website, not a government website. If this page and the official notice differ, the notice is right.</p></section>`;
}
const table = (t, i) =>
  html`<section aria-labelledby="h-t${i}"><h2 id="h-t${i}">${t.title || duo('Vacancy Details', 'पदों का विवरण')}</h2><div class="tw" role="region" tabindex="0" aria-label="${t.title || 'Vacancy Details, पदों का विवरण'}"><table><thead><tr>${t.head.map((c) => html`<th scope="col">${c}</th>`)}</tr></thead><tbody>${t.rows.map((r) => html`<tr${/^(कुल|योग|total)/i.test(r[0] ?? '') ? raw(' class="sum"') : ''}>${t.head.map((_, j) => html`<td${/^[-–\d,.₹%\s]+$/.test(r[j] ?? '') && r[j] ? raw(' class="num"') : (r[j] ?? '').length > 45 ? raw(' class="wide"') : ''}>${r[j] ?? ''}</td>`)}</tr>`)}</tbody></table></div></section>`;

export function postPage(ctx, p) {
  const spots = adSpots(p),
    ad = (id) => (spots.has(id) ? adSlot(ctx, id) : ''),
    maybe = (k) => (p.tentative.includes(k) ? ' (संभावित)' : '');
  const T = TYPES[p.type];
  const siblings = p.exam ? ctx.posts.filter((x) => x.exam === p.exam && x.slug !== p.slug) : [];
  const links = p.cancelled ? p.links.filter((l) => !['apply', 'login'].includes(l.kind)) : p.links,
    live = links.filter((l) => safeUrl(l.url));
  const first = { result: 'result', 'answer-key': 'key', syllabus: 'syllabus' }[p.type];
  const buttons = [...new Set([first, ...BUTTON_ORDER])]
    .flatMap((k) => live.filter((l) => l.kind === k && !(k === 'apply' && over(ctx, p))))
    .slice(0, 2);
  // Two links of one kind can only be told apart by their long names, and those fill a third of a small phone. There one button
  // leads to the list of links instead, where every name stands in full (.twins in style.css).
  const twins = buttons.length === 2 && buttons[0].kind === buttons[1].kind,
    names = buttons.length === 2 ? BESIDE : BUTTON;
  const dates = Object.entries(DATE_FIELDS)
    .filter(([k]) => isDate(p.dates[k]))
    .sort((a, b) => p.dates[a[0]].localeCompare(p.dates[b[0]]));
  const { age } = p,
    years =
      age.min !== null && age.max !== null
        ? html`${age.min} से ${age.max} <i>साल</i>`
        : age.max !== null
          ? html`${age.max} <i>साल तक</i>`
          : html`${age.min} <i>साल से${age.note ? '; पूरी बात नीचे पढ़ें' : ''}</i>`;
  // For a result or an admit card the first question is since when it is out. A day we do not know is left out: it does not mean "not yet".
  const day = (k) => html`<i>${dateHi(p.dates[k])}${p.tentative.includes(k) ? ' (संभावित)' : ''}</i>`,
    out =
      {
        result: [
          ['Result', 'resultDate'],
          ['Exam', 'examDate'],
        ],
        'answer-key': [
          ['Answer Key', 'resultDate'],
          ['Exam', 'examDate'],
        ],
        'admit-card': [
          ['Admit Card', 'admitDate'],
          ['Exam', 'examDate'],
        ],
      }[p.type] ?? [];
  const facts = [
    ...out.filter(([, k]) => isDate(p.dates[k])).map(([n, k]) => [n, day(k)]),
    p.totalPosts !== null && ['Total Posts', inr(p.totalPosts)],
    p.quals.length && ['Qualification', p.quals.map((q) => QUAL_NAME[q]).join(', ')],
    (age.min !== null || age.max !== null) && ['Age Limit (बिना छूट)', years],
    ['State', ctx.groups.state[p.state] ? html`<a href="/state/${p.state}/">${stateText(p.state)}</a>` : stateText(p.state)],
  ].filter(Boolean);
  const related = ctx.posts
    .filter(
      (x) =>
        x.slug !== p.slug &&
        !x.cancelled &&
        !siblings.includes(x) &&
        (x.state === p.state || x.type === p.type) &&
        !isShut(x.dates, ctx.today),
    )
    .slice(0, 6);
  const more = ['job', 'admission'].includes(p.type)
    ? (ctx.biggest[p.state] || []).filter((r) => r.id !== p.slug && !related.some((x) => x.slug === r.id)).slice(0, 5)
    : [];
  const url = ctx.base + `/${p.slug}/`;
  const name = p.cancelled ? `भर्ती रद्द: ${p.title}` : p.title; // wherever the page is named without its warning beside it
  const share = 'https://wa.me/?text=' + encodeURIComponent(`${name}\n${url}`);
  const report = ctx.site.email.includes('CHANGE-ME')
    ? '/contact/'
    : `mailto:${ctx.site.email}?subject=${encodeURIComponent('गलती: ' + p.slug)}`;
  const ageShown = age.min !== null || age.max !== null || age.note,
    dated = dates.length || p.otherDates.length;
  const toc = [
    [p.en.lead, 'h-en', 'In English'], // first, because the part itself stands far down in a long post
    [dated, 'h-dates', 'तारीखें'],
    [p.fees.length || p.feeNote, 'h-fee', 'Fee'],
    [ageShown, 'h-age', 'Age Limit'],
    [p.tables.length, 'h-t0', p.type === 'job' ? 'Posts' : 'Table'],
    [p.howTo.length, 'h-how', p.type === 'job' || p.type === 'admission' ? 'Form कैसे भरें' : 'कैसे करें'],
    [p.selection.length, 'h-sel', 'Selection'],
    [links.length, 'h-links', 'Links'],
    [p.practice.length, 'h-prac', 'Practice'],
    [p.faq.length, 'h-faq', 'FAQ'],
  ].filter((x) => x[0]);
  // An empty field must not look like "free" or "no limit".
  const unsure =
    ['job', 'admission'].includes(p.type) && !p.cancelled
      ? [
          [p.fees.length || p.feeNote, 'Fee'],
          [age.min !== null || age.max !== null || age.note, 'Age Limit'],
          [p.quals.length, 'Qualification'],
          [p.type !== 'job' || p.totalPosts !== null || p.tables.length, 'Total Posts'],
          [isDate(p.dates.applyEnd), 'Last Date'],
        ]
          .filter(([has]) => !has)
          .map(([, n]) => n)
      : [];
  const channels = [
    [ctx.site.social.whatsapp, 'WhatsApp Channel'],
    [ctx.site.social.telegram, 'Telegram Channel'],
  ].filter(([u]) => u);
  const crumbs = [
    [`/${T.path}/`, T.name],
    [`/${p.slug}/`, p.shortTitle || p.title],
  ];
  const body = html`${band(p.title, html`${p.titleHi && p.titleHi !== p.title ? html`${p.titleHi}<br>` : ''}${p.org}${p.advtNo ? `, Advt No ${p.advtNo}` : ''}`, crumbs)}
<div class="w pg">
<aside class="side" aria-label="Form और Notice">${clock(ctx, p)}
${buttons.length ? html`<div class="act${twins ? ' twins' : ''}"><button type="button" class="hm" id="share" hidden>${icon('send')}<span>Share</span></button>${buttons.map((l, i) => html`<a class="btn${i ? ' alt' : ''}"${l.kind === 'apply' ? raw(' data-kind="apply"') : ''} href="${safeUrl(l.url)}" target="_blank" rel="noopener">${twins && l.label ? l.label : names[l.kind] || LINK_KINDS[l.kind]}${l.from > ctx.today ? html`<small>${dateHi(l.from)} से चालू</small>` : html`<small class="host">${hostOf(l.url)}</small>`}</a>`)}${twins ? html`<a class="btn jump" href="#h-links">${TWINS[buttons[0].kind] || 'Important Links देखें'}<small class="host">${links.length} Links, इसी Page में</small></a>` : ''}</div>` : ''}</aside>
<article class="post" data-slug="${p.slug}" data-title="${p.shortTitle || p.title}">
${p.sample ? html`<p class="warn"><b>यह सिर्फ नमूना (Sample) पोस्ट है।</b> इसमें दी गई भर्ती असली नहीं है।</p>` : ''}
${p.cancelled ? html`<p class="warn"><b>यह भर्ती रद्द हो चुकी है।</b> अब इसका Form या Fee न भरें। रद्द होने का Notice नीचे "यह जानकारी कहाँ से ली" में है। <i lang="en">This recruitment has been cancelled. Do not fill in the form or pay a fee.</i></p>` : ''}
<dl class="nums">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
${unsure.length ? html`<p class="note">इन बातों की पुष्टि नहीं हो पाई: ${unsure.join(', ')}। Official Notice में देखें।</p>` : ''}
<p class="lead">${p.summary}</p>
${p.en.lead ? html`<p class="lead en" lang="en">${p.en.lead} <a href="#h-en">More in English</a></p>` : ''}
<p class="stamp">${chip(ctx, p)} <span>Update: <time datetime="${p.updatedOn || p.createdOn}">${dateHi(p.updatedOn || p.createdOn)}</time></span> <span>Notice से मिलान: <time datetime="${p.checkedOn}">${dateHi(p.checkedOn)}</time>${p.checkedBy === 'owner' ? '' : ', कंप्यूटर से'}</span></p>
<p class="pair"><button class="mini" type="button" data-save hidden>मेरी List में रखें</button>${!p.cancelled && isDate(p.dates.applyEnd) && !isShut(p.dates, ctx.today) ? html` <button class="mini" type="button" data-ics="${lastDay(p.dates, ctx.today)}"${p.dates.lateEnd && !isLate(p.dates, ctx.today) ? raw(` data-late="${p.dates.lateEnd}"`) : ''} hidden>Reminder लगाएँ</button>` : ''}</p>
${toc.length > 2 ? html`<nav class="toc" aria-label="इस Page में"><ol>${toc.map(([, id, t]) => html`<li><a href="#${id}">${t}</a></li>`)}</ol></nav>` : ''}
${route(ctx, p, siblings)}
${dated ? html`<section aria-labelledby="h-dates"><h2 id="h-dates">${duo('Important Dates', 'ज़रूरी तारीखें')}</h2><ol class="line">${dates.map(([k, n]) => html`<li${p.dates[k] < ctx.today ? raw(' class="past"') : ''}><b>${dateHi(p.dates[k])}${maybe(k)}</b><span>${n}${!p.cancelled && ['applyEnd', 'lateEnd', 'feeEnd'].includes(k) && p.dates[k] >= ctx.today ? html` <strong data-left="${p.dates[k]}">${daysBetween(ctx.today, p.dates[k]) || 'आज तक ही'}${p.dates[k] > ctx.today ? ' दिन बाकी' : ''}</strong>` : ''}</span></li>`)}${p.otherDates.map((d) => html`<li><b>${d.text}</b><span>${d.label}</span></li>`)}</ol></section>` : ''}
${p.fees.length || p.feeNote ? html`<section aria-labelledby="h-fee"><h2 id="h-fee">${duo('Application Fee', 'कितने पैसे लगेंगे')}</h2>${p.fees.length ? html`<dl class="pay">${p.fees.map((f) => html`<div><dt>${f.label}</dt><dd>${f.amount}</dd></div>`)}</dl>` : ''}${p.feeNote ? html`<p>${p.feeNote}</p>` : ''}</section>` : ''}
${ad('postTop')}
${ageShown ? html`<section aria-labelledby="h-age"><h2 id="h-age">${duo('Age Limit', `उम्र सीमा${isDate(age.asOn) ? ` (${dateHi(age.asOn)} को)` : ''}`)}</h2>${age.min !== null || age.max !== null ? html`<p class="fig">${age.min !== null ? html`<b>${age.min}</b> साल से` : ''} ${age.max !== null ? html`<b>${age.max}</b> साल तक${isDate(age.maxOn) && age.maxOn !== age.asOn ? ` (यह उम्र ${dateHi(age.maxOn)} को गिनी जाती है)` : ''}` : ''}</p>` : ''}${age.note ? html`<p>${age.note}</p>` : ''}${isDate(age.maxOn) && isDate(age.asOn) && age.maxOn !== age.asOn ? html`<p><a href="/tools/umar-calculator/?on=${age.maxOn}">देखें कि Age ज़्यादा तो नहीं (${dateHi(age.maxOn)} को)</a></p><p><a href="/tools/umar-calculator/?on=${age.asOn}">देखें कि Age कम तो नहीं (${dateHi(age.asOn)} को)</a></p>` : html`<p><a href="/tools/umar-calculator/${isDate(age.maxOn) || isDate(age.asOn) ? `?on=${isDate(age.asOn) ? age.asOn : age.maxOn}` : ''}">Age Calculator: इसी तारीख पर अपनी उम्र निकालें</a></p>`}</section>` : ''}
${p.tables.map(table)}
${ad('postMid')}
${p.body ? html`<section class="prose">${md(p.body)}</section>` : ''}
${p.selection.length ? html`<section aria-labelledby="h-sel"><h2 id="h-sel">${duo('Selection Process', 'चयन कैसे होगा')}</h2><ol class="steps">${p.selection.map((s) => html`<li>${s}</li>`)}</ol></section>` : ''}
${p.howTo.length ? html`<section aria-labelledby="h-how"><h2 id="h-how">${p.type === 'job' || p.type === 'admission' ? duo('How to Apply', 'Form कैसे भरें') : duo('Step by Step', 'कैसे करें')}</h2><ol class="steps">${p.howTo.map((s) => html`<li>${s}</li>`)}</ol></section>` : ''}
${p.documents.length ? html`<section aria-labelledby="h-doc"><h2 id="h-doc">${duo('Documents', 'ये कागज़ पास रखें')}</h2><ul class="ticks">${p.documents.map((s) => html`<li>${s}</li>`)}</ul><p><a href="/tools/photo-resize/">Photo और Signature Resize करें</a></p></section>` : ''}
${links.length ? html`<section aria-labelledby="h-links"><h2 id="h-links">${duo('Important Links', 'ज़रूरी लिंक')}</h2><ul class="golist">${links.map((l) => linkRow(ctx, l, over(ctx, p)))}</ul></section>` : ''}
${english(ctx, p, unsure)}
${p.practice.length ? html`<section aria-labelledby="h-prac"><h2 id="h-prac">${duo('Practice Questions', 'अभ्यास प्रश्न')}</h2><p class="note">ये ${p.practice.length} सवाल हमने अपने शब्दों में लिखे हैं। ये किसी आयोग के जारी किए हुए सवाल नहीं हैं।</p><ol class="quiz">${p.practice.map((x) => html`<li><p>${x.q}</p><ul>${x.options.map((o, k) => html`<li><b>${'ABCDE'[k]}</b> ${o}</li>`)}</ul><details><summary>Answer देखें</summary><p><b>${'ABCDE'[x.answer]}: ${x.options[x.answer]}</b>${x.why ? html`<br>${x.why}` : ''}</p></details></li>`)}</ol></section>` : ''}
${p.faq.length ? html`<section aria-labelledby="h-faq"><h2 id="h-faq">${duo('FAQ', 'लोग यह पूछते हैं')}</h2>${p.faq.map((f) => html`<details><summary>${f.q}</summary><p>${f.a}</p></details>`)}</section>` : ''}
${ad('postEnd')}
<section class="trust" aria-labelledby="h-src"><h2 id="h-src">${duo('Source', 'यह जानकारी कहाँ से ली')}</h2><ul>${p.sources.map((s) => html`<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener">${s.name || hostOf(s.url)}</a> <small>${hostOf(s.url)}${s.date ? html`, Notice की तारीख: <time datetime="${s.date}">${dateHi(s.date)}</time>` : ''}</small></li>`)}</ul>
<p>आखिरी मिलान: ${dateHi(p.checkedOn)}. Notice और इस Page में फर्क दिखे तो Official Notice ही सही मानें और <a href="${report}">हमें गलती बताएँ</a>.</p>
${p.changes.length ? html`<h3>${duo('Updates', 'इस Page में क्या बदला')}</h3><ul>${[...p.changes].reverse().map((c) => html`<li><time datetime="${c.on}">${dateHi(c.on)}</time>: ${c.text}</li>`)}</ul>` : ''}</section>
<p class="acts"><a class="mini" href="${share}" target="_blank" rel="noopener">WhatsApp पर Share करें</a></p>
${channels.length ? html`<p class="note">नई Update सीधे चाहिए तो हमारे Channel से जुड़ें: ${channels.map(([u, n], i) => html`${i ? ' या ' : ''}<a href="${u}" target="_blank" rel="noopener">${n}</a>`)}। वहाँ आपका नंबर दूसरों को नहीं दिखता।</p>` : ''}
</article>
</div>
<div class="w after">
${siblings.length ? html`<section class="news"><h2>${duo('More Updates', 'इसी भर्ती की दूसरी सूचनाएँ')}</h2><ul>${siblings.map((x) => newsItem(ctx, x))}</ul></section>` : ''}
${ctx.groups.exam[examKey(p.exam)] ? html`<p class="all"><a href="/pariksha/${examKey(p.exam)}/">${examName(examKey(p.exam))} की सभी Updates, हर साल की</a></p>` : ''}
${more.length ? html`<section class="lvl${ctx.biggest[p.state].length > more.length ? ' cut' : ''}"><h2>${duo(`${STATES_EN[p.state]} Jobs`, `${stateOf(p.state)} की और भर्तियाँ`)}</h2>${rows(ctx, more)}${ctx.groups.state[p.state] ? html`<a class="more" href="/state/${p.state}/">${stateOf(p.state)} की सभी Jobs देखें</a>` : ''}</section>` : ''}
${related.length ? html`<section class="news"><h2>${duo('Latest Updates', 'ये भी देखें')}</h2><ul>${related.map((x) => newsItem(ctx, x))}</ul></section>` : ''}</div>`;
  return layout(ctx, {
    cls: buttons.length ? 'one bar' : 'one',
    title: name,
    desc: brief(`${p.cancelled ? 'यह भर्ती रद्द हो चुकी है। ' : over(ctx, p) ? 'Form बंद हो चुका है। ' : isLate(p.dates, ctx.today) ? `अब Form ${LATE} ${dateHi(p.dates.lateEnd)}${p.tentative.includes('lateEnd') ? ' (संभावित)' : ''} तक। ` : ''}${p.summary}`),
    path: `/${p.slug}/`,
    body,
    ogType: 'article',
    noindex: p.sample,
    modified: p.updatedOn || p.createdOn,
    crumbs,
    ld: p.sample ? [] : postLd(ctx, { ...p, title: name }),
  });
}
