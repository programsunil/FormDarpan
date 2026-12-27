// The black window of Windows 10 has no Hindi letters: every one becomes an empty box. The .bat files therefore show
// the same text in Latin letters, the way people write Hindi on the phone ("pahle panel band karen").
const CONS = {
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  ङ: 'n',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ञ: 'n',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'f',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  ळ: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
};
const DOT = { ज: 'z', ड: 'r', ढ: 'rh', फ: 'f', क: 'q', ख: 'kh', ग: 'g' };
const VOW = { अ: 'a', आ: 'aa', इ: 'i', ई: 'i', उ: 'u', ऊ: 'u', ऋ: 'ri', ए: 'e', ऐ: 'ai', ऍ: 'e', ऑ: 'o', ओ: 'o', औ: 'au' };
const SIGN = { 'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ॅ': 'e', 'ॉ': 'o', 'ो': 'o', 'ौ': 'au' };

// English words come back in their own spelling, and a few Hindi ones as people type them.
const KNOWN = {
  पैनल: 'panel',
  एडमिन: 'admin',
  पासवर्ड: 'password',
  ब्राउज़र: 'browser',
  कंप्यूटर: 'computer',
  साइट: 'site',
  साइटें: 'sites',
  पेज: 'page',
  फाइल: 'file',
  फाइलें: 'files',
  लाइव: 'live',
  लिंक: 'link',
  विंडो: 'window',
  रिजल्ट: 'result',
  बैकअप: 'backup',
  फोल्डर: 'folder',
  स्कैन: 'scan',
  सेटिंग: 'setting',
  लॉगिन: 'login',
  ईमेल: 'email',
  डोमेन: 'domain',
  नोटिस: 'notice',
  प्रोग्राम: 'program',
  प्रीव्यू: 'preview',
  में: 'mein',
  फिर: 'phir',
  लिए: 'liye',
  यह: 'yeh',
  वह: 'woh',
};

function word(w) {
  if (Object.hasOwn(KNOWN, w)) return KNOWN[w];
  const u = []; // one entry per letter: c = consonant, v = vowel (null = the unwritten "a"), n = nasal sign
  for (const ch of w) {
    const last = u.at(-1);
    if (CONS[ch]) u.push({ c: CONS[ch], raw: ch, v: null, n: '' });
    else if (VOW[ch]) u.push({ c: '', v: VOW[ch], n: '' });
    else if (!last) u.push({ c: '', v: ch === 'ॐ' ? 'om' : '', n: '' });
    else if (ch === '़') last.c = DOT[last.raw] ?? last.c;
    else if (SIGN[ch]) last.v = SIGN[ch];
    else if (ch === '्') last.v = '';
    else if (ch === 'ं' || ch === 'ँ') last.n = 'n';
    else if (ch === 'ः') last.n = 'h';
  }
  // The unwritten "a" is silent at the end of a word and between two spoken syllables: apne, not apane.
  for (let i = u.length - 1; i > 0; i--) {
    if (u[i].v !== null || u[i].n) continue;
    const next = u[i + 1];
    if (!next || (u[i - 1].v !== '' && next.c && next.v !== '' && next.v !== null)) u[i].v = '';
  }
  return u.map((x, i) => x.c + (x.v ?? 'a') + (x.n === 'n' && /^[pbm]/.test(u[i + 1]?.c ?? '') ? 'm' : x.n)).join('');
}
/** Hindi text in Latin letters; everything that is not Hindi stays as it is. */
export const roman = (t) =>
  String(t)
    .normalize('NFC')
    .replace(/[।॥]/g, '.')
    .replace(/[\u0966-\u096f]/g, (d) => String(d.charCodeAt(0) - 0x966))
    .replace(/[\u0900-\u0963\u0970-\u097f]+/g, word);
