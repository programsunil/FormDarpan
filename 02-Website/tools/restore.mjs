// Brings posts and settings back from a backup.   node tools/restore.mjs                 shows the list
//   node tools/restore.mjs <file>          opens it in a separate folder, changes nothing else
//   node tools/restore.mjs <file> --apply  puts it in place; what was there is kept in data/before-restore-…
import { readFileSync, readdirSync, existsSync, mkdirSync, renameSync, cpSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createStore, readBackup, restoreBackup, LISTS } from '../admin/store.mjs';
import { plain, todayIST } from '../src/lib/util.mjs';
import { checkExam, isOver, loadExams } from '../src/lib/exams.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/** An open panel holds posts and the log in memory and would write the old ones back. */
export const panelOpen = (port = 4700) =>
  new Promise((ok) => {
    const c = connect(port, '127.0.0.1', () => {
      c.destroy();
      ok(true);
    }).on('error', () => ok(false));
  });
export function restore({ root = ROOT, file, apply = false }) {
  const text = readFileSync(file, 'utf8'),
    names = Object.keys(readBackup(text).files);
  if (apply && (!names.includes('site.config.json') || !['posts', 'pages'].every((d) => names.some((x) => x.startsWith(`content/${d}/`)))))
    throw new Error('बैकअप अधूरा है, लगाया नहीं गया');
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  if (!apply) {
    const to = join(root, 'data', 'opened-' + stamp);
    mkdirSync(to, { recursive: true });
    return { ...restoreBackup(text, to), to };
  }
  const old = join(root, 'data', 'before-restore-' + stamp),
    trial = join(root, 'data', 'trial-' + stamp);
  mkdirSync(trial, { recursive: true });
  const r = restoreBackup(text, trial); // every name is checked before anything moves
  mkdirSync(old, { recursive: true });
  for (const f of LISTS) if (existsSync(join(root, f))) cpSync(join(root, f), join(old, f));
  if (existsSync(join(root, 'content'))) renameSync(join(root, 'content'), join(old, 'content'));
  // What the panel remembers of old addresses belongs to the state that was replaced: it would turn them again at the next save.
  const led = join('data', 'moves-led.json');
  if (existsSync(join(root, led))) renameSync(join(root, led), join(old, 'moves-led.json'));
  cpSync(trial, root, { recursive: true });
  mkdirSync(join(root, 'content', 'posts'), { recursive: true });
  // A backup from before the list of vacancies or the exam calendar existed must not take them away.
  const stays = (f) => {
    const has = !names.includes(`content/${f}`) && existsSync(join(old, 'content', f));
    if (has) cpSync(join(old, 'content', f), join(root, 'content', f));
    return has;
  };
  // The same for the list of old addresses, but it follows the backup: an empty list, which publishing asks about, not a lost one, which it stops at.
  const moves = join(root, 'content', 'pages', 'redirects.json');
  if (!existsSync(moves)) {
    mkdirSync(join(moves, '..'), { recursive: true });
    writeFileSync(moves, '{}\n');
  }
  const kept = stays('vacancies.json'),
    keptExams = stays('exams.json');
  // What stays from today needs the sites that were proved for it; an older backup does not know them.
  const sites = [];
  let noList = false;
  if ((kept || keptExams) && existsSync(join(old, 'official-domains.json')) && existsSync(join(root, 'official-domains.json'))) {
    try {
      const load = (f) => JSON.parse(readFileSync(f, 'utf8')),
        now = load(join(root, 'official-domains.json')),
        under = (h, d) => h === d || h.endsWith('.' + d),
        rows = [kept && 'vacancies.json', keptExams && 'exams.json'].filter(Boolean).flatMap((f) => load(join(root, 'content', f)).items ?? []),
        hosts = new Set(rows.flatMap((r) => [r?.notice, r?.apply]).flatMap((u) => (URL.canParse(u ?? '') ? [new URL(u).hostname] : [])));
      for (const d of load(join(old, 'official-domains.json')).domains)
        if (!now.domains.some((x) => x.domain === d.domain) && [...hosts].some((h) => under(h, d.domain))) {
          now.domains.push(d);
          sites.push(d.domain);
        }
      if (sites.length) writeFileSync(join(root, 'official-domains.json'), JSON.stringify(now, null, 2) + '\n');
    } catch {
      noList = true; // a list of today is damaged: the backup is in place all the same, and the answer says so
      sites.length = 0;
    }
  }
  let lost = [];
  if (keptExams) {
    const read = (f) => JSON.parse(readFileSync(join(root, f), 'utf8')),
      listed = existsSync(join(root, 'official-domains.json')) ? read('official-domains.json').domains.map((d) => d.domain) : [],
      today = todayIST();
    try {
      lost = loadExams(join(root, 'content', 'exams.json'))
        .filter((e) => !isOver(e, today) && checkExam(e, { today, listed }).errors.length)
        .map((e) => e.exam);
    } catch {
      lost = ['exams.json'];
    }
  }
  renameSync(trial, join(old, 'copy-of-backup'));
  createStore(root).log('बैकअप वापस लगाया', basename(file));
  return { ...r, to: root, old, kept, keptExams, sites, noList, lost };
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    dir = join(ROOT, 'data', 'backups'),
    name = a.find((x) => !x.startsWith('--'));
  try {
    if (!name) {
      const l = existsSync(dir)
        ? readdirSync(dir)
            .filter((x) => x.endsWith('.json'))
            .sort()
            .reverse()
        : [];
      console.log(l.length ? 'बैकअप (नया ऊपर):\n' + l.slice(0, 20).join('\n') : 'अभी कोई बैकअप नहीं है।');
    } else if (a.includes('--apply') && (await panelOpen())) {
      console.log('पहले एडमिन पैनल की काली खिड़की बंद करें, फिर यह दोबारा चलाएँ। खुला पैनल पुरानी चीज़ें वापस लिख देता।');
      process.exitCode = 1;
    } else {
      const file = existsSync(name) ? name : join(dir, basename(name));
      const r = restore({ file, apply: a.includes('--apply') });
      console.log(
        `${r.files} फाइलें वापस आईं (बैकअप ${plain(new Date(Date.parse(r.made) + 198e5).toISOString().slice(0, 10))} का)।\nजगह: ${r.to}${r.old ? `\nपहले वाली फाइलें यहाँ रखी हैं: ${r.old}${r.kept ? '\nबैकअप में भर्ती सूची नहीं थी, इसलिए अभी वाली सूची रहने दी।' : ''}${r.keptExams ? '\nबैकअप में Exam Calendar नहीं था, इसलिए अभी वाला रहने दिया।' : ''}${r.sites?.length ? `\nइनके लिए ये ${r.sites.length} जाँची हुई साइटें सूची में रहने दीं: ${r.sites.slice(0, 12).join(', ')}${r.sites.length > 12 ? ' और दूसरी' : ''}` : ''}${r.noList ? '\nध्यान दें: आज वाली साइट-सूची या भर्ती सूची की फाइल खराब थी, इसलिए उससे कोई जाँची हुई साइट नहीं ली गई।' : ''}${r.lost?.length ? `\nध्यान दें: Exam Calendar की ${r.lost.length} लाइनें पुरानी साइट-सूची से मेल नहीं खातीं, इसलिए साइट नहीं बनेगी: ${r.lost.slice(0, 5).join(', ')}। कदम: 04-Updates\\06-exam-calendar.md` : ''}` : '\nअसली साइट में अभी कुछ नहीं बदला।'}`,
      );
    }
  } catch (e) {
    console.error('नहीं हुआ: ' + plain(e.message));
    process.exitCode = 1;
  }
}
