// "My list": posts and vacancies that were kept on this phone.
(() => {
  'use strict';
  const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const rows = document.getElementById('rows'), none = document.getElementById('saved-none'), empty = [...none.childNodes];
  const news = (l) => document.getElementById('saved').replaceChildren(...l.map((x) => Lookup.item({ s: x.s, t: String(x.t).slice(0, 160) })));
  const run = async () => {
    const posts = read('saved').filter((x) => x && /^[a-z0-9-]{1,90}$/.test(x.s)), keep = new Set(read('fd-list')); news(posts); none.className = 'empty'; none.replaceChildren(...empty);
    if (!posts.length && !keep.size) { none.hidden = false; return; }
    none.hidden = false; none.textContent = 'The list is coming...';
    try {
      const l = (await Lookup.vacancies(rows.dataset.src)).filter((v) => keep.has(v.i) || keep.has(v.p) || posts.some((x) => v.g === '/' + x.s + '/')); news(posts.filter((x) => !l.some((v) => v.g === '/' + x.s + '/')));
      rows.replaceChildren(...l.map(Lookup.row)); none.hidden = posts.length + l.length > 0; if (posts.length + l.length) none.replaceChildren(...empty); else none.textContent = 'The Last Date of your saved jobs is over.';
    } catch { Lookup.failed(none, run); }
  };
  run();
  // For a shared phone: everything this site keeps here is removed, nothing else.
  const wipe = document.getElementById('wipe'); wipe.hidden = false; wipe.addEventListener('click', async (e) => {
    if (!confirm('Delete "My List" and the pages kept for offline reading from this phone?')) return;
    try { localStorage.removeItem('saved'); localStorage.removeItem('fd-list'); localStorage.removeItem('fd-filter'); localStorage.removeItem('fd-seen'); if ('caches' in window) for (const k of await caches.keys()) if (k !== 'help-v1') await caches.delete(k); /* that one holds only our page "no internet" */ e.target.textContent = 'Deleted'; } catch { e.target.textContent = 'Not deleted: clear the data of this website in your browser settings'; }
    document.getElementById('said').textContent = e.target.textContent; rows.replaceChildren(); run();
  });
})();
