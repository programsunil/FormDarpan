// The page with all vacancies: search, filters, order. Works on the whole list, not only on the 100 rows that came with the page.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)], { num, left, canApply, words, loose, hits, row } = Lookup;
  const list = $('#rows'); if (!list) return;
  const f = $('#f'), sift = $('#sift'), q = $('#q'), opener = $('#open'), show = $('#show'), on = $('#on'), strip = $('.strip ol'), tabs = $$('#lv button'), pages = $('#pages');
  const STEP = 60; let shown = [], drawn = 0, day = '', one = '', vague = false, mine = false, fresh = false, wide = false, ran = false, turn = 0;
  const saved = () => { try { return new Set(JSON.parse(localStorage.getItem('fd-list') || '[]')); } catch { return new Set(); } };
  const picked = (name) => $$(`[name=${name}]:checked`, f).map((x) => x.value).filter(Boolean);
  const label = (x) => x.parentNode.textContent.replace(/\s*[\d,]+$/, '').trim();

  // What is chosen stands behind #: that part of an address stays in the phone and is never sent to a server.
  const url = new URLSearchParams(location.search || location.hash.slice(1)); addEventListener('hashchange', () => location.reload());
  if (url.get('q')) q.value = url.get('q').slice(0, 60);
  const setState = (s) => { if (!Object.hasOwn(Lookup.STATE, s ?? '')) return; if (![...f.state.options].some((o) => o.value === s)) f.state.add(new Option(Lookup.STATE[s], s)); f.state.value = s; }; setState(url.get('state'));
  if (url.get('all') === '0') f.all.checked = false;
  if (/^[a-z0-9-]{1,90}$/.test(url.get('id') || '')) one = url.get('id');
  for (const k of ['edu', 'work', 'within', 'sort', 'kind', 'level']) for (const v of url.getAll(k)) { const box = $$(`[name=${k}]`, f).find((x) => x.value === v); if (box) box.checked = true; }
  const real = (d) => /^\d{4}-\d\d-\d\d$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d; if (real(url.get('on') || '')) day = url.get('on'); // 2026-02-31 is no day
  mine = url.has('saved'); if (url.get('anyone') === '1') f.anyone.checked = true;
  // Coming back: what came since the last visit (app.js knows the day), and the state and the qualification chosen then. Both are offered, never set without being asked.
  const since = $('body').dataset.since || '', news = $('#fresh'), again0 = $('#again'), KEY = 'fd-filter'; fresh = url.has('new') && !!since;
  const last = (() => { try { const v = JSON.parse(localStorage.getItem(KEY) || '{}'); return { s: Object.hasOwn(Lookup.STATE, v.s ?? '') ? v.s : '', e: $$('[name=edu]', f).find((x) => x.value === v.e), all: v.all !== 0 }; } catch { return {}; } })();
  const remember = (s, e) => { try { if (s || e) localStorage.setItem(KEY, JSON.stringify({ s, e, all: f.all.checked ? 1 : 0 })); else localStorage.removeItem(KEY); } catch { /* the phone keeps nothing: then nothing is offered */ } };

  /** The name of a month stands at its first day in sight. */
  const months = () => { let month = ''; for (const li of strip.children) if (!li.hidden) { const m = li.firstElementChild.dataset.d.slice(0, 7); li.classList.toggle('m', m !== month); if (m !== month) li.dataset.m = Lookup.day(m + '-01').slice(2); month = m; } };
  // What the page said on the day it was made: the totals, and how many forms and posts end on each day.
  const whole = (s) => Number(s.replace(/[^\d]/g, '')), first = { n: whole($('#total').textContent), posts: whole($('#posts').textContent) }, per = $$('a[data-d]', strip).map((a) => ({ li: a.parentNode, d: a.dataset.d, n: whole(a.querySelector('i').textContent), posts: Number(a.parentNode.dataset.n), late: (a.parentNode.dataset.late || '').split(',').filter(Boolean).map((t) => t.split(' ')) }));
  /** On a later day the forms that are over leave the day strip and the totals. Numbers that need the whole list go; run() brings those of the levels back. */
  function late() {
    const over = per.filter((x) => x.d < Lookup.today); if (!over.length) return;
    const on = over.flatMap((x) => x.late).filter(([d]) => d >= Lookup.today); // these go on with a late fee
    const n = over.reduce((s, x) => s - x.n, first.n) + on.length, posts = over.reduce((s, x) => s - x.posts, first.posts) + on.reduce((s, [, p]) => s + Number(p), 0);
    for (const x of over) x.li.hidden = true; months();
    $('#total').textContent = num(n); $('#posts').textContent = num(posts); show.textContent = 'See ' + num(n) + ' jobs'; document.title = document.title.replace(/: [\d,]+ Jobs/, '');
    for (const b of tabs) b.querySelector('i').hidden = true; for (const i of $$('label i', f)) i.remove(); for (const o of f.state.options) o.textContent = o.textContent.replace(/ \([\d,]+\)$/, '');
  }

  /** Rows are added as the reader comes near the end, so that a cheap phone never has to build a thousand at once. */
  function draw(more) {
    if (!more) { list.replaceChildren(); drawn = 0; }
    list.append(...shown.slice(drawn, drawn + STEP).map(row)); drawn = Math.min(shown.length, drawn + STEP);
  }
  async function run(write) {
    const me = ++turn, found = $('#found'), slow = setTimeout(() => { found.className = 'note'; found.textContent = 'The list is coming...'; }, 350);
    let all; try { all = await Lookup.vacancies(list.dataset.src); } finally { clearTimeout(slow); } if (me !== turn) return; // a newer key press is on its way
    found.className = 'vh';
    const want = words(q.value); let fits = want.length ? new Set(all.filter((v) => hits(v.text, want))) : null; if (fits && !fits.size) { const near = loose(q.value); fits = new Set(all.filter((v) => hits(v.names, near))); } // every row is searched once; a loose match looks at names only, not at the remarks
    const job = picked('work')[0] || '', field = job && words(job), state = f.state.value, edu = picked('edu')[0] || '', kind = picked('kind'), level = picked('level'), within = picked('within')[0] || '', sort = picked('sort')[0] || '', keep = mine && saved();
    const but = (v, no) => (!one || v.i === one || v.p === one) && (!state || v.s === state || (f.all.checked && v.s === 'all-india')) && (no === 'edu' || (vague ? v.q.join() === 'any' : !edu || canApply(edu, v.q))) && (!kind.length || kind.includes(v.k)) && (no === 'level' || !level.length || level.includes(v.l)) && (!within || (v.e && left(v.e) <= +within)) && (no === 'day' || !day || v.e === day) && (!keep || keep.has(v.i) || keep.has(v.p)) && (!fresh || v.y >= since) && (!f.anyone.checked || !v.v) && (!fits || fits.has(v)) && (!job || hits(v.head, field));
    shown = all.filter((v) => but(v));
    if (sort === 'posts') shown.sort((a, b) => b.n - a.n); else if (sort === 'new') { const t = Lookup.today, begun = (v) => (v.b && v.b <= t ? v.b : ''); shown.sort((a, b) => begun(b).localeCompare(begun(a))); }
    draw(); if (pages) pages.hidden = true;
    const n = shown.length, posts = shown.reduce((s, v) => s + v.n, 0), days = new Map(), levels = new Map(); let sum = 0;
    for (const v of all) { if (v.e && but(v, 'day')) days.set(v.e, (days.get(v.e) || 0) + 1); if (but(v, 'level')) { sum++; levels.set(v.l, (levels.get(v.l) || 0) + 1); } }
    for (const a of $$('a', strip)) { const c = days.get(a.dataset.d) || 0; a.parentNode.hidden = !c; a.querySelector('i').textContent = c + (c === 1 ? ' form' : ' forms'); const is = a.dataset.d === day; a.classList.toggle('on', is); is ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }
    months(); ran = true;
    for (const b of tabs) { const c = b.dataset.l ? levels.get(b.dataset.l) || 0 : sum, i = b.querySelector('i'); i.hidden = false; i.textContent = num(c); b.setAttribute('aria-pressed', String(b.dataset.l ? level.length === 1 && level[0] === b.dataset.l : !level.length)); b.disabled = !c; }
    $('#total').textContent = num(n); $('#posts').textContent = num(posts); const none = $('#none'), g = !n && want.length ? Lookup.guess(q.value, all.map((v) => v.text)) : ''; none.hidden = n > 0; none.querySelector('.guess')?.remove(); if (g) { const b = Lookup.make('button', 'mini guess', 'Search for ' + g); b.type = 'button'; b.addEventListener('click', () => { q.value = g; go(true); }); none.append(' ', b); }
    $('#found').textContent = n ? num(n) + (n === 1 ? ' job found' : ' jobs found') : 'No job found'; show.textContent = n ? 'See ' + num(n) + (n === 1 ? ' job' : ' jobs') : 'No job found';
    const open = edu && !vague ? all.filter((v) => { return v.q.join() === 'any' && but(v, 'edu'); }).length : 0, more = $('#more'); more.hidden = !open; more.querySelector('span').textContent = open === 1 ? '1 more job names its qualification only in the notice.' : num(open) + ' more jobs name their qualification only in the notice.';
    const said = [one && 'One chosen job', mine && 'My List', fresh && 'New jobs', f.anyone.checked && 'Without state condition', day && 'closing ' + Lookup.day(day), state && f.state.selectedOptions[0].text.replace(/ \(.*/, '') + (f.all.checked && state !== 'all-india' ? ' and All India' : ''), ...$$('[name=edu]:checked,[name=level]:checked,[name=kind]:checked', f).filter((x) => !(vague && x.name === 'edu')).map((x) => label(x) + (x.name === 'edu' ? ' passed' : '')), vague && 'See the notice', job && label($('[name=work]:checked')), within && within + ' days or less', q.value.trim() && `"${q.value.trim().slice(0, 30)}"`].filter(Boolean);
    on.hidden = !said.length; on.querySelector('span').textContent = said.join(', '); said.length ? opener.dataset.n = said.length : delete opener.dataset.n;
    $$('[name=edu],[name=work]', f).forEach((y) => { y.dataset.was = y.checked ? '1' : ''; });
    if (!write) return;
    if (state || edu) remember(state, edu); again0.hidden = true; if (news) news.hidden = true;
    const u = new URLSearchParams(); for (const [k, v] of [['id', one], ['q', q.value.trim()], ['state', state], ['all', state && !f.all.checked ? '0' : ''], ['edu', edu], ['work', job], ['within', within], ['sort', sort], ['on', day], ['saved', mine ? '1' : ''], ['new', fresh ? '1' : ''], ['anyone', f.anyone.checked ? '1' : '']]) if (v) u.set(k, v);
    kind.forEach((v) => u.append('kind', v)); level.forEach((v) => u.append('level', v));
    history.replaceState(null, '', '/sabhi-bharti/' + (String(u) ? '#' + u : '')); wide = true;
    if (list.getBoundingClientRect().top < 0) scrollTo({ top: $('.strip').offsetTop, behavior: 'instant' });
  }
  // Rows that do not fit what was chosen must not stand there as if they were the answer.
  const go = (write) => run(write).catch(() => { $('#found').className = 'note'; Lookup.failed($('#found'), () => go(write)); if (wide || write) { list.replaceChildren(); show.textContent = 'The list did not come'; } });
  const clear = () => { f.reset(); f.state.value = ''; f.all.checked = true; $$('input', f).forEach((x) => { if (x.name !== 'all') x.checked = !x.value; }); mine = fresh = false; remember(); day = one = ''; vague = false; q.value = ''; go(true); };

  let wait; q.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(() => go(true), 200); });
  // The whole list starts to come as soon as somebody turns to the search or the filters, not with the first letter.
  const early = () => { Lookup.vacancies(list.dataset.src).then(Lookup.warm).catch(() => {}); }; q.addEventListener('focus', early, { once: true }); opener.addEventListener('pointerdown', early, { once: true });
  // "Straight to the information": the address behind # belongs to the filters here, so the jump is made by hand.
  $('.skip').addEventListener('click', (e) => { e.preventDefault(); const h = $('h2.vh'); h.tabIndex = -1; h.focus(); });
  q.form.addEventListener('submit', (e) => { e.preventDefault(); q.blur(); go(true); });
  f.addEventListener('change', () => { vague = false; go(true); }); $('#more button').addEventListener('click', () => { vague = true; go(true); scrollTo({ top: 0, behavior: 'instant' }); });
  // A filled circle can be emptied again by touching it once more.
  f.addEventListener('click', (e) => { const x = e.target; if (['edu', 'work'].includes(x.name) && x.dataset.was === '1') { x.checked = false; x.dataset.was = ''; go(true); } });
  $('#clear').addEventListener('click', clear); $('#none button').addEventListener('click', clear); on.querySelector('button').addEventListener('click', clear);
  opener.addEventListener('click', () => sift.showModal()); sift.addEventListener('click', (e) => { if (e.target === sift) sift.close(); });
  strip.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; e.preventDefault(); day = day === a.dataset.d ? '' : a.dataset.d; go(true); });
  $('.strip .all').addEventListener('click', (e) => { e.preventDefault(); day = ''; go(true); });
  $('#lv').hidden = false; $('#lv').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; $$('[name=level]', f).forEach((x) => { x.checked = x.value === b.dataset.l; }); go(true); });

  // Near the end of what is drawn: add more. The first time this also fetches the whole list.
  const near = new IntersectionObserver(async (es) => {
    if (!es.some((e) => e.isIntersecting)) return;
    if (!shown.length && !wide) { if (!pages) return; try { const all = await Lookup.vacancies(list.dataset.src); if (wide) return; wide = true; const have = [...list.children].map((li) => li.id), last = all.findIndex((v) => 'v-' + v.i === have.at(-1)); shown = [...all.filter((v) => have.includes('v-' + v.i)), ...all.slice(last + 1).filter((v) => !have.includes('v-' + v.i))]; drawn = shown.length - (all.length - last - 1); pages.querySelector('[rel=next]')?.remove(); } catch { end.className = 'note'; Lookup.failed(end, () => { end.className = 'end-mark'; end.replaceChildren(); near.disconnect(); near.observe(end); }); return; } }
    if (drawn < shown.length) { draw(true); near.disconnect(); near.observe($('#none').nextElementSibling || $('#none')); }
  }, { rootMargin: '99999px 0px 900px 0px' });
  const end = document.createElement('p'); end.className = 'end-mark'; $('#none').after(end); near.observe(end);
  // A page made on an earlier day needs no download for this; the whole list is fetched when somebody searches, filters or reads on.
  late(); let asked = Lookup.today;
  const again = () => { if (document.hidden || Lookup.today === asked) return; asked = Lookup.today; late(); if (ran) go(false); }; document.addEventListener('visibilitychange', again); addEventListener('pageshow', again); // the next morning
  if ([...url.keys()].length) { wide = true; go(false); } else {
    if (last.s || last.e) { again0.querySelector('span').textContent = 'Your last filter: ' + [last.s && Lookup.STATE[last.s], last.e && label(last.e) + ' passed'].filter(Boolean).join(', '); again0.hidden = false; }
    if (news && since && news.dataset.in >= since) { news.querySelector('span').textContent = 'New jobs came since your last visit (' + Lookup.day(since) + ').'; news.hidden = false; }
  }
  again0.querySelector('button').addEventListener('click', () => { setState(last.s); if (last.e) last.e.checked = true; f.all.checked = last.all; go(true); });
  news?.querySelector('button').addEventListener('click', () => { fresh = true; go(true); });
})();
