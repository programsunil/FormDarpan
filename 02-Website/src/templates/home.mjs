import { html, inr, isDate, daysBetween } from '../lib/util.mjs';
import { STATES, QUAL_SHORT } from '../lib/taxonomy.mjs';
import { LEVELS } from '../lib/vacancies.mjs';
import { layout, band } from './layout.mjs';
import { icon, rows, newsItem, shortDay, weekday, longDay } from './parts.mjs';
import { LIST, EDU, countBy, stateCounts, eligible } from './vacancies.mjs';
import { siteLd } from '../lib/seo.mjs';

const forms = (n) => `${inr(n)} ${n === 1 ? 'भर्ती' : 'भर्तियाँ'}`;

/** How many forms close on each of the next four weeks' days. */
function skyline(ctx) {
  const per = countBy(ctx.rows, (r) => r.applyEnd), days = Array.from({ length: 28 }, (_, i) => new Date(Date.parse(ctx.today + 'T00:00:00Z') + i * 864e5).toISOString().slice(0, 10)), most = Math.max(1, ...days.map((d) => per.get(d) || 0));
  return html`<nav class="sky" aria-label="तारीख के हिसाब से भर्तियाँ"><ol>${days.map((d, i) => {
    const n = per.get(d) || 0, bar = html`<b class="h${n ? Math.max(1, Math.round(Math.sqrt(n / most) * 12)) : 0}"><i>${n || ''}</i></b><span>${i === 0 ? 'आज' : i === 1 ? 'कल' : weekday(d)}</span><em>${i === 0 || d.endsWith('-01') ? shortDay(d) : +d.slice(8)}</em>`;
    return html`<li data-d="${d}">${n ? html`<a href="${LIST}#on=${d}">${bar}<span class="vh"> फॉर्म, ${longDay(ctx, d)} को बंद होंगे</span></a>` : html`<span class="z">${bar}</span>`}</li>`;
  })}</ol></nav>`;
}

export function homePage(ctx) {
  const all = ctx.rows, now = all.filter((r) => !(r.applyStart > ctx.today)).length, states = stateCounts(all), levels = countBy(all, (r) => r.level), by = (...t) => ctx.posts.filter((p) => t.includes(p.type));
  const big = (a, b) => (b.posts || 0) - (a.posts || 0), week = all.filter((r) => r.applyEnd && daysBetween(ctx.today, r.applyEnd) <= 7 && !(r.applyStart > ctx.today));
  const soon = [...week].sort((a, b) => !!b.page - !!a.page || big(a, b)).slice(0, 7).sort((a, b) => a.applyEnd.localeCompare(b.applyEnd) || big(a, b));
  const fresh = all.filter((r) => isDate(r.applyStart) && r.applyStart <= ctx.today && !soon.includes(r)).sort((a, b) => b.applyStart.localeCompare(a.applyStart) || big(a, b)).slice(0, 5);
  const top = ctx.posts.filter((p) => p.featured && !p.cancelled && !['job', 'admission'].includes(p.type)).slice(0, 5);
  const came = (p) => p.dates.resultDate || p.updatedOn || p.createdOn;
  const news = (id, h, list, more, limit) => (list.length ? html`<section class="news" id="${id}"><h2>${h}</h2><ul>${list.slice(0, limit).map((p) => newsItem(ctx, p))}</ul>${list.length > limit || more[2] ? html`<p class="all"><a href="${more[0]}">${more[1]}</a></p>` : ''}</section>` : '');
  const st = ([s, n]) => html`<li><a href="/state/${s}/"><span>${STATES[s]}</span><b>${inr(n)}</b></a></li>`;
  const body = html`<section class="hero"><div class="w">
<h1><b>${inr(now)}</b> <span>सरकारी फॉर्म<br>अभी खुले हैं</span></h1>
<form class="ask" action="/search/" method="get" role="search"><label class="vh" for="q">पद, विभाग, जिला या परीक्षा खोजें</label>${icon('find')}<input id="q" name="q" type="search" placeholder="पद, जिला या परीक्षा" autocomplete="off" enterkeyhint="search" maxlength="60"><button>ढूँढें</button></form>
<div class="when"><h2>किस दिन कितने फॉर्म बंद होंगे</h2>${skyline(ctx)}</div>
</div></section>
<div class="w cols">
${all.length ? html`<section class="edu"><h2>आपने कहाँ तक पढ़ा है?</h2><p class="sub">गोला भरिए, आपकी भर्तियाँ खुल जाएँगी।</p><ul class="omr">${EDU.filter((q) => !['law', 'phd'].includes(q)).map((q) => html`<li><a href="${LIST}#edu=${q}"><i></i><b>${QUAL_SHORT[q]}</b><span>${inr(eligible(all, q).length)}</span></a></li>`)}</ul></section>
<section class="soon"><h2>पहले ये भर लें</h2><p class="sub">${inr(week.length)} फॉर्म 7 दिन के अंदर बंद हो रहे हैं।</p>${rows(ctx, soon)}<a class="more" href="${LIST}">सभी ${forms(all.length)} देखें</a></section>
<div class="side2"><section class="steps5"><h2>पंचायत से केंद्र तक</h2><ul>${Object.entries(LEVELS).reverse().filter(([k]) => levels.get(k)).map(([k, t]) => html`<li><a href="${LIST}#level=${k}"><span>${t}</span><b>${inr(levels.get(k))}</b></a></li>`)}</ul></section>
<section class="states"><h2>अपना राज्य चुनें</h2><ul>${states.slice(0, 12).map(st)}</ul>${states.length > 12 ? html`<details><summary>बाकी ${states.length - 12} राज्य</summary><ul>${states.slice(12).map(st)}</ul></details>` : ''}</section></div>
${fresh.length ? html`<section class="fresh"><h2>अभी शुरू हुए फॉर्म</h2>${rows(ctx, fresh)}</section>` : ''}` : html`<p class="empty">अभी कोई खुला फॉर्म नहीं है। नई सूचना आते ही यहीं दिखेगी।</p>`}
<div class="side3">
${news('top', 'अभी सबसे ज़रूरी', top, ['/', '', false], 5)}
${news('admit', 'एडमिट कार्ड और परीक्षा की तारीख', by('admit-card').filter((p) => !top.includes(p)), ['/admit-card/', 'सभी एडमिट कार्ड', false], 6)}
${news('result', 'रिजल्ट और आंसर की', by('result', 'answer-key').filter((p) => !top.includes(p)).sort((a, b) => came(b).localeCompare(came(a))), ['/result/', 'सभी रिजल्ट', true], 7)}
${news('help', 'सिलेबस और काम की जानकारी', by('syllabus', 'yojana', 'service', 'admission').filter((p) => !top.includes(p)), ['/syllabus/', 'सभी सिलेबस', false], 6)}
</div>
<section class="about"><h2>${ctx.site.name} पर भरोसा क्यों करें</h2>
<p>हर भर्ती उसके सरकारी नोटिस से मिलाकर लिखी जाती है और नोटिस का सीधा लिंक साथ में रहता है। हम फॉर्म नहीं भरवाते, फीस नहीं लेते और आपसे मोबाइल नंबर या ईमेल नहीं माँगते। कोई हमारे नाम से पैसे माँगे तो <a href="/contact/">हमें बताएँ</a>।</p></section>
</div>`;
  return layout(ctx, { cls: 'home', title: `${ctx.site.name}: सरकारी भर्ती, Admit Card, Result (${ctx.year})`, desc: `${ctx.site.tagline}. पंचायत से केंद्र तक ${now ? inr(now) + ' ' : ''}खुली सरकारी भर्तियाँ, आखिरी तारीख और सीधे सरकारी नोटिस का लिंक।`, path: '/', body, ld: siteLd(ctx) });
}

export function lastDatePage(ctx) {
  const now = ctx.rows.filter((r) => r.applyEnd && !(r.applyStart > ctx.today)).slice(0, 100), later = ctx.rows.filter((r) => r.applyStart > ctx.today).sort((a, b) => a.applyStart.localeCompare(b.applyStart)).slice(0, 60);
  const cut = ctx.rows.length > now.length + later.length ? ' cut' : ''; // the full list holds more than this page
  const body = html`${band('आखिरी तारीख के हिसाब से चालू फॉर्म', 'आखिरी दिन सरकारी साइट धीमी हो जाती है, इसलिए 2 से 3 दिन पहले भरें।', [['/last-date/', 'आखिरी तारीख']])}
<div class="w">${now.length ? html`<section class="lvl${cut}"><h2>सबसे पहले बंद होने वाले</h2>${rows(ctx, now)}<a class="more" href="${LIST}">सभी ${forms(ctx.rows.length)} देखें</a></section>` : html`<p class="empty">अभी कोई चालू फॉर्म नहीं है।</p>`}
${later.length ? html`<section class="lvl${cut}"><h2>जल्द शुरू होने वाले</h2>${rows(ctx, later)}</section>` : ''}</div>`;
  return layout(ctx, { title: 'चालू सरकारी फॉर्म और उनकी आखिरी तारीख', desc: 'सभी चालू सरकारी भर्ती और एडमिशन फॉर्म, आखिरी तारीख के क्रम में।', path: '/last-date/', body, crumbs: [['/last-date/', 'आखिरी तारीख']], noindex: !now.length });
}
