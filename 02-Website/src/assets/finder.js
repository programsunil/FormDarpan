(() => {
  'use strict';
  const { make, num, canApply, tell } = Lookup, form = document.getElementById('finder'), found = document.getElementById('found'), hits = document.getElementById('hits'), rows = document.getElementById('rows'), more = document.getElementById('more');
  const ageOn = (dob, on) => { const [y, m, d] = dob.split('-').map(Number), [Y, M, D] = on.split('-').map(Number); return Y - y - (M < m || (M === m && D < d) ? 1 : 0); };
  const eng = (t) => { const n = make('i', '', t); n.lang = 'en'; return n; };
  const soon = (p) => (p.b && p.b > Lookup.today ? 1 : 0); // the form has not opened yet
  // No field of this form has a name, so nothing goes out when the button is pressed before this script runs.
  // Schooling, state and relaxation stay behind # so that they are still there after a look at one vacancy. The birth date is never written anywhere.
  const boxes = [...form.querySelectorAll('.omrs input')], was = new URLSearchParams(location.hash.slice(1)), show = () => found.scrollIntoView({ block: 'center', behavior: 'instant' }); let quiet = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dob = form.dob.value, st = form.st.value, relax = form.relax.checked, quals = boxes.filter((c) => c.checked).map((c) => c.value), can = (asked) => quals.some((q) => canApply(q, asked));
    const first = boxes[0], set = first.closest('fieldset'); found.className = 'lead';
    const err = document.getElementById('qual-err'); err.hidden = quals.length > 0; if (quals.length) err.textContent = ''; else tell(err, 'पहले अपनी Qualification चुनें: कम से कम एक गोला भरिए।', 'First choose your qualification: fill in at least one circle.');
    if (!quals.length) { found.textContent = ''; first.setAttribute('aria-invalid', 'true'); set.scrollIntoView({ block: 'center' }); first.focus({ preventScroll: true }); hits.replaceChildren(); rows.replaceChildren(); more.hidden = true; return; }
    first.removeAttribute('aria-invalid');
    const keep = new URLSearchParams(quals.map((q) => ['qual', q])); if (st) keep.set('state', st); if (relax) keep.set('relax', '1'); history.replaceState(null, '', '#' + keep);
    found.textContent = 'देख रहे हैं…';
    try {
      const [posts, vac] = await Promise.all([Lookup.load(), Lookup.vacancies(rows.dataset.src)]);
      const list = posts.filter((p) => {
        if (p.c !== 'job' && p.c !== 'admission') return false;
        if (p.x || (p.e && p.e < Lookup.today)) return false;
        if (st && p.r !== st && p.r !== 'all-india') return false;
        if (!p.q.includes('any') && !can(p.q)) return false;
        if (dob) {
          const age = ageOn(dob, p.o || Lookup.today);
          if (p.a[0] !== null && age < p.a[0]) return false;
          // Some boards count the upper limit on an earlier date than the lower one (`m`).
          if (!relax && p.a[1] !== null && (p.m ? ageOn(dob, p.m) : age) > p.a[1]) return false;
        }
        return true;
      }).sort((a, b) => soon(a) - soon(b) || (a.e || '9').localeCompare(b.e || '9'));
      // The short rows carry no age limits: they are shown apart and say so.
      const others = vac.filter((v) => !v.g && (!st || v.s === st || v.s === 'all-india') && can(v.q)), later = list.filter(soon).length, now = list.length - later;
      let hi = list.length ? [now === 1 ? 'आपके लिए 1 चालू Form मिला' : now ? `आपके लिए ${now} चालू Form मिले` : '', later ? `${now ? 'और ' : ''}${later} Form जल्द शुरू होंगे` : ''].filter(Boolean).join(', ') : 'अभी इस चुनाव पर कोई चालू Form नहीं है। State हटाकर या छूट वाला खाना चुनकर देखें।';
      let en = list.length ? [now && `${now} open ${now === 1 ? 'form fits' : 'forms fit'} what you chose`, later && `${later} ${later === 1 ? 'form opens' : 'forms open'} soon`].filter(Boolean).join(', ') + '.' : 'No open form fits this choice. Remove the state or tick the box for relaxation.';
      if (others.length) { hi = (list.length ? hi + '। ' : '') + `${num(others.length)} ${list.length ? 'और ' : ''}Jobs आपकी Qualification से मिलती हैं; उनकी Age Limit Notice में देखें।`; en = (list.length ? en + ' ' : '') + `${num(others.length)} ${list.length ? 'more ' : ''}${others.length === 1 ? 'job matches your qualification. ' : 'jobs match your qualification. '}${dob ? 'The age limit was not checked for them' : 'No age limit was checked, because no date of birth was given'}: see the notice.`; }
      tell(found, hi, en);
      hits.replaceChildren(...list.map((p) => {
        const li = Lookup.item(p), on = p.m || p.o;
        // "37 years at most" can mean that 37 years and one month is too old, so the edge is pointed out, never decided here.
        if (dob && on && p.a[1] !== null && ageOn(dob, on) >= p.a[1]) li.append(ageOn(dob, on) > p.a[1] ? make('small', 'edge', 'आपकी उम्र बिना छूट वाली Age Limit से ऊपर है। छूट मिलती है या नहीं, Notice में देखें।', eng('You are above the age limit without relaxation. See in the notice whether you get one.')) : make('small', 'edge', 'आप Age Limit के आखिरी किनारे पर हैं। Notice में जन्मतिथि की शर्त ज़रूर देखें।', eng('You are at the very edge of the age limit. Check the condition on the date of birth in the notice.')));
        else if (p.y) li.append(make('small', 'edge', 'Age Limit की पूरी बात पोस्ट में लिखी है, Form भरने से पहले वहाँ पढ़ें।', eng('The full rule on the age limit is in the post. Read it before you fill in the form.')));
        return li;
      }));
      rows.replaceChildren(...others.slice(0, 40).map(Lookup.row)); more.hidden = others.length <= 40;
      const many = (q) => others.filter((v) => canApply(q, v.q)).length, best = quals.reduce((a, b) => (many(b) > many(a) ? b : a)); // the list page takes one schooling
      more.firstElementChild.href = '/sabhi-bharti/#edu=' + encodeURIComponent(best) + (st ? '&state=' + encodeURIComponent(st) : '');
    } catch { Lookup.failed(found, () => form.requestSubmit()); }
    if (quiet) quiet = false; else show(); // coming back to the page keeps the place where the reader was
  });
  if (was.has('qual')) { for (const b of boxes) b.checked = was.getAll('qual').includes(b.value); if ([...form.st.options].some((o) => o.value === was.get('state'))) form.st.value = was.get('state'); form.relax.checked = was.has('relax'); if (boxes.some((b) => b.checked)) { quiet = true; form.requestSubmit(); } }
})();
