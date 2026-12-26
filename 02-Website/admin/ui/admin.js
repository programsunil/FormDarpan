'use strict';
const app = document.getElementById('app'); let csrf = '', S = null, dirty = false, current = null, stash = null;
const h = (tag, props = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k in e && k !== 'list') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false)); return e;
};
let tt; const toast = (m, bad) => { const t = document.getElementById('toast'); t.textContent = m; t.className = 'on' + (bad ? ' bad' : ''); clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, bad ? 9000 : 3500); };
async function call(name, body) {
  const r = await fetch('/api/' + name, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF': csrf }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ error: 'जवाब नहीं मिला' }));
  if (r.status === 401 && !['login', 'hello'].includes(name)) { if (dirty && current) stash = current(); dirty = false; gate('समय पूरा हो गया। फिर से लॉगिन करें।' + (stash ? ' आपका अधूरा काम सुरक्षित है, यह पेज बंद न करें।' : '')); }
  if (!r.ok) throw new Error(j.error || 'गड़बड़ी'); return j;
}
const act = (fn) => async (e) => { e?.preventDefault?.(); const b = e?.submitter || e?.currentTarget; if (b?.tagName === 'BUTTON') b.disabled = true; try { await fn(e); } catch (x) { toast(x.message, true); } finally { if (b?.tagName === 'BUTTON') b.disabled = false; } };
const field = (label, input, hint) => h('div', { className: 'f' }, h('label', {}, label, hint && h('span', { className: 'hint' }, hint), input));
const copy = async (t) => { await navigator.clipboard.writeText(t); toast('कॉपी हो गया'); };
addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });

/* ---------- login ---------- */
function gate(msg) {
  const pw = h('input', { type: 'password', autocomplete: 'current-password', required: true, autofocus: true }), code = h('input', { inputMode: 'numeric', autocomplete: 'one-time-code', required: true, maxLength: 20 });
  app.replaceChildren(h('div', { className: 'gate' }, h('form', { className: 'box', onsubmit: act(async () => { const r = await call('login', { password: pw.value, code: code.value }); csrf = r.csrf; if (r.recoveryLeft < 3) toast(`सिर्फ ${r.recoveryLeft} रिकवरी कोड बचे हैं`, true); await home(); }) },
    h('h1', {}, 'एडमिन लॉगिन'), h('p', {}, msg || 'यह पैनल सिर्फ इसी कंप्यूटर पर चलता है।'), field('पासवर्ड', pw), field('फोन वाला 6 अंकों का कोड', code, 'फोन खो गया हो तो यहाँ रिकवरी कोड डालें'), h('button', { className: 'main' }, 'लॉगिन करें'))));
}
function setup(msg) {
  const sc = h('input', { required: true, autocomplete: 'off' }), pw = h('input', { type: 'password', autocomplete: 'new-password', required: true, minLength: 12 }), pw2 = h('input', { type: 'password', autocomplete: 'new-password', required: true });
  app.replaceChildren(h('div', { className: 'gate' }, h('form', { className: 'box', onsubmit: act(async () => {
    if (pw.value !== pw2.value) throw new Error('दोनों पासवर्ड अलग हैं');
    const r = await call('setup-start', { code: sc.value, password: pw.value }); setup2(r);
  }) }, h('h1', {}, 'पहली बार का सेटअप'), h('p', msg ? { className: 'wrn' } : {}, msg || 'पहला कदम: अपना पासवर्ड बनाएँ।'), field('सेटअप कोड', sc, 'काली विंडो में SETUP CODE के आगे लिखा है'), field('नया पासवर्ड', pw, 'कम से कम 12 अक्षर। चार अलग शब्द जोड़ना सबसे आसान है।'), field('वही पासवर्ड दोबारा', pw2), h('button', { className: 'main' }, 'आगे बढ़ें'))));
}
function setup2(r) {
  const code = h('input', { inputMode: 'numeric', autocomplete: 'one-time-code', required: true, maxLength: 6 }), ok = h('input', { type: 'checkbox', required: true });
  const img = h('img', { className: 'qr', alt: 'QR कोड' }); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(r.qr);
  app.replaceChildren(h('div', { className: 'gate' }, h('form', { className: 'box', onsubmit: act(async () => {
    // After 30 minutes or too many wrong codes this page is dead; going back to the start is the only way on.
    const x = await call('setup-finish', { code: code.value }).catch((e) => { if (/फिर से शुरू/.test(e.message)) { setup('समय निकल गया या बहुत बार गलत कोड डला। फिर से शुरू करें: कागज़ पर लिखे रिकवरी कोड काट दें और मोबाइल ऐप से "Portal Admin" हटा दें। अब सब नए बनेंगे।'); return null; } throw e; });
    if (!x) return; csrf = x.csrf; await home(); }) },
    h('h1', {}, 'दूसरा कदम: फोन जोड़ें'), h('p', {}, 'फोन में Google Authenticator (या ऐसा कोई ऐप) खोलें, + दबाएँ और यह QR स्कैन करें।'), img, h('p', { className: 'hint' }, 'स्कैन न हो तो यह लिखें: ', h('b', {}, r.secret.replace(/(.{4})/g, '$1 '))),
    h('p', {}, h('b', {}, 'रिकवरी कोड: '), 'फोन खो जाए तो इनसे लॉगिन होगा। हर कोड एक बार चलता है। कागज़ पर लिख लें।'), h('ul', { className: 'codes' }, r.codes.map((c) => h('li', {}, c))), h('p', {}, h('label', { className: 'ck' }, ok, 'मैंने रिकवरी कोड कागज़ पर लिख लिए')), field('ऐप में "Portal Admin" के नीचे दिख रहा 6 अंकों का कोड', code), h('button', { className: 'main' }, 'सेटअप पूरा करें'))));
}

/* ---------- frame ---------- */
const TABS = [['posts', 'पोस्ट', posts], ['vacancies', 'भर्ती सूची', vacancies], ['site', 'साइट बनाएँ और भेजें', sitePage], ['settings', 'सेटिंग', settings], ['safety', 'सुरक्षा और बैकअप', safety]];
let main;
function go(id, fn, ...a) { if (dirty && !confirm('बदलाव सेव नहीं हुए हैं। छोड़ दें?')) return; dirty = false; current = null; for (const b of app.querySelectorAll('.tabs button')) b.toggleAttribute('aria-current', b.dataset.id === id); main.replaceChildren(); scrollTo(0, 0); fn(...a); }
async function home() {
  S = await call('state'); main = h('main', { className: 'body' });
  app.replaceChildren(h('header', { className: 'bar' }, h('h1', {}, S.site.name), h('nav', { className: 'tabs' }, TABS.map(([id, t, fn]) => h('button', { type: 'button', 'data-id': id, onclick: act(async () => { S = await call('state'); go(id, fn); }) }, t))), h('button', { type: 'button', onclick: act(async () => { if (dirty && !confirm('बदलाव सेव नहीं हुए हैं। छोड़ दें?')) return; dirty = false; await call('logout', {}); gate('लॉगआउट हो गया।'); }) }, 'लॉगआउट')), main);
  go('posts', posts);
  if (stash) { const x = stash; stash = null; if (x.vac) go('vacancies', vacancy, x.vac, x.id, x.rev); else editor(x.post, x.versions, x.was); dirty = true; toast('आपका अधूरा काम वापस आ गया। अब सेव कर लें।'); }
}

/* ---------- list ---------- */
function posts() {
  const L = S.lists, q = h('input', { type: 'search', placeholder: 'नाम से छाँटें', 'aria-label': 'नाम से छाँटें' }), ty = h('select', { 'aria-label': 'प्रकार' }, h('option', { value: '' }, 'सभी प्रकार'), Object.entries(L.TYPES).map(([k, t]) => h('option', { value: k }, t.hi)));
  const tb = h('tbody'); const old = (d) => !d || (Date.parse(S.today) - Date.parse(d)) / 864e5 > 14;
  if (S.broken.length) main.append(h('div', { className: 'box' }, h('p', { className: 'wrn' }, `${S.broken.length} पोस्ट की फाइल टूटी है, इसलिए सूची में नहीं दिख रही: ${S.broken.join('; ')}। "5-backup-wapas-layen.bat" से पुराना रूप वापस लाएँ।`)));
  const draw = () => { const w = q.value.trim().toLowerCase(); const rows = S.posts.filter((p) => (!ty.value || p.type === ty.value) && (!w || (p.title + ' ' + p.slug).toLowerCase().includes(w))).sort((a, b) => b.updated.localeCompare(a.updated)).slice(0, 300);
    tb.replaceChildren(...rows.map((p) => h('tr', {}, h('td', {}, h('button', { type: 'button', className: 'sm', onclick: act(() => open(p.slug)) }, 'खोलें')), h('td', {}, p.title, p.sample && ' (नमूना)', h('span', { className: 'hint' }, p.slug)), h('td', {}, L.TYPES[p.type]?.one || '?'), h('td', { className: 'st ' + (p.status === 'published' ? 'p' : 'd') }, p.status === 'published' ? 'छपी' : 'ड्राफ्ट', p.bad ? h('span', { className: 'hint' }, `${p.bad} गलती`) : ''), h('td', {}, p.end || '–', p.end && p.end < S.today ? h('span', { className: 'hint' }, 'बंद') : ''), h('td', {}, p.checked || '–', p.status === 'published' && (!p.end || p.end >= S.today) && old(p.checked) ? h('span', { className: 'hint' }, 'दोबारा मिलाएँ') : ''))));
    if (!rows.length) tb.append(h('tr', {}, h('td', { colSpan: 6 }, 'यहाँ कोई पोस्ट नहीं है। "नई पोस्ट" दबाकर शुरू करें।'))); };
  q.oninput = ty.onchange = draw; draw();
  main.append(h('div', { className: 'box' }, h('div', { className: 'acts' }, h('button', { type: 'button', className: 'main', onclick: () => editor(null, [], '') }, 'नई पोस्ट'), h('div', {}, q), h('div', {}, ty)), h('div', { className: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, ['', 'शीर्षक', 'प्रकार', 'हाल', 'आखिरी तारीख', 'मिलान'].map((t) => h('th', {}, t)))), tb))));
}
async function open(slug) { const r = await call('get', { slug }); main.replaceChildren(); editor(r.post, r.versions, slug); }

/* ---------- editor ---------- */
const slugify = (s) => s.normalize('NFKD').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
const lines = (t) => t.split('\n').map((x) => x.trim()).filter(Boolean);
const pair = (t) => lines(t).map((x) => { const i = x.search(/[|\t]/); return i < 0 ? [x, ''] : [x.slice(0, i).trim(), x.slice(i + 1).trim()]; });
// An empty first cell must stay empty, otherwise every number moves under the wrong heading. Only |a|b| loses its outer bars.
// A | inside an Excel cell would look like a border the next time the post is opened, so it becomes /.
const cells = (x) => (x.includes('\t') ? x.replaceAll('|', '/').split('\t') : x.replace(/^\s*\|(.*)\|\s*$/, '$1').split('|')).map((c) => c.trim());

// Every link has to be opened and read before a post goes out, so the button sits right under the address.
// A link element, not window.open: this file's own open(slug) takes that name.
const visit = (v) => { if (!/^https?:\/\/[^\s]+$/i.test(v)) return toast('पहले https:// से शुरू होने वाला पता डालें', true); h('a', { href: v, target: '_blank', rel: 'noopener noreferrer' }).click(); };
const see = (u) => h('div', {}, u, h('button', { type: 'button', className: 'sm', onclick: () => visit(u.value.trim()) }, 'यह लिंक खोलकर देखें'));
/** What the automatic check says. An outside address can go on the checked list from here; `again` repeats the check. */
const verdict = (r, again) => [...r.errors.map((e) => h('p', { className: 'err' }, e)), ...r.warnings.map((e) => h('p', { className: 'wrn' }, e)), ...(!r.errors.length ? [h('p', { className: 'fine' }, r.warnings.length ? 'छप सकती है। पीली बातें एक बार देख लें।' : 'सब ठीक है, छप सकती है।')] : []),
  ...Object.entries(r.hosts).filter(([, k]) => !k).map(([x]) => h('p', { className: 'wrn' }, `${x} सरकारी सूची में नहीं है। `, h('button', { type: 'button', className: 'sm', onclick: act(async () => { const note = prompt(`${x} आधिकारिक है, यह कहाँ से पक्का किया? (जैसे: Employment News में यही पता छपा है)`); if (!note) return; S.domains = (await call('domain', { domain: x, note })).domains; again(); }) }, 'जाँचकर सूची में जोड़ें')))];

function editor(p, versions, was) {
  main.replaceChildren(); const L = S.lists; const isNew = !was; p ||= { type: 'job', status: 'draft', state: 'bihar', dates: {}, age: {}, quals: [], links: [], sources: [], faq: [], tables: [], otherDates: [], fees: [], selection: [], howTo: [], documents: [] };
  const F = {}; const inp = (k, v, o = {}) => (F[k] = h(o.area ? 'textarea' : 'input', { value: v ?? '', ...o, area: undefined }));
  const sel = (k, v, map, f) => (F[k] = h('select', {}, Object.entries(map).map(([a, b]) => h('option', { value: a, selected: a === v }, f(b)))));
  const rows = { links: [], sources: [], faq: [], tables: [] };
  const group = (key, make, addText) => { const box = h('div'); const add = (d) => { const r = make(d || {}); const el = h('div', { className: 'rowx ' + r.cls }, r.els, h('button', { type: 'button', className: 'sm red', onclick: () => { rows[key].splice(rows[key].indexOf(r), 1); el.remove(); changed(); } }, 'हटाएँ')); rows[key].push(r); box.append(el); }; (p[key] || []).forEach(add); return h('div', {}, box, h('button', { type: 'button', className: 'sm', onclick: () => { add(); changed(); } }, addText)); };
  const one = (v, ph, o = {}) => h(o.area ? 'textarea' : 'input', { value: v ?? '', placeholder: ph, 'aria-label': ph, ...o, area: undefined });

  const links = group('links', (d) => { const k = h('select', { 'aria-label': 'लिंक का प्रकार' }, Object.entries(L.LINK_KINDS).map(([a, b]) => h('option', { value: a, selected: a === (d.kind || 'apply') }, b))), l = one(d.label, 'नाम (खाली छोड़ सकते हैं)'), u = one(d.url, 'https://…', { type: 'url' }), f = one(d.from, 'कब चालू होगा', { type: 'date', title: 'लिंक बाद में चालू होगा तो तारीख' }); return { cls: 'l', els: [k, l, see(u), f], get: () => ({ kind: k.value, label: l.value, url: u.value, from: f.value }) }; }, '+ लिंक जोड़ें');
  const sources = group('sources', (d) => { const n = one(d.name, 'नोटिस का नाम'), u = one(d.url, 'https://…', { type: 'url' }); return { cls: 's', els: [n, see(u)], get: () => ({ name: n.value, url: u.value }) }; }, '+ स्रोत जोड़ें');
  const faq = group('faq', (d) => { const q = one(d.q, 'सवाल'), a = one(d.a, 'जवाब', { area: true, rows: 2 }); return { cls: 's', els: [q, a], get: () => ({ q: q.value, a: a.value }) }; }, '+ सवाल जोड़ें');
  const tables = group('tables', (d) => { const t = one(d.title, 'टेबल का नाम, जैसे: पदों का विवरण'), b = one(d.head ? [d.head, ...d.rows].map((r) => (r[0] && r.at(-1) ? r.join(' | ') : `| ${r.join(' | ')} |`)).join('\n') : '', 'पद | संख्या | योग्यता', { area: true, rows: 6 }); return { cls: 's', els: [t, b], get: () => { const [head = [], ...r] = b.value.split('\n').filter((x) => x.trim()).map(cells); return { title: t.value, head, rows: r }; } }; }, '+ टेबल जोड़ें');

  const quals = Object.entries(L.QUALS).map(([k, q]) => { const c = h('input', { type: 'checkbox', value: k, checked: p.quals.includes(k) }); return [c, h('label', { className: 'ck' }, c, q.hi)]; });
  const D = Object.entries(L.DATE_FIELDS).map(([k, t]) => [k, t, h('input', { type: 'date', value: p.dates[k] || '' })]);
  const may = Object.entries(L.DATE_FIELDS).map(([k, t]) => { const c = h('input', { type: 'checkbox', checked: (p.tentative || []).includes(k) }); return [k, c, h('label', { className: 'ck' }, c, t)]; });
  const locked = !isNew && p.status === 'published'; const status = h('p', { className: 'st' }); const panel = h('div');
  const read = () => ({ slug: F.slug.value.trim(), type: F.type.value, state: F.state.value, title: F.title.value, titleHi: F.titleHi.value, shortTitle: F.shortTitle.value, org: F.org.value, advtNo: F.advtNo.value, exam: slugify(F.exam.value), totalPosts: F.totalPosts.value, summary: F.summary.value, featured: F.featured.checked, cancelled: F.cancelled.checked, sample: p.sample, status: p.status,
    quals: quals.filter(([c]) => c.checked).map(([c]) => c.value), dates: Object.fromEntries(D.map(([k, , i]) => [k, i.value])), tentative: may.filter(([, c]) => c.checked).map(([k]) => k), otherDates: pair(F.otherDates.value).map(([label, text]) => ({ label, text })), fees: pair(F.fees.value).map(([label, amount]) => ({ label, amount })), feeNote: F.feeNote.value,
    age: { asOn: F.ageOn.value, maxOn: F.ageMaxOn.value, min: F.ageMin.value, max: F.ageMax.value, note: F.ageNote.value }, selection: lines(F.selection.value), howTo: lines(F.howTo.value), documents: lines(F.documents.value), body: F.body.value,
    links: rows.links.map((r) => r.get()), sources: rows.sources.map((r) => r.get()), faq: rows.faq.map((r) => r.get()), tables: rows.tables.map((r) => r.get()), checkedOn: F.checkedOn.value, createdOn: p.createdOn, changes: p.changes || [] });

  current = () => ({ post: read(), versions, was });
  let timer; const verify = act(async () => { panel.replaceChildren(...verdict(await call('check', { post: read(), was }), verify)); });
  const changed = () => { dirty = true; status.textContent = 'बदलाव सेव नहीं हुआ'; clearTimeout(timer); timer = setTimeout(verify, 700); };
  const save = (st) => act(async () => { const note = p.status === 'published' && st === 'published' ? F.change.value : ''; const r = await call('save', { post: { ...read(), status: st }, was, change: note }); dirty = false; toast(st === 'published' ? 'पोस्ट छप गई। अब "साइट बनाएँ और भेजें" में जाकर साइट दोबारा बनाएँ।' : 'ड्राफ्ट सेव हो गया'); S = await call('state'); editor(r.post, r.versions, r.post.slug); if (st === 'published') scrollTo(0, 0); });
  const step = (n, t, ...k) => h('section', { className: 'box' }, h('h2', {}, `${n}. ${t}`), k);

  const form = h('form', { onsubmit: (e) => e.preventDefault(), oninput: changed },
    step(1, 'बुनियादी बातें', h('div', { className: 'g' }, field('प्रकार', sel('type', p.type, L.TYPES, (t) => t.hi)), field('राज्य', sel('state', p.state, L.STATES, (t) => t)), field('कुल पद', inp('totalPosts', p.totalPosts, { type: 'number', min: 0 }))),
      field('शीर्षक (English शब्दों के साथ)', inp('title', p.title, { maxLength: 140 }), 'लोग यही Google में लिखते हैं, जैसे: BPSC TRE 5.0 Teacher Bharti 2027 Online Form'), field('हिंदी शीर्षक', inp('titleHi', p.titleHi, { maxLength: 160 })),
      h('div', { className: 'g' }, field('छोटा नाम (सूची के लिए)', inp('shortTitle', p.shortTitle, { maxLength: 80 })), field('पेज का पता (slug)', inp('slug', p.slug, { readOnly: locked, maxLength: 90 }), locked ? 'छपने के बाद नहीं बदलता' : 'साल न डालें तो अगले साल भी यही पेज चलेगा')),
      h('div', { className: 'g' }, field('विभाग / बोर्ड', inp('org', p.org)), field('विज्ञापन संख्या', inp('advtNo', p.advtNo)), field('भर्ती का कोड', inp('exam', p.exam), 'जैसे ssc-gd-2027। एडमिट कार्ड और रिजल्ट में भी यही डालें, सब जुड़ जाएँगे और परीक्षा का पक्का पेज अपने-आप बनेगा')),
      field('छोटी जानकारी (2-3 वाक्य, अपने शब्दों में)', inp('summary', p.summary, { area: true, rows: 3, maxLength: 600 })), h('fieldset', {}, h('legend', {}, 'योग्यता'), h('div', { className: 'checks' }, quals.map(([, l]) => l))), h('p', {}, h('label', { className: 'ck' }, F.featured = h('input', { type: 'checkbox', checked: !!p.featured }), 'होम पेज के पीले डिब्बों में दिखाएँ (सबसे ज़रूरी 8)')), h('p', {}, h('label', { className: 'ck' }, F.cancelled = h('input', { type: 'checkbox', checked: !!p.cancelled }), 'यह भर्ती रद्द हो गई (पेज रहेगा, पर चालू सूचियों और आवेदन बटन से हट जाएगी)'))),
    step(2, 'तारीखें और फीस', h('div', { className: 'g' }, D.map(([, t, i]) => field(t, i))), h('fieldset', {}, h('legend', {}, 'नोटिस में "संभावित" लिखी तारीखें'), h('div', { className: 'checks' }, may.map(([, , l]) => l))), field('दूसरी तारीखें', inp('otherDates', (p.otherDates || []).map((x) => `${x.label} | ${x.text}`).join('\n'), { area: true, rows: 2 }), 'हर लाइन में: नाम | तारीख या बात'), field('फीस', inp('fees', (p.fees || []).map((x) => `${x.label} | ${x.amount}`).join('\n'), { area: true, rows: 3 }), 'हर लाइन में: सामान्य / OBC | ₹100'), field('फीस की और बात', inp('feeNote', p.feeNote))),
    step(3, 'उम्र', h('div', { className: 'g' }, field('न्यूनतम', inp('ageMin', p.age.min, { type: 'number', min: 0, max: 99 })), field('अधिकतम (बिना छूट)', inp('ageMax', p.age.max, { type: 'number', min: 0, max: 99 })), field('किस तारीख को', inp('ageOn', p.age.asOn, { type: 'date' })), field('अधिकतम उम्र की तारीख (अलग हो तभी)', inp('ageMaxOn', p.age.maxOn, { type: 'date' }))), field('छूट की बात', inp('ageNote', p.age.note))),
    step(4, 'पद और टेबल', h('p', { className: 'hint' }, 'पहली लाइन में खानों के नाम, फिर हर लाइन में एक पद। Excel से सीधे कॉपी-पेस्ट भी चलता है।'), tables),
    step(5, 'विवरण', field('चयन प्रक्रिया (हर लाइन में एक)', inp('selection', p.selection.join('\n'), { area: true })), field('फॉर्म कैसे भरें (हर लाइन में एक कदम)', inp('howTo', p.howTo.join('\n'), { area: true, rows: 5 })), field('कागज़ (हर लाइन में एक)', inp('documents', p.documents.join('\n'), { area: true })), field('और जानकारी', inp('body', p.body, { area: true, rows: 6 }), '## से उपशीर्षक, - से सूची, **मोटा**, [नाम](https://लिंक)')),
    step(6, 'लिंक', h('p', { className: 'hint' }, 'असली सरकारी पता ही डालें। छोटा किया हुआ लिंक (bit.ly) नहीं चलेगा।'), links),
    step(7, 'सवाल-जवाब', faq),
    step(8, 'स्रोत और मिलान', h('p', { className: 'hint' }, 'जानकारी किस आधिकारिक नोटिस से ली, उसका लिंक। इसके बिना पोस्ट नहीं छपेगी।'), sources, field('आधिकारिक नोटिस से कब मिलाया', inp('checkedOn', p.checkedOn, { type: 'date', max: S.today }), 'तारीखें, फीस, उम्र और हर लिंक खोलकर देखने के बाद ही आज की तारीख डालें')));
  F.change = h('input', { placeholder: 'जैसे: आखिरी तारीख बढ़ी' });
  let touched = !!p.slug; F.slug.addEventListener('input', () => { touched = true; }); F.title.addEventListener('input', () => { if (!touched) F.slug.value = slugify(F.title.value.replace(/\b20\d\d\b/g, '')); });
  const side = h('aside', { className: 'side box' }, status, h('div', { className: 'acts' }, h('button', { type: 'button', className: 'main', onclick: save('published') }, p.status === 'published' ? 'बदलाव छापें' : 'छापें'), h('button', { type: 'button', onclick: save('draft') }, p.status === 'published' ? 'साइट से हटाकर ड्राफ्ट करें' : 'ड्राफ्ट सेव करें')), p.status === 'published' && field('क्या बदला (लोगों को दिखेगा)', F.change, 'असली बदलाव हो तभी लिखें। खाली छोड़ेंगे तो इसे छोटी सुधार माना जाएगा और "अपडेट" की तारीख नहीं बदलेगी।'), h('h2', {}, 'अपने-आप जाँच'), panel,
    !isNew && h('details', {}, h('summary', {}, 'और काम'), h('p', {}), h('div', { className: 'acts' }, ['admit-card', 'answer-key', 'result'].filter((t) => t !== p.type).map((t) => h('button', { type: 'button', className: 'sm', onclick: () => { if (dirty) return toast('पहले सेव करें', true); if (!p.exam) return toast('पहले इस पोस्ट में "भर्ती का कोड" भरकर सेव करें, तभी दोनों पोस्ट जुड़ेंगी', true); editor({ ...p, type: t, status: 'draft', slug: p.slug.replace(/-(bharti|online-form|admit-card|answer-key|result)$/, '') + '-' + t, title: p.title.replace(/Online Form|Admit Card|Answer Key|Result/i, L.TYPES[t].en), titleHi: '', shortTitle: '', summary: '', links: [], sources: [], faq: [], changes: [], checkedOn: '', createdOn: '', featured: false, cancelled: false }, [], ''); changed(); } }, `इसी का ${L.TYPES[t].hi} बनाएँ`)), p.status === 'published' && h('button', { type: 'button', className: 'sm', onclick: () => { if (dirty) return toast('पहले सेव करें', true); share(p); } }, 'शेयर का संदेश और पोस्टर'), h('button', { type: 'button', className: 'sm red', onclick: act(async () => { if (!confirm('पोस्ट कचरे में जाएगी (data/trash से वापस मिल सकती है)। हटाएँ?')) return; await call('trash', { slug: was }); dirty = false; S = await call('state'); go('posts', posts); }) }, 'कचरे में डालें')),
      versions.length > 0 && h('div', {}, h('b', {}, 'पुराने रूप'), versions.slice(0, 12).map((v) => h('p', {}, h('button', { type: 'button', className: 'sm', onclick: act(async () => { if (dirty && !confirm('बदलाव सेव नहीं हुए हैं। छोड़ दें?')) return; const r = await call('version', { slug: was, name: v }); editor({ ...r.post, status: p.status, slug: was }, versions, was); changed(); toast(`पुराना रूप खुला है। ठीक लगे तो "${p.status === 'published' ? 'बदलाव छापें' : 'ड्राफ्ट सेव करें'}" दबाएँ।`); }) }, v.slice(0, 16).replace('T', ' ').replace(/-(\d\d)$/, ':$1') + ' UTC'))))));
  main.append(h('div', { className: 'ed' }, form, side)); verify();
}

/* ---------- the list of all vacancies ---------- */
const V = { q: '', state: '', view: 'open', n: 100, y: 0 }; // what the owner was looking at, kept while one row is open
const VIEWS = { open: 'सब, जिनकी तारीख बाकी है', soon: '7 दिन में बंद', bad: 'गलती वाली', old: '14 दिन से नहीं मिलाई', hidden: 'छिपी हुई', over: 'आखिरी तारीख निकल गई' };
const until = (d) => (Date.parse(d) - Date.parse(S.today)) / 864e5;
const plain = (s) => s.normalize('NFC').toLowerCase(); // one spelling for ज़, however it was typed
const LIVE = ' इंटरनेट पर "लाइव भेजें" के बाद दिखेगी।';

/** Keeps the local copy of the site in step. Several saves in a row end in one more build, not in one each. */
let building = false, due = false;
async function rebuild() {
  due = true; if (building) return; building = true; let ok = true;
  try { while (due) { due = false; ok = (await call('build', {})).ok; } } catch { ok = false; } finally { building = false; }
  if (!ok) toast('सूची सेव हो गई, पर कंप्यूटर वाली साइट दोबारा नहीं बनी। "साइट बनाएँ और भेजें" में "साइट बनाएँ" दबाकर वजह पढ़ें।', true);
}
async function vacancies() {
  const box = h('div'), L = S.lists; main.append(box); let R; // the box is filled later; if another tab was opened meanwhile, it is simply gone
  const load = async () => { R = await call('vacancies'); S.today = R.today; };
  try { await load(); } catch (e) { box.append(h('div', { className: 'box' }, h('p', { className: 'err' }, e.message), h('p', {}, 'फाइल टूटी हो तो "5-backup-wapas-layen.bat" से पुराना रूप वापस लाएँ। उस पर कुछ भी नया नहीं लिखा गया है।'))); return; }
  const q = h('input', { type: 'search', value: V.q, placeholder: 'विभाग, भर्ती या राज्य से खोजें', 'aria-label': 'विभाग, भर्ती या राज्य से खोजें' }), pick = (label, all, map, v) => h('select', { 'aria-label': label }, all !== '' && h('option', { value: '' }, all), Object.entries(map).map(([k, t]) => h('option', { value: k, selected: k === v }, t)));
  const st = pick('राज्य', 'सभी राज्य', L.STATES, V.state), vw = pick('कौन सी', '', VIEWS, V.view), tb = h('tbody'), top = h('div'), sum = h('p', { className: 'hint' }), more = h('button', { type: 'button', onclick: () => { V.n += 200; draw(); } });
  const over = (r) => !!r.applyEnd && r.applyEnd < S.today, stale = (r) => !r.checkedOn || until(r.checkedOn) < -14;
  const VIEW = { open: (x) => !over(x.row), soon: (x) => !over(x.row) && !!x.row.applyEnd && until(x.row.applyEnd) <= 7, bad: (x) => x.errors.length > 0, old: (x) => !over(x.row) && stale(x.row), hidden: (x) => x.row.hidden, over: (x) => over(x.row) };
  const text = ({ row: r }) => plain([r.org, r.orgHi, r.title, r.titleHi, r.advt, r.id, L.STATES[r.state] ?? '', r.state.replaceAll('-', ' ')].join(' '));
  const when = (r) => { const n = until(r.applyEnd); return !r.applyEnd ? (r.applyStart > S.today ? `शुरू होगी ${nice(r.applyStart)}` : 'तारीख नहीं दी') : !Number.isFinite(n) ? 'तारीख गलत है' : n < 0 ? `${-n} दिन पहले निकल गई` : n === 0 ? 'आज आखिरी दिन' : `${n} दिन बाकी`; };
  const work = (name, body, done) => act(async () => { try { await call(name, body); toast(done); rebuild(); } finally { await load().then(draw, () => {}); } }); // refused: the list changed meanwhile, so it is shown afresh too
  const btn = (t, onclick, red) => h('button', { type: 'button', className: 'sm' + (red ? ' red' : ''), onclick }, t);
  const line = ({ row: r, rev, errors, warnings }) => { const key = { id: r.id, rev }, name = r.titleHi || r.title || 'बिना नाम की भर्ती';
    return h('tr', {}, h('td', {}, h('b', {}, name), r.posts && ` ${r.posts.toLocaleString('en-IN')} पद`, h('span', { className: 'hint' }, [r.orgHi || r.org, L.STATES[r.state], L.KINDS[r.kind]].filter(Boolean).join(' · ')), h('span', { className: 'hint' }, [r.org, r.title].filter(Boolean).join(' · ')), r.hidden && h('p', { className: 'wrn' }, 'छिपी हुई है, साइट पर नहीं दिखती'), errors.length > 0 && h('div', { className: 'err' }, errors.map((e) => h('div', {}, e))), !over(r) && warnings.map((e) => h('span', { className: 'hint' }, 'ध्यान दें: ' + e))),
      h('td', {}, nice(r.applyEnd) || '–', h('span', { className: 'hint' + (r.applyEnd && until(r.applyEnd) <= 3 ? ' late' : '') }, when(r))), h('td', {}, nice(r.checkedOn) || '–', stale(r) && h('span', { className: 'hint' }, 'दोबारा मिलाएँ')),
      h('td', {}, h('div', { className: 'mini' }, r.notice && btn('नोटिस', () => visit(r.notice)), r.apply && btn('आवेदन', () => visit(r.apply)), btn('बदलें', () => { V.y = scrollY; vacancy(r, r.id, rev); }), r.checkedOn !== S.today && btn('आज मिलाया', work('vacancy-mark', { ...key, what: 'checked' }, 'मिलान की तारीख आज की हो गई')), r.hidden ? btn('दिखाएँ', work('vacancy-mark', { ...key, what: 'show' }, 'अब दिखेगी।' + LIVE)) : btn('छिपाएँ', work('vacancy-mark', { ...key, what: 'hide' }, 'छिप गई')),
        btn('हटाएँ', act(async (e) => { if (confirm(`"${name}" (${r.orgHi || r.org}) सूची से हट जाएगी। हटाएँ?`)) await work('vacancy-delete', key, 'सूची से हट गई')(e); }), true)))); };
  const draw = () => {
    // A search looks through the rows that are over as well: that is where a vacancy with a new last date is found.
    const w = plain(V.q).split(/\s+/).filter(Boolean), old = R.rows.filter((x) => over(x.row)), far = '9999', list = R.rows.filter((x) => (V.view === 'open' && w.length ? true : VIEW[V.view](x)) && (!V.state || x.row.state === V.state) && w.every((y) => text(x).includes(y))).sort((a, b) => (a.row.applyEnd || far).localeCompare(b.row.applyEnd || far));
    top.replaceChildren(...(old.length ? [h('div', { className: 'box' }, h('p', { className: 'wrn' }, `जिनकी आखिरी तारीख निकल चुकी है: ${old.length}। साइट पर ये अपने-आप नहीं दिखतीं। तारीख बढ़ी हो तो "बदलें" से नई तारीख डालें, वरना हटा दें।`), h('div', { className: 'mini' }, btn('इन्हें अलग देखें', () => { V.view = vw.value = 'over'; V.q = q.value = ''; V.state = st.value = ''; draw(); }), btn(`सभी ${old.length} हटाएँ`, act(async (e) => { if (confirm(`जिनकी आखिरी तारीख निकल चुकी है, वे सभी भर्तियाँ (कुल ${old.length}) सूची से हट जाएँगी। पहले पूरा बैकअप बनेगा। हटाएँ?`)) await work('vacancy-clear', { rev: R.over }, `सूची से हट गईं: ${old.length}`)(e); V.view = vw.value = 'open'; draw(); }), true)))] : []));
    sum.textContent = `भर्तियाँ: ${list.length}${list.length < R.rows.length ? `, पूरी सूची में ${R.rows.length}` : ''}${R.updatedOn ? `। सूची ${nice(R.updatedOn)} को बदली` : ''}`;
    tb.replaceChildren(...list.slice(0, V.n).map(line)); if (!list.length) tb.append(h('tr', {}, h('td', { colSpan: 4 }, R.rows.length ? 'ऐसी कोई भर्ती नहीं मिली।' : 'सूची अभी खाली है। "नई भर्ती जोड़ें" दबाकर शुरू करें।')));
    more.hidden = list.length <= V.n; more.textContent = `और दिखाएँ (${list.length - V.n} बाकी)`;
  };
  q.oninput = st.onchange = vw.onchange = () => { V.q = q.value; V.state = st.value; V.view = vw.value; V.n = 100; draw(); }; draw();
  box.append(top, h('div', { className: 'box' }, h('div', { className: 'acts' }, h('button', { type: 'button', className: 'main', onclick: () => { V.y = 0; vacancy({}); } }, 'नई भर्ती जोड़ें'), h('div', {}, q), h('div', {}, st), h('div', {}, vw)), sum, h('div', { className: 'tw' }, h('table', { className: 'vac' }, h('thead', {}, h('tr', {}, ['भर्ती', 'आखिरी तारीख', 'मिलान', 'काम'].map((t) => h('th', {}, t)))), tb)), more));
  scrollTo(0, V.y); V.y = 0;
}
/** One row of the list. `id` and `rev` are the row as it was opened; both are empty for a new one. */
function vacancy(r, id = '', rev = '') {
  main.replaceChildren(); scrollTo(0, 0); const L = S.lists, F = {};
  const inp = (k, o = {}) => (F[k] = h(o.area ? 'textarea' : 'input', { ...o, area: undefined, value: r[k] ?? '' })), sel = (k, none, map) => (F[k] = h('select', {}, h('option', { value: '' }, none), Object.entries(map).map(([a, b]) => h('option', { value: a, selected: a === r[k] }, b))));
  const quals = Object.entries(L.QUALS).map(([k, x]) => { const c = h('input', { type: 'checkbox', value: k, checked: (r.quals || []).includes(k) }); return [c, h('label', { className: 'ck' }, c, x.hi)]; });
  const full = Object.fromEntries(S.posts.filter((p) => p.type === 'job' && p.status === 'published').map((p) => [p.slug, p.title])); if (r.post && !full[r.post]) full[r.post] = r.post + ' (छपी हुई नहीं मिली)';
  const status = h('p', { className: 'st' }), panel = h('div'), hidden = h('input', { type: 'checkbox', checked: !!r.hidden });
  const read = () => ({ ...Object.fromEntries(Object.entries(F).map(([k, i]) => [k, i.value])), quals: quals.filter(([c]) => c.checked).map(([c]) => c.value), hidden: hidden.checked });
  current = () => ({ vac: read(), id, rev });
  let timer; const verify = act(async () => { panel.replaceChildren(...verdict(await call('vacancy-check', { row: read(), id, rev }), verify)); });
  const changed = () => { dirty = true; status.textContent = 'बदलाव सेव नहीं हुआ'; clearTimeout(timer); timer = setTimeout(verify, 700); };
  const save = act(async () => { await call('vacancy-save', { row: read(), id, rev }); dirty = false; clearTimeout(timer); toast((rev ? 'बदलाव सेव हो गया।' : 'भर्ती सूची में जुड़ गई।') + LIVE); rebuild(); go('vacancies', vacancies); });
  const parts = [
    h('section', { className: 'box' }, h('h2', {}, rev ? [r.titleHi || r.title, r.orgHi || r.org].filter(Boolean).join(', ') || 'बिना नाम की भर्ती' : 'तारीख और मिलान'), h('div', { className: 'g' }, field('आखिरी तारीख', inp('applyEnd', { type: 'date' })), field('आवेदन शुरू', inp('applyStart', { type: 'date' })), h('div', {}, field('नोटिस से कब मिलाया', inp('checkedOn', { type: 'date', max: S.today })), h('button', { type: 'button', className: 'sm', onclick: () => { F.checkedOn.value = S.today; changed(); } }, 'आज मिलाया'))), field('ध्यान दें', inp('note', { maxLength: 220 }), 'जैसे: आखिरी तारीख बढ़ी। तारीख अभी नहीं आई हो तो यहाँ लिखें कि कब आएगी')),
    h('section', { className: 'box' }, h('h2', {}, 'नोटिस और आवेदन'), h('p', { className: 'hint' }, 'असली सरकारी पता ही डालें, https:// के साथ। छोटा किया हुआ लिंक (bit.ly) नहीं चलेगा।'), h('div', { className: 'f' }, h('label', {}, 'नोटिस का पता'), see(inp('notice', { type: 'url', placeholder: 'https://…', 'aria-label': 'नोटिस का पता' }))), h('div', { className: 'f' }, h('label', {}, 'आवेदन का पता'), see(inp('apply', { type: 'url', placeholder: 'https://…', 'aria-label': 'आवेदन का पता' }))),
      h('div', { className: 'g' }, field('आवेदन का तरीका', sel('mode', 'चुनें', L.MODES)), field('विज्ञापन संख्या', inp('advt', { maxLength: 80 }))), field('नोटिस में कहाँ लिखा है', inp('proof', { maxLength: 400 }), 'जैसे: पेज 3, "Important Dates"। अगली बार मिलाने में काम आएगा')),
    h('section', { className: 'box' }, h('h2', {}, 'भर्ती'), h('div', { className: 'g' }, field('भर्ती का नाम (हिंदी)', inp('titleHi', { maxLength: 130 })), field('भर्ती का नाम (अंग्रेज़ी)', inp('title', { maxLength: 130 }))), h('div', { className: 'g' }, field('विभाग (हिंदी)', inp('orgHi', { maxLength: 120 })), field('विभाग (अंग्रेज़ी)', inp('org', { maxLength: 120 }))),
      h('div', { className: 'g' }, field('कुल पद', inp('posts', { type: 'number', min: 1 }), 'नोटिस में गिनती न हो तो खाली छोड़ें'), field('राज्य', sel('state', 'चुनें', L.STATES)), field('प्रकार', sel('kind', 'चुनें', L.KINDS))), h('div', { className: 'g' }, field('किस स्तर की', sel('level', 'अपने-आप', L.LEVELS), 'नौकरी जहाँ से निकली: पंचायत, नगर निगम, जिला, राज्य या केंद्र'), field('जगह', inp('place', { maxLength: 80 }), 'जिला, शहर या ब्लॉक का नाम। राज्य या पूरे देश की भर्ती में खाली छोड़ें')), h('fieldset', {}, h('legend', {}, 'योग्यता'), h('div', { className: 'checks' }, quals.map(([, l]) => l))),
      h('div', { className: 'g' }, field('हमारी पूरी पोस्ट', sel('post', 'नहीं है', full), 'इस भर्ती पर पोस्ट छपी हो तो चुनें'), field('पहचान (id)', inp('id', { maxLength: 80 }), rev ? 'जाँच में इसकी गलती न दिखे तो इसे न बदलें' : 'खाली छोड़ें, अपने-आप बनेगी')), h('p', {}, h('label', { className: 'ck' }, hidden, 'अभी साइट पर न दिखाएँ (छिपाकर रखें)')))];
  // An open row is mostly there for a new last date; a new one starts with its name.
  main.append(h('div', { className: 'ed' }, h('form', { onsubmit: (e) => e.preventDefault(), oninput: changed }, rev ? parts : parts.reverse()), h('aside', { className: 'side box' }, status, h('div', { className: 'acts' }, h('button', { type: 'button', className: 'main', onclick: save }, rev ? 'बदलाव सेव करें' : 'सूची में जोड़ें'), h('button', { type: 'button', onclick: () => go('vacancies', vacancies) }, 'वापस सूची पर')), h('h2', {}, 'अपने-आप जाँच'), panel))); verify();
}

/* ---------- share text and poster ---------- */
const maybe = (p, k) => ((p.tentative || []).includes(k) ? ' (संभावित)' : '');
const nice = (d) => (d ? d.split('-').reverse().join('/') : '');
function share(p) {
  const url = S.site.url.replace(/\/$/, '') + '/' + p.slug + '/';
  const text = [p.cancelled ? `भर्ती रद्द: ${p.title}` : p.title, '', p.totalPosts !== null && `कुल पद: ${Number(p.totalPosts).toLocaleString('en-IN')}`, p.quals.length && `योग्यता: ${p.quals.map((q) => S.lists.QUALS[q].hi).join(', ')}`, p.dates.applyStart && `आवेदन शुरू: ${nice(p.dates.applyStart)}${maybe(p, 'applyStart')}`, p.dates.applyEnd && `आखिरी तारीख: ${nice(p.dates.applyEnd)}${maybe(p, 'applyEnd')}`, p.dates.examDate && `परीक्षा: ${nice(p.dates.examDate)}${maybe(p, 'examDate')}`, '', `पूरी जानकारी और आधिकारिक लिंक: ${url}`].filter((x) => x !== false && x !== 0 && x !== null && x !== undefined).join('\n');
  const t = h('textarea', { rows: 9, value: text }), c = poster(p); c.className = 'poster';
  main.replaceChildren(h('div', { className: 'box' }, h('h2', {}, 'शेयर का संदेश'), t, h('div', { className: 'acts' }, h('button', { type: 'button', onclick: act(() => copy(t.value)) }, 'कॉपी करें (WhatsApp चैनल के लिए)'), S.telegram && h('button', { type: 'button', className: 'main', onclick: act(async () => { if (!confirm(`यह संदेश Telegram चैनल ${S.prefs.telegramChat} पर सबको जाएगा। भेजें?`)) return; await call('telegram', { slug: p.slug, text: t.value }); toast('Telegram पर चला गया'); }) }, 'Telegram चैनल पर भेजें')), /CHANGE-ME/.test(S.site.url) && h('p', { className: 'wrn' }, 'सेटिंग में वेबसाइट का असली पता अभी नहीं भरा है।')),
    h('div', { className: 'box' }, h('h2', {}, 'पोस्टर (Instagram / WhatsApp स्टेटस)'), h('div', { className: 'acts' }, h('button', { type: 'button', onclick: () => c.toBlob((b) => { const a = h('a', { href: URL.createObjectURL(b), download: p.slug + '.png' }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }) }, 'पोस्टर डाउनलोड करें'), h('button', { type: 'button', onclick: act(() => open(p.slug)) }, 'वापस पोस्ट पर')), c));
}
function poster(p) {
  const c = h('canvas', { width: 1080, height: 1350 }), g = c.getContext('2d'), Y = '#ffd21f', K = '#14120b', font = (n, w = 700) => `${w} ${n}px "Noto Sans Devanagari","Nirmala UI",sans-serif`;
  const wrap = (t, size, y, max, color, w) => { g.font = font(size, w); g.fillStyle = color; let line = '', n = 0; const out = []; for (const x of t.split(/\s+/)) { if (g.measureText(line + ' ' + x).width > 940 && line) { out.push(line); line = x; } else line = line ? line + ' ' + x : x; } out.push(line); for (const l of out.slice(0, max)) { g.fillText(n === max - 1 && out.length > max ? l + '…' : l, 70, y + n * size * 1.42); n++; } return y + n * size * 1.42; };
  g.fillStyle = Y; g.fillRect(0, 0, 1080, 1350); g.fillStyle = K; g.fillRect(0, 0, 1080, 130); g.fillStyle = Y; g.font = font(54, 800); g.textBaseline = 'middle'; g.fillText(S.site.name, 70, 68); g.textAlign = 'right'; g.font = font(34); g.fillText(S.lists.TYPES[p.type].hi, 1010, 68); g.textAlign = 'left';
  let y = wrap(p.shortTitle || p.title, 72, 230, 4, K, 800); y = wrap(p.org, 38, y + 10, 2, K, 400);
  const f = [p.totalPosts !== null && ['कुल पद', Number(p.totalPosts).toLocaleString('en-IN')], p.quals.length && ['योग्यता', p.quals.map((q) => S.lists.QUALS[q].hi).join(', ')], p.cancelled ? ['हाल', 'भर्ती रद्द'] : p.dates.applyEnd && ['आखिरी तारीख', nice(p.dates.applyEnd) + maybe(p, 'applyEnd')], p.dates.examDate && ['परीक्षा', nice(p.dates.examDate) + maybe(p, 'examDate')]].filter(Boolean).slice(0, 4);
  y = Math.max(y + 20, 1130 - f.length * 120); g.fillStyle = '#fff'; g.fillRect(50, y, 980, f.length * 120); g.strokeStyle = K; g.lineWidth = 6; g.strokeRect(50, y, 980, f.length * 120);
  f.forEach(([a, b], i) => { const m = y + i * 120 + 62; g.fillStyle = '#4a4f57'; g.font = font(36, 400); g.fillText(a, 85, m); g.fillStyle = K; let s = 50; do { g.font = font(s, 800); s -= 2; } while (g.measureText(b).width > 580 && s > 22); g.fillText(b, 420, m); });
  g.fillStyle = K; g.fillRect(0, 1215, 1080, 135); g.fillStyle = '#fff'; g.font = font(40, 800); g.fillText(S.site.url.replace(/^https:\/\//, ''), 70, 1262); g.font = font(28, 400); g.fillText('निजी सूचना सेवा, सरकारी वेबसाइट नहीं। नोटिस ज़रूर पढ़ें।', 70, 1312);
  return c;
}

/* ---------- build and send ---------- */
function sitePage() {
  const send = async (o) => { let r = await call('publish', o); while (r.ask) { if (!(await agree(r.out))) { toast('रोक दिया। कुछ भी ऑनलाइन नहीं गया।'); return; } r = await call('publish', { ...o, accept: r.key }); } show(r); };
  const bar = h('div', { className: 'acts' });
  /** The question stands on the page itself: the browser's own box shows only the first 24 lines and hides the rest. */
  const agree = (text) => new Promise((ok) => { const end = (v) => () => { bar.replaceChildren(); ok(v); }; out.hidden = false; out.textContent = text; bar.replaceChildren(h('button', { type: 'button', className: 'main', onclick: end(true) }, 'सब पढ़ लिया, आगे बढ़ें'), h('button', { type: 'button', onclick: end(false) }, 'रुकें')); out.scrollIntoView({ block: 'center' }); toast('नीचे "नतीजा" वाले डिब्बे में सवाल पढ़ें'); });
  const out = h('pre', { hidden: true }), show = (r) => { out.hidden = false; out.textContent = r.out; out.scrollIntoView({ block: 'center' }); toast(r.ok ? 'हो गया, नतीजा नीचे लिखा है' : 'गड़बड़ी हुई, नीचे पढ़ें', !r.ok); };
  main.append(h('div', { className: 'box' }, h('h2', {}, 'पहला कदम: साइट बनाएँ'), h('p', {}, 'छपी हुई सभी पोस्ट से वेबसाइट के पेज तैयार होते हैं (dist फोल्डर)।'), h('div', { className: 'acts' }, h('button', { type: 'button', className: 'main', onclick: act(async () => show(await call('build', {}))) }, 'साइट बनाएँ'), h('a', { className: 'b', href: 'http://127.0.0.1:4701/', target: '_blank', rel: 'noopener' }, 'बनी हुई साइट देखें'))),
    h('div', { className: 'box' }, h('h2', {}, 'दूसरा कदम: इंटरनेट पर भेजें'), h('p', {}, 'भेजने से पहले हर पेज अपने-आप स्कैन होता है। कोई अनजान स्क्रिप्ट या फाइल मिली तो काम वहीं रुक जाएगा।'), S.git ? h('button', { type: 'button', className: 'main', onclick: act(async () => { if (confirm('नई साइट सबके लिए लाइव हो जाएगी। भेजें?')) await send({ send: true }); }) }, 'लाइव भेजें') : h('div', {}, h('p', { className: 'wrn' }, 'GitHub अभी नहीं जुड़ा है। तरीका 03-Hosting फोल्डर की गाइड में है। तब तक नीचे के बटन से live फोल्डर बनाकर उसे हाथ से अपलोड कर सकते हैं।'), h('button', { type: 'button', onclick: act(() => send({})) }, 'live फोल्डर तैयार करें'))),
    h('div', { className: 'box' }, h('h2', {}, 'तीसरा कदम: लाइव साइट जाँचें'), h('p', {}, 'इंटरनेट पर दिख रही साइट को हमारी बनाई साइट से मिलाता है। भेजने के करीब दो मिनट बाद, और हफ्ते में एक बार ज़रूर करें।'), h('button', { type: 'button', onclick: act(async () => show(await call('check-live', {}))) }, 'लाइव साइट जाँचें')),
    h('div', { className: 'box' }, h('h2', {}, 'हफ्ते में एक बार: सरकारी लिंक जाँचें'), h('p', {}, 'पोस्ट में लगे हर लिंक को खोलकर देखता है: बंद तो नहीं, किसी और साइट पर तो नहीं जा रहा। एक-दो मिनट लगते हैं।'), h('button', { type: 'button', onclick: act(async () => show(await call('check-links', {}))) }, 'सारे लिंक जाँचें')),
    h('div', { className: 'box' }, h('h2', {}, 'नतीजा'), h('p', { className: 'hint' }, 'ऊपर कोई बटन दबाने पर नतीजा यहाँ लिखा आएगा।'), out, bar));
}

/* ---------- settings ---------- */
function settings() {
  const s = S.site, X = {}; const t = (k, label, hint) => field(label, X[k] = h('input', { value: /CHANGE-ME/.test(s[k]) ? '' : s[k] ?? '', placeholder: /CHANGE-ME/.test(s[k]) ? 'अभी खाली है' : '' }), hint);
  const soc = Object.fromEntries(Object.entries(s.social).map(([k, v]) => [k, h('input', { value: v, placeholder: 'https://…' })])), mode = h('select', {}, [['off', 'बंद'], ['preview', 'सिर्फ जगह दिखाएँ (जाँच के लिए)'], ['live', 'चालू (AdSense मंज़ूरी के बाद)']].map(([v, n]) => h('option', { value: v, selected: v === s.ads.mode }, n))), client = h('input', { value: s.ads.client, placeholder: 'ca-pub-…' });
  const names = { postTop: 'पोस्ट: तारीख और फीस के बाद', postMid: 'पोस्ट: टेबल के बाद', postEnd: 'पोस्ट: सवाल-जवाब के बाद' }, slots = Object.fromEntries(Object.entries(s.ads.slots).map(([k, v]) => [k, h('input', { value: v, inputMode: 'numeric' })]));
  const step = h('select', {}, [[1, 'कदम 1: 5 मिनट (शुरुआत)'], [2, 'कदम 2: 1 हफ्ता'], [3, 'कदम 3: 1 महीना'], [4, 'कदम 4: 2 साल (पक्का)']].map(([v, n]) => h('option', { value: v, selected: v === s.httpsStep }, n)));
  const bd = h('input', { value: S.prefs.backupDir, placeholder: 'जैसे E:\\backup' }), chat = h('input', { value: S.prefs.telegramChat, placeholder: '@channel' }), tok = h('input', { type: 'password', autocomplete: 'off', placeholder: S.telegram ? 'token रखा हुआ है' : 'BotFather से मिला token' });
  main.append(h('form', { oninput: () => { dirty = true; }, onsubmit: act(async () => {
    const site = { httpsStep: step.value, social: {}, ads: { mode: mode.value, client: client.value, slots: {} } }; for (const [k, i] of Object.entries(X)) if (i.value.trim() || !/CHANGE-ME/.test(s[k])) site[k] = i.value; for (const [k, i] of Object.entries(soc)) site.social[k] = i.value; for (const [k, i] of Object.entries(slots)) site.ads.slots[k] = i.value;
    await call('settings', { site, prefs: { backupDir: bd.value, telegramChat: chat.value } }); if (tok.value) { await call('telegram-token', { token: tok.value }); tok.value = ''; } dirty = false; S = await call('state'); toast('सेटिंग सेव हो गई'); }) },
  h('div', { className: 'box' }, h('h2', {}, 'वेबसाइट'), h('div', { className: 'g' }, t('name', 'नाम (हिंदी)'), t('nameEn', 'नाम (English)'), t('url', 'पता', 'https:// के साथ, जैसे https://formdarpan.com')), t('tagline', 'एक लाइन का परिचय')),
  h('div', { className: 'box' }, h('h2', {}, 'संपर्क (नीति वाले पेजों में दिखेगा)'), h('div', { className: 'g' }, t('ownerName', 'संचालक का नाम'), t('city', 'शहर, राज्य'), t('email', 'संपर्क ईमेल'), t('grievanceEmail', 'शिकायत ईमेल'), t('securityEmail', 'सुरक्षा सूचना ईमेल')), h('div', { className: 'g' }, t('hostName', 'होस्टिंग कंपनी'), t('hostPolicy', 'होस्टिंग की प्राइवेसी पॉलिसी का लिंक'), t('policyDate', 'नीति की तारीख', 'जैसे 26 दिसंबर 2026'))),
  h('div', { className: 'box' }, h('h2', {}, 'सोशल मीडिया और Telegram'), h('div', { className: 'g' }, Object.entries(soc).map(([k, i]) => field(k, i))), h('div', { className: 'g' }, field('Telegram चैनल', chat), field('Telegram bot token', tok, 'ताला लगाकर इसी कंप्यूटर में रहता है'))),
  h('div', { className: 'box' }, h('h2', {}, 'Google और विज्ञापन'), h('div', { className: 'g' }, t('googleVerification', 'Google Search Console कोड'), t('bingVerification', 'Bing कोड'), t('cloudflareAnalyticsToken', 'Cloudflare Analytics token')), h('div', { className: 'g' }, field('विज्ञापन', mode), field('AdSense नंबर', client)), h('div', { className: 'g' }, Object.entries(slots).map(([k, i]) => field(names[k] || k, i, 'ad slot नंबर')))),
  h('div', { className: 'box' }, h('h2', {}, 'सुरक्षा'), field('दूसरी बैकअप जगह (फोल्डर)', bd, 'पेन ड्राइव या Google Drive का फोल्डर। वह फोल्डर पहले से बना हो'), field('ब्राउज़र को सिर्फ https पर रोककर रखना', step, 'साइट https पर एक हफ्ता ठीक चले तब अगला कदम चुनें। जल्दी न बढ़ाएँ।')), h('button', { className: 'main' }, 'सेटिंग सेव करें')),
  h('div', { className: 'box' }, h('h2', {}, `जाँची हुई साइटें (${S.domains.length})`), h('p', { className: 'hint' }, '.gov.in, .nic.in और .सरकार.भारत अपने-आप मान्य हैं। IBPS, LIC जैसी साइटें यहाँ हैं।'), h('div', { className: 'tw' }, h('table', {}, h('tbody', {}, S.domains.map((d) => h('tr', {}, h('th', {}, d.domain), h('td', {}, d.note), h('td', {}, d.addedOn))))))));
}

/* ---------- safety ---------- */
async function safety() {
  const a = await call('audit'), warned = a.rows.some((r) => r.action.startsWith('चेतावनी')); const o = h('input', { type: 'password', autocomplete: 'current-password', required: true }), n = h('input', { type: 'password', autocomplete: 'new-password', required: true, minLength: 12 }), list = h('ul', {}, S.backups.map((b) => h('li', {}, b)));
  main.append(h('div', { className: 'box' }, h('h2', {}, 'बैकअप'), h('p', {}, 'हर दिन पहले लॉगिन पर अपने-आप बनता है। वापस लाने का तरीका 06-Security फोल्डर की गाइड में है।'), h('button', { type: 'button', className: 'main', onclick: act(async () => { const r = await call('backup', {}); toast(`बैकअप बन गया: ${r.files} फाइलें। ${r.second}`, /नहीं/.test(r.second)); S = await call('state'); list.replaceChildren(...S.backups.map((b) => h('li', {}, b))); }) }, 'अभी बैकअप बनाएँ'), list),
    h('form', { className: 'box', onsubmit: act(async () => { const r = await call('password', { old: o.value, fresh: n.value }); csrf = r.csrf; o.value = n.value = ''; toast('पासवर्ड बदल गया'); }) }, h('h2', {}, 'पासवर्ड बदलें'), h('div', { className: 'g' }, field('पुराना पासवर्ड', o), field('नया पासवर्ड', n)), h('button', {}, 'पासवर्ड बदलें'), h('p', { className: 'hint' }, `बचे हुए रिकवरी कोड: ${S.recoveryLeft}`)),
    h('div', { className: 'box' }, h('h2', {}, 'किसने कब क्या किया'), h('p', { className: a.ok && !warned ? 'fine' : 'err' }, !a.ok ? 'रिकॉर्ड की कड़ी टूटी है: किसी ने फाइल बदली हो सकती है।' : warned ? 'नीचे "चेतावनी" वाली लाइन देखें: पुराना रिकॉर्ड काटा या बदला गया था।' : 'रिकॉर्ड में कोई छेड़छाड़ नहीं मिली।'), h('div', { className: 'tw' }, h('table', {}, h('tbody', {}, a.rows.map((r) => h('tr', {}, h('td', {}, new Date(r.at).toLocaleString('hi-IN')), h('td', {}, r.action), h('td', {}, r.detail))))))));
}

(async () => { try { const r = await call('hello'); csrf = r.csrf || ''; if (!r.ready) setup(); else if (r.in) await home(); else gate(); } catch (e) { app.replaceChildren(h('p', { className: 'wait' }, e.message)); } })();
