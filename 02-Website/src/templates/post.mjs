import { html, raw, dateEn, isDate, inr, hostOf, safeUrl, examKey, examName, daysBetween, brief, isLate, lastDay, isShut } from '../lib/util.mjs';
import { TYPES, QUAL_NAME, LINK_KINDS, DATE_FIELDS, officialKind } from '../lib/taxonomy.mjs';
import { md } from '../lib/markdown.mjs';
import { layout, band, adSlot } from './layout.mjs';
import { icon, chip, newsItem, rows, shortDay, weekday, longDay, duo, stateText, LATE } from './parts.mjs';
import { postLd } from '../lib/seo.mjs';

/** On the two big buttons there is room for a short name only. */
const BUTTON = {
  apply: 'Apply Online',
  login: 'Login',
  admit: 'Admit Card Download',
  result: 'See the Result',
  key: 'See the Answer Key',
  syllabus: 'See the syllabus',
  notification: 'Read the notice',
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
  result: 'See the result links',
  key: 'See the answer key links',
  admit: 'See the admit card links',
  notification: 'See the notice links',
};
const BUTTON_ORDER = ['apply', 'login', 'admit', 'result', 'key', 'notification', 'syllabus', 'official'];

function route(ctx, p, siblings) {
  // Chosen from marks or an interview: an admit card or an exam is only shown when the notice gives its day.
  const merit = p.noExam;
  const stations = [
    ['applyStart', 'Form starts', 'job'],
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
  return html`<section class="route" aria-labelledby="h-route"><h2 id="h-route">${duo('Status', 'where this recruitment stands now')}</h2><ol>${shown.map(
    ([k, label, type]) => {
      const d = p.dates[k];
      const sib = type && type !== p.type ? siblings.find((s) => s.type === type) : null;
      const cls = !isDate(d) ? 'wait' : d < ctx.today ? 'done' : k === next ? 'now' : 'wait';
      return html`<li class="${cls}"${isDate(d) ? html` data-on="${d}"` : ''}><b>${sib ? html`<a href="/${sib.slug}/">${label}</a>` : label}</b><span>${isDate(d) ? dateEn(d) + (p.tentative.includes(k) ? ' (expected)' : '') : 'date not announced'}</span></li>`;
    },
  )}</ol></section>`;
}

function linkRow(ctx, l, shut = false) {
  const u = safeUrl(l.url);
  const label = l.label || LINK_KINDS[l.kind];
  const waiting = !u || (l.from && l.from > ctx.today);
  if (!u) return html`<li><b>${label}</b><small>works from ${dateEn(l.from)}</small></li>`;
  const host = hostOf(u);
  const k = officialKind(host, ctx.listed);
  return html`<li><a class="go" href="${u}" target="_blank" rel="noopener"><b>${label}</b><small>${host}${k === 'gov' ? ', government address' : k === 'listed' ? ', checked address' : ''}${waiting ? `, works from ${dateEn(l.from)}` : ''}${shut && l.kind === 'apply' ? ', form closed' : ''}</small></a></li>`;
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

/** The form of this post can no longer be filled in. */
const over = (ctx, p) => ['job', 'admission'].includes(p.type) && isShut(p.dates, ctx.today);
/** The yellow box: how many days are left to fill in the form. */
function clock(ctx, p) {
  const { applyStart: a, lateEnd } = p.dates,
    late = isLate(p.dates, ctx.today),
    e = lastDay(p.dates, ctx.today),
    day = (d) => `${weekday(d)}, ${longDay(ctx, d)}`,
    guess = p.tentative.includes('lateEnd') ? ' (expected)' : '';
  if (!p.cancelled && over(ctx, p))
    return html`<div class="big done"><p><b>Closed</b><span>form over</span></p><p class="til">The Last Date was<br><strong>${dateEn(lateEnd || e)}</strong></p></div>`;
  if (p.cancelled || !['job', 'admission'].includes(p.type) || !isDate(e) || e < ctx.today) return '';
  if (a > ctx.today)
    return html`<div class="big soon"><p><b>${+a.slice(8)}</b><span>${dateEn(a).split(' ')[1]}: form starts${p.tentative.includes('applyStart') ? ' (expected)' : ''}</span></p><p class="til">Last Date${p.tentative.includes('applyEnd') ? ' (expected)' : ''}<br><strong>${longDay(ctx, e)}</strong></p></div>`;
  if (late) {
    const n = daysBetween(ctx.today, e);
    return html`<div class="big${n ? '' : ' now'}" data-big="${e}"><p><b>${n || 'Today'}</b><span>${n ? (n === 1 ? 'day left' : 'days left') : 'last day'}</span></p><p class="til">${LATE}${guess}<br><strong>${day(e)}</strong></p></div>`;
  }
  const n = daysBetween(ctx.today, e),
    all = isDate(a) ? daysBetween(a, e) : 0;
  return html`<div class="big${n ? '' : ' now'}" data-big="${e}" data-from="${a}"${lateEnd ? raw(` data-late="${lateEnd}" data-then="${day(lateEnd)}${guess}"`) : ''}><p><b>${n || 'Today'}</b><span>${n ? (n === 1 ? 'day left' : 'days left') : 'last day'}</span></p><p class="til">Last Date${p.tentative.includes('applyEnd') ? ' (expected)' : ''}<br><strong>${day(e)}</strong></p>${all > 0 ? html`<progress max="${all}" value="${Math.max(0, all - n)}" aria-label="How much of the time for the form is over"></progress><p class="ends"><span>Form opened ${shortDay(a)}</span><span>${shortDay(e)} ${lateEnd ? 'last day without late fee' : 'closing'}</span></p>` : ''}</div>`;
}
const table = (t, i) =>
  html`<section aria-labelledby="h-t${i}"><h2 id="h-t${i}">${t.title || duo('Vacancy Details')}</h2><div class="tw" role="region" tabindex="0" aria-label="${t.title || 'Vacancy Details'}"><table><thead><tr>${t.head.map((c) => html`<th scope="col">${c}</th>`)}</tr></thead><tbody>${t.rows.map((r) => html`<tr${/^(total|sum)/i.test(r[0] ?? '') ? raw(' class="sum"') : ''}>${t.head.map((_, j) => html`<td${/^[-–\d,.₹%\s]+$/.test(r[j] ?? '') && r[j] ? raw(' class="num"') : (r[j] ?? '').length > 45 ? raw(' class="wide"') : ''}>${r[j] ?? ''}</td>`)}</tr>`)}</tbody></table></div></section>`;

export function postPage(ctx, p) {
  const spots = adSpots(p),
    ad = (id) => (spots.has(id) ? adSlot(ctx, id) : ''),
    maybe = (k) => (p.tentative.includes(k) ? ' (expected)' : '');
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
        ? html`${age.min} to ${age.max} <i>years</i>`
        : age.max !== null
          ? html`${age.max} <i>years at most</i>`
          : html`${age.min} <i>years or older${age.note ? '; read the details below' : ''}</i>`;
  // For a result or an admit card the first question is since when it is out. A day we do not know is left out: it does not mean "not yet".
  const day = (k) => html`<i>${dateEn(p.dates[k])}${p.tentative.includes(k) ? ' (expected)' : ''}</i>`,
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
    (age.min !== null || age.max !== null) && ['Age Limit (without relaxation)', years],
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
  const name = p.cancelled ? `Cancelled: ${p.title}` : p.title; // wherever the page is named without its warning beside it
  const share = 'https://wa.me/?text=' + encodeURIComponent([name, p.totalPosts && !p.cancelled && `Posts: ${inr(p.totalPosts)}`, !p.cancelled && lastDay(p.dates, ctx.today) && !isShut(p.dates, ctx.today) && `Last Date: ${dateEn(lastDay(p.dates, ctx.today))}${isLate(p.dates, ctx.today) ? ' with late fee' : ''}`, url].filter(Boolean).join('\n'));
  const report = ctx.site.email.includes('CHANGE-ME')
    ? '/contact/'
    : `mailto:${ctx.site.email}?subject=${encodeURIComponent('Mistake: ' + p.slug)}`;
  const ageShown = age.min !== null || age.max !== null || age.note,
    dated = dates.length || p.otherDates.length;
  const toc = [
    [dated, 'h-dates', 'dates to know'],
    [p.fees.length || p.feeNote, 'h-fee', 'Fee'],
    [ageShown, 'h-age', 'Age Limit'],
    [p.tables.length, 'h-t0', p.type === 'job' ? 'Posts' : 'Table'],
    [p.howTo.length, 'h-how', p.type === 'job' || p.type === 'admission' ? 'how to fill in the form' : 'how it works'],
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
  const body = html`${band(p.title, html`${p.subtitle && p.subtitle !== p.title ? html`${p.subtitle}<br>` : ''}${p.org}${p.advtNo ? `, Advt No ${p.advtNo}` : ''}`, crumbs)}
<div class="w pg">
<aside class="side" aria-label="form and notice">${clock(ctx, p)}
${buttons.length ? html`<div class="act${twins ? ' twins' : ''}"><button type="button" class="hm" id="share" hidden>${icon('send')}<span>Share</span></button>${buttons.map((l, i) => html`<a class="btn${i ? ' alt' : ''}"${l.kind === 'apply' ? raw(' data-kind="apply"') : ''} href="${safeUrl(l.url)}" target="_blank" rel="noopener">${twins && l.label ? l.label : names[l.kind] || LINK_KINDS[l.kind]}${l.from > ctx.today ? html`<small>works from ${dateEn(l.from)}</small>` : html`<small class="host">${hostOf(l.url)}</small>`}</a>`)}${twins ? html`<a class="btn jump" href="#h-links">${TWINS[buttons[0].kind] || 'See Important Links'}<small class="host">${links.length} links on this page</small></a>` : ''}</div>` : ''}</aside>
<article class="post" data-slug="${p.slug}" data-title="${p.shortTitle || p.title}">
${p.sample ? html`<p class="warn"><b>This is only a sample post.</b> The recruitment in it is not real.</p>` : ''}
${p.cancelled ? html`<p class="warn"><b>This recruitment has been cancelled.</b> Do not fill in the form or pay a fee. The notice of cancellation is below under "Source".</p>` : ''}
<dl class="nums">${facts.map(([k, v]) => html`<div><dt>${k}</dt><dd>${v}</dd></div>`)}</dl>
${unsure.length ? html`<p class="note">We could not confirm: ${unsure.join(', ')}. See the official notice.</p>` : ''}
<p class="lead">${p.summary}</p>
<p class="stamp">${chip(ctx, p)} <span>Update: <time datetime="${p.updatedOn || p.createdOn}">${dateEn(p.updatedOn || p.createdOn)}</time></span> <span>Compared with the notice: <time datetime="${p.checkedOn}">${dateEn(p.checkedOn)}</time>${p.checkedBy === 'owner' ? '' : ', by computer'}</span></p>
<p class="pair"><button class="mini" type="button" data-save hidden>Keep in My List</button>${!p.cancelled && isDate(p.dates.applyEnd) && !isShut(p.dates, ctx.today) ? html` <button class="mini" type="button" data-ics="${lastDay(p.dates, ctx.today)}"${p.dates.lateEnd && !isLate(p.dates, ctx.today) ? raw(` data-late="${p.dates.lateEnd}"`) : ''} hidden>Remind me</button>` : ''}</p>
${toc.length > 2 ? html`<nav class="toc" aria-label="On this page"><ol>${toc.map(([, id, t]) => html`<li><a href="#${id}">${t}</a></li>`)}</ol></nav>` : ''}
${route(ctx, p, siblings)}
${dated ? html`<section aria-labelledby="h-dates"><h2 id="h-dates">${duo('Important Dates', 'dates to know')}</h2><ol class="line">${dates.map(([k, n]) => html`<li${p.dates[k] < ctx.today ? raw(' class="past"') : ''}><b>${dateEn(p.dates[k])}${maybe(k)}</b><span>${n}${!p.cancelled && ['applyEnd', 'lateEnd', 'feeEnd'].includes(k) && p.dates[k] >= ctx.today ? html` <strong data-left="${p.dates[k]}">${daysBetween(ctx.today, p.dates[k]) || 'until today only'}${p.dates[k] > ctx.today ? (daysBetween(ctx.today, p.dates[k]) === 1 ? ' day left' : ' days left') : ''}</strong>` : ''}</span></li>`)}${p.otherDates.map((d) => html`<li><b>${d.text}</b><span>${d.label}</span></li>`)}</ol></section>` : ''}
${p.fees.length || p.feeNote ? html`<section aria-labelledby="h-fee"><h2 id="h-fee">${duo('Application Fee', 'how much to pay')}</h2>${p.fees.length ? html`<dl class="pay">${p.fees.map((f) => html`<div><dt>${f.label}</dt><dd>${f.amount}</dd></div>`)}</dl>` : ''}${p.feeNote ? html`<p>${p.feeNote}</p>` : ''}</section>` : ''}
${ad('postTop')}
${ageShown ? html`<section aria-labelledby="h-age"><h2 id="h-age">${duo('Age Limit', isDate(age.asOn) ? `on ${dateEn(age.asOn)}` : '')}</h2>${age.min !== null || age.max !== null ? html`<p class="fig">${age.min !== null ? html`<b>${age.min}</b> years or older` : ''} ${age.max !== null ? html`<b>${age.max}</b> years at most${isDate(age.maxOn) && age.maxOn !== age.asOn ? ` (this age is counted on ${dateEn(age.maxOn)})` : ''}` : ''}</p>` : ''}${age.note ? html`<p>${age.note}</p>` : ''}${isDate(age.maxOn) && isDate(age.asOn) && age.maxOn !== age.asOn ? html`<p><a href="/tools/umar-calculator/?on=${age.maxOn}">Check that you are not too old (on ${dateEn(age.maxOn)})</a></p><p><a href="/tools/umar-calculator/?on=${age.asOn}">Check that you are not too young (on ${dateEn(age.asOn)})</a></p>` : html`<p><a href="/tools/umar-calculator/${isDate(age.maxOn) || isDate(age.asOn) ? `?on=${isDate(age.asOn) ? age.asOn : age.maxOn}` : ''}">Age Calculator: find your age on this date</a></p>`}</section>` : ''}
${p.tables.map(table)}
${ad('postMid')}
${p.body ? html`<section class="prose">${md(p.body)}</section>` : ''}
${p.selection.length ? html`<section aria-labelledby="h-sel"><h2 id="h-sel">${duo('Selection Process', 'how people are chosen')}</h2><ol class="steps">${p.selection.map((s) => html`<li>${s}</li>`)}</ol></section>` : ''}
${p.howTo.length ? html`<section aria-labelledby="h-how"><h2 id="h-how">${p.type === 'job' || p.type === 'admission' ? duo('How to Apply', 'how to fill in the form') : duo('Step by Step', 'how it works')}</h2><ol class="steps">${p.howTo.map((s) => html`<li>${s}</li>`)}</ol></section>` : ''}
${p.documents.length ? html`<section aria-labelledby="h-doc"><h2 id="h-doc">${duo('Documents', 'keep these papers ready')}</h2><ul class="ticks">${p.documents.map((s) => html`<li>${s}</li>`)}</ul><p><a href="/tools/photo-resize/">Resize photo and signature</a></p></section>` : ''}
${links.length ? html`<section aria-labelledby="h-links"><h2 id="h-links">${duo('Important Links', 'links you need')}</h2><ul class="golist">${links.map((l) => linkRow(ctx, l, over(ctx, p)))}</ul></section>` : ''}
${p.practice.length ? html`<section aria-labelledby="h-prac"><h2 id="h-prac">${duo('Practice Questions')}</h2><p class="note">We wrote these ${p.practice.length} questions in our own words. They are not questions released by a commission.</p><ol class="quiz">${p.practice.map((x) => html`<li><p>${x.q}</p><ul>${x.options.map((o, k) => html`<li><b>${'ABCDE'[k]}</b> ${o}</li>`)}</ul><details><summary>See the answer</summary><p><b>${'ABCDE'[x.answer]}: ${x.options[x.answer]}</b>${x.why ? html`<br>${x.why}` : ''}</p></details></li>`)}</ol></section>` : ''}
${p.faq.length ? html`<section aria-labelledby="h-faq"><h2 id="h-faq">${duo('FAQ', 'what people ask')}</h2>${p.faq.map((f) => html`<details><summary>${f.q}</summary><p>${f.a}</p></details>`)}</section>` : ''}
${ad('postEnd')}
<section class="trust" aria-labelledby="h-src"><h2 id="h-src">${duo('Source', 'where this information comes from')}</h2><ul>${p.sources.map((s) => html`<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener">${s.name || hostOf(s.url)}</a> <small>${hostOf(s.url)}${s.date ? html`, date of the notice: <time datetime="${s.date}">${dateEn(s.date)}</time>` : ''}</small></li>`)}</ul>
<p>Last compared: ${dateEn(p.checkedOn)}. If this page and the notice differ, the official notice is right; <a href="${report}">tell us about the mistake</a>.</p>
${p.changes.length ? html`<h3>${duo('Updates', 'what changed on this page')}</h3><ul>${[...p.changes].reverse().map((c) => html`<li><time datetime="${c.on}">${dateEn(c.on)}</time>: ${c.text}</li>`)}</ul>` : ''}</section>
<p class="acts"><a class="mini" href="${share}" target="_blank" rel="noopener">Share on WhatsApp</a></p>
${channels.length ? html`<p class="note">For new updates join our channel: ${channels.map(([u, n], i) => html`${i ? ' or ' : ''}<a href="${u}" target="_blank" rel="noopener">${n}</a>`)}. Others cannot see your number there.</p>` : ''}
</article>
</div>
<div class="w after">
${siblings.length ? html`<section class="news"><h2>${duo('More Updates', 'of this recruitment')}</h2><ul>${siblings.map((x) => newsItem(ctx, x))}</ul></section>` : ''}
${ctx.groups.exam[examKey(p.exam)] ? html`<p class="all"><a href="/pariksha/${examKey(p.exam)}/">All updates of ${examName(examKey(p.exam))}, every year</a></p>` : ''}
${more.length ? html`<section class="lvl${ctx.biggest[p.state].length > more.length ? ' cut' : ''}"><h2>${duo(`More ${stateText(p.state)} Jobs`)}</h2>${rows(ctx, more)}${ctx.groups.state[p.state] ? html`<a class="more" href="/state/${p.state}/">See all jobs: ${stateText(p.state)}</a>` : ''}</section>` : ''}
${related.length ? html`<section class="news"><h2>${duo('Latest Updates')}</h2><ul>${related.map((x) => newsItem(ctx, x))}</ul></section>` : ''}</div>`;
  return layout(ctx, {
    cls: buttons.length ? 'one bar' : 'one',
    title: name,
    desc: brief(`${p.cancelled ? 'This recruitment has been cancelled. ' : over(ctx, p) ? 'The form is closed. ' : isLate(p.dates, ctx.today) ? `The form is open ${LATE.toLowerCase()} until ${dateEn(p.dates.lateEnd)}${p.tentative.includes('lateEnd') ? ' (expected)' : ''}. ` : ''}${p.summary}`),
    path: `/${p.slug}/`,
    body,
    ogType: 'article',
    noindex: p.sample,
    modified: p.updatedOn || p.createdOn,
    crumbs,
    ld: p.sample ? [] : postLd(ctx, { ...p, title: name }),
  });
}
