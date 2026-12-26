import { html, raw, dateHi, inr, isDate, daysBetween, langOf } from '../lib/util.mjs';
import { STATES, QUAL_SHORT, QUALS } from '../lib/taxonomy.mjs';
import { stage } from '../lib/content.mjs';

const MON = ['जन', 'फर', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुल', 'अग', 'सितं', 'अक्टू', 'नवं', 'दिसं'], WEEK = ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'];
export const shortDay = (s) => `${+s.slice(8)} ${MON[+s.slice(5, 7) - 1]}`;
export const weekday = (s) => WEEK[new Date(s + 'T00:00:00Z').getUTCDay()];
/** "31 दिसंबर", with the year only when it is another one. */
export const longDay = (ctx, s) => dateHi(s).replace(` ${ctx.year}`, '');

const I = {
  home: '<path d="M4 11.2 12 4l8 7.2V20h-5.4v-5.4H9.4V20H4z"/>', list: '<path d="M4 6h3M4 12h3M4 18h3M10.5 6H20M10.5 12H20M10.5 18H20"/>', card: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M7 9.5h4v5H7zM14 10h3.5M14 14h3.5"/>',
  done: '<path d="M6 3.5h12v17H6zM9 12.5l2.2 2.2L15.2 10"/>', save: '<path d="M6.5 4h11v16.2L12 16l-5.5 4.2z"/>', find: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.9 4.9"/>', sift: '<path d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle cx="15.5" cy="7" r="2.4"/><circle cx="8.5" cy="17" r="2.4"/>',
  back: '<path d="M14.5 5 7.5 12l7 7"/>', send: '<path d="M4 12.5 20 4.5l-4.6 15-4-5.6zM11.4 13.9 20 4.5"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
};
export const icon = (n) => raw(`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`);

/** Stage label. data-* lets app.js recalculate it, so an old build never shows a wrong "days left". */
export function chip(ctx, p) {
  const s = stage(p, ctx.today);
  if (!s) return '';
  if (p.cancelled) return html`<span class="chip closed">${s.text}</span>`; // stays as it is, whatever the date
  return html`<span class="chip ${s.key}" data-from="${p.dates.applyStart}" data-to="${p.dates.applyEnd}">${s.text}</span>`;
}
/** One line in a list of news: result, admit card, scheme ... */
export function newsItem(ctx, p) {
  const [, ...rest] = p.title.split(':'), when = p.dates.resultDate || p.dates.examDate;
  return html`<li><a href="/${p.slug}/"><b${langOf(p.shortTitle || p.title)}>${p.shortTitle || p.title}</b><span>${rest.length && p.shortTitle ? rest.join(':').trim() : p.org}</span></a><p>${p.sample ? html`<span class="chip sample">नमूना</span> ` : ''}${chip(ctx, p) || (p.dates.resultDate && p.dates.resultDate <= ctx.today ? `जारी ${shortDay(p.dates.resultDate)}` : when >= ctx.today ? `परीक्षा ${shortDay(when)}${p.tentative.includes('examDate') ? ' (संभावित)' : ''}` : '')}</p></li>`;
}

/** The yellow cell says how long there is still time. app.js says the same thing again with the day on the phone. */
export function daysCell(ctx, r) {
  if (!isDate(r.applyEnd)) return html`<p class="d far open"><b>${r.applyStart > ctx.today ? 'जल्द' : 'खुली'}</b><i>तारीख नोटिस में</i></p>`;
  const n = daysBetween(ctx.today, r.applyEnd);
  return html`<p class="d ${n <= 7 ? 'hot' : n <= 21 ? 'warm' : 'far'}${n < 2 ? ' now' : ''}" data-end="${r.applyEnd}"><b>${n < 1 ? 'आज' : n === 1 ? 'कल' : n}</b><i>${n < 2 ? 'तक ही' : 'दिन'}</i><time datetime="${r.applyEnd}">${shortDay(r.applyEnd)}</time></p>`;
}
export const KIND_SHORT = { regular: '', contract: 'संविदा', apprentice: 'अप्रेंटिस', walkin: 'वॉक-इन', exam: 'परीक्षा का फॉर्म', admission: 'एडमिशन' };
export const qualText = (quals) => { const q = Object.keys(QUALS).filter((k) => quals.includes(k) && (k !== 'any' || quals.length === 1)); return QUAL_SHORT[q[0]] + (q.length > 1 ? ' / ' + QUAL_SHORT[q[1]] : '') + (q.length > 2 ? ` +${q.length - 2}` : ''); };
/** In a list of vacancies every title ends in "भर्ती 2026"; the heading of the list has said it already. */
export const shortName = (t) => { const s = t.trim().replace(/\s+(की |के लिए |हेतु )?(सीधी )?भर्ती,?( 20\d\d(-\d\d)?)?$/, ''); return s.length > 7 ? s : t.trim(); };
/** Where: the place first, then the body, without saying the same word twice. */
/** The state is said once: not again when the name of the body begins with it. */
export const sameState = (r) => r.state !== 'all-india' && r.orgHi.startsWith(STATES[r.state]) && !(r.place && !r.orgHi.includes(r.place));
export const whoText = (r) => (r.place && !r.orgHi.includes(r.place) ? `${r.place}, ${r.orgHi}` : r.orgHi);
export const wayText = (ctx, r) => (r.applyStart > ctx.today ? `फॉर्म ${shortDay(r.applyStart)} से` : r.mode === 'walkin' || r.kind === 'walkin' ? 'सीधे इंटरव्यू' : r.mode === 'offline' ? 'ऑफलाइन फॉर्म' : 'ऑनलाइन');

/** A vacancy. The same line is drawn in the browser by lookup.js: change both. */
export function row(ctx, r) {
  const to = r.page || r.notice || r.apply;
  return html`<li id="v-${r.id}" data-n="${r.posts || 0}" data-b="${r.applyStart}" data-a="${r.advt}" data-s="${STATES[r.state]}" data-c="${r.checkedOn || ''}"${r.checkedBy === 'owner' ? raw(' data-h="1"') : ''}>
${daysCell(ctx, r)}
<div class="t"><h3><a href="${to}"${langOf(shortName(r.titleHi))}${r.page ? '' : raw(' rel="noopener" target="_blank" aria-haspopup="dialog"')}>${shortName(r.titleHi)}</a></h3><p class="o">${sameState(r) ? '' : html`<b>${STATES[r.state]}</b>`}${KIND_SHORT[r.kind] ? html`<b class="k">${KIND_SHORT[r.kind]}</b>` : ''} <span>${whoText(r)}</span></p>${r.note ? html`<p class="n">${r.note}</p>` : ''}</div>
<p class="f"><b>${r.posts ? html`${inr(r.posts)} <i>पद</i>` : html`<i>पद नोटिस में</i>`}</b><span>${qualText(r.quals)}</span></p>
<p class="l">${r.notice ? html`<a href="${r.notice}" rel="noopener" target="_blank">नोटिस</a>` : ''}${r.apply && !(r.applyStart > ctx.today) ? html`<a href="${r.apply}" rel="noopener" target="_blank">फॉर्म भरें</a>` : html`<span>${wayText(ctx, r)}</span>`}</p>
</li>`;
}
export const rows = (ctx, list) => html`<ol class="rows">${list.map((r) => row(ctx, r))}</ol>`;
/** The same facts for the browser, with short names because there are many of them. */
export const packed = (r) => { const o = { i: r.id, t: shortName(r.titleHi), o: whoText(r), s: r.state, l: r.level, k: r.kind, q: r.quals, n: r.posts || 0, b: r.applyStart, e: r.applyEnd, u: r.notice, a: r.apply, m: r.mode, w: r.note, d: r.advt, g: r.page || '', p: r.was || '', c: r.checkedOn || '', h: r.checkedBy === 'owner' ? 1 : '', x: `${r.org} ${r.title}` }; for (const k of Object.keys(o)) if (o[k] === '') delete o[k]; return o; };
const examsOf = new WeakMap();
/** Exams that are still to come, by date. Two posts about the same exam on the same day are one line; the newer post wins.
    Every page asks for this list (the menu needs it), so it is made once per build. */
export function comingExams(ctx) {
  if (examsOf.has(ctx)) return examsOf.get(ctx);
  const seen = new Set(), list = [];
  for (const p of ctx.posts) { const d = p.dates.examDate, k = `${p.exam || p.slug} ${d}`; if (p.cancelled || !isDate(d) || d < ctx.today || seen.has(k)) continue; seen.add(k); list.push(p); }
  examsOf.set(ctx, list.sort((a, b) => a.dates.examDate.localeCompare(b.dates.examDate))); return list;
}
