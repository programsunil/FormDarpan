// "My list": posts and vacancies that were kept on this phone.
(async () => {
  'use strict';
  const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const posts = read('saved').filter((x) => x && /^[a-z0-9-]{1,90}$/.test(x.s)), keep = new Set(read('fd-list')), rows = document.getElementById('rows'), none = document.getElementById('saved-none');
  const news = (l) => document.getElementById('saved').replaceChildren(...l.map((x) => Lookup.item({ s: x.s, t: String(x.t).slice(0, 160) }))); news(posts);
  none.hidden = posts.length + keep.size > 0;
  if (!posts.length && !keep.size) return;
  try { const l = (await Lookup.vacancies(rows.dataset.src)).filter((v) => keep.has(v.i) || keep.has(v.p) || posts.some((x) => v.g === '/' + x.s + '/')); news(posts.filter((x) => !l.some((v) => v.g === '/' + x.s + '/'))); rows.replaceChildren(...l.map(Lookup.row)); none.hidden = posts.length + l.length > 0; } catch { none.hidden = false; none.textContent = 'सूची नहीं खुली। इंटरनेट जाँचकर पेज दोबारा खोलें।'; }
})();
