(() => {
  'use strict';
  const { num, words, hits, plain } = Lookup, q = (new URLSearchParams(location.search).get('q') || '').slice(0, 60).trim();
  const found = document.getElementById('found'), list = document.getElementById('hits'), rows = document.getElementById('rows'), more = document.getElementById('more');
  document.getElementById('q').value = q;
  let want = words(q), where = 'text';
  if (!q) return;
  if (!want.length) { location.replace('/sabhi-bharti/'); return; } // only words like "government job": that is the whole list
  const run = async () => { found.className = 'lead'; found.textContent = 'Searching...'; try {
    const [posts, all] = await Promise.all([Lookup.load(), Lookup.vacancies(rows.dataset.src)]);
    const text = (p) => plain(p.t + ' ' + p.k); if (!all.some((v) => hits(v.text, want)) && !posts.some((p) => hits(text(p), want))) { want = Lookup.loose(q); where = 'names'; }
    const own = new Set(all.map((v) => v.g).filter(Boolean)), news = posts.filter((p) => !own.has('/' + p.s + '/') && hits(text(p), want)).sort((a, b) => (a.e && a.e < Lookup.today ? 1 : 0) - (b.e && b.e < Lookup.today ? 1 : 0) || b.u.localeCompare(a.u)).slice(0, 30), jobs = all.filter((v) => hits(v[where], want));
    if (news.length + jobs.length) found.textContent = `"${q}": ${jobs.length ? num(jobs.length) + (jobs.length === 1 ? ' job open' : ' jobs open') : ''}${jobs.length && news.length ? ' and ' : ''}${news.length ? num(news.length) + (news.length === 1 ? ' Update' : ' Updates') : ''}`; else found.textContent = `"${q}": nothing found. Try a shorter name, such as police, BPSC or the name of your district.`;
    if (!news.length && !jobs.length) { const g = Lookup.guess(q, [...all.map((v) => v.text), ...posts.map(text)]); if (g) { const a = Lookup.make('a', '', g); a.href = '/search/?q=' + encodeURIComponent(g); found.textContent = `"${q}": nothing found. Did you mean`; found.append(' ', a, '?'); } }
    if (!news.length && !jobs.length) { const a = Lookup.make('a', '', 'tell us'), mail = document.querySelector('[data-mail]')?.dataset.mail; a.href = mail ? `mailto:${mail}?subject=${encodeURIComponent('Not found: ' + q)}` : '/contact/'; found.append(' Should it have been there? ', a, '.'); }
    list.replaceChildren(...news.map(Lookup.item)); rows.replaceChildren(...jobs.slice(0, 40).map(Lookup.row));
    if (jobs.length > 40) { more.hidden = false; more.firstElementChild.href = '/sabhi-bharti/#q=' + encodeURIComponent(q); more.firstElementChild.textContent = 'See all ' + num(jobs.length) + ' jobs'; }
  } catch { Lookup.failed(found, run); } };
  run();
})();
