// Resizes a photo inside the browser. Nothing is uploaded.
(() => {
  'use strict';
  const f = document.getElementById('photo'), out = document.getElementById('out'), prev = document.getElementById('prev'), dl = document.getElementById('dl');
  const blobAt = (c, q) => new Promise((ok) => c.toBlob(ok, 'image/jpeg', q));
  let last = null; const say = (m, bad = true) => { out.className = 'lead ' + (bad ? 'bad' : 'good'); out.textContent = m; };
  f.file.addEventListener('invalid', () => f.file.setCustomValidity('Choose a photo first')); f.file.addEventListener('input', () => f.file.setCustomValidity(''));
  // The browser's own bubble speaks the language of the phone, which may be English.
  for (const [i, n] of [[f.w, 'Width'], [f.h, 'Height'], [f.kb, 'KB']]) { i.required = true; i.addEventListener('invalid', () => i.setCustomValidity(`${n}: write a whole number between ${i.min} and ${i.max}`)); i.addEventListener('input', () => i.setCustomValidity('')); }
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const file = f.file.files[0]; const w = Number(f.w.value), h = Number(f.h.value), max = Number(f.kb.value) * 1024;
    prev.hidden = dl.hidden = true;
    if (!file || file.size > 40 * 1048576) { say('Choose a photo (smaller than 40 MB).'); return; }
    if (![w, h, max].every((n) => n > 0) || w > 4000 || h > 4000) { say('Write correct numbers for width, height and KB.'); return; }
    try {
      const img = await createImageBitmap(file);
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.imageSmoothingQuality = 'high';
      const k = Math.max(w / img.width, h / img.height); // fill the frame, trim the extra from the sides
      g.drawImage(img, (w - img.width * k) / 2, (h - img.height * k) / 2, img.width * k, img.height * k);
      let lo = 0.05, hi = 0.95, best = await blobAt(c, hi);
      if (best.size > max) { best = null; for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2, b = await blobAt(c, mid); if (b.size <= max) { best = b; lo = mid; } else hi = mid; } }
      if (!best) { say('This size is not possible in so few KB. Lower width and height, or allow more KB.'); return; }
      if (last) URL.revokeObjectURL(last);
      last = URL.createObjectURL(best); prev.src = last; dl.href = last; prev.hidden = dl.hidden = false;
      say(`Photo ready: ${w} × ${h} pixels, ${(best.size / 1024).toFixed(1)} KB`, false);
    } catch { say('This photo did not open. Choose a JPG or PNG photo.'); }
  });
})();
