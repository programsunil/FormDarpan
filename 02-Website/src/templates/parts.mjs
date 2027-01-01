import { html, raw, dateEn, inr, isDate, daysBetween, isLate, lastDay, EN_MONTHS } from '../lib/util.mjs';
import { STATES, QUAL_NAME, QUALS } from '../lib/taxonomy.mjs';
import { stage } from '../lib/content.mjs';

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
/** "Dec": in a cell, a day strip or a chart the month has three letters. Sentences keep the full name. */
export const shortMonth = (s) => EN_MONTHS[+s.slice(5, 7) - 1].slice(0, 3);
export const shortDay = (s) => `${+s.slice(8)} ${shortMonth(s)}`;
export const weekday = (s) => WEEK[new Date(s + 'T00:00:00Z').getUTCDay()];
/** "31 December", with the year only when it is another one. */
export const longDay = (ctx, s) => dateEn(s).replace(` ${ctx.year}`, '');

const I = {
  home: '<path d="M4 11.2 12 4l8 7.2V20h-5.4v-5.4H9.4V20H4z"/>',
  list: '<path d="M4 6h3M4 12h3M4 18h3M10.5 6H20M10.5 12H20M10.5 18H20"/>',
  card: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M7 9.5h4v5H7zM14 10h3.5M14 14h3.5"/>',
  done: '<path d="M6 3.5h12v17H6zM9 12.5l2.2 2.2L15.2 10"/>',
  save: '<path d="M6.5 4h11v16.2L12 16l-5.5 4.2z"/>',
  find: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.9 4.9"/>',
  sift: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="8.5" cy="17" r="2.4"/>',
  back: '<path d="M14.5 5 7.5 12l7 7"/>',
  send: '<path d="M4 12.5 20 4.5l-4.6 15-4-5.6zM11.4 13.9 20 4.5"/>',
  x: '<path d="m6 6 12 12M18 6 6 18"/>',
};
export const icon = (n) => raw(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`);

/** Heading of a section: its name, a few smaller words that explain it, then a number if there is one. */
export const duo = (name, more = '', n = null) => html`<b>${name}</b>${more ? html` <small>${more}</small>` : ''}${n === null ? '' : html` <i>${n}</i>`}`;
export const stateText = (s) => STATES[s];


/** Stage label. data-* lets app.js recalculate it, so an old build never shows a wrong "days left". */
export function chip(ctx, p) {
  const s = stage(p, ctx.today);
  if (!s) return '';
  if (p.cancelled) return html`<span class="chip closed">${s.text}</span>`; // stays as it is, whatever the date
  return html`<span class="chip ${s.key}" data-from="${p.dates.applyStart}" data-to="${lastDay(p.dates, ctx.today)}"${isLate(p.dates, ctx.today) ? raw(' data-fee') : p.dates.lateEnd ? raw(` data-late="${p.dates.lateEnd}"`) : ''}>${s.text.replace('Apply', 'Form')}</span>`;
}
/** One line in a list of news: result, admit card, scheme ... */
export function newsItem(ctx, p) {
  const [, ...rest] = p.title.split(':'),
    when = p.dates.resultDate || p.dates.examDate;
  return html`<li><a href="/${p.slug}/"><b>${p.shortTitle || p.title}</b><span>${rest.length && p.shortTitle ? rest.join(':').trim() : p.org}</span></a><p>${p.sample ? html`<span class="chip sample">Sample</span> ` : ''}${chip(ctx, p) || (p.dates.resultDate && p.dates.resultDate <= ctx.today ? `Out on ${shortDay(p.dates.resultDate)}` : when >= ctx.today ? `Exam ${shortDay(when)}${p.tentative.includes('examDate') ? ' (expected)' : ''}` : '')}</p></li>`;
}

/** Said beside a form that is only taken with a late fee by now; app.js and lookup.js use the same words. */
export const LATE = 'With late fee';
/** The yellow cell says how long there is still time. app.js says the same thing again with the day on the phone. */
export function daysCell(ctx, r) {
  if (!isDate(r.applyEnd))
    return html`<p class="d far open"><b>${r.applyStart > ctx.today ? 'Soon' : 'Open'}</b><i>Date in notice</i></p>`;
  const n = daysBetween(ctx.today, r.applyEnd);
  return html`<p class="d ${n <= 7 ? 'hot' : n <= 21 ? 'warm' : 'far'}${n < 2 ? ' now' : ''}" data-end="${r.applyEnd}"${r.lateEnd ? raw(` data-late="${r.lateEnd}" data-then="${shortDay(r.lateEnd)}"${r.lateGuess ? ' data-guess' : ''}`) : ''}><b>${n < 1 ? 'Today' : n}</b><i>${n < 1 ? 'last day' : n === 1 ? 'day left' : 'days left'}</i><time datetime="${r.applyEnd}">${shortDay(r.applyEnd)}</time></p>`;
}
export const KIND_SHORT = {
  regular: '',
  contract: 'Contract',
  apprentice: 'Apprentice',
  walkin: 'Walk-in',
  exam: 'Exam form',
  admission: 'Admission',
};
export const qualText = (quals) => {
  const q = Object.keys(QUALS).filter((k) => quals.includes(k) && (k !== 'any' || quals.length === 1));
  return QUAL_NAME[q[0]] + (q.length > 1 ? ' / ' + QUAL_NAME[q[1]] : '') + (q.length > 2 ? ` +${q.length - 2}` : '');
};
/** In a list of vacancies every title ends in "Recruitment 2026"; the heading of the list has said it already. */
export const shortName = (t) => {
  const s = t.trim().replace(/\s+(recruitment|vacancy|bharti),?( 20\d\d(-\d\d)?)?$/i, '');
  return s.length > 7 ? s : t.trim();
};
/** Where: the place first, then the body, without saying the same word twice. */
export const whoText = (r) => (r.place && !r.org.includes(r.place) ? `${r.place}, ${r.org}` : r.org);
export const wayText = (ctx, r) =>
  r.applyStart > ctx.today
    ? `Form from ${shortDay(r.applyStart)}`
    : r.mode === 'walkin' || r.kind === 'walkin'
      ? 'Direct Interview'
      : r.mode === 'offline'
        ? 'Offline'
        : 'Online';

/** For how many days a vacancy counts as new for somebody who comes back. shortcut: who was away longer sees only these days marked; raise it when readers ask. */
const NEW_DAYS = 14;
export const newSince = (r, today) => (r.addedOn && r.addedOn <= today && daysBetween(r.addedOn, today) <= NEW_DAYS ? r.addedOn : '');
export const RULE = 'State condition';
/** The remark of a row says it when the last date was moved; lookup.js knows the same words. */
export const MOVED = 'Last Date extended';
export const isMoved = (note) => /\bdate (?:was |has been |has |is )?(?:now )?(?:extended|moved)\b/i.test(note || '');
/** A vacancy. The same line is drawn in the browser by lookup.js: change both. */
export function row(ctx, r) {
  const to = r.page || r.notice || r.apply,
    name = shortName(r.title);
  return html`<li id="v-${r.id}" data-n="${r.posts || 0}" data-b="${r.applyStart}" data-a="${r.advt}" data-s="${stateText(r.state)}" data-c="${r.checkedOn || ''}"${newSince(r, ctx.today) ? html` data-y="${r.addedOn}"` : ''}${r.checkedBy === 'owner' ? raw(' data-h="1"') : ''}>
${daysCell(ctx, r)}
<div class="t"><h3><a href="${to}"${r.page ? '' : raw(' rel="noopener" target="_blank" aria-haspopup="dialog"')}>${name}</a></h3><p class="o"><b>${STATES[r.state]}</b>${KIND_SHORT[r.kind] ? html`<b class="k">${KIND_SHORT[r.kind]}</b>` : ''}${r.late ? html`<b class="k late">${LATE}${r.lateGuess ? ' (expected)' : ''}</b>` : ''}${r.local ? html`<b class="k rule">${RULE}</b>` : ''}${isMoved(r.note) ? html`<b class="k moved">${MOVED}</b>` : ''} <span>${whoText(r)}</span></p>${r.note ? html`<p class="n">${r.note}</p>` : ''}</div>
<p class="f"><b>${r.posts ? html`${inr(r.posts)} <i>${r.posts === 1 ? 'Post' : 'Posts'}</i>` : html`<i>Posts in notice</i>`}</b><span>${qualText(r.quals)}</span></p>
<p class="l">${r.notice ? html`<a href="${r.notice}" rel="noopener" target="_blank">Notice</a>` : ''}${r.apply && !(r.applyStart > ctx.today) ? html`<a href="${r.apply}" rel="noopener" target="_blank">${r.mode === 'offline' ? 'Form' : 'Apply'}</a>` : html`<span>${wayText(ctx, r)}</span>`}</p>
</li>`;
}
/** A short line: name, posts, qualification, last day. An open form leads to its row in the full list, a closed one to its notice. */
export const brief = (ctx, list, shut = false) =>
  html`<ul>${list.map((r) => {
    const name = shortName(r.title),
      out = shut && !r.page;
    return html`<li${shut || !r.applyEnd ? '' : html` data-d="${r.lateEnd || r.applyEnd}"`}><a href="${r.page || (shut ? r.notice : `/sabhi-bharti/#id=${r.id}`)}"${out ? raw(' rel="noopener" target="_blank"') : ''}><b>${name}</b><span>${whoText(r)}</span><span>${r.posts ? `${inr(r.posts)} ${r.posts === 1 ? 'Post' : 'Posts'}, ` : ''}${qualText(r.quals)}</span></a><p>${shut ? 'Closed ' : ''}${r.applyEnd ? shortDay(r.applyEnd) : ''}</p></li>`;
  })}</ul>`;
export const rows = (ctx, list) => html`<ol class="rows">${list.map((r) => row(ctx, r))}</ol>`;
/** The same facts for the browser, with short names because there are many of them. */
export const packed = (r, today) => {
  const o = {
      i: r.id,
      t: shortName(r.title),
      o: whoText(r),
      s: r.state,
      l: r.level,
      k: r.kind,
      q: r.quals,
      n: r.posts || 0,
      b: r.applyStart,
      e: r.applyEnd,
      u: r.notice,
      a: r.apply,
      m: r.mode,
      w: r.note,
      d: r.advt,
      g: r.page || '',
      p: r.was || '',
      z: r.lateEnd || '',
      j: r.late ? 1 : '',
      r: r.lateGuess && (r.late || r.lateEnd) ? 1 : '',
      c: r.checkedOn || '',
      h: r.checkedBy === 'owner' ? 1 : '',
      f: r.find || '',
      y: newSince(r, today),
      v: r.local ? 1 : '',
    };
  for (const k of Object.keys(o)) if (o[k] === '') delete o[k];
  return o;
};
/** Exams that are still to come, in order of time: rows of content/exams.json and exams of our own posts, each once (examLines() in lib/exams.mjs).
    Every page asks for this list (the menu needs it), so build.mjs makes it once. */
export const comingExams = (ctx) => ctx.exams;
