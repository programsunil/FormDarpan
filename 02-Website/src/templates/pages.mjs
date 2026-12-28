import { html, raw, dateHi, langOf, daysBetween, HI_MONTHS } from '../lib/util.mjs';
import { md } from '../lib/markdown.mjs';
import { STATES, qualFull, MOVED_LIST } from '../lib/taxonomy.mjs';
import { isMonth, monthOf, openEnd } from '../lib/exams.mjs';
import { layout, band } from './layout.mjs';
import { icon, comingExams, shortDay, shortMonth, weekday, duo, stateText } from './parts.mjs';
import { EDU } from './vacancies.mjs';

/** An inner page: the band with its name, then the text. */
/** `sub`: one line about the page, or the same line in Hindi and in English. */
const inner = (h1, sub, crumbs, body) => html`${band(h1, [sub].flat()[0], crumbs, [sub].flat()[1])}<div class="w">${body}</div>`;

export function textPage(ctx, { slug, name, hi, desc, text }) {
  const crumbs = [[`/${slug}/`, name]];
  return layout(ctx, {
    title: hi ? `${name}: ${hi}` : name,
    desc,
    path: `/${slug}/`,
    body: inner(hi ? duo(name, hi) : name, '', crumbs, html`<article class="prose page">${md(text)}</article>`),
    crumbs,
    ads: false,
  });
}

const noscript = html`<noscript><p class="warn">यह हिस्सा JavaScript से चलता है। ब्राउज़र में JavaScript चालू करें, या <a href="/sabhi-bharti/">सभी Jobs की List</a> देखें।</p></noscript>`;

export function searchPage(ctx) {
  return layout(ctx, {
    cls: 'find',
    title: 'Search: भर्ती, Admit Card, Result खोजें',
    desc: 'भर्ती, Admit Card या Result नाम से खोजें।',
    path: '/search/',
    noindex: true,
    scripts: ['lookup.js', 'search.js'],
    ads: false,
    crumbs: [['/search/', 'Search']],
    body: inner(
      duo('Search', 'नाम से खोजें'),
      [
        'Post, जिला, विभाग या Exam का नाम हिंदी या English में लिखें।',
        'Type the name of a post, district, department or exam, in Hindi or English.',
      ],
      [['/search/', 'Search']],
      html`<form class="ask big-ask" action="/search/" method="get" role="search"><label class="vh" for="q">क्या खोजना है</label>${icon('find')}<input id="q" name="q" type="search" placeholder="Post, जिला, Exam" autocomplete="off" enterkeyhint="search" maxlength="60"><button>Search</button></form>
${noscript}<p class="note">यहाँ अपना नाम या Roll Number न लिखें। <i lang="en">Do not type your name or roll number here.</i></p><p id="found" class="lead" role="status">Post, जिला, विभाग या Exam का नाम लिखें।</p><section class="news"><ul id="hits"></ul></section><h2 class="vh">Jobs की List</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">सभी Jobs देखें</a></p>`,
    ),
  });
}

export function finderPage(ctx) {
  const states = Object.keys(STATES).filter((s) => s !== 'all-india');
  return layout(ctx, {
    title: 'Job Finder: Age और Qualification से सरकारी भर्ती',
    desc: 'अपनी जन्मतिथि, Qualification और State चुनें और देखें कि अभी कौन-से सरकारी Form आप भर सकते हैं।',
    path: '/mere-liye/',
    scripts: ['lookup.js', 'finder.js'],
    ads: false,
    crumbs: [['/mere-liye/', 'मेरे लिए Jobs']],
    body: inner(
      duo('Job Finder', 'मेरे लिए कौन-सी भर्ती है?'),
      [
        'तीन बातें चुनें। यह हिसाब आपके फोन में ही होता है; आपकी जन्मतिथि हमारे पास नहीं आती।',
        'Choose three things to find jobs that match your qualification. The age limit is checked only for jobs that have a full page here; for the others see the notice. It is worked out on your phone; your date of birth is not sent to us.',
      ],
      [['/mere-liye/', 'मेरे लिए Jobs']],
      html`${noscript}
<form id="finder" class="panel" autocomplete="off">
<p><label for="dob">${duo('Date of Birth', 'जन्मतिथि')}</label><input id="dob" type="date" min="1950-01-01" max="${ctx.today}"></p>
<fieldset><legend>${duo('Qualification', 'जो-जो पास किया है, वे गोले भरिए')}</legend><p id="qual-err" class="bad" role="alert" hidden></p><div class="omrs">${EDU.map((k) => html`<label><input type="checkbox" value="${k}" aria-describedby="qual-err"><span>${qualFull(k)}</span></label>`)}</div></fieldset>
<p><label for="st">${duo('State', 'राज्य')}</label><select id="st"><option value="">All States, सभी</option>${states.map((s) => html`<option value="${s}">${stateText(s)}</option>`)}</select></p>
<p><label class="inline"><input type="checkbox" id="relax"> <span>मुझे आरक्षण या Age में दूसरी छूट मिलती है (ज़्यादा उम्र वाली Jobs भी दिखाएँ) <i lang="en">I get reservation or another age relaxation: also show jobs whose age limit I have passed</i></span></label></p>
<p><button class="btn" type="submit">मेरे लिए Jobs दिखाएँ, Show</button></p></form>
<p id="found" class="lead" role="status"></p><section class="news"><ul id="hits"></ul></section><h2 class="vh">Jobs की List</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">सभी Jobs देखें</a></p>
<p class="note">यह सिर्फ मदद के लिए है। Form भर सकते हैं या नहीं, यह Official Notice से ही तय होगा। <i lang="en">This is only a help. Whether you may apply is decided by the official notice alone.</i></p>
<section class="links2"><h2>${duo('Qualification Wise Jobs', 'पढ़ाई के हिसाब से List')}</h2><ul>${EDU.filter((q) => ctx.groups.qual[q]).map((q) => html`<li><a href="/yogyata/${q}/">${qualFull(q)}</a></li>`)}</ul></section>`,
    ),
  });
}

export function toolsPage(ctx) {
  return layout(ctx, {
    title: 'मेरी List, Photo Resize और Age Calculator: Form भरने के Tools',
    desc: 'रखी हुई Jobs, Age Calculator और फोटो-Signature का Size छोटा करने का Tool। फाइल आपके फोन से बाहर नहीं जाती।',
    path: '/tools/',
    ads: false,
    crumbs: [['/tools/', 'मेरी List']],
    scripts: ['lookup.js', 'saved.js'],
    body: inner(
      duo('My List', 'मेरी रखी हुई भर्तियाँ'),
      ['यह List सिर्फ इसी फोन या कंप्यूटर में रहती है।', 'This list is kept only on this phone or computer.'],
      [['/tools/', 'मेरी List']],
      html`<ol class="rows" id="rows" data-src="${ctx.data}"></ol><section class="news"><ul id="saved"></ul></section><p id="saved-none" class="empty">अभी कुछ Save नहीं है। किसी भी Job को खोलकर "मेरी List में रखें" दबाएँ। <i lang="en">Nothing saved yet. Open a job and press the button "मेरी List में रखें".</i></p>
<section class="links2"><h2>${duo('Tools', 'Form भरने में मदद')}</h2><ul><li><a href="/mere-liye/">Job Finder, मेरे लिए कौन-सी Job है</a></li><li><a href="/tools/umar-calculator/">Age Calculator</a></li><li><a href="/tools/photo-resize/">Photo और Signature Resize करें</a></li><li><a href="/last-date/">Last Date की List</a></li></ul></section>
<p class="note">फोन किसी और का है या साइबर कैफे में हैं? <button type="button" class="mini" id="wipe" hidden>इस फोन से मेरी List और देखे हुए Page मिटाएँ, Delete from this phone</button> <i lang="en">Is it somebody else's phone? The button deletes your list and the pages you opened.</i></p>`,
    ),
  });
}

export function agePage(ctx) {
  return layout(ctx, {
    title: 'Age Calculator: सरकारी Form की तारीख पर अपनी उम्र निकालें',
    desc: 'जन्मतिथि और Form की Cut Off तारीख डालें, Age साल, महीने और दिन में देखें।',
    path: '/tools/umar-calculator/',
    ads: false,
    scripts: ['age.js'],
    crumbs: [
      ['/tools/', 'मेरी List और Tools'],
      ['/tools/umar-calculator/', 'Age Calculator'],
    ],
    body: inner(
      duo('Age Calculator', 'अपनी उम्र निकालें'),
      [
        'Notice में लिखा होता है कि उम्र किस तारीख को गिनी जाएगी। वही तारीख दूसरे खाने में डालें। यह हिसाब आपके फोन में ही होता है; जन्मतिथि हमारे पास नहीं आती।',
        'The notice says on which day your age is counted. Enter that day in the second field. It is worked out on your phone; your date of birth is not sent to us.',
      ],
      [
        ['/tools/', 'मेरी List और Tools'],
        ['/tools/umar-calculator/', 'Age Calculator'],
      ],
      html`${noscript}
<form id="age" class="panel" autocomplete="off"><p><label for="dob">${duo('Date of Birth', '10वीं के Certificate वाली जन्मतिथि')}</label><input id="dob" type="date" required></p><p><label for="on">${duo('Cut Off Date', 'किस तारीख को उम्र चाहिए')}</label><input id="on" type="date" value="${ctx.today}" required></p><p><button class="btn">Age निकालें</button></p></form><p id="out" class="answer" role="status"></p>`,
    ),
  });
}

export function photoPage(ctx) {
  return layout(ctx, {
    title: 'Photo Resize: फोटो और Signature का Size KB में छोटा करें',
    desc: 'सरकारी Form के लिए फोटो और Signature को माँगे गए KB और Pixel में बदलें। फोटो आपके फोन में ही रहती है।',
    path: '/tools/photo-resize/',
    ads: false,
    scripts: ['photo.js'],
    crumbs: [
      ['/tools/', 'मेरी List और Tools'],
      ['/tools/photo-resize/', 'Photo Resize'],
    ],
    body: inner(
      duo('Photo Resize', 'फोटो और Signature छोटे करें'),
      [
        'फोटो आपके फोन या कंप्यूटर में ही बदलती है। वह इंटरनेट पर नहीं भेजी जाती।',
        'The photo is changed on your own phone or computer. It is not sent over the internet.',
      ],
      [
        ['/tools/', 'मेरी List और Tools'],
        ['/tools/photo-resize/', 'Photo Resize'],
      ],
      html`${noscript}
<form id="photo" class="panel" autocomplete="off"><p><label for="file">${duo('Photo', 'फोटो चुनें (JPG, PNG या WebP)')}</label><input id="file" type="file" accept="image/jpeg,image/png,image/webp" required></p>
<p class="row"><span><label for="w">Width चौड़ाई (Pixel)</label><input id="w" type="number" min="20" max="4000" value="200" required></span><span><label for="h">Height ऊँचाई (Pixel)</label><input id="h" type="number" min="20" max="4000" value="230" required></span><span><label for="kb">Maximum ज़्यादा से ज़्यादा KB</label><input id="kb" type="number" min="3" max="5000" value="50" required></span></p>
<p class="note">ऊपर के नंबर सिर्फ शुरुआत के लिए हैं। अपने Form के Notice में लिखा Size डालें। <i lang="en">The numbers above are only a start. Enter the size that your notice asks for.</i></p><p><button class="btn">Resize करें</button></p></form>
<p id="out" class="lead" role="status"></p><p><img id="prev" alt="बदली हुई फोटो" hidden></p><p><a id="dl" class="btn" download="photo.jpg" hidden>Download करें</a></p>`,
    ),
  });
}

/** Is this address really the government's? The check runs in the browser against the two lists printed on this page. */
export function realSitePage(ctx) {
  const crumbs = [['/asli-site/', 'असली सरकारी Website पहचानें']];
  return layout(ctx, {
    title: 'Official Website असली है या नकली? ऐसे पहचानें',
    desc: 'सरकारी Website का पता जाँचें: .gov.in और .nic.in का मतलब, नकली पते की चालें, बदले हुए पुराने पते और जाँची हुई दूसरी Websites।',
    path: '/asli-site/',
    ads: false,
    scripts: ['check.js'],
    crumbs,
    body: inner(
      duo('Website Check', 'असली सरकारी साइट पहचानें'),
      [
        'Form या Fee भरने से पहले Website का पता जाँच लें। जो आप यहाँ लिखते हैं, वह आपके फोन में ही रहता है।',
        'Check the address of a website before you fill in a form or pay a fee. What you type here stays on your phone.',
      ],
      crumbs,
      html`${noscript}
<form id="check" class="panel" autocomplete="off"><p><label for="addr">${duo('Website', 'का पता यहाँ डालें')}</label><input id="addr" type="text" inputmode="url" spellcheck="false" autocomplete="off" maxlength="600" placeholder="जैसे ssc.gov.in" required></p><p><button class="btn">Check करें</button></p></form><p id="out" class="answer" role="status"></p><p id="out-en" class="lead" lang="en" role="status"></p>
<article class="prose page"><h2>${duo('Fake Website', 'से बचने के लिए तीन बातें देखें')}</h2><ol>
<li><strong>पते का आखिरी हिस्सा पढ़ें।</strong> पहले / से ठीक पहले .gov.in या .nic.in हो, तो पता सरकारी है। यह नाम सिर्फ सरकारी संस्थाओं को मिलता है।</li>
<li><strong>बीच में लिखा gov.in कुछ साबित नहीं करता।</strong> ssc.gov.in.example.com सरकारी नहीं है, क्योंकि उसका मालिक example.com है।</li>
<li><strong>ताले का निशान काफी नहीं है।</strong> वह सिर्फ बताता है कि रास्ता सुरक्षित है। नकली Website पर भी ताला होता है।</li></ol>
<p>OTP, UPI PIN या Form का Password फोन पर किसी को न बताएँ। पैसे कट जाएँ तो तुरंत 1930 पर फोन करें।</p>
<h3 lang="en">Three checks against a fake website</h3><ol lang="en">
<li><strong>Read the last part of the address.</strong> If .gov.in or .nic.in stands right before the first /, the address belongs to the government. Only government bodies get this name.</li>
<li><strong>gov.in in the middle proves nothing.</strong> ssc.gov.in.example.com is not a government website, because it belongs to example.com.</li>
<li><strong>The lock sign is not enough.</strong> It only says that the connection is safe. Fake websites have a lock too.</li></ol>
<p lang="en">Tell nobody your OTP, UPI PIN or form password on the phone. If money has been taken, call 1930 at once.</p></article>
<section class="lvl"><h2>${duo('New Address', 'जिनके पते बदल गए', MOVED_LIST.length)}</h2><p class="sub">पुराने Notice और Message में ये पते अब भी मिलते हैं। <i lang="en">Old notices and messages still show these addresses. Use only the new one, in bold letters.</i></p><ul class="line" id="moved">${MOVED_LIST.map(([h, to, dead]) => html`<li data-h="${h}" data-now="${to}"${dead ? raw(' data-dead="true"') : ''}><span>${h}${dead ? ' (अब इस्तेमाल न करें, do not use)' : ''}</span><b>${to}</b></li>`)}</ul></section>
<section class="lvl"><h2>${duo('Checked Websites', '.gov.in के बाहर की, हमारी जाँची हुई', ctx.sites.length)}</h2><p class="sub">कई बैंक, बोर्ड और विश्वविद्यालय दूसरे नाम से चलते हैं। इनका पता हमने किसी सरकारी Page या छपे Notice से मिलाया है।</p><details><summary>पूरी List देखें</summary><ul class="line" id="hosts">${ctx.sites.map((s) => html`<li data-h="${s.domain}"><span>${s.name}</span><b>${s.domain}</b></li>`)}</ul></details></section>`,
    ),
  });
}

const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
/** "10 फरवरी, बुध", "2 से 6 फरवरी, मंगल से शनि", "मई से जून, महीना तय, तारीख बाकी". The heading above has said the year; another one is written out. */
function examWhen(l, month) {
  const name = (s) => HI_MONTHS[+s.slice(5, 7) - 1] + (s.slice(0, 4) === month.slice(0, 4) ? '' : ` ${s.slice(0, 4)}`),
    to = l.to > l.from ? l.to : '',
    guess = l.tentative ? ' (संभावित)' : '';
  if (isMonth(l.from)) return `${to ? `${name(l.from)} से ${name(to)}, ` : ''}महीना ${l.tentative ? 'संभावित' : 'तय'}, तारीख बाकी`;
  const day = (s) => `${+s.slice(8)} ${name(s)}`;
  if (openEnd(l)) return `${day(l.from)}, ${weekday(l.from)} से शुरू${guess}`;
  if (!to) return `${day(l.from)}, ${weekday(l.from)}${guess}`;
  const span = `${l.from.slice(0, 7) === to.slice(0, 7) ? +l.from.slice(8) : day(l.from)} से ${day(to)}`;
  return `${span}${daysBetween(l.from, to) < 7 ? `, ${weekday(l.from)} से ${weekday(to)}` : ''}${guess}`; // over several weeks "Tuesday to Saturday" would say something else
}
/** The same in few letters for the list by state: "23 May 2027 (संभावित)", "Mar 2027", and for an exam that has begun "31 Dec तक". */
function examShort(ctx, l) {
  const year = (s) => (s.slice(0, 4) === ctx.today.slice(0, 4) ? '' : ` ${s.slice(0, 4)}`),
    day = (s) => (isMonth(s) ? shortMonth(s) : shortDay(s)) + year(s);
  if (openEnd(l) && l.from < ctx.today) return `${day(l.from)} से${l.tentative ? ' (संभावित)' : ''}`;
  return `${l.from < ctx.today.slice(0, l.from.length) && l.to ? `${day(l.to)} तक` : day(l.from)}${l.tentative ? ' (संभावित)' : ''}`;
}
/** Without the dot below: मिज़ोरम and मिजोरम are one name. */
const bare = (s) => s.normalize('NFD').replace(/\u093c/g, '');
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
    html`<li id="v-${l.id}"><b>${examWhen(l, month)}</b><div><h3${langOf(l.name)}>${l.page ? html`<a href="${l.page}">${l.name}</a>` : l.name}</h3>${l.nameHi && l.nameHi !== l.name ? html`<p class="n">${l.nameHi}</p>` : ''}<p>${l.state === 'all-india' || bare(l.org).includes(bare(STATES[l.state])) ? '' : `${STATES[l.state]}, `}${l.org}</p>${l.note ? html`<p>${l.note}</p>` : ''}</div>${l.page ? '' : html`<a href="${l.notice}" rel="noopener" target="_blank">सरकारी Notice<span class="vh">: ${l.name}</span></a>`}</li>`;
  return layout(ctx, {
    title: `${name}: आने वाली सरकारी परीक्षाओं की Exam Date`,
    desc: 'आने वाली सरकारी परीक्षाओं की Exam Date, महीने के क्रम में (परीक्षा कैलेंडर)। हर परीक्षा के साथ सरकारी Notice का link या पूरी जानकारी।',
    path: '/exam-calendar/',
    ads: false,
    crumbs,
    noindex: list.length < 3,
    body: inner(
      duo(name, 'परीक्षा कैलेंडर'),
      [
        'यहाँ सिर्फ वे परीक्षाएँ हैं, जिनकी Exam Date या महीना सरकारी Notice में आ चुका है।',
        'Only exams whose date or month has appeared in an official notice are listed here.',
      ],
      crumbs,
      html`${
        list.length
          ? html`${states.length > 1 ? html`<div class="states"><details><summary>State Wise Exams: अपने राज्य की परीक्षाएँ देखें</summary><dl class="by">${states.map(([s, own]) => html`<dt>${stateText(s)}</dt>${own.map((l) => html`<dd><a href="#v-${l.id}"><i${langOf(l.name)}>${l.name}</i><b>${examShort(ctx, l)}</b></a></dd>`)}`)}</dl></details></div>` : ''}
${[...months].map(([m, own]) => html`<section class="lvl"><h2>${duo(`${EN_MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}`, HI_MONTHS[+m.slice(5) - 1])}</h2><ul class="cal">${own.map((l) => line(l, m))}</ul></section>`)}`
          : html`<p class="empty">अभी किसी आने वाली परीक्षा की Exam Date हमारे पास नहीं है। सरकारी Notice आते ही यहीं दिखेगी। तब तक <a href="/sabhi-bharti/">खुली भर्तियाँ</a> देखें।</p>`
      }
<p class="note">"संभावित" का मतलब: Notice में यह तारीख पक्की नहीं है, बदल सकती है। "से शुरू" का मतलब: परीक्षा कई दिन चलेगी, आखिरी दिन अभी Notice में नहीं है। कई दिन की परीक्षा में एक ही दिन लिखा हो, तो वह पहला दिन है। अपना दिन, समय और Exam Centre अपने Admit Card पर देखें। <i lang="en">"संभावित" means tentative: the notice does not call this date final. "से शुरू" means that the exam begins on this day and its last day is not in the notice yet. If only one day is given for an exam of several days, it is the first day. A date can have changed since we compared it, so open the notice once. See your own day, time and exam centre on your admit card.</i> ${list.length ? `हर लाइन सरकारी Notice से मिलाई हुई है; सबसे पुराना मिलान ${dateHi(list.reduce((a, l) => (l.seen < a ? l.seen : a), list[0].seen))} का है। उसके बाद तारीख बदली हो सकती है, इसलिए Notice एक बार खोलकर देख लें।` : ''}</p>`,
    ),
  });
}

/** Kept on the phone by sw.js and shown when there is no connection and no copy of the page that was asked for. */
export function offlinePage(ctx) {
  return layout(ctx, {
    title: 'Offline: इंटरनेट नहीं है',
    desc: 'इंटरनेट बंद है, इसलिए यह Page नहीं खुला।',
    path: '/offline/',
    noindex: true,
    ads: false,
    body: inner(
      duo('Offline', 'इंटरनेट नहीं चल रहा'),
      [
        'यह Page आपने पहले नहीं खोला था, इसलिए इसकी Copy फोन में नहीं है। इंटरनेट चालू करके दोबारा खोलें।',
        'You have not opened this page before, so there is no copy of it on your phone. Switch the internet on and open it again.',
      ],
      [],
      html`<p class="note">जो Page आप पहले देख चुके हैं, वे Offline भी खुल सकते हैं। उनमें Last Date पुरानी हो सकती है। <i lang="en">Pages you have seen before can open offline too. A last date in them may be out of date.</i></p><section class="links2"><ul><li><a href="/">Home Page</a></li><li><a href="/sabhi-bharti/">सभी Jobs की List</a></li></ul></section>`,
    ),
  });
}

export function notFoundPage(ctx) {
  return layout(ctx, {
    title: 'Page नहीं मिला (404)',
    desc: 'यह Page मौजूद नहीं है।',
    path: '/404.html',
    noindex: true,
    ads: false,
    body: inner(
      duo('Page Not Found', 'यह Page नहीं मिला'),
      [
        'पता गलत हो सकता है या यह Update हटाई जा चुकी है।',
        'The address may be wrong, or this update has been removed.',
      ],
      [],
      html`<section class="links2"><ul><li><a href="/">Home Page पर जाएँ</a></li><li><a href="/sabhi-bharti/">सभी Jobs देखें</a></li><li><a href="/search/">नाम से Search करें</a></li></ul></section>`,
    ),
  });
}
