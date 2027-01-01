// One post for every channel from one command. It writes files and sends nothing.
//   node tools/day-post.mjs <folder> [2027-01-03 2027-01-04 ...]      without a day: today
// For each day: <day>.txt (Telegram, WhatsApp, YouTube, LinkedIn, Facebook), <day>-short.txt (X, 280 letters), <day>.png (Instagram, 1080 x 1350).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EDGE } from './check-access.mjs';
import { dayData, dayRows, dayText } from './telegram-daily.mjs';
import { QUAL_NAME, STATES } from '../src/lib/taxonomy.mjs';
import { dateEn, eachWord, esc, inr } from '../src/lib/util.mjs';

const count = (r) => r.posts && `${inr(r.posts)} ${r.posts === 1 ? 'Post' : 'Posts'}`;
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).replace(/[\s,:(]+\S*$/, '') + '…' : s);
/** The biggest jobs of the day, new and closing together. */
const top = (rows, o, n) => {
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
    const l = `• ${cut(eachWord(r.title).replace(/ ?\((?:[\d,]+ Posts?|Advt[^)]*)\)/g, ''), 50)}: ${[count(r), r.applyEnd && `Till ${dateEn(r.applyEnd).replace(/ \d{4}$/, '')}`].filter(Boolean).join(', ')}`;
    if ([head, [...lines, l].join('\n'), end].join('\n\n').length <= 280) lines.push(l);
  }
  return lines.length ? [head, lines.join('\n'), end].join('\n\n') : '';
}

/** The picture of the day as a page of its own: plum ground, yellow only for the days that count, as on the site. */
export function cardHtml(rows, { site, ...o }) {
  const list = top(rows, o, 5)
    .map((r) => `<li><b>${esc(cut(eachWord(r.title), 70))}</b><span>${esc([STATES[r.state], count(r), r.quals.map((q) => QUAL_NAME[q]).slice(0, 2).join(' / ')].filter(Boolean).join(' · '))}</span>${r.applyEnd ? `<i>Last Date ${esc(dateEn(r.applyEnd))}</i>` : ''}</li>`)
    .join('');
  return `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;padding:64px 64px 52px;background:#47102f;color:#fff;font-family:"Segoe UI",sans-serif;display:flex;flex-direction:column}
h1{font-size:68px;line-height:1.1}h2{font-size:36px;font-weight:600;color:#edd6e2;margin:6px 0 30px}ul{list-style:none;padding:0;flex:1;display:flex;flex-direction:column;gap:18px}
li{background:#fff;color:#2a0a1b;border-radius:14px;padding:20px 26px}b{display:block;font-size:33px;line-height:1.25}span{display:block;font-size:26px;color:#6d4458;margin:5px 0 9px}i{font-style:normal;font-weight:700;font-size:26px;background:#ffd21f;padding:3px 12px;border-radius:6px}
footer{font-size:27px;line-height:1.5;color:#edd6e2;margin-top:26px}footer strong{color:#fff}</style><h1>Government Jobs</h1><h2>${esc(dateEn(o.today))}</h2><ul>${list}</ul><footer><strong>${esc(site.name)}</strong> · Official Notices: ${esc((site.social?.telegram || '').replace('https://', ''))}<br>Private Service, Not Government. We Never Ask For Money Or An OTP.</footer>`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [folder, ...days] = process.argv.slice(2);
  if (!folder) throw new Error('node tools/day-post.mjs <folder> [day ...]');
  mkdirSync(folder, { recursive: true });
  const tmp = mkdtempSync(join(tmpdir(), 'day-post-'));
  for (const day of days.length ? days : [undefined]) {
    const data = dayData(undefined, day),
      name = data[1].today,
      text = dayText(...data);
    if (!text) {
      console.log(`${name}: nothing new, so no post`);
      continue;
    }
    writeFileSync(join(folder, name + '.txt'), text);
    writeFileSync(join(folder, name + '-short.txt'), shortText(...data));
    writeFileSync(join(tmp, 'card.html'), cardHtml(...data));
    const png = resolve(folder, name + '.png');
    rmSync(png, { force: true });
    spawnSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1080,1350', `--user-data-dir=${join(tmp, 'p')}`, `--screenshot=${png}`, pathToFileURL(join(tmp, 'card.html')).href], { windowsHide: true, timeout: 60e3 });
    console.log(`${name}: text, short text${existsSync(png) ? ' and picture' : '; the picture was NOT made'}`);
    if (!existsSync(png)) process.exitCode = 1;
  }
  rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
}
