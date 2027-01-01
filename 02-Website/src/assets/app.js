// Runs on every page. No tracking, no network calls except the offline helper (service worker).
(() => {
  'use strict';
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const make = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids); return n; };
  const made = $('.foot time')?.getAttribute('datetime') || ''; // the day this page was made
  // The menu in the header: a tap beside it or Escape closes it again.
  const menu = $('.menu details'); if (menu) {
    document.addEventListener('click', (e) => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    menu.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
  }
  // What came into the list since the last day this phone was here. Two days are kept, on the phone only: today and the one before.
  const since = (() => {
    const phone = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), now = phone < made ? made : phone, real = (d) => (/^\d{4}-\d\d-\d\d$/.test(d) && d < now ? d : '');
    try { const [day = '', old = ''] = (localStorage.getItem('fd-seen') || '').split(' '); if (day !== now) localStorage.setItem('fd-seen', now + ' ' + real(day)); return real(day === now ? old : day); } catch { return ''; }
  })();
  if (since && $('body')) { $('body').dataset.since = since; for (const li of $$('.rows>li[data-y]')) if (li.dataset.y >= since) $$('.o b', li).at(-1).after(make('b', 'k new', 'New')); }
  let today; const days = (to) => Math.round((Date.parse(to) - Date.parse(today)) / 864e5);

  const turned = new Set(); // rows that went on with the day of the late fee while this page was open
  /** Counts every "days left" again: the page may have been built days ago, or the reader comes back to it the next morning. */
  function count() {
    const phone = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10), now = phone < made ? made : phone; if (now === today) return; today = now; let gone = 0; const lost = new Map(); // date in India; a clock that is behind the page is wrong
    // After the usual last date the one with late fee counts, where there is one.
    const turn = (el, k) => { const l = el.dataset.late; if (!l || days(el.dataset[k]) >= 0) return false; el.dataset[k] = l; delete el.dataset.late; return true; }, LATE = 'Late Fee के साथ';
    for (const el of $$('.chip[data-to]')) {
      if (turn(el, 'to')) el.dataset.fee = '';
      const from = el.dataset.from, to = el.dataset.to;
      if (from && today < from) continue;
      let key = 'open', text = 'Form चालू';
      if (to) { const n = days(to); if (n < 0) { key = 'closed'; text = 'Form बंद'; } else { key = n <= 5 ? 'last' : 'open'; text = n === 0 ? 'आज आखिरी दिन' : n + ' दिन बाकी'; } }
      el.className = 'chip ' + key; el.textContent = (el.dataset.fee !== undefined && key !== 'closed' ? 'Late Fee: ' : '') + text;
    }
    for (const c of $$('.d[data-end]')) {
      if (turn(c, 'end')) { const t = $('time', c), who = $('.o', c.closest('li')); if (t) { t.dateTime = c.dataset.end; t.textContent = c.dataset.then; } if (who && !$('.late', who)) $('span', who).before(make('b', 'k late', LATE + (c.dataset.guess === undefined ? '' : ' (संभावित)')), ' '); turned.add(c.closest('li')); const n = $('.n', c.closest('li')); if (n?.textContent === 'Last Date संभावित') n.remove(); else if (n?.textContent === 'Form शुरू होने की तारीख और Last Date संभावित') n.textContent = 'Form शुरू होने की तारीख संभावित'; }
      const n = days(c.dataset.end); if (n < 0) { const s = c.closest('.lvl'); lost.set(s, (lost.get(s) || 0) + 1); c.closest('li')?.remove(); gone++; continue; }
      c.className = 'd ' + (n <= 7 ? 'hot' : n <= 21 ? 'warm' : 'far') + (n < 2 ? ' now' : ''); $('b', c).textContent = n < 1 ? 'आज' : n === 1 ? 'कल' : n; $('i', c).textContent = n < 2 ? 'तक ही Last Day' : 'दिन days';
    }
    for (const s of $$('[data-left]')) { const n = days(s.dataset.left); s.textContent = n < 0 ? 'बंद हो गई' : n < 1 ? 'आज तक ही' : n + ' दिन बाकी'; }
    for (const b of $$('[data-ics]')) { turn(b, 'ics'); if (days(b.dataset.ics) < 0) b.remove(); } // nothing to be reminded of any more
    // The chart of days on the home page: days that are over go, and the names "today" and "tomorrow" move on.
    for (const li of $$('.sky li[data-d]')) { const n = days(li.dataset.d); if (n < 0) li.remove(); else if (n < 2) $('span:not(.z)', li).textContent = n ? 'कल' : 'आज'; }
    // Numbers of an earlier day: the rows in sight are counted again, what cannot be counted here goes, and the big number says of which day it is.
    if (made && made < today) {
      const first = (l) => l.some((li) => !turned.has(li)); // a row that only goes on with a late fee does not prove that those behind it are still there
      for (const s of $$('.lvl')) {
        const box = $('.rows', s), i = $('h2 i', s), n = $$('.rows>li', s).length, sure = s.classList.contains('cut') ? first($$('.rows>li', s)) : n; if (!box) continue; if (i) { i.textContent = (s.classList.contains('cut') ? Number(i.textContent.replace(/\D/g, '')) - (lost.get(s) || 0) : n).toLocaleString('en-IN'); i.hidden = !sure; }
        // "cut": the page carries only the first of them, the others stand in the full list behind a.more.
        if (!n) $('.rest', s)?.remove();
        if (!n) box.replaceWith(make('p', 'empty', s.classList.contains('cut') ? 'यहाँ दिखाई गई Jobs की Last Date निकल चुकी है। और खुली Jobs पूरी List में हैं। The last date of the jobs shown here is over. The full list has more.' : 'यहाँ की सब Jobs की Last Date निकल चुकी है। The last date of all jobs here is over.'));
      }
      // The sentence under the heading of a state. The earliest dates come first: while a row is left, only the rows that went are missing from the total. Without a row nobody here knows it.
      const sum = $('.ph .count'); if (sum) { if ($('.lvl.cut') ? first($$('.rows>li')) : $('.rows>li')) sum.textContent = (Number(sum.textContent.replace(/\D/g, '')) - gone).toLocaleString('en-IN'); else sum.closest('p').hidden = true; }
      for (const a of $$('a.more')) a.textContent = a.textContent.replace(/\d[\d,]* /, '');
      for (const n of $$('.omr span,.omr small,.steps5 a b,.states a b')) n.hidden = true;
      const head = $('.hero .now'), soon = $('section.soon'), sub = soon && $('.sub', soon); // a post has a .big.soon of its own
      if (head) { const on = (l) => new Date(made).toLocaleDateString(l, { day: 'numeric', month: 'long', timeZone: 'UTC' }), en = $('small', head); $('span', head).textContent = 'सरकारी Jobs ' + on('hi-IN') + ' को खुली थीं'; if (en) en.textContent = 'Government jobs open on ' + on('en-IN'); }
      if (sub) sub.hidden = true; if (soon && !$('.rows li', soon)) $('h2', soon).hidden = true;
    }
    const big = $('.big[data-big]');
    if (big) { if (turn(big, 'big')) { $('.til', big).replaceChildren(LATE, make('br'), make('strong', '', big.dataset.then)); $('progress', big)?.remove(); $('.ends', big)?.remove(); } const n = days(big.dataset.big); big.classList.toggle('now', n < 1); $('b', big).textContent = n < 0 ? 'बंद' : n || 'आज'; $('p span', big).textContent = n < 0 ? 'हो चुका' : n < 1 ? 'आखिरी दिन' : 'दिन बाकी'; const bar = $('progress', big); if (bar) bar.value = Math.max(0, -days(big.dataset.from)); if (n < 0) { big.classList.add('done'); for (const a of $$('.act [data-kind=apply]')) a.remove(); } }
    for (const ol of $$('.route ol')) {
      let next = false;
      for (const li of $$('li[data-on]', ol)) { const past = li.dataset.on < today; li.className = past ? 'done' : next ? 'wait' : 'now'; if (!past) next = true; }
      let over = false;
      for (const li of [...ol.children].reverse()) { if (li.dataset.on) over ||= li.dataset.on <= today; else if (over) li.remove(); }
    }
  }
  count(); addEventListener('pageshow', (e) => { if (e.persisted) count(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden) count(); });

  // Saved posts stay in this browser only.
  const post = document.querySelector('.post[data-slug]');
  const read = () => { try { const v = JSON.parse(localStorage.getItem('saved') || '[]'); return Array.isArray(v) ? v.slice(0, 200) : []; } catch { return []; } };
  const btn = document.querySelector('[data-save]');
  if (post && btn) {
    const { slug, title } = post.dataset;
    const draw = () => { btn.textContent = read().some((x) => x.s === slug) ? 'List में है, हटाएँ' : 'मेरी List में रखें'; };
    btn.addEventListener('click', () => {
      const list = read(); const i = list.findIndex((x) => x.s === slug);
      if (i >= 0) list.splice(i, 1); else list.unshift({ s: slug, t: title });
      try { localStorage.setItem('saved', JSON.stringify(list)); draw(); say(i >= 0 ? 'List से हटा दिया' : 'मेरी List में रख दिया'); } catch { btn.textContent = 'इस ब्राउज़र में Save नहीं हो सका'; say(btn.textContent); }
    });
    draw(); btn.hidden = false;
  }

  /** Says a short result to people who listen to the page. Inside an open sheet the line has to be in the sheet. */
  const say = (t) => { const p = $('dialog[open] [role=status]') || $('#said'); if (p) p.textContent = t; };
  /** The bar at the bottom of a phone never covers what the keyboard has reached. */
  document.addEventListener('focusin', (e) => { const bar = $$('.act,.dock,.tabs').find((b) => getComputedStyle(b).position === 'fixed' && b.offsetHeight && !b.contains(e.target)); if (!bar || !e.target.matches(':focus-visible') || e.target.closest('dialog,.act,.dock,.tabs')) return; requestAnimationFrame(() => { const over = e.target.getBoundingClientRect().bottom + 6 - bar.getBoundingClientRect().top; if (over > 0) scrollBy({ top: over, behavior: 'instant' }); }); });

  /** A row that moves sideways follows the keyboard: a browser leaves a thing alone that is half in sight. */
  document.addEventListener('focusin', (e) => { const l = e.target.closest('.strip ol,.toc ol,.lv,.sky'); if (!l || !e.target.matches(':focus-visible')) return; const a = e.target.getBoundingClientRect(), b = l.getBoundingClientRect(), left = a.right > b.right ? a.right - b.right + 8 : a.left < b.left ? a.left - b.left - 8 : 0; if (left) l.scrollBy({ left, behavior: 'instant' }); });

  /** The share sheet of the phone; a computer without one copies the text instead. */
  const send = async (title, url, b) => {
    try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(title + '\n' + url); const t = b.lastElementChild || b, old = t.textContent; t.textContent = 'Copy हो गया'; say('Copy हो गया'); setTimeout(() => { t.textContent = old; }, 2000); } } catch { /* closed by the reader */ }
  };
  const go = $('#share'); if (go) go.hidden = false; if (go && post) go.addEventListener('click', () => send(post.dataset.title, location.origin + location.pathname, go));

  // Vacancies kept on this phone, and the sheet that opens when a row is touched.
  const KEY = 'fd-list', kept = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.slice(0, 500) : []; } catch { return []; } };
  // The remarks in English come in one file of their own, when the first vacancy is opened.
  let remarks; const inEnglish = (id) => { const url = $('#said')?.dataset.en; if (!url) return Promise.resolve(''); remarks ||= fetch(url).then((r) => { if (!r.ok) throw new Error(url); return r.json(); }); return remarks.then((l) => (Object.hasOwn(l, id) ? l[id] : ''), () => { remarks = undefined; return ''; }); };
  let sheet;
  function open(li) {
    if (!sheet) { sheet = make('dialog'); sheet.id = 'one'; sheet.setAttribute('aria-labelledby', 'one-h'); document.body.append(sheet); sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); }); }
    const title = $('h3 a', li).textContent, id = li.id.slice(2), d = li.dataset, h = make('h2', '', title), shut = make('button', 'x', '\u00d7'), dl = make('dl'), cell = $('.d', li).cloneNode(true), note = $('.n', li), hi = $('.hi', li);
    h.id = 'one-h'; shut.type = 'button'; shut.setAttribute('aria-label', 'बंद करें'); shut.addEventListener('click', () => sheet.close());
    const links = $$('.l a', li), date = (s) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('Sept', 'Sep'), start = d.b && date(d.b); // "18 Jan 2027", as in the rows
    for (const [k, v] of [['State', d.s], ['विभाग Department', $('.o span', li).textContent + (d.o ? ', ' + d.o : '')], ['Total Posts', d.n > 0 ? Number(d.n).toLocaleString('en-IN') : 'Notice में देखें'], ['Qualification', $('.f span', li).textContent], ['Job Type', $('.k:not(.late):not(.new):not(.rule)', li)?.textContent], ['राज्य की शर्त State condition', $('.k.rule', li) && 'उसी राज्य या इलाके का निवास, पढ़ाई या पंजीकरण चाहिए, Notice में देखें। Residence, schooling or registration there is needed'], ['Late Fee', $('.k.late', li) && 'आम Last Date निकल चुकी है, अब Form Late Fee के साथ ही भरेगा। Only with a late fee now'], ['Apply', $('.l span', li)?.textContent || (links.some((a) => a.textContent === 'Form') ? 'Offline' : 'Online')], ['Form शुरू', start], ['Advt No', d.a], ['Notice से मिलान, Checked', d.c && date(d.c) + (d.h ? '' : ', कंप्यूटर से, by computer')]]) if (v) dl.append(make('div', '', make('dt', '', k), make('dd', '', v)));
    const keep = make('button', 'mini'), share = make('button', 'mini', 'Share करें'), paint = () => { const is = kept().includes(id); keep.setAttribute('aria-pressed', String(is)); keep.textContent = is ? 'List में है, हटाएँ' : 'मेरी List में रखें'; }; keep.type = share.type = 'button';
    keep.addEventListener('click', () => { const l = kept(), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.unshift(id); try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { keep.textContent = 'इस ब्राउज़र में Save नहीं हो सका'; say(keep.textContent); return; } const none = document.getElementById('saved-none'); if (none) { li.hidden = i >= 0; none.hidden = !!$('#rows li:not([hidden]),#saved li'); } paint(); say(i >= 0 ? 'List से हटा दिया' : 'मेरी List में रख दिया'); }); paint();
    share.addEventListener('click', () => send(title, location.origin + '/sabhi-bharti/#id=' + id, share));
    const told = make('p', 'vh'); told.setAttribute('role', 'status');
    const body = make('div', 'sb', cell, dl); if (hi) cell.before(make('p', 'hi', hi.textContent)); if (note) { const m = make('p', 'note', 'The conditions above are in Hindi. They can say who may apply, so read the notice before you apply.'); m.lang = 'en'; body.append(make('p', 'n', note.textContent), m); inEnglish(id).then((t) => { if (t) { m.className = 'n en'; m.textContent = t; } }); } const wrong = make('a', '', 'गलती बताएँ'), mail = $('[data-mail]')?.dataset.mail; wrong.href = mail ? 'mailto:' + mail + '?subject=' + encodeURIComponent('गलती: ' + title + ' (' + id + ')') : '/contact/'; body.append(make('p', 'pair', keep, share), make('p', 'note', 'Form भरने से पहले Notice ज़रूर पढ़ें। कुछ गलत दिखे तो ', wrong, '।' + (note ? '' : ' Read the notice before you apply.')), told);
    const foot = make('div', 'sf', ...links.map((a) => { const b = a.cloneNode(true); b.className = a.textContent === 'Notice' ? 'btn alt' : 'btn'; b.textContent = { Notice: 'Notice पढ़ें', Form: 'Form देखें' }[a.textContent] || 'Apply Online'; return b; }));
    sheet.replaceChildren(make('div', 'sh', h, shut), body, foot); sheet.showModal(); body.scrollTop = 0;
  }
  // Rows with a page of their own open that page; the others open the sheet.
  document.addEventListener('click', (e) => { const a = e.target.closest('.rows h3 a'); if (!a || !a.target || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(a.closest('li')); });

  // The small menu of a post follows the reader.
  const toc = $$('.toc a');
  if (toc.length) {
    const seen = new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) for (const a of toc) { const is = a.hash === '#' + e.target.id; a.classList.toggle('on', is); if (is) a.closest('ol').scrollTo({ left: a.offsetLeft - 80 }); } }, { rootMargin: '-60px 0px -70% 0px' });
    for (const a of toc) { const h = document.getElementById(a.hash.slice(1)); if (h) seen.observe(h); }
  }

  // "Remind me": makes a calendar file inside the browser.
  const ics = document.querySelector('[data-ics]');
  if (post && ics) {
    ics.hidden = false;
    ics.addEventListener('click', () => {
      const d = ics.dataset.ics.replace(/-/g, '');
      const t = ('Last Date: ' + post.dataset.title).replace(/([\\;,])/g, '\\$1').replace(/\r\n?|\n/g, '\\n');
      // The format allows 75 bytes a line: longer ones go on after a line break and one space, never inside a letter.
      const fold = (s) => { let out = '', n = 0; for (const c of s) { const b = c < '\x80' ? 1 : c < '\u0800' ? 2 : c.length > 1 ? 4 : 3; if (n + b > 75) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
      const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//portal//reminder//HI', 'BEGIN:VEVENT', 'UID:' + post.dataset.slug + '@' + location.hostname, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + d, 'SUMMARY:' + t, 'URL:' + location.origin + location.pathname, 'BEGIN:VALARM', 'TRIGGER:-P2D', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n');
      const a = make('a');
      a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = post.dataset.slug + '.ics'; a.click(); say('Reminder की फाइल बन गई'); const was = ics.textContent; ics.textContent = 'फाइल बन गई, उसे खोलकर Save करें'; setTimeout(() => { ics.textContent = was; }, 4000);
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  }

  if (typeof requestAnimationFrame === 'function' && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches)) {
    const roll = (el, n) => {
      const t0 = performance.now(), dur = 650;
      const step = (now) => {
        const p = Math.min(1, Math.max(0, (now - t0) / dur)), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(n * e).toLocaleString('en-IN');
        if (p < 1) requestAnimationFrame(step); else el.textContent = n.toLocaleString('en-IN');
      };
      requestAnimationFrame(step);
    };
    const nums = $$('.hero .now b,.sky b i,.omr span,.steps5 a b,.states a b,.fig b,.f b,.big b').map((el) => {
      const t = el.textContent.trim();
      const n = /^\d[\d,]*$/.test(t) ? Number(t.replaceAll(',', '')) : 0;
      return n > 0 ? [el, n] : null;
    }).filter(Boolean);
    if (nums.length && typeof IntersectionObserver === 'function') {
      const map = new Map(nums);
      const io = new IntersectionObserver((es) => {
        for (const e of es) if (e.isIntersecting) { io.unobserve(e.target); const n = map.get(e.target); if (n) roll(e.target, n); }
      }, { threshold: 0.1 });
      for (const [el] of nums) io.observe(el);
    } else for (const [el, n] of nums) roll(el, n);
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const url = window.trustedTypes ? window.trustedTypes.createPolicy('sw', { createScriptURL: () => '/sw.js' }).createScriptURL('') : '/sw.js';
    navigator.serviceWorker.register(url).catch(() => {});
  }
})();
