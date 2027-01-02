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
    const turn = (el, k) => { const l = el.dataset.late; if (!l || days(el.dataset[k]) >= 0) return false; el.dataset[k] = l; delete el.dataset.late; return true; }, LATE = 'With late fee';
    for (const el of $$('.chip[data-to]')) {
      if (turn(el, 'to')) el.dataset.fee = '';
      const from = el.dataset.from, to = el.dataset.to;
      if (from && today < from) continue;
      let key = 'open', text = 'Form open';
      if (to) { const n = days(to); if (n < 0) { key = 'closed'; text = 'Form closed'; } else { key = n <= 5 ? 'last' : 'open'; text = n === 0 ? 'Last day today' : n + (n === 1 ? ' day left' : ' days left'); } }
      el.className = 'chip ' + key; el.textContent = (el.dataset.fee !== undefined && key !== 'closed' ? 'Late Fee: ' : '') + text;
    }
    for (const c of $$('.d[data-end]')) {
      if (turn(c, 'end')) { const t = $('time', c), who = $('.o', c.closest('li')); if (t) { t.dateTime = c.dataset.end; t.textContent = c.dataset.then; } if (who && !$('.late', who)) $('span', who).before(make('b', 'k late', LATE + (c.dataset.guess === undefined ? '' : ' (expected)')), ' '); turned.add(c.closest('li')); const n = $('.n', c.closest('li')); if (n?.textContent === 'Last Date expected') n.remove(); else if (n?.textContent === 'Start date of the form and Last Date expected') n.textContent = 'Start date of the form expected'; }
      const n = days(c.dataset.end); if (n < 0) { const s = c.closest('.lvl'); lost.set(s, (lost.get(s) || 0) + 1); c.closest('li')?.remove(); gone++; continue; }
      c.className = 'd ' + (n <= 7 ? 'hot' : n <= 21 ? 'warm' : 'far') + (n < 2 ? ' now' : ''); $('b', c).textContent = n < 1 ? 'Today' : n; $('i', c).textContent = n < 1 ? 'last day' : n === 1 ? 'day left' : 'days left';
    }
    for (const li of $$('.news li[data-d]')) if (days(li.dataset.d) < 0) li.remove();
    for (const s of $$('[data-left]')) { const n = days(s.dataset.left); s.textContent = n < 0 ? 'closed' : n < 1 ? 'until today only' : n + (n === 1 ? ' day left' : ' days left'); }
    for (const b of $$('[data-ics]')) { turn(b, 'ics'); if (days(b.dataset.ics) < 0) b.remove(); } // nothing to be reminded of any more
    // The chart of days on the home page: days that are over go, and the name "today" moves on.
    for (const li of $$('.sky li[data-d]')) { const n = days(li.dataset.d); if (n < 0) li.remove(); else if (!n) $('span:not(.z)', li).textContent = 'Today'; }
    // Numbers of an earlier day: the rows in sight are counted again, what cannot be counted here goes, and the big number says of which day it is.
    if (made && made < today) {
      const first = (l) => l.some((li) => !turned.has(li)); // a row that only goes on with a late fee does not prove that those behind it are still there
      for (const s of $$('.lvl')) {
        const box = $('.rows', s), i = $('h2 i', s), n = $$('.rows>li', s).length, sure = s.classList.contains('cut') ? first($$('.rows>li', s)) : n; if (!box) continue; if (i) { i.textContent = (s.classList.contains('cut') ? Number(i.textContent.replace(/\D/g, '')) - (lost.get(s) || 0) : n).toLocaleString('en-IN'); i.hidden = !sure; }
        // "cut": the page carries only the first of them, the others stand in the full list behind a.more.
        if (!n) $('.rest', s)?.remove();
        if (!n) box.replaceWith(make('p', 'empty', s.classList.contains('cut') ? 'The last date of the jobs shown here is over. The full list has more.' : 'The last date of all jobs here is over.'));
      }
      // The sentence under the heading of a state. The earliest dates come first: while a row is left, only the rows that went are missing from the total. Without a row nobody here knows it.
      const sum = $('.ph .count'); if (sum) { if ($('.lvl.cut') ? first($$('.rows>li')) : $('.rows>li')) sum.textContent = (Number(sum.textContent.replace(/\D/g, '')) - gone).toLocaleString('en-IN'); else sum.closest('p').hidden = true; }
      for (const a of $$('a.more')) a.textContent = a.textContent.replace(/\d[\d,]* /, '');
      for (const n of $$('.omr span,.omr small,.steps5 a b,.states a b')) n.hidden = true;
      const head = $('.hero .now'), soon = $('section.soon'), sub = soon && $('.sub', soon); // a post has a .big.soon of its own
      if (head) $('span', head).textContent = 'government jobs were open on ' + new Date(made).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'UTC' });
      if (sub) sub.hidden = true; if (soon && !$('.rows li', soon)) $('h2', soon).hidden = true;
    }
    const big = $('.big[data-big]');
    if (big) { if (turn(big, 'big')) { $('.til', big).replaceChildren(LATE, make('br'), make('strong', '', big.dataset.then)); $('progress', big)?.remove(); $('.ends', big)?.remove(); } const n = days(big.dataset.big); big.classList.toggle('now', n < 1); $('b', big).textContent = n < 0 ? 'Closed' : n || 'Today'; $('p span', big).textContent = n < 0 ? 'form over' : n < 1 ? 'last day' : n === 1 ? 'day left' : 'days left'; const bar = $('progress', big); if (bar) bar.value = Math.max(0, -days(big.dataset.from)); if (n < 0) { big.classList.add('done'); for (const a of $$('.act [data-kind=apply]')) a.remove(); } }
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
    const draw = () => { btn.textContent = read().some((x) => x.s === slug) ? 'In My List, remove' : 'Keep in My List'; };
    btn.addEventListener('click', () => {
      const list = read(); const i = list.findIndex((x) => x.s === slug);
      if (i >= 0) list.splice(i, 1); else list.unshift({ s: slug, t: title });
      try { localStorage.setItem('saved', JSON.stringify(list)); draw(); say(i >= 0 ? 'Removed from the list' : 'Kept in My List'); } catch { btn.textContent = 'This browser could not save it'; say(btn.textContent); }
    });
    draw(); btn.hidden = false;
  }

  /** Says a short result to people who listen to the page. Inside an open sheet the line has to be in the sheet. */
  const say = (t) => { const p = $('dialog[open] [role=status]') || $('#said'); if (p) p.textContent = t; };
  /** The bar at the bottom of a phone never covers what the keyboard has reached. */
  document.addEventListener('focusin', (e) => { const bar = $$('.act,.dock,.tabs').find((b) => getComputedStyle(b).position === 'fixed' && b.offsetHeight && !b.contains(e.target)); if (!bar || !e.target.matches(':focus-visible') || e.target.closest('dialog,.act,.dock,.tabs')) return; requestAnimationFrame(() => { const over = e.target.getBoundingClientRect().bottom + 6 - bar.getBoundingClientRect().top; if (over > 0) scrollBy({ top: over, behavior: 'instant' }); }); });

  /** A row that moves sideways follows the keyboard: a browser leaves a thing alone that is half in sight. */
  document.addEventListener('focusin', (e) => { const l = e.target.closest('.strip ol,.toc ol,.lv,.sky'); if (!l || !e.target.matches(':focus-visible')) return; const a = e.target.getBoundingClientRect(), b = l.getBoundingClientRect(), left = a.right > b.right ? a.right - b.right + 8 : a.left < b.left ? a.left - b.left - 8 : 0; if (left) l.scrollBy({ left, behavior: 'instant' }); });

  /** The share sheet of the phone; a computer without one copies the text instead. `text` carries the facts, so that a friend sees them before the link is opened. */
  const send = async (title, url, b, text = title) => {
    try { if (navigator.share) await navigator.share({ title, text, url }); else { await navigator.clipboard.writeText(text + '\n' + url); const t = b.lastElementChild || b, old = t.textContent; t.textContent = 'Copied'; say('Copied'); setTimeout(() => { t.textContent = old; }, 2000); } } catch { /* closed by the reader */ }
  };
  const go = $('#share'); if (go) go.hidden = false; if (go && post) go.addEventListener('click', () => { const url = location.origin + location.pathname, wa = $('a.mini[href*="?text="]'); send(post.dataset.title, url, go, wa ? new URL(wa.href).searchParams.get('text').split('\n').slice(0, -1).join('\n') : undefined); });

  // Vacancies kept on this phone, and the sheet that opens when a row is touched.
  const KEY = 'fd-list', kept = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.slice(0, 500) : []; } catch { return []; } };
  let sheet;
  function open(li) {
    if (!sheet) { sheet = make('dialog'); sheet.id = 'one'; sheet.setAttribute('aria-labelledby', 'one-h'); document.body.append(sheet); sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); }); }
    const title = $('h3 a', li).textContent, id = li.id.slice(2), d = li.dataset, h = make('h2', '', title), shut = make('button', 'x', '\u00d7'), dl = make('dl'), cell = $('.d', li).cloneNode(true), note = $('.n', li);
    h.id = 'one-h'; shut.type = 'button'; shut.setAttribute('aria-label', 'Close'); shut.addEventListener('click', () => sheet.close());
    const links = $$('.l a', li), date = (s) => new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).replace('Sept', 'Sep'), start = d.b && date(d.b); // "18 Jan 2027", as in the rows
    for (const [k, v] of [['State', d.s], ['Department', $('.o span', li).textContent], ['Total Posts', d.n > 0 ? Number(d.n).toLocaleString('en-IN') : 'See the notice'], ['Qualification', $('.f span', li).textContent], ['Job Type', $('.k:not(.late):not(.new):not(.rule)', li)?.textContent], ['State condition', $('.k.rule', li) && 'Residence, schooling or registration in that state or area is needed, see the notice'], ['Late Fee', $('.k.late', li) && 'The usual Last Date is over; the form is taken only with a late fee now'], ['Apply', $('.l span', li)?.textContent || (links.some((a) => a.textContent === 'Form') ? 'Offline' : 'Online')], ['Form starts', start], ['Advt No', d.a], ['Compared with the notice', d.c && date(d.c) + (d.h ? '' : ', by computer')]]) if (v) dl.append(make('div', '', make('dt', '', k), make('dd', '', v)));
    const keep = make('button', 'mini'), share = make('button', 'mini', 'Share'), paint = () => { const is = kept().includes(id); keep.setAttribute('aria-pressed', String(is)); keep.textContent = is ? 'In My List, remove' : 'Keep in My List'; }; keep.type = share.type = 'button';
    keep.addEventListener('click', () => { const l = kept(), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else l.unshift(id); try { localStorage.setItem(KEY, JSON.stringify(l)); } catch { keep.textContent = 'This browser could not save it'; say(keep.textContent); return; } const none = document.getElementById('saved-none'); if (none) { li.hidden = i >= 0; none.hidden = !!$('#rows li:not([hidden]),#saved li'); } paint(); say(i >= 0 ? 'Removed from the list' : 'Kept in My List'); }); paint();
    const end = $('.d', li).dataset.end, page = location.origin + '/sabhi-bharti/#id=' + id;
    share.addEventListener('click', () => send(title, page, share, [title, ...[['Posts', Number(d.n) > 0 && Number(d.n).toLocaleString('en-IN')], ['Last Date', end && date(end)], ['Qualification', $('.f span', li).textContent]].filter((x) => x[1]).map((x) => x.join(': '))].join('\n')));
    const ring = end >= today && make('button', 'mini', 'Remind me'); if (ring) { ring.type = 'button'; ring.addEventListener('click', () => remind(title, id, end, page, ring)); }
    const told = make('p', 'vh'); told.setAttribute('role', 'status');
    const body = make('div', 'sb', cell, dl); if (note) body.append(make('p', 'n', ...note.cloneNode(true).childNodes)); const wrong = make('a', '', 'Report a mistake'), mail = $('[data-mail]')?.dataset.mail; wrong.href = mail ? 'mailto:' + mail + '?subject=' + encodeURIComponent('Mistake: ' + title + ' (' + id + ')') : '/contact/'; body.append(make('p', 'pair', keep, share, ...(ring ? [ring] : [])), make('p', 'note', 'Read the notice before you fill in the form. If something looks wrong, ', wrong, '.'), told);
    const foot = make('div', 'sf', ...links.map((a) => { const b = a.cloneNode(true); b.className = a.textContent === 'Notice' ? 'btn alt' : 'btn'; b.textContent = { Notice: 'Read the notice', Form: 'See the form' }[a.textContent] || 'Apply Online'; return b; }));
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

  /** "Remind me": makes a calendar file inside the browser. */
  function remind(title, slug, day, url, ics) {
      const d = day.replace(/-/g, '');
      const t = ('Last Date: ' + title).replace(/([\\;,])/g, '\\$1').replace(/\r\n?|\n/g, '\\n');
      // The format allows 75 bytes a line: longer ones go on after a line break and one space, never inside a letter.
      const fold = (s) => { let out = '', n = 0; for (const c of s) { const b = c < '\x80' ? 1 : c < '\u0800' ? 2 : c.length > 1 ? 4 : 3; if (n + b > 75) { out += '\r\n '; n = 1; } out += c; n += b; } return out; };
      const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//portal//reminder//EN', 'BEGIN:VEVENT', 'UID:' + slug + '@' + location.hostname, 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + d, 'SUMMARY:' + t, 'URL:' + url, 'BEGIN:VALARM', 'TRIGGER:-P2D', 'ACTION:DISPLAY', 'DESCRIPTION:' + t, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].map(fold).join('\r\n');
      const a = make('a');
      a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' })); a.download = slug + '.ics'; a.click(); say('The reminder file is ready'); const was = ics.textContent; ics.textContent = 'The file is ready, open and save it'; setTimeout(() => { ics.textContent = was; }, 4000);
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  const ics = document.querySelector('[data-ics]');
  if (post && ics) { ics.hidden = false; ics.addEventListener('click', () => remind(post.dataset.title, post.dataset.slug, ics.dataset.ics, location.origin + location.pathname, ics)); }

  // Only the one big number counts up: many small ones would stand wrong for half a second.
  const big = $('.hero .now b'), sum = Number(big?.textContent.replace(/\D/g, ''));
  if (sum && typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:no-preference)').matches) {
    const t0 = performance.now(), step = (t) => { const p = Math.min(1, Math.max(0, (t - t0) / 650)); big.textContent = Math.round(sum * (1 - (1 - p) ** 3)).toLocaleString('en-IN'); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    const url = window.trustedTypes ? window.trustedTypes.createPolicy('sw', { createScriptURL: () => '/sw.js' }).createScriptURL('') : '/sw.js';
    navigator.serviceWorker.register(url).catch(() => {});
  }
})();
