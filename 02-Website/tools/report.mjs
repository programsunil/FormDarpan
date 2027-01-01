// Runs every check one after the other and writes one page in plain English: what was looked at, when, and what came out.
//   node tools/report.mjs      takes about five minutes; the page is 00-Yojana/06-test-report.md
// The part below the line "Checks done by hand" belongs to people. It is kept as it is.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { build } from '../build.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { dateEn, inr, todayIST, eachWord } from '../src/lib/util.mjs';
import { checkAccess } from './check-access.mjs';
import { checkScreen } from './check-screen.mjs';
import { speed } from './speed.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'),
  PAGE = join(ROOT, '..', '00-Yojana', '06-test-report.md'),
  BY_HAND = '## Checks Done By Hand';
const HAND = `${BY_HAND}

This part is yours. The program does not change it. When a check is done, write the date and result.

| What | How | When done | Result |
|---|---|---|---|
| A real cheap phone | Open home, recruitment list, search and one Post | | |
| iPhone (Safari) | Take someone's iPhone for 5 minutes; also press filtering and "Set Reminder" | | |
| Firefox | Once on the computer | | |
| Screen reader (TalkBack) | Phone settings → Accessibility → TalkBack; home, search, one recruitment, Form link | | |
| Excel | Open the file taken out from the panel in real Excel, change one date, bring it back | | |
| Live site | 4-live-site-janchen.bat, after the domain is active | | |
| Return from backup | Run 5-backup-wapas-layen.bat only to see (do not type LAGAO) | | |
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
    return { ...r, bad: [...s.problems, ...s.hosts.map((h) => 'unknown outside site: ' + h)] };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export async function report({ say = console.log } = {}) {
  const rows = [],
    add = (what, how, bad, more = []) => {
      rows.push({ what, how, bad, more });
      say(`${bad ? 'TROUBLE' : 'OK'}: ${what} (${how})`);
    };
  const built = build({ root: ROOT }),
    dist = join(ROOT, 'dist');
  const t = spawnSync(process.execPath, [join(ROOT, 'tools', 'run-tests.mjs')], { cwd: ROOT, encoding: 'utf8', windowsHide: true }),
    pass = /(\d+) tests passed/.exec(t.stdout)?.[1];
  add(
    'All tests',
    pass ? `${pass} passed, 0 failed` : 'some failed',
    !!t.status,
    t.status ? [...t.stdout.matchAll(/^✖ (.+)$/gm)].slice(0, 12).map((m) => m[1]) : [],
  );
  for (const ads of [false, true]) {
    const s = trialScan(ads);
    add(
      `Security scan before sending, ads ${ads ? 'on' : 'off'}`,
      `${s.pages} pages, ${s.files.size} files, ${s.bad.length} faults`,
      s.bad.length > 0,
      s.bad.slice(0, 12),
    );
  }
  const screen = await checkScreen({ dir: dist }),
    access = await checkAccess({ dir: dist }); // one after the other: two windows at once disturb each other's keyboard
  add(
    'Every link and button touched, on three screens (360, 768, 1280)',
    `${screen.pages} pages, touched ${inr(screen.touched)} times, ${screen.out.length} faults`,
    screen.out.length > 0,
    screen.out.slice(0, 12).map((x) => `${x.page} (${x.width}): ${x.bad[0]}`),
  );
  add(
    'Everybody can read it: small screens, double letters, keyboard, colour contrast, names',
    `opened ${access.looked} times, ${access.out.length} faults`,
    access.out.length > 0,
    access.out.slice(0, 12).map((x) => `${x.page} (${x.view}): ${x.bad[0]}`),
  );
  const v = await speed({ dir: dist }),
    s1 = (ms) => (ms / 1000).toFixed(1);
  add(
    'Speed on a cheap phone and slow 4G (imitated, on this computer)',
    `slowest page ${s1(Math.max(...v.rows.map((r) => r.main)))} seconds; limit 2.5`,
    v.bad.length > 0,
    v.bad,
  );
  const f = join(ROOT, 'data', 'links-last.json'),
    l = existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : null;
  add(
    'Do the official links open',
    l
      ? `until ${dateEn(new Date(Date.parse(l.on) + 5.5 * 36e5).toISOString().slice(0, 10))} all ${inr((l.all ?? l.total) - (l.never ?? 0))} were looked at, ${l.bad.length} have a fault${l.never ? `; ${inr(l.never)} were not looked at even once` : ''}`
      : 'not run yet: 7-link-janchen.bat',
    !l || l.bad.length > 0,
    (l?.bad ?? []).slice(0, 12).map((x) => `${x.at}: ${x.m}`),
  );
  const bad = rows.filter((r) => r.bad),
    time = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(11, 16);
  const text = `# Test report

**${dateEn(todayIST())}, ${time}.** \`9-poori-jaanch.bat\` writes this page itself (about 5 minutes). Site: ${built.pages} pages, ${built.posts} published posts, ${inr(built.open)} open jobs.

**Result: ${bad.length ? `look at ${bad.length} places.` : 'all checks passed.'}**

| Check | Result | Status |
|---|---|---|
${rows.map((r) => `| ${r.what} | ${r.how} | ${r.bad ? '**Look at this**' : 'OK'} |`).join('\n')}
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
## Speed, page by page

Every page was opened as if somebody came for the first time: the phone four times slower than this computer, the internet 1.6 Mbit/s.

| Page | Main thing seen | Movement of the page | Weight | Files |
|---|---:|---:|---:|---:|
${v.rows.map((r) => `| ${r.name} | ${s1(r.main)} seconds | ${r.moves.toFixed(2)} | ${Math.round(r.kb)} KB | ${r.files} |`).join('\n')}

First search in the job list: answer ${s1(v.answer)} seconds after the last letter. The filter button answers in ${Math.round(v.touch)} milliseconds (limit 200).

**A day with a crowd:** no program runs for the readers, only finished files are sent. The first page of one reader is about ${Math.round(Math.max(...v.rows.map((r) => r.kb)))} KB, so about ${(Math.max(...v.rows.map((r) => r.kb)) / 10.24).toFixed(0)} GB for 100,000 readers. The test \`speed\` sends 1,500 requests at once and looks whether every page arrives complete and correct. Cloudflare will handle the real crowd; that can be seen only after the site is live.

`;
  const old = existsSync(PAGE) ? readFileSync(PAGE, 'utf8') : '',
    at = old.indexOf(BY_HAND);
  writeFileSync(PAGE, eachWord(text) + (at >= 0 ? old.slice(at) : eachWord(HAND)));
  return { bad: bad.length, page: PAGE };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = await report();
  console.log(`\n${r.bad ? `Look at ${r.bad} places.` : 'Everything is fine.'} Full report: 00-Yojana\\06-test-report.md`);
  setTimeout(() => process.exit(r.bad ? 1 : 0), 1800);
}
