// Fetches one public page or notice, and only when robots.txt of the site allows it: the question and the fetch cannot be separated.
//   node hol.mjs <address> <out file>      prints status, size, type and the final address; ends with 1 when nothing was saved
// Every redirect is asked again, one site gets at least two seconds between two requests (also across several readers: hol-zeit/),
// a certificate error is a refusal, a page that asks for a picture code or denies access is not saved.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, renameSync, rmSync, statSync, writeFileSync, openSync, closeSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allowed, REFUSED } from './robots.mjs';

const [first, out] = process.argv.slice(2).map((x) => x.trim()), HERE = dirname(fileURLToPath(import.meta.url)), TIME = join(HERE, 'hol-zeit');
if (!/^https?:\/\//.test(first || '') || !out) { console.log('node hol.mjs <address> <out file>'); process.exit(1); }
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(TIME, { recursive: true });
/** One request at a time per site: a lock file that is older than 45 seconds belongs to a reader that died. */
const turn = async (host) => {
  const lock = join(TIME, host + '.lock'), last = join(TIME, host + '.last');
  for (let i = 0; ; i++) {
    try { closeSync(openSync(lock, 'wx')); break; } catch {
      try { if (Date.now() - statSync(lock).mtimeMs > 45e3) { rmSync(lock, { force: true }); continue; } } catch { continue; }
      if (i > 100) throw new Error('site is busy with another reader');
      await wait(500);
    }
  }
  let before = 0; try { before = Number(readFileSync(last, 'utf8')); } catch { /* first visit */ }
  const rest = before + 2000 - Date.now(); if (rest > 0) await wait(Math.min(rest, 2000));
  return () => { writeFileSync(last, String(Date.now())); rmSync(lock, { force: true }); };
};
const tmp = resolve(out) + '.teil'; mkdirSync(dirname(tmp), { recursive: true });
let url = first, bad = '';
for (let hop = 0; hop < 6 && !bad; hop++) {
  if (!(await allowed(url))) { bad = `${REFUSED}\n${url}`; break; }
  const free = await turn(new URL(url).host); let a = [];
  try { a = execFileSync('curl', ['-sS', '--max-time', '30', '-A', UA, '-o', tmp, '-w', '%{http_code}\\n%{size_download}\\n%{content_type}\\n%{redirect_url}', '--', url], { encoding: 'utf8' }).split(/\r?\n/); }
  catch (e) {
    bad = 'NOT FETCHED: ' + String(e.stderr || e.message).trim().split('\n').pop();
    // the TLS library of Windows lacks some ciphers; Node has them. The certificate is still checked, an expired or wrong one stays a refusal
    if (/SEC_E_UNSUPPORTED_FUNCTION|SEC_E_ALGORITHM_MISMATCH/.test(bad)) try {
      const r = await fetch(url, { headers: { 'user-agent': UA }, redirect: 'manual', signal: AbortSignal.timeout(30000) }), to = r.headers.get('location');
      writeFileSync(tmp, Buffer.from(await r.arrayBuffer())); a = [String(r.status), '', r.headers.get('content-type') || '', to ? new URL(to, url).href : '']; bad = '';
    } catch (f) { bad = 'NOT FETCHED: ' + (f.cause?.code || f.cause?.message || f.message); }
  } finally { free(); }
  if (bad) break;
  if (a[3] && /^3/.test(a[0])) { url = a[3]; if (!/^https?:/.test(url)) bad = 'NOT FETCHED: strange redirect'; else if (hop === 5) bad = 'NOT FETCHED: too many redirects'; continue; }
  const size = statSync(tmp).size, head = readFileSync(tmp).subarray(0, 400000).toString('utf8');
  if (a[0] !== '200') bad = `NOT SAVED: status ${a[0]} ${url}`;
  else if (!size) bad = `NOT SAVED: empty answer ${url}`;
  else if (/^\s*</.test(head) && /what (?:<[^>]+>|\s)*code is in the image|testing whether you are a human|<title>\s*(?:access denied|request rejected)|prophazecheck|checking your browser|cf-challenge/i.test(head)) bad = `REFUSED: captcha, bot check or access denied. Leave this site alone.\n${url}`;
  else { renameSync(tmp, resolve(out)); console.log('ok', a[0], size, a[2], url, '->', out); process.exit(0); }
}
rmSync(tmp, { force: true }); console.log(bad); process.exit(1);
