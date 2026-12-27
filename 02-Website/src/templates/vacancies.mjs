import { html, raw, inr, dateHi } from '../lib/util.mjs';
import { STATES, QUALS, QUAL_SHORT, canApply } from '../lib/taxonomy.mjs';
import { KINDS, LEVELS } from '../lib/vacancies.mjs';
import { layout, trail } from './layout.mjs';
import { icon, row, weekday, longDay } from './parts.mjs';

export const PAGE = 100;
export const EDU = ['8th', '10th', '12th', 'iti', 'diploma', 'graduate', 'btech', 'bed', 'medical', 'law', 'pg', 'phd'];
export const LIST = '/sabhi-bharti/';
/** Fields of work people look for: the word that is searched in the name of the vacancy, and what is shown. */
export const WORK = [['police', 'पुलिस'], ['teacher', 'शिक्षक'], ['railway', 'रेलवे'], ['bank', 'बैंक'], ['nurse', 'नर्स'], ['anganwadi', 'आँगनवाड़ी'], ['clerk', 'क्लर्क'], ['engineer', 'इंजीनियर'], ['driver', 'ड्राइवर'], ['doctor', 'डॉक्टर'], ['apprentice', 'अप्रेंटिस'], ['kotwal', 'कोतवाल']];
const MONTH = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
export const countBy = (list, f) => { const m = new Map(); for (const x of list) { const k = f(x); m.set(k, (m.get(k) || 0) + 1); } return m; };
/** States with open vacancies, the ones with most of them first. */
export const stateCounts = (list) => [...countBy(list, (r) => r.state)].sort((a, b) => b[1] - a[1]);
const opt = (type, name, v, t, n = null, on = false) => html`<label><input type="${type}" name="${name}" value="${v}"${on ? raw(' checked') : ''}><span>${t}${n === null ? '' : html` <i>${inr(n)}</i>`}</span></label>`;

/** The days on which forms close. Without the script each day leads to the plain list. */
export function dayStrip(ctx, list) {
  const days = [...countBy(list.filter((r) => r.applyEnd), (r) => r.applyEnd)].slice(0, 60), posts = new Map(); for (const r of list) posts.set(r.applyEnd, (posts.get(r.applyEnd) || 0) + (r.posts || 0)); // data-n: list.js takes the days that are over off the totals
  return html`<nav class="strip" aria-label="आखिरी तारीख चुनें"><a class="all" href="${LIST}"><b id="total">${inr(list.length)}</b><span>भर्तियाँ</span></a><ol>${days.map(([d, n], i) => html`<li data-n="${posts.get(d)}"${!i || days[i - 1][0].slice(0, 7) !== d.slice(0, 7) ? html` class="m" data-m="${MONTH[+d.slice(5, 7) - 1]}"` : ''}><a href="${LIST}#on=${d}" data-d="${d}"><span>${weekday(d)}</span><b>${+d.slice(8)}</b><i>${n} फॉर्म</i><span class="vh">, ${longDay(ctx, d)} को बंद होंगे</span></a></li>`)}</ol></nav>`;
}

function filters(ctx, list) {
  const kinds = countBy(list, (r) => r.kind), levels = countBy(list, (r) => r.level);
  return html`<dialog id="sift" aria-labelledby="sift-h"><form method="dialog" id="f">
<div class="sh"><h2 id="sift-h">भर्तियाँ छाँटें</h2><button class="x" aria-label="बंद करें">${icon('x')}</button></div>
<div class="sb">
<fieldset><legend>राज्य</legend><select name="state" aria-label="राज्य"><option value="">पूरा देश</option>${stateCounts(list).filter(([s]) => s !== 'all-india').map(([s, n]) => html`<option value="${s}">${STATES[s]} (${n})</option>`)}</select><label class="sw"><input type="checkbox" name="all" value="1" checked><span>पूरे भारत वाली भर्तियाँ भी दिखाएँ</span></label></fieldset>
<fieldset><legend>मैंने यहाँ तक पढ़ा है</legend><div class="omrs">${EDU.map((q) => opt('radio', 'edu', q, QUAL_SHORT[q]))}</div></fieldset>
<fieldset><legend>किस काम की</legend><div class="keys">${WORK.map(([v, t]) => opt('radio', 'work', v, t))}</div></fieldset>
<fieldset><legend>किस स्तर की</legend><div class="keys two">${Object.entries(LEVELS).reverse().filter(([k]) => levels.get(k)).map(([k, t]) => opt('checkbox', 'level', k, t, levels.get(k)))}</div></fieldset>
<fieldset><legend>आखिरी तारीख</legend><div class="keys two">${[['', 'कभी भी'], ['3', '3 दिन के अंदर'], ['7', '7 दिन के अंदर'], ['30', '30 दिन के अंदर']].map(([v, t]) => opt('radio', 'within', v, t, null, !v))}</div></fieldset>
<fieldset><legend>नौकरी का प्रकार</legend><div class="keys two">${Object.entries({ ...KINDS, admission: 'एडमिशन' }).filter(([k]) => kinds.get(k)).map(([k, t]) => opt('checkbox', 'kind', k, t, kinds.get(k)))}</div></fieldset>
<fieldset><legend>क्रम</legend><div class="keys two">${[['', 'पहले बंद होने वाली'], ['posts', 'ज़्यादा पद वाली'], ['new', 'नई शुरू हुई']].map(([v, t]) => opt('radio', 'sort', v, t, null, !v))}</div></fieldset>
</div>
<div class="sf"><button type="button" class="b2" id="clear">सब हटाएँ</button><button class="b1" id="show">${inr(list.length)} भर्तियाँ देखें</button></div>
</form></dialog>`;
}

/** Every open vacancy, 100 on a page. With the script the same page searches and sorts all of them. */
export function vacancyPages(ctx) {
  const all = ctx.rows, n = Math.max(1, Math.ceil(all.length / PAGE)), url = (i) => (i === 1 ? LIST : `${LIST}page/${i}/`), posts = all.reduce((s, r) => s + (r.posts || 0), 0), levels = countBy(all, (r) => r.level);
  return Array.from({ length: n }, (_, k) => {
    const i = k + 1, part = all.slice(k * PAGE, i * PAGE);
    const body = html`<div class="ph lh"><div class="w">${trail([[LIST, 'सभी भर्तियाँ']])}<h1>सभी सरकारी भर्तियाँ</h1><p>कुल <b id="posts">${inr(posts)}</b> पद। जो पहले बंद होगी, वह ऊपर।</p><p id="on" hidden><span></span> <button type="button">हटाएँ</button></p></div></div>
<div class="w lp">
<form class="dock" role="search" action="/search/" method="get"><a class="hm" href="/">${icon('home')}<span>होम</span></a><div class="ask"><label class="vh" for="q">पद, विभाग, जिला या राज्य खोजें</label>${icon('find')}<input id="q" name="q" type="search" placeholder="पद, विभाग या जिला" autocomplete="off" enterkeyhint="search" maxlength="60"></div><button type="button" class="hm" id="open" aria-haspopup="dialog">${icon('sift')}<span>छाँटें</span></button></form>
${dayStrip(ctx, all)}
${filters(ctx, all)}
<div class="lv" id="lv" hidden>${[['', 'सभी', all.length], ...Object.entries(LEVELS).reverse().map(([k, t]) => [k, t.split(',')[0], levels.get(k) || 0])].filter((x) => x[2]).map(([k, t, c]) => html`<button type="button" data-l="${k}" aria-pressed="${k ? 'false' : 'true'}">${t} <i>${inr(c)}</i></button>`)}</div>
<noscript><p class="note">खोजने और छाँटने के लिए ब्राउज़र में JavaScript चालू करें। पूरी सूची नीचे है, ${PAGE}-${PAGE} के पन्नों में।</p></noscript>
<p id="found" class="vh" role="status"></p>
<h2 class="vh">भर्तियों की सूची</h2>
${part.length ? html`<ol class="rows" id="rows" data-src="${ctx.data}">${part.map((r) => row(ctx, r))}</ol>` : html`<p class="empty">अभी कोई खुली भर्ती सूची में नहीं है।</p>`}
<p class="none" id="none" hidden><b>इस छँटाई में अभी कोई भर्ती खुली नहीं है।</b> कोई एक शर्त हटाकर देखें। <button type="button" class="mini">सब हटाएँ, पूरी सूची देखें</button></p>
<p class="note" id="more" hidden><span></span> <button type="button">उन्हें देखें</button></p>
${n > 1 ? html`<nav class="pages" id="pages" aria-label="पेज">${i > 1 ? html`<a href="${url(i - 1)}" rel="prev">पिछला पेज</a>` : ''}<span>पेज ${i} / ${n}</span>${i < n ? html`<a href="${url(i + 1)}" rel="next">अगला पेज</a>` : ''}</nav>` : ''}
<p class="note">हर भर्ती उसके सरकारी नोटिस से मिलाई गई है। सूची ${dateHi(ctx.today)} को बनी। कोई भर्ती छूटी हो या गलत हो तो <a href="/contact/">हमें बताएँ</a>।</p>
</div>`;
    return { path: url(i), html: layout(ctx, { cls: 'list', title: i > 1 ? `सभी सरकारी भर्तियाँ (पेज ${i})` : `सभी सरकारी भर्तियाँ ${ctx.year}: ${inr(all.length)} भर्तियाँ, आखिरी तारीख के साथ`, desc: `पंचायत, नगर निगम, जिला, राज्य और केंद्र की ${inr(all.length)} खुली और जल्द खुलने वाली सरकारी भर्तियाँ, आखिरी तारीख के क्रम में, सीधे सरकारी नोटिस के लिंक के साथ।`, path: url(i), body, crumbs: [[LIST, 'सभी भर्तियाँ']], scripts: ['lookup.js', 'list.js'], ads: false, noindex: !all.length || i > 1 }) };
  });
}

/** Rows of one state, from the village up to the centre. A level of which `all` holds more than `list` is marked "cut": the number is that of the whole state, a line says that the rest stands in the full list, and app.js says so when its rows are over. */
export function byLevel(ctx, list, all = list) {
  const has = countBy(all, (r) => r.level);
  return Object.keys(LEVELS).reverse().map((k) => [k, list.filter((r) => r.level === k)]).filter(([, l]) => l.length).map(([k, l]) => html`<section class="lvl${has.get(k) > l.length ? ' cut' : ''}"><h2>${LEVELS[k]} <i>${inr(has.get(k))}</i></h2><ol class="rows">${l.map((r) => row(ctx, r))}</ol>${has.get(k) > l.length ? html`<p class="note rest">जो पहले बंद होंगी, वे यहाँ हैं। बाकी पूरी सूची में हैं।</p>` : ''}</section>`);
}
export const eligible = (list, q) => list.filter((r) => canApply(q, r.quals));
export { QUALS, longDay };
