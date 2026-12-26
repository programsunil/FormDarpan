// "My list": posts and vacancies that were kept on this phone.
(() => {
  'use strict';
  const read = (k) => { try { const v = JSON.parse(localStorage.getItem(k) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const rows = document.getElementById('rows'), none = document.getElementById('saved-none'), empty = none.textContent;
  const news = (l) => document.getElementById('saved').replaceChildren(...l.map((x) => Lookup.item({ s: x.s, t: String(x.t).slice(0, 160) })));
  const run = async () => {
    const posts = read('saved').filter((x) => x && /^[a-z0-9-]{1,90}$/.test(x.s)), keep = new Set(read('fd-list')); news(posts); none.className = 'empty'; none.textContent = empty;
    if (!posts.length && !keep.size) { none.hidden = false; return; }
    none.hidden = false; none.textContent = 'सूची आ रही है…';
    try {
      const l = (await Lookup.vacancies(rows.dataset.src)).filter((v) => keep.has(v.i) || keep.has(v.p) || posts.some((x) => v.g === '/' + x.s + '/')); news(posts.filter((x) => !l.some((v) => v.g === '/' + x.s + '/')));
      rows.replaceChildren(...l.map(Lookup.row)); none.hidden = posts.length + l.length > 0; none.textContent = posts.length + l.length ? empty : 'आपकी रखी हुई भर्तियों की आखिरी तारीख निकल चुकी है।';
    } catch { Lookup.failed(none, run); }
  };
  run();
  // For a shared phone: everything this site keeps here is removed, nothing else.
  const wipe = document.getElementById('wipe'); wipe.hidden = false; wipe.addEventListener('click', async (e) => {
    if (!confirm('इस फोन से "मेरी सूची" और बिना इंटरनेट पढ़ने के लिए रखे पेज मिट जाएँगे। मिटाएँ?')) return;
    try { localStorage.removeItem('saved'); localStorage.removeItem('fd-list'); if ('caches' in window) for (const k of await caches.keys()) if (k !== 'help-v1') await caches.delete(k); /* that one holds only our page "no internet" */ e.target.textContent = 'मिटा दिया'; } catch { e.target.textContent = 'नहीं मिटा। ब्राउज़र की सेटिंग से साइट का डेटा मिटाएँ'; }
    document.getElementById('said').textContent = e.target.textContent; rows.replaceChildren(); run();
  });
})();
