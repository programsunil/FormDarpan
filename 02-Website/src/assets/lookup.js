// Shared by the list, search, finder and "my list" pages: finds words and draws rows. Nothing leaves the phone.
const Lookup = (() => {
  'use strict';
  // Date in India, asked anew each time: a page can stay open past midnight. Never before the day the page was made: then the clock of the phone is behind.
  const made = document.querySelector?.('.foot time')?.getAttribute('datetime') || '', now = () => { const d = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10); return d < made ? made : d; };
  const make = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  /** The pieces of a text: an address of a website stands apart, because it keeps its small letters. */
  const parts = (t) => String(t).split(/(\S*[a-z0-9]\.(?:in|com|org|net|edu)\b\S*)/).map((x, i) => (i % 2 ? make('span', 'lc', x) : x));
  const num = (n) => Number(n).toLocaleString('en-IN');
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = (s) => Number(s.slice(8)) + ' ' + MON[Number(s.slice(5, 7)) - 1];
  const left = (d) => Math.round((Date.parse(d) - Date.parse(now())) / 864e5);
  const STATE = { 'all-india': 'All India', bihar: 'Bihar', 'uttar-pradesh': 'Uttar Pradesh', jharkhand: 'Jharkhand', 'madhya-pradesh': 'Madhya Pradesh', rajasthan: 'Rajasthan', delhi: 'Delhi', haryana: 'Haryana', uttarakhand: 'Uttarakhand', chhattisgarh: 'Chhattisgarh', 'west-bengal': 'West Bengal', punjab: 'Punjab', 'himachal-pradesh': 'Himachal Pradesh', gujarat: 'Gujarat', maharashtra: 'Maharashtra', odisha: 'Odisha', assam: 'Assam', 'andhra-pradesh': 'Andhra Pradesh', telangana: 'Telangana', karnataka: 'Karnataka', kerala: 'Kerala', 'tamil-nadu': 'Tamil Nadu', goa: 'Goa', 'jammu-kashmir': 'Jammu Kashmir', ladakh: 'Ladakh', chandigarh: 'Chandigarh', puducherry: 'Puducherry', sikkim: 'Sikkim', tripura: 'Tripura', manipur: 'Manipur', meghalaya: 'Meghalaya', mizoram: 'Mizoram', nagaland: 'Nagaland', 'arunachal-pradesh': 'Arunachal Pradesh', 'andaman-nicobar': 'Andaman Nicobar', 'dadra-daman-diu': 'Dadra Daman Diu', lakshadweep: 'Lakshadweep' };
  const QUAL = { any: 'See the notice', none: 'No schooling needed', '4th': '4th', '8th': '8th', '10th': '10th', iti: 'ITI', '12th': '12th', diploma: 'Diploma', graduate: 'Graduate', btech: 'B.Tech', bed: 'B.Ed', medical: 'Medical', law: 'LLB', pg: 'PG', phd: 'Ph.D.' };
  const KIND = { regular: '', contract: 'Contract', apprentice: 'Apprentice', walkin: 'Walk-in', exam: 'Exam form', admission: 'Admission' };
  // How far each pass reaches, as in canApply() of taxonomy.mjs.
  const RANK = { '4th': 0.5, '8th': 1, '10th': 2, '12th': 3, graduate: 4, pg: 5, phd: 6 }, HAS = { ...RANK, iti: 2, diploma: 2, medical: 3, btech: 4, bed: 4, law: 4 };
  const canApply = (mine, asked) => asked.some((q) => q === 'none' || q === mine || (RANK[q] > 0 && RANK[q] <= (HAS[mine] || 0)));

  // One word and the ways people spell it.
  const tidy = (s) => String(s).toLowerCase().normalize('NFC').replace(/[\u200b-\u200d]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim();
  // Two words that mean one thing are joined before anything else happens, in the search and in the text alike.
  const PHRASE = [['cutoff', 'cut off'], ['log in', 'login'], ['homepage', 'home page'], ['india post', 'post office'], ['department of posts', 'post office'], ['dak vibhag', 'post office'], ['gramin dak sevak', 'gds'], ['home guard', 'homeguard'], ['safai karmi', 'sweeper'], ['safai karmchari', 'sweeper'], ['safai karamchari', 'sweeper'], ['b tech', 'btech'], ['b ed', 'bed'], ['hall ticket', 'admit card'], ['nagar nigam', 'municipal'], ['nagar palika', 'municipal'], ['nagar parishad', 'municipal'], ['nagar panchayat', 'municipal'], ['walk in', 'walkin'], ['sub inspector', 'si'], ['merit list', 'merit']];
  // The short name goes with the long one on a page, never into what somebody typed: there it would be one more word that has to be found.
  const CCE = / combined (?:(?:preliminary|mains|main) )?competitive (?:(?:preliminary|mains|main) )?exam(?:ination)?(?= )/g;
  /** `typed`: the words of a reader. "1 ST" on a page is one post for ST. */
  const plain = (s, typed = false) => { let t = (' ' + tidy(s) + ' ').replace(/ (\d{1,3}) (nd|rd|th)(?= )/g, ' $1$2'); t = typed ? t.replace(/ ((?:\d*[02-9])?1) st(?= )/g, ' $1st') : t.replace(CCE, '$& cce');
    for (const [a, b] of PHRASE) t = t.replaceAll(' ' + a + ' ', ' ' + b + ' '); return t.replace(/ (1[3-9]|[2-9]\d|\d{3,})(?:st|nd|rd|th)(?= )/g, ' $1').trim(); }; // 72nd is 72; 8th, 10th and 12th mean a class
  const SAME = 'apply application|teacher shikshak adhyapak|constable sipahi|anganwadi aanganwadi aanganbadi anganbadi|graduate graduation|agriculture krishi|stenographer steno|worker sevika|10th matric|12th inter intermediate|peon chaprasi attendant|helper sahayika|clerk lipik|driver chalak|sweeper safai|doctor chikitsak|court adalat|railway rail|nurse nursing|exam examination pariksha|admission pravesh|scholarship chhatravritti|interview sakshatkar'.split('|').map((l) => l.split(' ').map(plain));
  const SKIP = /^(pass|naukri|bharti|vacanc(?:y|ies)|recru[a-z]*|forms?|jobs?|posts|sarkari|govt|government|in|of|for|the|and|latest|20\d\d)$/;
  const known = (w) => SAME.find((s) => s.includes(w)), one = (w) => (/^[a-z]{4,}s$/.test(w) && !/(?:ss|us|is|ics)$/.test(w) ? w.replace(/ies$/, 'y').replace(/s$/, '') : ''); // "nurses" finds what "nurse" finds
  /** What was typed, as a list of words; each word is a list of spellings that all count. */
  const words = (q) => plain(q, true).split(' ').filter((w) => w && !SKIP.test(w)).map((w) => known(w) || known(one(w)) || (one(w) ? [w, one(w)] : [w]));
  // Names are spelled in many ways in English letters: brought down to their consonants, muzaffarpur meets Muzzafarpur.
  const LAT = [[/ksh|x/g, 'ks'], [/chh?/g, 'c'], [/sh/g, 's'], [/ph/g, 'f'], [/([kgjtdb])h/g, '$1'], [/w/g, 'v'], [/z/g, 'j'], [/q/g, 'k'], [/[aeiou]/g, ''], [/m(?=[kgcjtdnbpf])/g, 'n'], [/(.)\1+/g, '$1']];
  const bones = (w) => LAT.reduce((t, [a, b]) => t.replace(a, b), w);
  /** Only asked when the plain search finds nothing. */
  const loose = (q) => words(q).map((w) => (!SAME.includes(w) && /^(?=.*[aeiou])[a-z]{4,}$/.test(w[0]) && bones(w[0]).length > 1 ? { bones: bones(w[0]), or: w[1] } : w)); // "cooks" is Cook: a word with a second spelling counts by either
  const ALSO = { 'uttar-pradesh': 'up', 'madhya-pradesh': 'mp', 'himachal-pradesh': 'hp', 'andhra-pradesh': 'ap', 'tamil-nadu': 'tn', 'west-bengal': 'wb', 'jammu-kashmir': 'jk', uttarakhand: 'uk', delhi: 'ncr' };
  const WHOLE = new Set(['inter', 'tre', 'cce', 'aedo', 'bssc', 'chsl', 'cgl', 'mts', 'cpo']);
  const hits = (text, want) => want.every((w) => (w.bones ? text.split(' ').some((x) => (x.length > 3 && bones(x) === w.bones) || (w.or && x.startsWith(w.or))) : w.some((x) => (x.length < 3 || WHOLE.has(x) ? (' ' + text + ' ').includes(' ' + x + ' ') : (' ' + text).includes(' ' + x))))); // short words whole, longer ones from the beginning of a word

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


  const read = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(25000) }); if (!r.ok) throw new Error(url); return r.json(); };
  /** Says why a list did not come and offers to try once more, without losing what was typed or chosen. */
  const failed = (el, again) => {
    const b = make('button', 'mini', 'Try again'); b.type = 'button'; b.addEventListener('click', () => { el.textContent = 'Getting the list again...'; again(); });
    el.classList.add('bad'); el.textContent = navigator.onLine ? 'The list did not come; the internet is slow or stopped.' : 'There is no internet, so the list did not come.'; el.append(' ', b);
  };
  /** The words of a row are worked out when they are first asked for: choosing a state needs none of them. */
  const ready = (v) => {
    const later = (k, f) => Object.defineProperty(v, k, { configurable: true, get() { const x = plain(f()); Object.defineProperty(v, k, { value: x }); return x; } });
    later('text', () => [v.t, v.o, STATE[v.s], v.s, ALSO[v.s], KIND[v.k], v.q.map((q) => QUAL[q]).join(' '), v.f, v.d, v.w, v.l === 'city' ? 'municipal' : ''].join(' ')); later('head', () => v.t + ' ' + v.o); later('names', () => [v.t, v.o, v.f, STATE[v.s]].join(' ')); return v;
  };
  /** Works the words out little by little, with a pause for the finger in between, before anybody has finished typing. */
  const warm = async (l) => { for (let i = 0; i < l.length; i += 60) { for (const v of l.slice(i, i + 60)) void v.text; await new Promise((r) => { setTimeout(r); }); } };
  /** The file holds one column per field, which is lighter to send; here it becomes rows again. An empty place is ''. */
  const rowsOf = (c) => c.i.map((_, n) => { const v = {}; for (const k in c) if (c[k][n] !== '') v[k] = c[k][n]; return v; });
  /** After the usual last date a form goes on with the day of the late fee, where there is one. */
  const turn = (v) => { if (v.z && v.e < now()) { v.e = v.z; v.z = ''; v.j = 1; if (v.w === 'Last Date expected') v.w = ''; else if (v.w === 'Start date of the form and Last Date expected') v.w = 'Start date of the form expected'; } return v; };
  let all;
  /** Every open vacancy, without those whose last date is over by now. */
  const vacancies = (src) => (all ||= read(src).then((c) => rowsOf(c).map(ready)).catch((e) => { all = undefined; throw e; })).then((l) => l.filter((v) => !turn(v).e || v.e >= now())); // a failed download is forgotten, so that the next try is a real one
  const load = () => read('/search-index.json').then((l) => l.map((p) => { const was = p.j; turn(p); if (p.j && !was) p.l = p.zt; return p; }));

  const link = (href, text, out = true) => { const a = make('a', '', text); a.href = href; if (out) { a.target = '_blank'; a.rel = 'noopener'; } return a; };
  /** One vacancy, the same line as row() in parts.mjs. */
  function row(v) {
    const li = make('li'), n = v.e ? left(v.e) : 0, soon = v.b && v.b > now(); li.id = 'v-' + v.i; Object.assign(li.dataset, { n: v.n, b: v.b || '', a: v.d || '', s: STATE[v.s], c: v.c || '' }); if (v.h) li.dataset.h = 1; if (v.y) li.dataset.y = v.y;
    const cell = make('p', 'd ' + (!v.e ? 'far open' : (n <= 7 ? 'hot' : n <= 21 ? 'warm' : 'far') + (n < 2 ? ' now' : '')), make('b', '', !v.e ? (soon ? 'Soon' : 'Open') : n < 1 ? 'Today' : String(n)), make('i', '', !v.e ? 'Date in notice' : n < 1 ? 'last day' : n === 1 ? 'day left' : 'days left'));
    if (v.e) { cell.dataset.end = v.e; if (v.z) { cell.dataset.late = v.z; cell.dataset.then = day(v.z); if (v.r) cell.dataset.guess = ''; } const t = make('time', '', day(v.e)); t.dateTime = v.e; cell.append(t); }
    const who = make('p', 'o'); who.append(make('b', '', STATE[v.s])); if (KIND[v.k]) who.append(make('b', 'k', KIND[v.k])); if (v.j) who.append(make('b', 'k late', 'With late fee' + (v.r ? ' (expected)' : ''))); if (v.v) who.append(make('b', 'k rule', 'State condition')); if (/\bdate (?:was |has been |has |is )?(?:now )?(?:extended|moved)\b/i.test((v.w || ''))) who.append(make('b', 'k moved', 'Last Date extended')); const since = document.querySelector('body')?.dataset.since; if (since && v.y >= since) who.append(make('b', 'k new', 'New')); who.append(' ', make('span', '', v.o));
    const text = make('div', 't', make('h3', '', link(v.g || v.u || v.a, v.t, !v.g))); text.append(who); const name = text.firstChild.firstChild; if (!v.g) name.setAttribute('aria-haspopup', 'dialog'); if (v.w) text.append(make('p', 'n', ...parts(v.w)));
    const many = make('b'); v.n ? many.append(num(v.n) + ' ', make('i', '', v.n === 1 ? 'Post' : 'Posts')) : many.append(make('i', '', 'Posts in notice'));
    const qs = Object.keys(QUAL).filter((q) => v.q.includes(q) && (q !== 'any' || v.q.length === 1)), acts = make('p', 'l'); if (v.u) acts.append(link(v.u, 'Notice'));
    acts.append(v.a && !soon ? link(v.a, v.m === 'offline' ? 'Form' : 'Apply') : make('span', '', soon ? 'Form from ' + day(v.b) : v.m === 'walkin' || v.k === 'walkin' ? 'Direct Interview' : v.m === 'offline' ? 'Offline' : 'Online'));
    li.append(cell, text, make('p', 'f', many, make('span', '', QUAL[qs[0]] + (qs[1] ? ' / ' + QUAL[qs[1]] : '') + (qs.length > 2 ? ' +' + (qs.length - 2) : ''))), acts);
    return li;
  }
  /** One of our posts, as a line of news. */
  function item(p) {
    const a = link('/' + encodeURIComponent(p.s) + '/', '', false), note = p.x ? 'Cancelled' : p.b && p.b > now() ? 'Form from ' + day(p.b) + (p.bt ? ' (expected)' : '') : p.e ? (p.e < now() ? 'Form closed' : (p.j ? 'With late fee ' : 'Last Date ') + day(p.e) + (p.l ? ' (expected)' : '')) : '';
    const b = make('b', '', p.t); a.append(b); a.append(make('span', '', p.o2 || '')); const li = make('li', '', a); if (note) li.append(make('p', '', note)); return li;
  }
  return { get today() { return now(); }, make, num, day, left, STATE, QUAL, canApply, plain, words, loose, hits, guess, warm, vacancies, load, failed, row, item };
})();
