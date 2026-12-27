import { html, raw, dateHi } from '../lib/util.mjs';
import { md } from '../lib/markdown.mjs';
import { STATES, qualFull, MOVED_LIST } from '../lib/taxonomy.mjs';
import { layout, band } from './layout.mjs';
import { icon, comingExams, longDay, weekday, duo, stateText } from './parts.mjs';
import { EDU } from './vacancies.mjs';

/** An inner page: the band with its name, then the text. */
const inner = (h1, sub, crumbs, body) => html`${band(h1, sub, crumbs)}<div class="w">${body}</div>`;

export function textPage(ctx, { slug, title, desc, text }) {
  return layout(ctx, { title, desc, path: `/${slug}/`, body: inner(title, '', [[`/${slug}/`, title]], html`<article class="prose page">${md(text)}</article>`), crumbs: [[`/${slug}/`, title]], ads: false });
}

const noscript = html`<noscript><p class="warn">यह हिस्सा JavaScript से चलता है। ब्राउज़र में JavaScript चालू करें, या <a href="/sabhi-bharti/">सभी Jobs की List</a> देखें।</p></noscript>`;

export function searchPage(ctx) {
  return layout(ctx, { cls: 'find', title: 'Search: भर्ती, Admit Card, Result खोजें', desc: 'भर्ती, Admit Card या Result नाम से खोजें।', path: '/search/', noindex: true, scripts: ['lookup.js', 'search.js'], ads: false, crumbs: [['/search/', 'Search']],
    body: inner(duo('Search', 'नाम से खोजें'), '', [['/search/', 'Search']], html`<form class="ask big-ask" action="/search/" method="get" role="search"><label class="vh" for="q">क्या खोजना है</label>${icon('find')}<input id="q" name="q" type="search" placeholder="Post, जिला या Exam" autocomplete="off" enterkeyhint="search" maxlength="60"><button>Search</button></form>
${noscript}<p class="note">यहाँ अपना नाम या Roll Number न लिखें।</p><p id="found" class="lead" role="status">Post, जिला, विभाग या Exam का नाम लिखें।</p><section class="news"><ul id="hits"></ul></section><h2 class="vh">Jobs की List</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">सभी Jobs देखें</a></p>`) });
}

export function finderPage(ctx) {
  const states = Object.keys(STATES).filter((s) => s !== 'all-india');
  return layout(ctx, { title: 'Job Finder: Age, Qualification और State से सरकारी भर्ती', desc: 'अपनी जन्मतिथि, Qualification और State चुनें और देखें कि अभी कौन-से सरकारी Form आप भर सकते हैं।', path: '/mere-liye/', scripts: ['lookup.js', 'finder.js'], ads: false, crumbs: [['/mere-liye/', 'मेरे लिए Jobs']],
    body: inner(duo('Job Finder', 'मेरे लिए कौन-सी भर्ती है?'), 'तीन बातें चुनें। यह हिसाब आपके फोन में ही होता है; आपकी जन्मतिथि हमारे पास नहीं आती।', [['/mere-liye/', 'मेरे लिए Jobs']], html`${noscript}
<form id="finder" class="panel" autocomplete="off">
<p><label for="dob">${duo('Date of Birth', 'जन्मतिथि')}</label><input id="dob" type="date" min="1950-01-01" max="${ctx.today}"></p>
<fieldset><legend>${duo('Qualification', 'जो-जो पास किया है, वे गोले भरिए')}</legend><p id="qual-err" class="bad" role="alert" hidden></p><div class="omrs">${EDU.map((k) => html`<label><input type="checkbox" value="${k}" aria-describedby="qual-err"><span>${qualFull(k)}</span></label>`)}</div></fieldset>
<p><label for="st">${duo('State', 'राज्य')}</label><select id="st"><option value="">All India पूरा देश</option>${states.map((s) => html`<option value="${s}">${stateText(s)}</option>`)}</select></p>
<p><label class="inline"><input type="checkbox" id="relax"> मुझे आरक्षण या Age में दूसरी छूट मिलती है (ज़्यादा उम्र वाली Jobs भी दिखाएँ)</label></p>
<p><button class="btn" type="submit">मेरे लिए Jobs दिखाएँ</button></p></form>
<p id="found" class="lead" role="status"></p><section class="news"><ul id="hits"></ul></section><h2 class="vh">Jobs की List</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">सभी Jobs देखें</a></p>
<p class="note">यह सिर्फ मदद के लिए है। Form भर सकते हैं या नहीं, यह Official Notice से ही तय होगा।</p>
<section class="links2"><h2>${duo('Qualification Wise Jobs', 'पढ़ाई के हिसाब से List')}</h2><ul>${EDU.filter((q) => ctx.groups.qual[q]).map((q) => html`<li><a href="/yogyata/${q}/">${qualFull(q)}</a></li>`)}</ul></section>`) });
}

export function toolsPage(ctx) {
  return layout(ctx, { title: 'मेरी List, Photo Resize और Age Calculator: Form भरने के Tools', desc: 'रखी हुई Jobs, Age Calculator और फोटो-Signature का Size छोटा करने का Tool। फाइल आपके फोन से बाहर नहीं जाती।', path: '/tools/', ads: false, crumbs: [['/tools/', 'मेरी List']], scripts: ['lookup.js', 'saved.js'],
    body: inner(duo('My List', 'मेरी रखी हुई भर्तियाँ'), 'यह List सिर्फ इसी फोन या कंप्यूटर में रहती है।', [['/tools/', 'मेरी List']], html`<ol class="rows" id="rows" data-src="${ctx.data}"></ol><section class="news"><ul id="saved"></ul></section><p id="saved-none" class="empty">अभी कुछ Save नहीं है। किसी भी Job को खोलकर "मेरी List में रखें" दबाएँ।</p>
<section class="links2"><h2>${duo('Tools', 'Form भरने में मदद')}</h2><ul><li><a href="/mere-liye/">मेरे लिए कौन-सी Job है</a></li><li><a href="/tools/umar-calculator/">Age Calculator</a></li><li><a href="/tools/photo-resize/">Photo और Signature Resize करें</a></li><li><a href="/last-date/">Last Date की List</a></li></ul></section>
<p class="note">फोन किसी और का है या साइबर कैफे में हैं? <button type="button" class="mini" id="wipe" hidden>इस फोन से मेरी List और देखे हुए Page मिटाएँ</button></p>`) });
}

export function agePage(ctx) {
  return layout(ctx, { title: 'Age Calculator: सरकारी Form की तारीख पर अपनी उम्र निकालें', desc: 'जन्मतिथि और Form की Cut Off तारीख डालें, Age साल, महीने और दिन में देखें।', path: '/tools/umar-calculator/', ads: false, scripts: ['age.js'], crumbs: [['/tools/', 'मेरी List और Tools'], ['/tools/umar-calculator/', 'Age Calculator']],
    body: inner(duo('Age Calculator', 'अपनी उम्र निकालें'), 'Notice में लिखा होता है कि उम्र किस तारीख को गिनी जाएगी। वही तारीख दूसरे खाने में डालें। यह हिसाब आपके फोन में ही होता है; जन्मतिथि हमारे पास नहीं आती।', [['/tools/', 'मेरी List और Tools'], ['/tools/umar-calculator/', 'Age Calculator']], html`${noscript}
<form id="age" class="panel" autocomplete="off"><p><label for="dob">${duo('Date of Birth', '10वीं के Certificate वाली जन्मतिथि')}</label><input id="dob" type="date" required></p><p><label for="on">${duo('Cut Off Date', 'किस तारीख को उम्र चाहिए')}</label><input id="on" type="date" value="${ctx.today}" required></p><p><button class="btn">Age निकालें</button></p></form><p id="out" class="answer" role="status"></p>`) });
}

export function photoPage(ctx) {
  return layout(ctx, { title: 'Photo Resize: फोटो और Signature का Size KB में छोटा करें', desc: 'सरकारी Form के लिए फोटो और Signature को माँगे गए KB और Pixel में बदलें। फोटो आपके फोन में ही रहती है।', path: '/tools/photo-resize/', ads: false, scripts: ['photo.js'], crumbs: [['/tools/', 'मेरी List और Tools'], ['/tools/photo-resize/', 'Photo Resize']],
    body: inner(duo('Photo Resize', 'फोटो और Signature छोटे करें'), 'फोटो आपके फोन या कंप्यूटर में ही बदलती है। वह इंटरनेट पर नहीं भेजी जाती।', [['/tools/', 'मेरी List और Tools'], ['/tools/photo-resize/', 'Photo Resize']], html`${noscript}
<form id="photo" class="panel" autocomplete="off"><p><label for="file">${duo('Photo', 'फोटो चुनें (JPG, PNG या WebP)')}</label><input id="file" type="file" accept="image/jpeg,image/png,image/webp" required></p>
<p class="row"><span><label for="w">चौड़ाई (Pixel)</label><input id="w" type="number" min="20" max="4000" value="200" required></span><span><label for="h">ऊँचाई (Pixel)</label><input id="h" type="number" min="20" max="4000" value="230" required></span><span><label for="kb">ज़्यादा से ज़्यादा KB</label><input id="kb" type="number" min="3" max="5000" value="50" required></span></p>
<p class="note">ऊपर के नंबर सिर्फ शुरुआत के लिए हैं। अपने Form के Notice में लिखा Size डालें।</p><p><button class="btn">Resize करें</button></p></form>
<p id="out" class="lead" role="status"></p><p><img id="prev" alt="बदली हुई फोटो" hidden></p><p><a id="dl" class="btn" download="photo.jpg" hidden>Download करें</a></p>`) });
}

/** Is this address really the government's? The check runs in the browser against the two lists printed on this page. */
export function realSitePage(ctx) {
  const crumbs = [['/asli-site/', 'असली सरकारी Website पहचानें']];
  return layout(ctx, { title: 'Official Website असली है या नकली? ऐसे पहचानें', desc: 'सरकारी Website का पता जाँचें: .gov.in और .nic.in का मतलब, नकली पते की चालें, बदले हुए पुराने पते और जाँची हुई दूसरी Websites।', path: '/asli-site/', ads: false, scripts: ['check.js'], crumbs,
    body: inner(duo('Official Website Check', 'असली सरकारी साइट पहचानें'), 'Form या Fee भरने से पहले Website का पता जाँच लें। जो आप यहाँ लिखते हैं, वह आपके फोन में ही रहता है।', crumbs, html`${noscript}
<form id="check" class="panel" autocomplete="off"><p><label for="addr">${duo('Website', 'का पता यहाँ डालें')}</label><input id="addr" type="text" inputmode="url" spellcheck="false" autocomplete="off" maxlength="600" placeholder="जैसे ssc.gov.in" required></p><p><button class="btn">Check करें</button></p></form><p id="out" class="answer" role="status"></p>
<article class="prose page"><h2>${duo('Fake Website', 'से बचने के लिए तीन बातें देखें')}</h2><ol>
<li><strong>पते का आखिरी हिस्सा पढ़ें।</strong> पहले / से ठीक पहले .gov.in या .nic.in हो, तो पता सरकारी है। यह नाम सिर्फ सरकारी संस्थाओं को मिलता है।</li>
<li><strong>बीच में लिखा gov.in कुछ साबित नहीं करता।</strong> ssc.gov.in.example.com सरकारी नहीं है, क्योंकि उसका मालिक example.com है।</li>
<li><strong>ताले का निशान काफी नहीं है।</strong> वह सिर्फ बताता है कि रास्ता सुरक्षित है। नकली Website पर भी ताला होता है।</li></ol>
<p>OTP, UPI PIN या Form का Password फोन पर किसी को न बताएँ। पैसे कट जाएँ तो तुरंत 1930 पर फोन करें।</p></article>
<section class="lvl"><h2>${duo('New Address', 'जिनके पते बदल गए', MOVED_LIST.length)}</h2><p class="sub">पुराने Notice और Message में ये पते अब भी मिलते हैं।</p><ul class="line" id="moved">${MOVED_LIST.map(([h, to, dead]) => html`<li data-h="${h}" data-now="${to}"${dead ? raw(' data-dead="true"') : ''}><span>${h}${dead ? ' (अब इस्तेमाल न करें)' : ''}</span><b>${to}</b></li>`)}</ul></section>
<section class="lvl"><h2>${duo('Checked Websites', '.gov.in के बाहर की, हमारी जाँची हुई', ctx.sites.length)}</h2><p class="sub">कई बैंक, बोर्ड और विश्वविद्यालय दूसरे नाम से चलते हैं। इनका पता हमने किसी सरकारी Page या छपे Notice से मिलाया है।</p><details><summary>पूरी List देखें</summary><ul class="line" id="hosts">${ctx.sites.map((s) => html`<li data-h="${s.domain}"><span>${s.name}</span><b>${s.domain}</b></li>`)}</ul></details></section>`) });
}

/** Exams still to come, month by month. Fills itself from the posts; the reader always lands on the post with the notice. */
export function examPage(ctx) {
  const list = comingExams(ctx), months = Object.groupBy(list, (p) => p.dates.examDate.slice(0, 7)), crumbs = [['/exam-calendar/', 'परीक्षा कैलेंडर']];
  return layout(ctx, { title: `परीक्षा कैलेंडर: आने वाली सरकारी परीक्षाओं की तारीख`, desc: 'आने वाली सरकारी परीक्षाएँ तारीख के क्रम में, सरकारी नोटिस के लिंक वाली पूरी सूचना के साथ।', path: '/exam-calendar/', ads: false, crumbs, noindex: list.length < 3,
    body: inner('परीक्षा कैलेंडर', 'जिन परीक्षाओं की तारीख सरकारी नोटिस में आ चुकी है, सिर्फ वही यहाँ हैं।', crumbs, html`${list.length ? Object.entries(months).map(([m, l]) => html`<section class="lvl"><h2>${dateHi(m + '-01').slice(2)}</h2><ul class="line">${l.map((p) => html`<li><b>${longDay(ctx, p.dates.examDate)}, ${weekday(p.dates.examDate)}${p.tentative.includes('examDate') ? ' (संभावित)' : ''}</b><span><a href="/${p.slug}/">${p.shortTitle || p.title}</a></span></li>`)}</ul></section>`) : html`<p class="empty">अभी किसी आने वाली परीक्षा की पक्की तारीख हमारे पास नहीं है। नोटिस आते ही यहीं दिखेगी।</p>`}
<p class="note">परीक्षा कई दिन चले तो यहाँ पहला दिन लिखा है। अपना दिन और समय एडमिट कार्ड पर देखें। सूची ${dateHi(ctx.today)} को बनी।</p>`) });
}

/** Kept on the phone by sw.js and shown when there is no connection and no copy of the page that was asked for. */
export function offlinePage(ctx) {
  return layout(ctx, { title: 'Offline: इंटरनेट नहीं है', desc: 'इंटरनेट बंद है, इसलिए यह Page नहीं खुला।', path: '/offline/', noindex: true, ads: false,
    body: inner(duo('Offline', 'इंटरनेट नहीं चल रहा'), 'यह Page आपने पहले नहीं खोला था, इसलिए इसकी Copy फोन में नहीं है। इंटरनेट चालू करके दोबारा खोलें।', [], html`<p class="note">जो Page आप पहले देख चुके हैं, वे Offline भी खुल सकते हैं। उनमें Last Date पुरानी हो सकती है।</p><section class="links2"><ul><li><a href="/">Home Page</a></li><li><a href="/sabhi-bharti/">सभी Jobs की List</a></li></ul></section>`) });
}

export function notFoundPage(ctx) {
  return layout(ctx, { title: 'Page नहीं मिला (404)', desc: 'यह Page मौजूद नहीं है।', path: '/404.html', noindex: true, ads: false,
    body: inner(duo('Page Not Found', 'यह Page नहीं मिला'), 'पता गलत हो सकता है या यह Update हटाई जा चुकी है।', [], html`<section class="links2"><ul><li><a href="/">Home Page पर जाएँ</a></li><li><a href="/sabhi-bharti/">सभी Jobs देखें</a></li><li><a href="/search/">नाम से Search करें</a></li></ul></section>`) });
}
