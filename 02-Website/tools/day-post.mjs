// One post for every channel from one command. It writes files and sends nothing.
//   node tools/day-post.mjs <folder> [2027-01-03 2027-01-04 ...]      the jobs of these days; without a day: today
//   node tools/day-post.mjs <folder> --job <id> [<id> ...]            one job, one post: <id>.txt and <id>.png
//   node tools/day-post.mjs <folder> --card <file.json>               a post that does not age, from 03-Hosting/brand/posts
// It writes <name>.txt (Telegram, WhatsApp, YouTube, LinkedIn, Facebook, Instagram), <name>-short.txt (X, 280 letters) and <name>.png (square, 1080 x 1080, with our mark).
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { EDGE } from './check-access.mjs';
import { count, cut, dayData, dayText, jobText, shortText, till, top } from './telegram-daily.mjs';
import { QUAL_NAME, STATES } from '../src/lib/taxonomy.mjs';
import { dateEn, eachWord, esc, inr } from '../src/lib/util.mjs';

const mark = (size, more = '') => `<svg ${more} width="${size}" height="${size}" viewBox="9 6 26 29"><path fill="#fff" d="M9 6h15l7 7v21H9z"/><path fill="#dcc3d1" d="M24 6v7h7z"/><path stroke="#47102f" stroke-width="2.6" d="M13 17h11M13 23h7"/><path fill="#ffd21f" d="M20 23h15v12H20z"/><path stroke="#47102f" stroke-width="2.6" fill="none" d="m23.5 29 3 3 5.5-6"/></svg>`;

/** Every picture is a square with the same frame: our mark above, a faint one across the middle, the channel below. items: [words, smaller words, yellow words]. look: '' for lines, 'tiles' for two columns with the yellow words on top, 'versus' for right beside wrong: [right, wrong]. */
export const squareHtml = (site, title, sub, items, look = '') => `<!doctype html><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{width:1080px;height:1080px;padding:48px 56px 40px;background:#47102f;color:#fff;font-family:"Segoe UI",sans-serif;display:flex;flex-direction:column;position:relative}
header{display:flex;align-items:center;gap:24px;margin-bottom:28px}h1{font-size:50px;line-height:1.12}h2{font-size:31px;font-weight:600;color:#ffd21f;margin-top:4px}ul{list-style:none;padding:0;flex:1;display:flex;flex-direction:column;gap:14px}
li{background:#fff;color:#2a0a1b;border-radius:14px;padding:12px 26px;flex:1;display:flex;align-items:center;gap:20px}li div{flex:1}b{display:block;font-size:31px;line-height:1.22}span{display:block;font-size:25px;color:#6d4458;margin-top:2px}i{font-style:normal;font-weight:700;font-size:24px;background:#ffd21f;padding:6px 14px;border-radius:6px;text-align:center;white-space:nowrap}
.faint{position:absolute;left:50%;top:54%;transform:translate(-50%,-50%);opacity:.07}footer{display:flex;justify-content:space-between;align-items:end;font-size:24px;line-height:1.4;color:#edd6e2;margin-top:24px}footer b{font-size:34px;color:#fff}footer p{text-align:right}
.tiles{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:1fr}.tiles li{flex-direction:column-reverse;align-items:flex-start;justify-content:center;gap:10px}.tiles li div{flex:none}.tiles i{font-size:46px}.tiles b{font-size:38px}.tiles span{font-size:28px}.versus li{padding:0;overflow:hidden;align-items:stretch;gap:0}.versus p{flex:1;padding:12px 24px;display:flex;align-items:center;gap:16px;font-size:28px;font-weight:600;line-height:1.25}.versus p+p{background:#f0dfe7;color:#6d4458}.versus li:first-child p{font-size:31px;font-weight:700;justify-content:center;background:#ffd21f;color:#2a0a1b}.versus li:first-child p+p{background:#2a0a1b;color:#fff}.versus li:first-child{flex:.6}</style>
<header>${mark(96)}<div><h1>${esc(title)}</h1><h2>${esc(sub)}</h2></div></header><ul${look && ` class="${esc(look)}"`}>${items.map(([a, b, c]) => look === 'versus' ? `<li><p>${esc(a)}</p><p>${esc(b)}</p></li>` : `<li><div><b>${esc(a)}</b><span>${esc(b)}</span></div>${c ? `<i>${esc(c)}</i>` : ''}</li>`).join('')}</ul>
<footer><div><b>${esc(site.name)}</b>Private Service, Not Government</div><p>${esc((site.social?.telegram || '').replace('https://', ''))}<br>We Never Ask For Money Or An OTP</p></footer>${mark(620, 'class="faint"')}`;

/** The picture of the day: the five biggest jobs, yellow only for the last date, as on the site. */
export const cardHtml = (rows, { site, ...o }) =>
  squareHtml(site, 'Government Jobs', dateEn(o.today), top(rows, o, 5).map((r) => [cut(eachWord(r.title), 62), [STATES[r.state], count(r), r.quals.map((q) => QUAL_NAME[q]).slice(0, 2).join(' / ')].filter(Boolean).join(' · '), r.applyEnd && till(r)]));

/** One job as six tiles, the yellow words are what people look for first. */
export const jobHtml = (r, { site }) =>
  squareHtml(site, cut(eachWord(r.title), 70), cut(eachWord(r.org), 60), [
    [r.posts === 1 ? 'Post' : 'Posts', 'As In The Official Notice', r.posts ? inr(r.posts) : 'See Notice'],
    ['Last Date', r.late ? 'With Late Fee' : 'Do Not Wait For The Last Evening', r.applyEnd ? dateEn(r.applyEnd).replace(/ \d{4}$/, '') : 'See Notice'],
    ['Qualification', cut(eachWord(r.quals.map((q) => QUAL_NAME[q]).join(', ')), 60)],
    ['Where', STATES[r.state]],
  ], 'tiles');

/** @returns {boolean} was the picture made? */
function draw(html, png) {
  const tmp = mkdtempSync(join(tmpdir(), 'day-post-'));
  writeFileSync(join(tmp, 'card.html'), html);
  rmSync(png, { force: true });
  spawnSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--window-size=1080,1080', `--user-data-dir=${join(tmp, 'p')}`, `--screenshot=${png}`, pathToFileURL(join(tmp, 'card.html')).href], { windowsHide: true, timeout: 60e3 });
  rmSync(tmp, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 });
  return existsSync(png);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [folder, ...rest] = process.argv.slice(2);
  if (!folder) throw new Error('node tools/day-post.mjs <folder> [day ...] or --card <file.json>');
  mkdirSync(folder, { recursive: true });
  const write = (name, text, short, html) => {
    writeFileSync(join(folder, name + '.txt'), text);
    writeFileSync(join(folder, name + '-short.txt'), short);
    const made = draw(html, resolve(folder, name + '.png'));
    console.log(`${name}: text, short text${made ? ' and picture' : '; the picture was NOT made'}`);
    if (!made) process.exitCode = 1;
  };
  if (rest[0] === '--card') {
    const c = JSON.parse(readFileSync(rest[1], 'utf8')),
      { site } = dayData()[1];
    write(basename(rest[1], '.json'), `${c.text}\n\nNew Jobs Every Evening: ${site.social.telegram}\n\n${site.name}: Private Service, Not Government. We Never Ask For Money Or An OTP.${c.tags ? `\n\n${c.tags}` : ''}`, c.short, squareHtml(site, c.title, c.sub, c.items, c.look));
  } else if (rest[0] === '--job') {
    const [rows, o] = dayData();
    for (const id of rest.slice(1)) {
      const r = rows.find((x) => x.id === id);
      if (r) write(id, jobText(r, o), shortText([{ ...r, addedOn: o.today, applyStart: '' }], o), jobHtml(r, o));
      else console.log(`${id}: not in the open list`);
    }
  } else
    for (const day of rest.length ? rest : [undefined]) {
      const data = dayData(undefined, day),
        text = dayText(...data);
      if (text) write(data[1].today, text, shortText(...data), cardHtml(...data));
      else console.log(`${data[1].today}: nothing new, so no post`);
    }
}
