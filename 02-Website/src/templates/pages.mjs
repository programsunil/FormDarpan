import { html } from '../lib/util.mjs';
import { md } from '../lib/markdown.mjs';
import { STATES, QUALS } from '../lib/taxonomy.mjs';
import { layout, band } from './layout.mjs';
import { icon } from './parts.mjs';
import { EDU } from './vacancies.mjs';

/** An inner page: the band with its name, then the text. */
const inner = (h1, sub, crumbs, body) => html`${band(h1, sub, crumbs)}<div class="w">${body}</div>`;

export function textPage(ctx, { slug, title, desc, text }) {
  return layout(ctx, { title, desc, path: `/${slug}/`, body: inner(title, '', [[`/${slug}/`, title]], html`<article class="prose page">${md(text)}</article>`), crumbs: [[`/${slug}/`, title]], ads: false });
}

const noscript = html`<noscript><p class="warn">यह हिस्सा JavaScript से चलता है। ब्राउज़र में JavaScript चालू करें, या <a href="/sabhi-bharti/">पूरी सूची</a> देखें।</p></noscript>`;

export function searchPage(ctx) {
  return layout(ctx, { cls: 'find', title: 'खोजें', desc: 'भर्ती, एडमिट कार्ड या रिजल्ट खोजें।', path: '/search/', noindex: true, scripts: ['lookup.js', 'search.js'], ads: false, crumbs: [['/search/', 'खोज']],
    body: inner('खोजें', '', [['/search/', 'खोज']], html`<form class="ask big-ask" action="/search/" method="get" role="search"><label class="vh" for="q">क्या खोजना है</label>${icon('find')}<input id="q" name="q" type="search" placeholder="पद, जिला, विभाग या परीक्षा" autocomplete="off" enterkeyhint="search" maxlength="60"><button>ढूँढें</button></form>
${noscript}<p class="note">यहाँ अपना नाम या रोल नंबर न लिखें।</p><p id="found" class="lead" role="status">भर्ती, जिला, विभाग या परीक्षा का नाम लिखें।</p><section class="news"><ul id="hits"></ul></section><h2 class="vh">भर्तियाँ</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">सभी नतीजे देखें</a></p>`) });
}

export function finderPage(ctx) {
  const states = Object.keys(STATES).filter((s) => s !== 'all-india');
  return layout(ctx, { title: 'मेरे लिए सरकारी भर्ती: उम्र, योग्यता और राज्य से खोजें', desc: 'अपनी जन्मतिथि, पढ़ाई और राज्य चुनें और देखें कि अभी कौन-से सरकारी फॉर्म आप भर सकते हैं।', path: '/mere-liye/', scripts: ['lookup.js', 'finder.js'], ads: false, crumbs: [['/mere-liye/', 'मेरे लिए भर्ती']],
    body: inner('मेरे लिए कौन-सी भर्ती है?', 'तीन बातें चुनें। यह हिसाब आपके फोन में ही होता है; आपकी जन्मतिथि हमारे पास नहीं आती।', [['/mere-liye/', 'मेरे लिए भर्ती']], html`${noscript}
<form id="finder" class="panel" autocomplete="off">
<p><label for="dob">जन्मतिथि</label><input id="dob" type="date" min="1950-01-01" max="${ctx.today}"></p>
<fieldset><legend>आपने क्या-क्या पास किया है (गोले भरिए)</legend><p id="qual-err" class="bad" role="alert" hidden></p><div class="omrs">${EDU.map((k) => html`<label><input type="checkbox" name="qual" value="${k}" aria-describedby="qual-err"><span>${QUALS[k].hi}</span></label>`)}</div></fieldset>
<p><label for="st">राज्य</label><select id="st"><option value="">पूरा देश</option>${states.map((s) => html`<option value="${s}">${STATES[s]}</option>`)}</select></p>
<p><label class="inline"><input type="checkbox" id="relax"> मुझे आरक्षण या दूसरी छूट मिलती है (ज़्यादा उम्र वाली भर्ती भी दिखाएँ)</label></p>
<p><button class="btn" type="submit">मेरी भर्तियाँ दिखाएँ</button></p></form>
<p id="found" class="lead" role="status"></p><section class="news"><ul id="hits"></ul></section><h2 class="vh">भर्तियाँ</h2><ol class="rows" id="rows" data-src="${ctx.data}"></ol><p id="more" hidden><a class="more" href="/sabhi-bharti/">सभी नतीजे देखें</a></p>
<p class="note">यह सिर्फ मदद के लिए है। अंतिम योग्यता आधिकारिक नोटिस से ही तय होगी।</p>`) });
}

export function toolsPage(ctx) {
  return layout(ctx, { title: 'मेरी सूची और फॉर्म भरने के मुफ्त टूल्स', desc: 'रखी हुई भर्तियाँ, उम्र कैलकुलेटर और फोटो-हस्ताक्षर का साइज़ छोटा करने का टूल। फाइल आपके फोन से बाहर नहीं जाती।', path: '/tools/', ads: false, crumbs: [['/tools/', 'मेरी सूची']], scripts: ['lookup.js', 'saved.js'],
    body: inner('मेरी सूची', 'यह सूची सिर्फ इसी फोन या कंप्यूटर में रहती है।', [['/tools/', 'मेरी सूची']], html`<ol class="rows" id="rows" data-src="${ctx.data}"></ol><section class="news"><ul id="saved"></ul></section><p id="saved-none" class="empty">अभी कुछ सेव नहीं है। किसी भी भर्ती को खोलकर "मेरी सूची में रखें" दबाएँ।</p>
<section class="links2"><h2>फॉर्म भरने के टूल</h2><ul><li><a href="/mere-liye/">मेरे लिए कौन-सी भर्ती है</a></li><li><a href="/tools/umar-calculator/">उम्र कैलकुलेटर</a></li><li><a href="/tools/photo-resize/">फोटो और हस्ताक्षर छोटे करें</a></li><li><a href="/last-date/">आखिरी तारीख की सूची</a></li></ul></section>
<p class="note">फोन किसी और का है या साइबर कैफे में हैं? <button type="button" class="mini" id="wipe">इस फोन से मेरी सूची और देखे हुए पेज मिटाएँ</button></p>`) });
}

export function agePage(ctx) {
  return layout(ctx, { title: 'उम्र कैलकुलेटर: सरकारी फॉर्म की तारीख पर अपनी उम्र निकालें', desc: 'जन्मतिथि और फॉर्म की कट-ऑफ तारीख डालें, उम्र साल, महीने और दिन में देखें।', path: '/tools/umar-calculator/', ads: false, scripts: ['age.js'], crumbs: [['/tools/', 'मेरी सूची और टूल'], ['/tools/umar-calculator/', 'उम्र कैलकुलेटर']],
    body: inner('उम्र कैलकुलेटर', 'नोटिस में लिखा होता है कि उम्र किस तारीख को गिनी जाएगी। वही तारीख दूसरे खाने में डालें। यह हिसाब आपके फोन में ही होता है; जन्मतिथि हमारे पास नहीं आती।', [['/tools/', 'मेरी सूची और टूल'], ['/tools/umar-calculator/', 'उम्र कैलकुलेटर']], html`${noscript}
<form id="age" class="panel" autocomplete="off"><p><label for="dob">जन्मतिथि (10वीं के प्रमाणपत्र वाली)</label><input id="dob" type="date" required></p><p><label for="on">किस तारीख को उम्र चाहिए</label><input id="on" type="date" value="${ctx.today}" required></p><p><button class="btn">उम्र निकालें</button></p></form><p id="out" class="answer" role="status"></p>`) });
}

export function photoPage(ctx) {
  return layout(ctx, { title: 'फोटो और हस्ताक्षर का साइज़ छोटा करें (KB में)', desc: 'सरकारी फॉर्म के लिए फोटो और हस्ताक्षर को माँगे गए KB और पिक्सेल में बदलें। फोटो आपके फोन में ही रहती है।', path: '/tools/photo-resize/', ads: false, scripts: ['photo.js'], crumbs: [['/tools/', 'मेरी सूची और टूल'], ['/tools/photo-resize/', 'फोटो छोटा करें']],
    body: inner('फोटो और हस्ताक्षर छोटे करें', 'फोटो आपके फोन या कंप्यूटर में ही बदलती है। वह इंटरनेट पर नहीं भेजी जाती।', [['/tools/', 'मेरी सूची और टूल'], ['/tools/photo-resize/', 'फोटो छोटा करें']], html`${noscript}
<form id="photo" class="panel" autocomplete="off"><p><label for="file">फोटो चुनें (JPG, PNG या WebP)</label><input id="file" type="file" accept="image/jpeg,image/png,image/webp" required></p>
<p class="row"><span><label for="w">चौड़ाई (पिक्सेल)</label><input id="w" type="number" min="20" max="4000" value="200"></span><span><label for="h">ऊँचाई (पिक्सेल)</label><input id="h" type="number" min="20" max="4000" value="230"></span><span><label for="kb">ज़्यादा से ज़्यादा KB</label><input id="kb" type="number" min="3" max="5000" value="50"></span></p>
<p class="note">ऊपर के नंबर सिर्फ शुरुआत के लिए हैं। अपने फॉर्म के नोटिस में लिखा साइज़ डालें।</p><p><button class="btn">छोटा करें</button></p></form>
<p id="out" class="lead" role="status"></p><p><img id="prev" alt="बदली हुई फोटो" hidden></p><p><a id="dl" class="btn" download="photo.jpg" hidden>डाउनलोड करें</a></p>`) });
}

export function notFoundPage(ctx) {
  return layout(ctx, { title: 'पेज नहीं मिला', desc: 'यह पेज मौजूद नहीं है।', path: '/404.html', noindex: true, ads: false,
    body: inner('यह पेज नहीं मिला', 'पता गलत हो सकता है या सूचना हटाई जा चुकी है।', [], html`<section class="links2"><ul><li><a href="/">होम पेज पर जाएँ</a></li><li><a href="/sabhi-bharti/">सभी खुली भर्तियाँ देखें</a></li><li><a href="/search/">नाम से खोजें</a></li></ul></section>`) });
}
