(() => {
  'use strict';
  const { num, words, hits, plain, tell } = Lookup, q = (new URLSearchParams(location.search).get('q') || '').slice(0, 60).trim();
  const found = document.getElementById('found'), list = document.getElementById('hits'), rows = document.getElementById('rows'), more = document.getElementById('more');
  document.getElementById('q').value = q;
  let want = words(q), where = 'text';
  if (!q) return;
  if (!want.length) { location.replace('/sabhi-bharti/'); return; } // only words like "सरकारी नौकरी": that is the whole list
  const run = async () => { found.className = 'lead'; found.textContent = 'खोज रहे हैं…'; try {
    const [posts, all] = await Promise.all([Lookup.load(), Lookup.vacancies(rows.dataset.src)]);
    const text = (p) => plain(p.t + ' ' + p.k + ' ' + (p.n || '')); if (!all.some((v) => hits(v.text, want)) && !posts.some((p) => hits(text(p), want))) { want = Lookup.loose(q); where = 'names'; }
    const own = new Set(all.map((v) => v.g).filter(Boolean)), news = posts.filter((p) => !own.has('/' + p.s + '/') && hits(text(p), want)).sort((a, b) => (a.e && a.e < Lookup.today ? 1 : 0) - (b.e && b.e < Lookup.today ? 1 : 0) || b.u.localeCompare(a.u)).slice(0, 30), jobs = all.filter((v) => hits(v[where], want));
    if (news.length + jobs.length) found.textContent = `"${q}" के लिए ${jobs.length ? num(jobs.length) + (jobs.length === 1 ? ' Job खुली है' : ' Jobs खुली हैं') : ''}${jobs.length && news.length ? ' और ' : ''}${news.length ? num(news.length) + (news.length === 1 ? ' Update' : ' Updates') : ''}`; else tell(found, `"${q}" नहीं मिला। छोटा नाम लिखकर देखें, जैसे पुलिस, BPSC या अपने जिले का नाम।`, 'Nothing found. Try a shorter name, such as police, BPSC or the name of your district.');
    if (!news.length && !jobs.length) { const g = Lookup.guess(q, [...all.map((v) => v.text), ...posts.map(text)]); if (g) { const a = Lookup.make('a', '', g); a.href = '/search/?q=' + encodeURIComponent(g); tell(found, `"${q}" नहीं मिला। क्या आप यह खोज रहे थे?`, 'Nothing found. Did you mean:'); found.append(' ', a); } }
    if (!news.length && !jobs.length) { const a = Lookup.make('a', '', 'हमें बताएँ'), mail = document.querySelector('[data-mail]')?.dataset.mail; a.href = mail ? `mailto:${mail}?subject=${encodeURIComponent('नहीं मिला: ' + q)}` : '/contact/'; found.append(' यह होना चाहिए था? ', a, '।'); }
    list.replaceChildren(...news.map(Lookup.item)); rows.replaceChildren(...jobs.slice(0, 40).map(Lookup.row));
    if (jobs.length > 40) { more.hidden = false; more.firstElementChild.href = '/sabhi-bharti/#q=' + encodeURIComponent(q); more.firstElementChild.textContent = 'सभी ' + num(jobs.length) + ' Jobs देखें'; }
  } catch { Lookup.failed(found, run); } };
  run();
})();
