// The message of the day for the Telegram channel: new jobs and jobs that close soon, each with its official notice. Once a day, never twice.
//   node tools/telegram-daily.mjs            shows the message, sends nothing
//   node tools/telegram-daily.mjs --send     sends it (the last step of the evening round does this)
// The key of the bot is entered once by the owner with 12-telegram-key.bat. Windows locks it for this user; it is never printed and never leaves data/.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { askFirst } from '../src/lib/ask.mjs';
import { STATES, QUAL_NAME } from '../src/lib/taxonomy.mjs';
import { dateEn, daysBetween, eachWord, inr, todayIST } from '../src/lib/util.mjs';
import { MODES, loadVacancies, openVacancies } from '../src/lib/vacancies.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (f, other) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : other);

/** The jobs of the day: added today, and closing within two days. Five of each at most, the biggest first. */
export function dayRows(rows, { today, ask = () => '' }) {
  const fine = rows.filter((r) => !ask(r.notice) && (!r.applyStart || r.applyStart <= today)),
    big = (a, b) => (b.posts || 0) - (a.posts || 0),
    fresh = fine.filter((r) => r.addedOn === today).sort(big).slice(0, 5),
    soon = fine
      .filter((r) => r.applyEnd && !fresh.includes(r) && daysBetween(today, r.applyEnd) >= 1 && daysBetween(today, r.applyEnd) <= 2)
      .sort(big)
      .slice(0, 5);
  return { fresh, soon };
}
/** Words people search for: two fixed ones and the states of the jobs, five at most. */
const tags = (rows) => [...new Set(['#GovernmentJobs', '#SarkariNaukri', ...rows.filter((r) => r.state !== 'all-india').map((r) => `#${STATES[r.state].replace(/[^A-Za-z]/g, '')}Jobs`)])].slice(0, 5).join(' ');
/** The text of the day, or '' when there is nothing to tell. Telegram takes 4096 letters, so ten jobs at most. */
export function dayText(rows, { today, site, online = false, ask }) {
  const { fresh, soon } = dayRows(rows, { today, ask });
  if (!fresh.length && !soon.length) return '';
  const line = (r) =>
    `• ${eachWord(r.title)}\n  ${[STATES[r.state], r.posts && `${inr(r.posts)} ${r.posts === 1 ? 'Post' : 'Posts'}`, r.quals.map((q) => QUAL_NAME[q]).slice(0, 2).join(' / '), r.applyEnd && `Last Date ${dateEn(r.applyEnd)}${r.late ? ' With Late Fee' : ''}`].filter(Boolean).join(', ')}\n  Notice: ${r.notice}`;
  return [
    `Government Jobs, ${dateEn(today)}`,
    fresh.length && `NEW TODAY\n${fresh.map(line).join('\n')}`,
    soon.length && `CLOSING SOON\n${soon.map(line).join('\n')}`,
    online && `All Jobs: ${site.url}/sabhi-bharti/`,
    `${site.name}: Private Service, Not Government. Read The Official Notice Before You Apply. We Never Ask For Money Or An OTP.`,
    tags([...fresh, ...soon]),
  ]
    .filter(Boolean)
    .join('\n\n');
}
/** One job, one message: the facts on lines of their own, the notice, the words to search for. The name of the office comes first, as people look for it. */
export function jobText(r, { site, today }) {
  const late = r.late ? ' With Late Fee' : '',
    lines = [
      ['Office', eachWord(r.org)],
      ['Posts', r.posts ? inr(r.posts) : 'See The Notice'],
      ['State', STATES[r.state]],
      ['Qualification', eachWord(r.quals.map((q) => QUAL_NAME[q]).join(', '))],
      ['Form Starts', r.applyStart > today && dateEn(r.applyStart)],
      ['Last Date', r.applyEnd ? dateEn(r.applyEnd) + late : 'See The Notice'],
      ['How', MODES[r.mode] && eachWord(MODES[r.mode])],
    ];
  return [
    eachWord(r.title),
    lines.filter((x) => x[1]).map((x) => x.join(': ')).join('\n'),
    r.note && `Good To Know: ${eachWord(r.note)}`,
    [`Official Notice: ${r.notice}`, r.apply && r.apply !== r.notice && `Apply: ${r.apply}`].filter(Boolean).join('\n'),
    `${site.name}: Private Service, Not Government. Read The Official Notice Before You Apply.`,
    tags([r]),
  ]
    .filter(Boolean)
    .join('\n\n');
}
export const count = (r) => r.posts && `${inr(r.posts)} ${r.posts === 1 ? 'Post' : 'Posts'}`;
export const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/[\s,:(]+\S*$/, '') + '…' : s);
/** A day that costs extra says so. */
export const till = (r) => `Till ${dateEn(r.applyEnd).replace(/ \d{4}$/, '')}${r.late ? ', Late Fee' : ''}`;
/** The biggest jobs of the day, new and closing together. */
export const top = (rows, o, n) => {
  const { fresh, soon } = dayRows(rows, o);
  return [...fresh, ...soon].sort((a, b) => (b.posts || 0) - (a.posts || 0)).slice(0, n);
};

/** X takes 280 letters. No address in it: X would draw a card that is not ours; the channel is linked in the profile. */
export function shortText(rows, o) {
  const head = `Government Jobs, ${dateEn(o.today)}`,
    end = 'Official Notices: Link In Our Profile\nPrivate Service, Not Government',
    lines = [];
  for (const r of top(rows, o, 5)) {
    // only a number or a notice in brackets goes; "(Ex-Servicemen)" says who may apply and stays
    const l = `• ${cut(eachWord(r.title).replace(/ ?\((?:[\d,]+ Posts?|Advt[^)]*)\)/g, ''), 50)}: ${[count(r), r.applyEnd && till(r)].filter(Boolean).join(', ')}`;
    if ([head, [...lines, l].join('\n'), end].join('\n\n').length <= 280) lines.push(l);
  }
  return lines.length ? [head, lines.join('\n'), end].join('\n\n') : '';
}

/** What dayText and the other channels need, read from the real files. */
export function dayData(root = ROOT, day = todayIST()) {
  const listed = readJson(join(root, 'official-domains.json'), { domains: [] }).domains.map((d) => d.domain);
  return [
    openVacancies(loadVacancies(join(root, 'content', 'vacancies.json'), () => {}), { today: day, listed, warn: () => {} }),
    { today: day, site: readJson(join(root, 'site.config.json'), {}), online: existsSync(join(root, 'data', 'published.json')), ask: askFirst(root) },
  ];
}
export const today = (root, day) => dayText(...dayData(root, day));
const unlock = (file) => {
  const r = spawnSync('powershell.exe', ['-NoProfile', '-Command', `[Net.NetworkCredential]::new('', (Get-Content -LiteralPath $env:KEY_FILE | ConvertTo-SecureString)).Password`], { encoding: 'utf8', windowsHide: true, timeout: 30e3, env: { ...process.env, KEY_FILE: file } });
  return (r.stdout || '').trim();
};
/** @returns {Promise<{ok: boolean, text: string}>} what happened, never with the key in it */
export async function sendDay({ root = ROOT, day = todayIST(), key = unlock, fetchFn = fetch } = {}) {
  const keyFile = join(root, 'data', 'telegram.key'),
    seen = join(root, 'data', 'telegram-daily.json'),
    chat = /^https:\/\/t\.me\/(\w{5,32})$/.exec(readJson(join(root, 'site.config.json'), {}).social?.telegram || '')?.[1];
  if (!chat) return { ok: false, text: 'Telegram: the link of the channel is missing in Settings.' };
  const { on, planned = [] } = readJson(seen, {}); // planned: days whose message already waits in Telegram itself (Schedule Message)
  if (planned.includes(day)) return { ok: true, text: 'Telegram: the message of today is scheduled in Telegram itself.' };
  if (!existsSync(keyFile)) return { ok: true, text: 'Telegram: the key of the bot is not entered yet (12-telegram-key.bat), so nothing was sent.' };
  if (on === day) return { ok: true, text: 'Telegram: the message of today was already sent. The next one goes out tomorrow evening.' };
  const text = today(root, day);
  if (!text) return { ok: true, text: 'Telegram: nothing new today, so no message.' };
  const token = key(keyFile);
  if (!/^\d{6,12}:[\w-]{30,50}$/.test(token)) return { ok: false, text: 'Telegram: the stored key does not look right. Run 12-telegram-key.bat again.' };
  writeFileSync(seen, JSON.stringify({ on: day, planned })); // before sending: after a lost answer a second message would be worse than none
  let j;
  try {
    const r = await fetchFn(`https://api.telegram.org/bot${token}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ chat_id: '@' + chat, text, link_preview_options: { is_disabled: true } }), signal: AbortSignal.timeout(20e3) });
    j = await r.json();
  } catch {
    return { ok: false, text: 'Telegram: no answer. The message may have gone; look at the channel.' };
  }
  if (!j.ok) {
    writeFileSync(seen, JSON.stringify({ on, planned }));
    return { ok: false, text: 'Telegram refused: ' + String(j.description || 'no reason given').replaceAll(token, '...').slice(0, 200) };
  }
  return { ok: true, text: 'Telegram: the message of today was sent.' };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--send')) {
    const r = await sendDay();
    console.log(r.text);
    process.exitCode = r.ok ? 0 : 1;
  } else console.log(today() || 'Nothing new today.');
}
