(() => {
  'use strict';
  const { num, words, hits, plain } = Lookup, q = (new URLSearchParams(location.search).get('q') || '').slice(0, 60).trim();
  const found = document.getElementById('found'), list = document.getElementById('hits'), rows = document.getElementById('rows'), more = document.getElementById('more');
  document.getElementById('q').value = q;
  const want = words(q);
  if (!q) return;
  if (!want.length) { location.replace('/sabhi-bharti/'); return; } // only words like "सरकारी नौकरी": that is the whole list
  const run = async () => { found.textContent = 'खोज रहे हैं…'; try {
    const [posts, all] = await Promise.all([Lookup.load(), Lookup.vacancies(rows.dataset.src)]);
    const own = new Set(all.map((v) => v.g).filter(Boolean)), news = posts.filter((p) => !own.has('/' + p.s + '/') && hits(plain(p.t + ' ' + p.k), want)).sort((a, b) => (a.e && a.e < Lookup.today ? 1 : 0) - (b.e && b.e < Lookup.today ? 1 : 0) || b.u.localeCompare(a.u)).slice(0, 30), jobs = all.filter((v) => hits(v.text, want));
    found.textContent = news.length + jobs.length ? `"${q}" के लिए ${jobs.length ? num(jobs.length) + (jobs.length === 1 ? ' खुली भर्ती' : ' खुली भर्तियाँ') : ''}${jobs.length && news.length ? ' और ' : ''}${news.length ? num(news.length) + (news.length === 1 ? ' सूचना' : ' सूचनाएँ') : ''}` : `"${q}" नहीं मिला। छोटा नाम लिखकर देखें, जैसे पुलिस, BPSC या अपने जिले का नाम।`;
    if (!news.length && !jobs.length) { const g = Lookup.guess(q, [...all.map((v) => v.text), ...posts.map((p) => plain(p.t + ' ' + p.k))]); if (g) { const a = Lookup.make('a', '', g); a.href = '/search/?q=' + encodeURIComponent(g); found.textContent = `"${q}" नहीं मिला। क्या आप यह खोज रहे थे: `; found.append(a); } }
    list.replaceChildren(...news.map(Lookup.item)); rows.replaceChildren(...jobs.slice(0, 40).map(Lookup.row));
    if (jobs.length > 40) { more.hidden = false; more.firstElementChild.href = '/sabhi-bharti/#q=' + encodeURIComponent(q); more.firstElementChild.textContent = 'सभी ' + num(jobs.length) + ' भर्तियाँ देखें'; }
  } catch { Lookup.failed(found, run); } };
  run();
})();
