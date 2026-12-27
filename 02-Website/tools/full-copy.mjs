// One locked file with everything that is needed to start again on another computer: the history of the code and guides (git),
// the newest backup of posts, vacancies and settings, the activity log, and the search tools with their proofs (08-Khoj). Not in it: the login of the panel, its phone code and tokens.
//   node tools/full-copy.mjs <folder>             asks for a password (twice) and writes formdarpan-YYYY-MM-DD.copy
//   node tools/full-copy.mjs --open <file> <to>   asks for the password and unpacks into a new folder
import {
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
  readdirSync,
  statSync,
  lstatSync,
  rmSync,
  renameSync,
  mkdtempSync,
  cpSync,
} from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import * as crypto from 'node:crypto';
import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'node:crypto';
import { createInterface } from 'node:readline';
import { gzipSync, gunzipSync } from 'node:zlib';
import { runGit } from './git.mjs';
import { createStore } from '../admin/store.mjs';
import { passwordProblem } from '../admin/auth.mjs';
import { todayIST } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  MAGIC = Buffer.from('FDCOPY1\n'),
  COST = { m: 65536, t: 3, p: 1 };
/** Argon2id came with Node.js 24.7. No second, older method: a copy must open the same way everywhere, and on a new computer the newest Node.js is there anyway. */
const needArgon = () => {
  if (typeof crypto.argon2Sync !== 'function')
    throw new Error(
      `इस कंप्यूटर का Node.js पुराना है (${process.version}), इससे कॉपी न बन सकती है न खुल सकती है। nodejs.org से नया LTS रूप लगाएँ, फिर दोबारा चलाएँ। आपकी पोस्ट और पुरानी कॉपियाँ सुरक्षित हैं।`,
    );
};
const lock = (password, salt, c) =>
  crypto.argon2Sync('argon2id', {
    message: password.normalize('NFKC'),
    nonce: salt,
    parallelism: c.p,
    tagLength: 32,
    memory: c.m,
    passes: c.t,
  });
const sha = (b) => createHash('sha256').update(b).digest('hex'),
  NAME = /^(code\.bundle|(?:audit|releases)\.jsonl|backup-[\dTZ-]+\.json|PADHEN\.txt)$/;
/** The search tools and their proofs: programs and text, no saved PDFs or pictures. The same rule reads the names back, so that no name can lead out of the folder: plain folders, no dot at the start or end of a part, no device name of Windows. */
const SEARCH = '08-Khoj',
  FOUND = /^08-Khoj(?:\/(?!(?:con|prn|aux|nul|com\d|lpt\d)(?:[./]|$))[\p{L}\p{N}_-][\p{L}\p{M}\p{N} _.()+,=@&-]*(?<![ .]))+$/iu,
  KEEP = /\.(mjs|cjs|js|py|sh|ps1|bat|md|json|txt)$/i,
  BIGGEST = 50e6;
const known = (n) => NAME.test(n) || (FOUND.test(n) && KEEP.test(n));

/** AES-256-GCM: a changed or cut file does not open at all. */
export function seal(files, password, cost = COST) {
  const salt = randomBytes(16),
    iv = randomBytes(12),
    head = Buffer.from(
      JSON.stringify({ made: new Date().toISOString(), cost, salt: salt.toString('base64'), iv: iv.toString('base64') }) + '\n',
    );
  const list = Buffer.from(JSON.stringify([...files].map(([name, b]) => ({ name, size: b.length, sha: sha(b) }))) + '\n'),
    c = createCipheriv('aes-256-gcm', lock(password, salt, cost), iv);
  c.setAAD(head);
  const body = Buffer.concat([c.update(gzipSync(Buffer.concat([list, ...files.values()]))), c.final()]);
  return Buffer.concat([MAGIC, head, c.getAuthTag(), body]);
}
export function unseal(b, password) {
  if (!b.subarray(0, MAGIC.length).equals(MAGIC)) throw new Error('यह फॉर्म दर्पण की पूरी कॉपी वाली फाइल नहीं है');
  const end = b.indexOf(10, MAGIC.length) + 1,
    head = b.subarray(MAGIC.length, end),
    h = JSON.parse(head);
  const { m, t, p } = h.cost ?? {};
  if (!(m <= 1 << 20 && t <= 20 && p <= 8)) throw new Error('फाइल का ऊपर वाला हिस्सा सही नहीं है');
  const d = createDecipheriv('aes-256-gcm', lock(password, Buffer.from(h.salt, 'base64'), h.cost), Buffer.from(h.iv, 'base64'), {
    authTagLength: 16,
  });
  d.setAAD(head);
  d.setAuthTag(b.subarray(end, end + 16));
  let x;
  try {
    x = gunzipSync(Buffer.concat([d.update(b.subarray(end + 16)), d.final()]), { maxOutputLength: 2e9 });
  } catch {
    throw new Error('पासवर्ड गलत है, या फाइल खराब है');
  }
  const cut = x.indexOf(10) + 1,
    files = new Map();
  let at = cut;
  for (const f of JSON.parse(x.subarray(0, cut))) {
    const part = x.subarray(at, (at += f.size));
    if (!known(String(f.name)) || sha(part) !== f.sha) throw new Error('फाइल के अंदर कुछ गड़बड़ है: ' + String(f.name).slice(0, 60));
    files.set(f.name, part);
  }
  return { made: h.made, files };
}

/** Folder beside the copies with the program that can open them. */
const OPENER = 'kholne-wala',
  PARTS = ['admin', 'src', 'tools'],
  NOTED = 'opener.json';
/**
 * Fingerprint of that program, for the paper that holds the password: it lies unlocked on the stick, and somebody who had the stick could
 * swap it to learn the password. SHA-256 over "<sha256 of the file>  <its path>" per line, sorted; 06-Security/04 has the same in PowerShell.
 */
export function openerMark(tool) {
  const lines = [];
  const walk = (rel) => {
    for (const e of readdirSync(join(tool, rel), { withFileTypes: true })) {
      const n = `${rel}/${e.name}`;
      if (e.isDirectory()) walk(n);
      else lines.push(`${e.isFile() ? sha(readFileSync(join(tool, n))) : 'link'.padEnd(64)}  ${n}`);
    }
  };
  for (const d of PARTS) if (lstatSync(join(tool, d), { throwIfNoEntry: false })?.isDirectory()) walk(d);
  return lines.length
    ? sha(Buffer.from(lines.sort((a, b) => (a.slice(66) < b.slice(66) ? -1 : 1)).join('\n')))
        .slice(0, 20)
        .replace(/.{4}(?=.)/g, '$&-')
    : '';
}
/** Marks of all openers we have put on a stick, the newest last: two sticks may be used in turn, and the second one still holds the program of an earlier copy. */
const ourMarks = (root) => {
  try {
    const j = JSON.parse(readFileSync(join(root, 'data', NOTED), 'utf8'));
    return (Array.isArray(j) ? j : [j]).filter((x) => typeof x?.mark === 'string');
  } catch {
    return [];
  }
};
/** Was the program on the stick changed since we put it there? Our own note of it lies on the computer, not on the stick. */
function openerChanged(root, tool) {
  const now = openerMark(tool),
    known = ourMarks(root);
  const more = existsSync(tool) ? readdirSync(tool).filter((x) => !PARTS.includes(x)) : [];
  return [
    ...(known.length && now && !known.some((x) => x.mark === now)
      ? [
          'पेन ड्राइव पर रखा खोलने वाला प्रोग्राम वैसा नहीं मिला जैसा हमने कभी रखा था। किसी ने उसे बदला हो सकता है। अब नया रख दिया है। बीच में पेन ड्राइव वाले प्रोग्राम से कॉपी खोली थी तो इस कॉपी का पासवर्ड बदल दें।',
        ]
      : []),
    ...(more.length
      ? [`${OPENER} फोल्डर में कुछ ऐसा रखा है जो हमने नहीं रखा: ${more.slice(0, 3).join(', ')}। उसे न खोलें, देखकर हटा दें।`]
      : []),
  ];
}
const README = `यह फॉर्म दर्पण की पूरी कॉपी है।

code.bundle        पूरा कोड, पोस्ट, गाइड और उनके पुराने रूप (git)
backup-....json    सबसे नया बैकअप: पोस्ट, भर्ती सूची, नीति पेज, सेटिंग
audit.jsonl        किसने कब क्या किया
releases.jsonl     कौन सा रूप कब ऑनलाइन गया
08-Khoj            भर्ती खोजने के औज़ार और सबूत (सहेजी PDF और तस्वीरें नहीं)

नए कंप्यूटर पर वापस लाना:
1. nodejs.org से Node.js LTS और git-scm.com से Git for Windows लगाएँ।
2. यहीं PowerShell खोलकर चलाएँ:   git clone code.bundle "D:\\Research Website"
3. backup-....json को "D:\\Research Website\\02-Website\\data\\backups" में रखें (फोल्डर न हो तो बनाएँ)।
4. 08-Khoj फोल्डर की चीज़ें "D:\\Research Website\\08-Khoj" में डालें।
5. 02-Website में 5-backup-wapas-layen.bat चलाकर वही बैकअप लगाएँ।
6. 1-admin-kholen.bat चलाकर नया लॉगिन बनाएँ। पुराना लॉगिन इस कॉपी में नहीं है, जानबूझकर।
`;
/** Reads the search folder. Links and junctions are not followed, not even one in the place of the folder itself. A file that cannot go along, or the folder itself when it cannot be read, is named and never stops the copy. */
function searchFiles(home, say) {
  const files = new Map(),
    left = [];
  let links = 0;
  const walk = (rel) => {
    for (const e of readdirSync(join(home, rel), { withFileTypes: true })) {
      const n = rel + '/' + e.name;
      if (e.isSymbolicLink()) links++;
      else if (e.isDirectory()) {
        if (/^(node_modules|\.git)$/.test(e.name)) continue;
        try {
          walk(n);
        } catch {
          left.push(n);
        }
      } else if (e.isFile() && KEEP.test(n)) {
        try {
          if (!FOUND.test(n) || statSync(join(home, n)).size > BIGGEST) left.push(n);
          else files.set(n, readFileSync(join(home, n)));
        } catch {
          left.push(n);
        }
      }
    }
  };
  try {
    const top = lstatSync(join(home, SEARCH), { throwIfNoEntry: false });
    if (top?.isSymbolicLink()) links++;
    else if (top?.isDirectory()) walk(SEARCH);
  } catch (e) {
    say.push(`${SEARCH} फोल्डर खुल नहीं रहा (${e.code || e.message}), इसलिए उसकी कोई चीज़ इस कॉपी में नहीं है। बाकी सब कॉपी में है।`);
  }
  if (links) say.push(`${SEARCH} में ${links} जगह किसी और फोल्डर का रास्ता (link) है; वहाँ की चीज़ें कॉपी में नहीं हैं।`);
  if (left.length)
    say.push(`${SEARCH} की ${left.length} फाइलें कॉपी में नहीं आईं (नाम अजीब, बहुत बड़ी या खुल नहीं रही), जैसे ${left[0].slice(0, 80)}`);
  return files;
}
export function collect(root = ROOT, git = runGit) {
  const files = new Map([['PADHEN.txt', Buffer.from(README)]]),
    say = [],
    home = resolve(root, '..'),
    name = createStore(root).backup().name;
  files.set(name, readFileSync(join(root, 'data', 'backups', name)));
  const log = join(root, 'data', 'audit.jsonl');
  if (existsSync(log)) files.set('audit.jsonl', readFileSync(log));
  const sendings = join(root, 'data', 'releases.jsonl');
  if (existsSync(sendings)) files.set('releases.jsonl', readFileSync(sendings));
  if (existsSync(join(home, '.git'))) {
    const s = git(['status', '--porcelain'], home).text.split('\n').filter(Boolean).length;
    if (s) say.push(`${s} फाइलों के नए बदलाव अभी इतिहास में दर्ज नहीं हैं; बैकअप में पोस्ट और भर्तियों का नया रूप है, कोड का नहीं।`);
    const tmp = mkdtempSync(join(tmpdir(), 'copy-')),
      f = join(tmp, 'code.bundle');
    try {
      const r = git(['bundle', 'create', f, '--all'], home);
      if (r.code) throw new Error('कोड की कॉपी नहीं बनी: ' + r.out.slice(-300));
      files.set('code.bundle', readFileSync(f));
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  } else say.push('कोड का इतिहास (git) नहीं मिला, इसलिए कॉपी में कोड नहीं है।');
  for (const [n, b] of searchFiles(home, say)) files.set(n, b);
  return { files, say };
}
export function fullCopy({ root = ROOT, to, password, git = runGit, cost = COST, day = todayIST() }) {
  needArgon();
  if (/^\s*[\\/]{2}/.test(to)) throw new Error('नेटवर्क वाला फोल्डर नहीं चलता');
  if (!existsSync(to) || !statSync(to).isDirectory()) throw new Error('यह फोल्डर नहीं मिला: ' + to);
  const bad = passwordProblem(password);
  if (bad) throw new Error(bad);
  const f = join(to, `formdarpan-${day}.copy`),
    tool = join(to, OPENER);
  // A link in the place of our folder would lead the clearing below into somebody's other files.
  for (const x of [f, f + '.tmp', tool, ...PARTS.map((d) => join(tool, d))])
    if (lstatSync(x, { throwIfNoEntry: false })?.isSymbolicLink())
      throw new Error(
        `इस जगह पर हमारी फाइल नहीं, किसी और फोल्डर का रास्ता (link) रखा है: ${x}\nउसे हटाएँ, फिर दोबारा चलाएँ। कुछ नहीं मिटाया गया।`,
      );
  const { files, say } = collect(root, git),
    b = seal(files, password, cost);
  rmSync(f + '.tmp', { force: true });
  writeFileSync(f + '.tmp', b, { flush: true });
  // Read back from the stick before it gets its name: a copy that cannot be opened must never lie there looking finished.
  try {
    if (unseal(readFileSync(f + '.tmp'), password).files.size !== files.size)
      throw new Error('बनी हुई कॉपी दोबारा पढ़ने पर पूरी नहीं निकली');
  } catch (e) {
    rmSync(f + '.tmp', { force: true });
    throw e;
  }
  renameSync(f + '.tmp', f);
  // The program that opens the lock goes along: on a new computer nothing else would be there to do it. Only code, nothing secret.
  say.push(...openerChanged(root, tool));
  for (const d of PARTS) {
    rmSync(join(tool, d), { recursive: true, force: true });
    cpSync(join(ROOT, d), join(tool, d), { recursive: true, filter: (x) => statSync(x).isDirectory() || /\.(mjs|js|css|html)$/.test(x) });
  }
  const mark = openerMark(tool);
  try {
    writeFileSync(
      join(root, 'data', NOTED),
      JSON.stringify([...ourMarks(root).filter((x) => x.mark !== mark), { mark, on: day }].slice(-60)),
    );
  } catch {
    /* then the next copy cannot compare, nothing else */
  }
  const old = readdirSync(to)
    .filter((x) => /^formdarpan-\d{4}-\d\d-\d\d\.copy$/.test(x))
    .filter((x) => x.slice(11, 21) < day && lstatSync(join(to, x)).isFile())
    .sort()
    .slice(0, -7); // the copy just made always stays; files with a later date in their name are left alone and do not count
  for (const x of old) rmSync(join(to, x));
  // The first page of the panel asks for a new copy after some days. The day is noted now, while the stick is still in; a note that fails does not spoil the copy.
  try {
    const { backupDir } = JSON.parse(readFileSync(join(root, 'data', 'prefs.json'), 'utf8'));
    if (backupDir) createStore(root).backupTrouble(backupDir);
  } catch {
    /* no second place set, or nothing can be written: the panel looks by itself when it is open */
  }
  return { file: f, size: b.length, names: [...files.keys()], say, gone: old.length, opener: tool, mark };
}
export function openCopy({ file, to, password }) {
  needArgon();
  const { made, files } = unseal(readFileSync(file), password),
    dir = resolve(to);
  if (existsSync(dir) && readdirSync(dir).length) throw new Error('यह फोल्डर खाली नहीं है: ' + dir);
  mkdirSync(dir, { recursive: true });
  for (const [n, b] of files) {
    mkdirSync(dirname(join(dir, n)), { recursive: true });
    writeFileSync(join(dir, n), b);
  }
  return { made, dir, names: [...files.keys()] };
}
/** The password is typed unseen. */
function ask(q) {
  return new Promise((ok) => {
    process.stdout.write(q);
    const r = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    r._writeToOutput = () => {};
    r.question('', (a) => {
      r.close();
      process.stdout.write('\n');
      ok(a);
    });
  });
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    clean = (s) =>
      String(s ?? '')
        .replace(/["\r\n]/g, '')
        .trim();
  try {
    needArgon(); // before the password is asked
    if (a[0] === '--open') {
      const r = openCopy({ file: clean(a[1]), to: clean(a[2]), password: await ask('कॉपी का पासवर्ड (लिखते समय दिखेगा नहीं): ') });
      console.log(`खुल गई (${r.made.slice(0, 10)} की)। यहाँ रखी है: ${r.dir}\nपहले PADHEN.txt पढ़ें।`);
    } else {
      const prefs = join(ROOT, 'data', 'prefs.json'),
        to = clean(a[0]) || (existsSync(prefs) ? JSON.parse(readFileSync(prefs, 'utf8')).backupDir : '');
      if (!to) throw new Error('पेन ड्राइव का फोल्डर नहीं बताया, जैसे E:\\backup');
      console.log(
        'इस कॉपी के लिए एक पासवर्ड बनाएँ: चार-पाँच बेमेल शब्द। इसे कागज़ पर लिखकर घर में रखें।\nपासवर्ड भूल गए तो यह कॉपी कोई नहीं खोल सकता, मैं भी नहीं।',
      );
      const p = await ask('पासवर्ड (लिखते समय दिखेगा नहीं): ');
      if (p !== (await ask('वही पासवर्ड दोबारा: '))) throw new Error('दोनों पासवर्ड अलग हैं');
      const r = fullCopy({ to, password: p });
      r.say.forEach((x) => console.log('ध्यान दें: ' + x));
      console.log(
        `बन गई और दोबारा पढ़कर देख ली: ${basename(r.file)}, ${(r.size / 1048576).toFixed(1)} MB\nजगह: ${r.file}\nइसे खोलने वाला प्रोग्राम भी साथ रख दिया: ${r.opener}\nउसकी पहचान: ${r.mark}  (इसे पासवर्ड वाले कागज़ पर लिख लें)${r.gone ? `\nसबसे पुरानी ${r.gone} कॉपी हटा दी; आखिरी 8 रहती हैं।` : ''}`,
      );
    }
  } catch (e) {
    console.error('नहीं हुआ: ' + e.message);
    process.exitCode = 1;
  }
}
