(() => {
  'use strict';
  const utc = (y, m, d) => Date.UTC(y, m, d);
  const lastDay = (y, m) => new Date(utc(y, m + 1, 0)).getUTCDate();
  /** Completed years, months and days between two YYYY-MM-DD dates. */
  function age(dob, on) {
    const [y, m, d] = dob.split('-').map(Number), [Y, M, D] = on.split('-').map(Number);
    const at = (n) => { const yy = y + Math.floor((m - 1 + n) / 12), mm = (m - 1 + n) % 12; return utc(yy, mm, n % 12 ? Math.min(d, lastDay(yy, mm)) : d); }; // born on 29 February: a year completes on 1 March, as in finder.js
    let n = (Y - y) * 12 + (M - m);
    if (n >= 0 && at(n) > utc(Y, M - 1, D)) n--;
    return n < 0 ? null : { y: Math.floor(n / 12), m: n % 12, d: Math.round((utc(Y, M - 1, D) - at(n)) / 864e5) };
  }
  const f = document.getElementById('age'), out = document.getElementById('out');
  const on = new URLSearchParams(location.search).get('on');
  if (on && /^\d{4}-\d{2}-\d{2}$/.test(on)) f.on.value = on;
  // The browser's own bubble speaks the language of the phone, which may be English.
  for (const [i, m] of [[f.dob, 'Enter the date of birth'], [f.on, 'Enter the date for which you need the age']]) { i.addEventListener('invalid', () => i.setCustomValidity(m)); i.addEventListener('input', () => i.setCustomValidity('')); }
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const a = age(f.dob.value, f.on.value);
    out.classList.toggle('bad', !a); out.textContent = a ? `Your age: ${a.y} years, ${a.m} months, ${a.d} days` : 'The date of birth is after the other date. Check both dates.';
  });
})();
