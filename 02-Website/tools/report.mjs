// Runs every check one after the other and writes one page in plain Hindi: what was looked at, when, and what came out.
//   node tools/report.mjs      takes about five minutes; the page is 00-Yojana/06-test-report.md
// The part below the line "हाथ से" belongs to people. It is kept as it is.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from '../build.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { dateHi, inr, todayIST } from '../src/lib/util.mjs';
import { checkAccess } from './check-access.mjs';
import { checkScreen } from './check-screen.mjs';
import { speed } from './speed.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  PAGE = join(ROOT, '..', '00-Yojana', '06-test-report.md'),
  BY_HAND = '## हाथ से होने वाली जाँच';
const HAND = `${BY_HAND}

यह हिस्सा आपका है। प्रोग्राम इसे नहीं बदलता। जाँच हो जाए तो तारीख और नतीजा लिखें।

| क्या | कैसे | कब की | नतीजा |
|---|---|---|---|
| असली सस्ता फोन | होम, भर्ती सूची, खोज और एक पोस्ट खोलें | | |
| iPhone (Safari) | किसी का iPhone 5 मिनट के लिए लें; छँटाई और "कैलेंडर में याद दिलाएँ" भी दबाएँ | | |
| Firefox | कंप्यूटर पर एक बार | | |
| बोलकर पढ़ने वाला (TalkBack) | फोन की सेटिंग → Accessibility → TalkBack; होम, खोज, एक भर्ती, फॉर्म का लिंक | | |
| Excel | पैनल से निकाली फाइल असली Excel में खोलें, एक तारीख बदलें, वापस लाएँ | | |
| लाइव साइट | 4-live-site-janchen.bat, डोमेन चालू होने के बाद | | |
| बैकअप से वापसी | 5-backup-wapas-layen.bat सिर्फ देखने के लिए चलाएँ (LAGAO न लिखें) | | |
`;

/** The scan needs a real address and name; with the settings still open it runs on a copy with invented ones. */
export function trialScan(ads) {
  const dir = mkdtempSync(join(tmpdir(), 'report-'));
  try {
    for (const d of ['src', 'content', 'official-domains.json', 'site.config.json', 'package.json'])
      cpSync(join(ROOT, d), join(dir, d), { recursive: true });
    const f = join(dir, 'site.config.json'),
      c = JSON.parse(readFileSync(f, 'utf8'));
    Object.assign(c, {
      url: 'https://test-portal.in',
      ownerName: 'Test',
      city: 'Patna',
      email: 'a@test-portal.in',
      grievanceEmail: 'b@test-portal.in',
      securityEmail: 'c@test-portal.in',
    });
    if (ads)
      Object.assign(c.ads, {
        mode: 'live',
        client: 'ca-pub-1234567890123456',
        slots: { postTop: '1111111111', postMid: '2222222222', postEnd: '3333333333' },
      });
    writeFileSync(f, JSON.stringify(c));
    const r = build({ root: dir, out: join(dir, 'live'), production: true, write: false }),
      s = scanFiles(r.files, {
        site: c,
        base: 'https://test-portal.in',
        listed: JSON.parse(readFileSync(join(dir, 'official-domains.json'), 'utf8')).domains.map((d) => d.domain),
      });
    return { ...r, bad: [...s.problems, ...s.hosts.map((h) => 'अनजान बाहरी साइट: ' + h)] };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export async function report({ say = console.log } = {}) {
  const rows = [],
    add = (what, how, bad, more = []) => {
      rows.push({ what, how, bad, more });
      say(`${bad ? 'गड़बड़' : 'ठीक'}: ${what} (${how})`);
    };
  const built = build({ root: ROOT }),
    dist = join(ROOT, 'dist');
  const t = spawnSync(process.execPath, [join(ROOT, 'tools', 'run-tests.mjs')], { cwd: ROOT, encoding: 'utf8', windowsHide: true }),
    pass = /(\d+) टेस्ट पास/.exec(t.stdout)?.[1];
  add(
    'सब टेस्ट',
    pass ? `${pass} पास, 0 फेल` : 'कुछ फेल हुए',
    !!t.status,
    t.status ? [...t.stdout.matchAll(/^✖ (.+)$/gm)].slice(0, 12).map((m) => m[1]) : [],
  );
  for (const ads of [false, true]) {
    const s = trialScan(ads);
    add(
      `भेजने से पहले का सुरक्षा स्कैन, विज्ञापन ${ads ? 'चालू' : 'बंद'}`,
      `${s.pages} पेज, ${s.files.size} फाइलें, ${s.bad.length} गड़बड़`,
      s.bad.length > 0,
      s.bad.slice(0, 12),
    );
  }
  const screen = await checkScreen({ dir: dist }),
    access = await checkAccess({ dir: dist }); // one after the other: two windows at once disturb each other's keyboard
  add(
    'हर लिंक और बटन छूकर, तीन स्क्रीन पर (360, 768, 1280)',
    `${screen.pages} पेज, ${inr(screen.touched)} बार छुआ, ${screen.out.length} गड़बड़`,
    screen.out.length > 0,
    screen.out.slice(0, 12).map((x) => `${x.page} (${x.width}): ${x.bad[0]}`),
  );
  add(
    'सब पढ़ सकें: छोटी स्क्रीन, दुगने अक्षर, कीबोर्ड, रंग का अंतर, नाम',
    `${access.looked} बार खोला, ${access.out.length} गड़बड़`,
    access.out.length > 0,
    access.out.slice(0, 12).map((x) => `${x.page} (${x.view}): ${x.bad[0]}`),
  );
  const v = await speed({ dir: dist }),
    s1 = (ms) => (ms / 1000).toFixed(1);
  add(
    'सस्ते फोन और धीमे 4G पर स्पीड (नकली, इसी कंप्यूटर पर)',
    `सबसे धीमा पेज ${s1(Math.max(...v.rows.map((r) => r.main)))} सेकंड; सीमा 2.5`,
    v.bad.length > 0,
    v.bad,
  );
  const f = join(ROOT, 'data', 'links-last.json'),
    l = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  add(
    'सरकारी लिंक खुलते हैं या नहीं',
    l
      ? `${dateHi(new Date(Date.parse(l.on) + 5.5 * 36e5).toISOString().slice(0, 10))} तक ${inr((l.all ?? l.total) - (l.never ?? 0))} में से सब देखे, ${l.bad.length} में गड़बड़${l.never ? `; ${inr(l.never)} अभी एक बार भी नहीं देखे` : ''}`
      : 'अभी तक नहीं चलाई: 7-link-janchen.bat',
    !l || l.bad.length > 0,
    (l?.bad ?? []).slice(0, 12).map((x) => `${x.at}: ${x.m}`),
  );
  const bad = rows.filter((r) => r.bad),
    time = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(11, 16);
  const text = `# टेस्ट रिपोर्ट

**${dateHi(todayIST())}, ${time} बजे।** यह पन्ना \`9-poori-jaanch.bat\` खुद लिखता है (करीब 5 मिनट)। साइट: ${built.pages} पेज, ${built.posts} छपी पोस्ट, ${inr(built.open)} खुली भर्तियाँ।

**नतीजा: ${bad.length ? `${bad.length} जगह ध्यान दें।` : 'सब जाँचें पास।'}**

| जाँच | नतीजा | हाल |
|---|---|---|
${rows.map((r) => `| ${r.what} | ${r.how} | ${r.bad ? '**ध्यान दें**' : 'ठीक'} |`).join('\n')}
${
  bad.some((r) => r.more.length)
    ? '\n' +
      bad
        .filter((r) => r.more.length)
        .map((r) => `**${r.what}:**\n\n${r.more.map((x) => `- ${String(x).replace(/\|/g, '/')}`).join('\n')}`)
        .join('\n\n') +
      '\n'
    : ''
}
## स्पीड, पेज के हिसाब से

हर पेज ऐसे खोला गया जैसे कोई पहली बार आया हो: फोन इस कंप्यूटर से चार गुना धीमा, इंटरनेट 1.6 Mbit/s।

| पेज | मुख्य बात दिखी | पेज का हिलना | वज़न | फाइलें |
|---|---:|---:|---:|---:|
${v.rows.map((r) => `| ${r.name} | ${s1(r.main)} सेकंड | ${r.moves.toFixed(2)} | ${Math.round(r.kb)} KB | ${r.files} |`).join('\n')}

भर्ती सूची में पहली खोज: आखिरी अक्षर के ${s1(v.answer)} सेकंड बाद जवाब। छँटाई का बटन ${Math.round(v.touch)} मिलीसेकंड में जवाब देता है (सीमा 200)।

**भीड़ वाला दिन:** पाठकों के लिए कोई प्रोग्राम नहीं चलता, सिर्फ बनी हुई फाइलें जाती हैं। एक पाठक का पहला पन्ना करीब ${Math.round(Math.max(...v.rows.map((r) => r.kb)))} KB का है, यानी एक लाख पाठकों पर करीब ${(Math.max(...v.rows.map((r) => r.kb)) / 10.24).toFixed(0)} GB। टेस्ट \`speed\` एक साथ 1,500 माँगें भेजकर देखता है कि हर पन्ना पूरा और सही पहुँचे। असली भीड़ Cloudflare सँभालेगा; वह साइट लाइव होने के बाद ही दिखेगा।

`;
  const old = existsSync(PAGE) ? readFileSync(PAGE, 'utf8') : '',
    at = old.indexOf(BY_HAND);
  writeFileSync(PAGE, text + (at >= 0 ? old.slice(at) : HAND));
  return { bad: bad.length, page: PAGE };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await report();
  console.log(`\n${r.bad ? `${r.bad} जगह ध्यान दें।` : 'सब ठीक है।'} पूरी रिपोर्ट: 00-Yojana\\06-test-report.md`);
  setTimeout(() => process.exit(r.bad ? 1 : 0), 1800);
}
