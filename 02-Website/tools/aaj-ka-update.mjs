// "Today's update": the whole daily round in one step. Windows starts it every evening; 11-aaj-ka-update.bat does the same by hand.
//   1. read the district sites and note new notices (panel: "New notices"), open the outside links looked at longest ago (panel: "Today")   2. build the site   3. check the real list and the real pages
//   4. only if 2 and 3 are fine: content to GitHub (tools/github-daily.mjs), then the message of the day to our Telegram channel (tools/telegram-daily.mjs)
// It never adds a vacancy: a new notice is read by somebody first. It never puts the website online.
//   node tools/aaj-ka-update.mjs             the whole round, up to an hour
//   node tools/aaj-ka-update.mjs --jaldi     without step 1, about a minute
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { daily } from './github-daily.mjs';
import { readMemory } from './find-notices.mjs';
import { todayIST } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const node = (args, minutes) => {
  const r = spawnSync(process.execPath, args, { cwd: ROOT, encoding: 'utf8', windowsHide: true, timeout: minutes * 60e3, maxBuffer: 64e6 }),
    out = ((r.stdout || '') + (r.stderr || '')).trim();
  return { ok: r.status === 0, out, last: out.split('\n').filter(Boolean).at(-1) ?? '' };
};

/** The steps are handed in, so that a test can play them. A step with `must` stops the round when it fails. */
export function round(steps) {
  const say = [];
  for (const [name, run, must] of steps) {
    let r;
    try {
      r = run();
    } catch (e) {
      r = { ok: false, text: e.message };
    }
    say.push(`${r.ok ? 'OK' : 'TROUBLE'}: ${name}. ${r.text}`);
    if (!r.ok && must) return { ok: false, say: [...say, 'Stopped here. Nothing was sent to GitHub. Tell Claude: "Look at the daily update".'] };
  }
  return { ok: say.every((s) => s.startsWith('OK')), say };
}

/** A broken link is work for the day, not a fault of the round; the checker says so with 1. Only a check that did not run is a fault. */
export function linkStep(r, read, since = Date.now() - 10 * 60e3) {
  const l = read();
  if (!(Date.parse(l.on) > since)) return { ok: false, text: 'The check did not run: ' + r.last.slice(0, 160) };
  return { ok: true, text: `${l.total} links opened, ${l.bad.length} must be corrected. See "Today" in the panel.` };
}

export const steps = ({ quick = false } = {}) => [
  ...(quick
    ? []
    : [
        [
          'New notices',
          () => {
            const r = node(['tools/find-notices.mjs'], 90),
              n = (readMemory(join(ROOT, 'data'))?.items ?? []).filter((x) => x.found === todayIST()).length;
            return { ok: r.ok, text: r.ok ? `${n} new notices were found today. See "New notices" in the panel.` : r.last.slice(0, 200) };
          },
        ],
        ['Official links', () => linkStep(node(['tools/check-links.mjs'], 6), () => JSON.parse(readFileSync(join(ROOT, 'data', 'links-last.json'), 'utf8')))],
      ]),
  ['Building the site', () => { const r = node(['build.mjs'], 10); return { ok: r.ok, text: (r.out.split('\n').find((l) => l.includes(' pages,')) ?? r.last).slice(0, 200) }; }, true],
  ['Check of the real list', () => { const r = node(['--test', 'tests/realsite.test.mjs', 'tests/remarks.test.mjs'], 10); return { ok: r.ok, text: r.ok ? 'All passed.' : (/^✖ .*/m.exec(r.out)?.[0] ?? r.last).slice(0, 200) }; }, true],
  ['GitHub', () => { const r = daily(); return { ok: r.ok, text: r.say.join(' ') }; }, true],
  ['Telegram', () => { const r = node(['tools/telegram-daily.mjs', '--send'], 2); return { ok: r.ok, text: r.last.slice(0, 200) }; }],
];

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = round(steps({ quick: process.argv.includes('--jaldi') })), data = join(ROOT, 'data');
  console.log(r.say.join('\n'));
  mkdirSync(data, { recursive: true });
  appendFileSync(join(data, 'aaj-ka-update.log'), `${new Date().toISOString()} ${r.ok ? 'ok' : 'STOP'}\n  ${r.say.join('\n  ')}\n`);
  process.exitCode = r.ok ? 0 : 1;
}
