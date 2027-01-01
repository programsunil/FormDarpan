// Shared by the list, search, finder and "my list" pages: finds words and draws rows. Nothing leaves the phone.
const Lookup = (() => {
  'use strict';
  // Date in India, asked anew each time: a page can stay open past midnight. Never before the day the page was made: then the clock of the phone is behind.
  const made = document.querySelector?.('.foot time')?.getAttribute('datetime') || '', now = () => { const d = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10); return d < made ? made : d; };
  const make = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  const num = (n) => Number(n).toLocaleString('en-IN');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = (s) => Number(s.slice(8)) + ' ' + MON[Number(s.slice(5, 7)) - 1];
  const left = (d) => Math.round((Date.parse(d) - Date.parse(now())) / 864e5);
  const STATE = { 'all-india': 'पूरा भारत', bihar: 'बिहार', 'uttar-pradesh': 'उत्तर प्रदेश', jharkhand: 'झारखंड', 'madhya-pradesh': 'मध्य प्रदेश', rajasthan: 'राजस्थान', delhi: 'दिल्ली', haryana: 'हरियाणा', uttarakhand: 'उत्तराखंड', chhattisgarh: 'छत्तीसगढ़', 'west-bengal': 'पश्चिम बंगाल', punjab: 'पंजाब', 'himachal-pradesh': 'हिमाचल प्रदेश', gujarat: 'गुजरात', maharashtra: 'महाराष्ट्र', odisha: 'ओडिशा', assam: 'असम', 'andhra-pradesh': 'आंध्र प्रदेश', telangana: 'तेलंगाना', karnataka: 'कर्नाटक', kerala: 'केरल', 'tamil-nadu': 'तमिलनाडु', goa: 'गोवा', 'jammu-kashmir': 'जम्मू-कश्मीर', ladakh: 'लद्दाख', chandigarh: 'चंडीगढ़', puducherry: 'पुदुचेरी', sikkim: 'सिक्किम', tripura: 'त्रिपुरा', manipur: 'मणिपुर', meghalaya: 'मेघालय', mizoram: 'मिजोरम', nagaland: 'नागालैंड', 'arunachal-pradesh': 'अरुणाचल प्रदेश', 'andaman-nicobar': 'अंडमान-निकोबार', 'dadra-daman-diu': 'दादरा-नगर हवेली और दमन-दीव', lakshadweep: 'लक्षद्वीप' };
  const en = (s) => s.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' '), both = (s) => en(s) + ' ' + STATE[s]; // "Uttar Pradesh उत्तर प्रदेश", as stateText() in parts.mjs
  const QUAL = { any: 'Qualification Notice में', none: 'पढ़ाई की शर्त नहीं (No schooling needed)', '4th': '4th', '8th': '8th', '10th': '10th', iti: 'ITI', '12th': '12th', diploma: 'Diploma', graduate: 'Graduate', btech: 'B.Tech', bed: 'B.Ed', medical: 'Medical', law: 'LLB', pg: 'PG', phd: 'Ph.D.' };
  const KIND = { regular: '', contract: 'Contract', apprentice: 'Apprentice', walkin: 'Walk-in', exam: 'Exam का Form', admission: 'Admission' };
  // How far each pass reaches, as in canApply() of taxonomy.mjs.
  const RANK = { '4th': 0.5, '8th': 1, '10th': 2, '12th': 3, graduate: 4, pg: 5, phd: 6 }, HAS = { ...RANK, iti: 2, diploma: 2, medical: 3, btech: 4, bed: 4, law: 4 };
  const canApply = (mine, asked) => asked.some((q) => q === 'none' || q === mine || (RANK[q] > 0 && RANK[q] <= (HAS[mine] || 0)));

  // The same word in Hindi and English, and the ways people spell it.
  const tidy = (s) => String(s).toLowerCase().normalize('NFC').replace(/[\u200b-\u200d]/g, '').replace(/\u093c/g, '').replace(/\u0901/g, '\u0902').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  // Two words that mean one thing are joined before anything else happens, in the search and in the text alike.
  const PHRASE = [['प्रवेश पत्र', 'एडमिट कार्ड'], ['admit card', 'एडमिट कार्ड'], ['आखिरी तारीख', 'last date'], ['अंतिम तिथि', 'last date'], ['अंतिम तारीख', 'last date'], ['आखिरी तिथि', 'last date'], ['कट ऑफ', 'cut off'], ['कटऑफ', 'cut off'], ['cutoff', 'cut off'], ['होम पेज', 'home page'], ['होमपेज', 'home page'], ['मेरिट सूची', 'merit list'], ['मेरिट लिस्ट', 'merit list'], ['मॉडल पेपर', 'model paper'], ['प्रश्न पत्र', 'question paper'], ['लॉग इन', 'login'], ['उत्तर कुंजी', 'आंसरकी'], ['answer key', 'आंसरकी'], ['आंसर की', 'आंसरकी'], ['डाक से', ''], ['पोस्ट ऑफिस', 'डाकघर'], ['post office', 'डाकघर'], ['india post', 'डाकघर'], ['department of posts', 'डाकघर'], ['भारतीय डाक', 'डाकघर'], ['डाक विभाग', 'डाकघर'], ['डाक सेवक', 'डाकघर सेवक'], ['सफाई कर्मचारी', 'सफाईकर्मी'], ['सफाई कर्मी', 'सफाईकर्मी'], ['होम गार्ड', 'होमगार्ड'], ['b tech', 'btech'], ['safai karmi', 'सफाईकर्मी'], ['safai karmchari', 'सफाईकर्मी'], ['बी टेक', 'btech'], ['b ed', 'bed'], ['hall ticket', 'एडमिट कार्ड'], ['हॉल टिकट', 'एडमिट कार्ड'], ['home guard', 'होमगार्ड'], ['नगर निगम', 'नगरनिगम'], ['नगर पालिका', 'नगरपालिका'], ['नगर परिषद', 'नगरपरिषद'], ['नगर पंचायत', 'नगरपंचायत'], ['nagar nigam', 'नगरनिगम'], ['municipal corporation', 'नगरनिगम'], ['वॉक इन', 'walk in']].map((p) => p.map(tidy));
  // The short name goes with the long one on a page, never into what somebody typed: there it would be one more word that has to be found.
  const CCE = / (?:संयुक्त (?:प्रारंभिक )?प्रतियोगिता परीक्षा|combined competitive exam(?:ination)?)(?= )/g;
  /** `typed`: the words of a reader. "12 वीं" is 12वीं. A single letter behind it makes a name (वी.ओ.सी.), and "1 ST" on a page is one post for ST. */
  const plain = (s, typed = false) => { let t = (' ' + tidy(s) + ' ').replace(/ (\d{1,3}) (nd|rd|th|वीं|वें|वां|(?:वी|वे|वा)(?! \S ))(?= )/g, ' $1$2'); t = typed ? t.replace(/ ((?:\d*[02-9])?1) st(?= )/g, ' $1st') : t.replace(CCE, '$& cce');
    for (const [a, b] of PHRASE) t = t.replaceAll(' ' + a + ' ', ' ' + b + ' '); return t.replace(/ (1[3-9]|[2-9]\d|\d{3,})(?:st|nd|rd|th|वीं|वें|वां|वी|वे|वा)(?= )/g, ' $1').trim(); }; // 72वीं and 72nd are 72; 8th, 10th and 12th mean a class
  const SAME = 'registration रजिस्ट्रेशन|page पेज|google गूगल|signature हस्ताक्षर|upload अपलोड|download डाउनलोड|login लॉगिन|fee फीस शुल्क|interview इंटरव्यू साक्षात्कार|online ऑनलाइन|offline ऑफलाइन|website वेबसाइट|certificate सर्टिफिकेट प्रमाणपत्र|trade ट्रेड|paper पेपर|apply application आवेदन|board बोर्ड|bssc बीएसएससी|gd जीडी|cgl सीजीएल|chsl सीएचएसएल|mts एमटीएस|cpo सीपीओ|je जेई|tre टीआरई|aedo एईडीओ|cce सीसीई|link लिंक|merit मेरिट|photo फोटो|print प्रिंट|police पुलिस|teacher शिक्षक टीचर अध्यापक शिक्षिका shikshak adhyapak|constable सिपाही कांस्टेबल आरक्षी sipahi|si दरोगा दारोगा|clerk क्लर्क लिपिक|bank बैंक|railway रेलवे रेल|apprentice अप्रेंटिस अपरेंटिस प्रशिक्षु|nurse नर्स नर्सिंग|engineer इंजीनियर अभियंता|driver ड्राइवर चालक|army सेना आर्मी|court कोर्ट न्यायालय अदालत|doctor डॉक्टर चिकित्सक|professor प्रोफेसर प्राध्यापक|officer अधिकारी पदाधिकारी|anganwadi आंगनबाडी आंगनवाडी aanganwadi aanganbadi anganbadi|panchayat पंचायत|computer कंप्यूटर कम्प्यूटर|graduate ग्रेजुएट स्नातक graduation ग्रेजुएशन|agriculture कृषि krishi|supervisor सुपरवाइजर पर्यवेक्षक|accountant लेखाकार लेखापाल अकाउंटेंट|stenographer steno स्टेनो स्टेनोग्राफर आशुलिपिक|health स्वास्थ्य|forest वन|kotwal कोतवाल|municipal नगरनिगम नगरपालिका नगरपरिषद नगरपंचायत महानगरपालिका|ssc एसएससी|bpsc बीपीएससी|upsc यूपीएससी|rrb आरआरबी|nhm एनएचएम|ibps आईबीपीएस|worker कार्यकर्ता कार्यकत्री सेविका sevika|helper सहायिका|peon चपरासी परिचारी भृत्य अनुसेवक|sweeper सफाईकर्मी सफाई स्वीपर|guard गार्ड रक्षक|result रिजल्ट परिणाम|admit एडमिट प्रवेशपत्र|answer आंसर आंसरकी|syllabus सिलेबस पाठ्यक्रम|scholarship स्कॉलरशिप छात्रवृत्ति|admission एडमिशन प्रवेश|yojana योजना|bihar बिहार|up यूपी|jharkhand झारखंड|lekhpal लेखपाल|post डाक|card कार्ड|contract संविदा|walk वॉक|diploma डिप्लोमा|medical मेडिकल|exam परीक्षा|notice नोटिस|qualification योग्यता|4th चौथी|8th 8वीं आठवीं|10th 10वीं दसवीं matric मैट्रिक|12th 12वीं बारहवीं inter इंटर intermediate इंटरमीडिएट'.split('|').map((l) => l.split(' ').map(plain));
  const SKIP = /^(भर्ती|भर्तियां|फॉर्म|नौकरी|नौकरियां|पास|pass|naukri|वैकेंसी|वेकेंसी|सरकारी|की|के|का|में|bharti|vacanc(?:y|ies)|recru[a-z]*|forms?|jobs?|posts|sarkari|govt|government|in|of|for|the|and|latest|20\d\d)$/;
  const known = (w) => SAME.find((s) => s.includes(w)), one = (w) => (/^[a-z]{4,}s$/.test(w) && !/(?:ss|us|is|ics)$/.test(w) ? w.replace(/ies$/, 'y').replace(/s$/, '') : ''); // "nurses" finds what "nurse" finds
  /** What was typed, as a list of words; each word is a list of spellings that all count. */
  const words = (q) => plain(q, true).split(' ').filter((w) => w && !SKIP.test(w)).map((w) => known(w) || known(one(w)) || (one(w) ? [w, one(w)] : [w]));
  // Hindi typed in English letters: both are brought down to their consonants, so that sipahi meets सिपाही and muzaffarpur meets मुजफ्फरपुर.
  const LAT = [[/ksh|x/g, 'ks'], [/chh?/g, 'c'], [/sh/g, 's'], [/ph/g, 'f'], [/([kgjtdb])h/g, '$1'], [/w/g, 'v'], [/z/g, 'j'], [/q/g, 'k'], [/[aeiou]/g, ''], [/m(?=[kgcjtdnbpf])/g, 'n'], [/(.)\1+/g, '$1']], DEV = Object.fromEntries(['क ख k', 'ग घ g', 'च छ c', 'ज झ j', 'ट ठ त थ t', 'ड ढ द ध d', 'ण न ङ ञ ं n', 'प p', 'फ f', 'ब भ b', 'म m', 'य y', 'र ऋ ृ r', 'ल l', 'व v', 'श ष स s', 'ह h'].flatMap((l) => { const w = l.split(' '); return w.slice(0, -1).map((c) => [c, w.at(-1)]); }));
  const bones = (w) => (/[a-z]/.test(w) ? LAT.reduce((s, [a, b]) => s.replace(a, b), w) : [...w].map((c) => DEV[c] ?? '').join('').replace(/m(?=[kgcjtdnbpf])/g, 'n').replace(/(.)\1+/g, '$1'));
  /** Only asked when the plain search finds nothing. */
  const loose = (q) => words(q).map((w) => (!SAME.includes(w) && /^(?=.*[aeiou])[a-z]{4,}$/.test(w[0]) && bones(w[0]).length > 1 ? { bones: bones(w[0]), or: w[1] } : w)); // "vikas" is विकास, "cooks" is Cook: a word with a second spelling counts by either
  const ALSO = { 'uttar-pradesh': 'up यूपी', 'madhya-pradesh': 'mp एमपी', 'himachal-pradesh': 'hp हिमाचल', 'andhra-pradesh': 'ap', 'tamil-nadu': 'tn', 'west-bengal': 'wb बंगाल', 'jammu-kashmir': 'jk', uttarakhand: 'uk', delhi: 'ncr' };
  const WHOLE = new Set(['inter', 'इंटर', 'tre', 'cce', 'aedo', 'bssc', 'chsl', 'cgl', 'mts', 'cpo']);
  const hits = (text, want) => want.every((w) => (w.bones ? text.split(' ').some((x) => (/[\u0900-\u097f]/.test(x) ? bones(x) === w.bones : w.or && x.startsWith(w.or))) : w.some((x) => (x.length < 3 || WHOLE.has(x) ? (' ' + text + ' ').includes(' ' + x + ' ') : (' ' + text).includes(' ' + x))))); // short words whole, longer ones from the beginning of a word

  /** Is `b` the word `a` with one slip: a letter wrong, missing, too many, or two changed places? */
  const slip = (a, b) => {
    if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++;
    if (a.length > b.length) return a.slice(i + 1) === b.slice(i); if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
    return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  };
  /** Nothing was found: the same search with each unknown word replaced by a known one that is one slip away, or ''. */
  const guess = (q, texts) => {
    const seen = new Map(); for (const t of texts) for (const w of t.split(' ')) if (w.length > 3) seen.set(w, (seen.get(w) || 0) + 1); for (const s of SAME) if (s.some((w) => seen.has(w))) for (const w of s) if (!seen.has(w) && w.length > 3) seen.set(w, 1);
    let changed = false; const out = plain(q, true).split(' ').map((w) => { if (w.length < 4 || SKIP.test(w) || SAME.some((s) => s.includes(w)) || [...seen.keys()].some((x) => x.startsWith(w))) return w; const best = [...seen.keys()].filter((x) => slip(w, x)).sort((a, b) => seen.get(b) - seen.get(a))[0]; if (best) changed = true; return best || w; }).join(' ');
    return changed && texts.some((t) => hits(t, words(out))) ? out : '';
  };

  /** A message in Hindi and below it the same in English. */
  const tell = (el, hi, eng) => { const n = make('i', '', eng); n.lang = 'en'; el.replaceChildren(hi, ' ', n); };
  const read = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(url); return r.json(); };
  /** Says why a list did not come and offers to try once more, without losing what was typed or chosen. */
  const failed = (el, again) => {
    const b = make('button', 'mini', 'फिर कोशिश करें, Try again'); b.type = 'button'; b.addEventListener('click', () => { el.textContent = 'List फिर से मँगा रहे हैं…'; again(); });
    el.classList.add('bad'); tell(el, navigator.onLine ? 'List नहीं आई, इंटरनेट धीमा या रुका हुआ है।' : 'इंटरनेट बंद है, इसलिए List नहीं आई।', navigator.onLine ? 'The list did not load, the internet is slow or interrupted.' : 'The internet is off, so the list did not load.'); el.append(' ', b);
  };
  /** The words of a row are worked out when they are first asked for: choosing a state needs none of them. */
  const ready = (v) => {
    const later = (k, f) => Object.defineProperty(v, k, { configurable: true, get() { const x = plain(f()); Object.defineProperty(v, k, { value: x }); return x; } });
    later('text', () => [v.t, v.o, STATE[v.s], v.s, ALSO[v.s], KIND[v.k], v.q.map((q) => QUAL[q]).join(' '), v.x, v.f, v.d, v.w, v.l === 'city' ? 'नगर निगम' : ''].join(' ')); later('head', () => v.t + ' ' + v.x); later('names', () => [v.t, v.o, v.x, v.f, STATE[v.s]].join(' ')); return v;
  };
  /** Works the words out little by little, with a pause for the finger in between, before anybody has finished typing. */
  const warm = async (l) => { for (let i = 0; i < l.length; i += 60) { for (const v of l.slice(i, i + 60)) void v.text; await new Promise((r) => { setTimeout(r); }); } };
  /** The file holds one column per field, which is lighter to send; here it becomes rows again. An empty place is ''. */
  const rowsOf = (c) => c.i.map((_, n) => { const v = {}; for (const k in c) if (c[k][n] !== '') v[k] = c[k][n]; return v; });
  /** After the usual last date a form goes on with the day of the late fee, where there is one. */
  const turn = (v) => { if (v.z && v.e < now()) { v.e = v.z; v.z = ''; v.j = 1; if (v.w === 'Last Date संभावित') v.w = ''; else if (v.w === 'Form शुरू होने की तारीख और Last Date संभावित') v.w = 'Form शुरू होने की तारीख संभावित'; } return v; };
  let all;
  /** Every open vacancy, without those whose last date is over by now. */
  const vacancies = (src) => (all ||= read(src).then((c) => rowsOf(c).map(ready)).catch((e) => { all = undefined; throw e; })).then((l) => l.filter((v) => !turn(v).e || v.e >= now())); // a failed download is forgotten, so that the next try is a real one
  const load = () => read('/search-index.json').then((l) => l.map((p) => { const was = p.j; turn(p); if (p.j && !was) p.l = p.zt; return p; }));

  const link = (href, text, out = true) => { const a = make('a', '', text); a.href = href; if (out) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  /** One vacancy, the same line as row() in parts.mjs. */
  function row(v) {
    const li = make('li'), n = v.e ? left(v.e) : 0, soon = v.b && v.b > now(); li.id = 'v-' + v.i; Object.assign(li.dataset, { n: v.n, b: v.b || '', a: v.d || '', s: both(v.s), c: v.c || '' }); if (v.h) li.dataset.h = 1; if (v.y) li.dataset.y = v.y; const [body, hi] = v.x.includes('|') ? v.x.split('|') : []; if (body) li.dataset.o = body;
    const cell = make('p', 'd ' + (!v.e ? 'far open' : (n <= 7 ? 'hot' : n <= 21 ? 'warm' : 'far') + (n < 2 ? ' now' : '')), make('b', '', !v.e ? (soon ? 'Soon' : 'Open') : n < 1 ? 'आज' : n === 1 ? 'कल' : String(n)), make('i', '', !v.e ? 'Date Notice में' : n < 2 ? 'तक ही Last Day' : 'दिन days'));
    if (v.e) { cell.dataset.end = v.e; if (v.z) { cell.dataset.late = v.z; cell.dataset.then = day(v.z); if (v.r) cell.dataset.guess = ''; } const t = make('time', '', day(v.e)); t.dateTime = v.e; cell.append(t); }
    const who = make('p', 'o'); who.append(make('b', '', (v.s !== 'all-india' && v.o.startsWith(STATE[v.s])) || hi?.includes(STATE[v.s]) ? en(v.s) : both(v.s))); if (KIND[v.k]) who.append(make('b', 'k', KIND[v.k])); if (v.j) who.append(make('b', 'k late', 'Late Fee के साथ' + (v.r ? ' (संभावित)' : ''))); if (v.v) who.append(make('b', 'k rule', 'राज्य की शर्त')); if (/(?:Last Date|तारीख)[^।;,]{0,40}\u092c\u0922\u093c(?:कर|[\u093e\u0940])/.test((v.w || '').normalize('NFC'))) who.append(make('b', 'k moved', 'Last Date बढ़ी')); const since = document.querySelector('body')?.dataset.since; if (since && v.y >= since) who.append(make('b', 'k new', 'New')); who.append(' ', make('span', '', v.o));
    const text = make('div', 't', make('h3', '', link(v.g || v.u || v.a, v.t, !v.g))); if (hi) text.append(make('p', v.t.length > 28 ? 'hi' : 'hi two', hi)); text.append(who); const name = text.firstChild.firstChild; if (!v.g) name.setAttribute('aria-haspopup', 'dialog'); if (/[a-z]{3}/i.test(v.t) && !/[\u0900-\u097f]/.test(v.t)) name.lang = 'en'; if (v.w) text.append(make('p', 'n', v.w));
    const many = make('b'); v.n ? many.append(num(v.n) + ' ', make('i', '', v.n === 1 ? 'Post' : 'Posts')) : many.append(make('i', '', 'Posts Notice में'));
    const qs = Object.keys(QUAL).filter((q) => v.q.includes(q) && (q !== 'any' || v.q.length === 1)), acts = make('p', 'l'); if (v.u) acts.append(link(v.u, 'Notice'));
    acts.append(v.a && !soon ? link(v.a, v.m === 'offline' ? 'Form' : 'Apply') : make('span', '', soon ? 'Form ' + day(v.b) + ' से' : v.m === 'walkin' || v.k === 'walkin' ? 'Direct Interview' : v.m === 'offline' ? 'Offline' : 'Online'));
    li.append(cell, text, make('p', 'f', many, make('span', '', QUAL[qs[0]] + (qs[1] ? ' / ' + QUAL[qs[1]] : '') + (qs.length > 2 ? ' +' + (qs.length - 2) : ''))), acts);
    return li;
  }
  /** One of our posts, as a line of news. */
  function item(p) {
    const a = link('/' + encodeURIComponent(p.s) + '/', '', false), note = p.x ? 'भर्ती रद्द' : p.b && p.b > now() ? 'Form ' + day(p.b) + (p.bt ? ' (संभावित)' : '') + ' से' : p.e ? (p.e < now() ? 'Form बंद' : (p.j ? 'Late Fee के साथ ' : 'Last Date ') + day(p.e) + (p.l ? ' (संभावित)' : '')) : '';
    const b = make('b', '', p.t); if (!/[\u0900-\u097f]/.test(p.t)) b.lang = 'en'; a.append(b); if (p.n) { const n = make('span', '', p.n); n.lang = 'en'; a.append(n); } a.append(make('span', '', p.o2 || '')); const li = make('li', '', a); if (note) li.append(make('p', '', note)); return li;
  }
  return { get today() { return now(); }, make, tell, num, day, left, STATE, both, QUAL, canApply, plain, words, loose, hits, guess, warm, vacancies, load, failed, row, item };
})();
