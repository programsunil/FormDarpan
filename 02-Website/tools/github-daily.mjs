// Once a day: what changed in the content is written down in git, and what is written down goes to the public repository on GitHub.
// The owner asked for it on 1 January 2027. It never touches live/, never forces, and stops with a reason instead of guessing.
//   node tools/github-daily.mjs          the same as 10-github-par-bhejen.bat
//   node tools/github-daily.mjs --dry    says what it would do
//   node tools/github-daily.mjs --bhejo  sends finished commits only, commits nothing (git-hooks/post-commit, after every commit)
// Content and changed documents are committed by themselves. A changed program waits for its tests, a new document for somebody who looks at it.
import { spawnSync } from 'node:child_process';
import { appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TOP = join(dirname(fileURLToPath(import.meta.url)), '../..');
const CONTENT = ['02-Website/content', '02-Website/official-domains.json', '02-Website/district-sites.json', '02-Website/ask-first.json'];
const PRIVATE = /^(02-Website\/(data|live)\/|09-Niji\/)|(^|\/)(\.env|admin\.json|settings\.local\.json)|\.(key|pem|p12|pfx)$/i;
const SECRET = /gh[pousr]_\w{30,}|github_pat_\w{30,}|AKIA[0-9A-Z]{16}|AIza[\w-]{35}|sk-[\w-]{24,}|xox[bap]-[\w-]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY/;
const PAPER = /^ M (?!\.|(?:CLAUDE|AGENTS)\.md)(.+\.md)$/; // a document that is public already and was changed; the rules for Claude are looked at first
const HOME = 'https://github.com/programsunil/FormDarpan.git';

export function daily({ top = TOP, home = HOME, dry = false, commit = true, day = new Date(Date.now() + 5.5 * 36e5).toISOString().slice(0, 10) } = {}) {
  const say = [], git = (...a) => { const r = spawnSync('git', ['-c', 'core.quotePath=false', ...a], { cwd: top, encoding: 'utf8', windowsHide: true, timeout: 300e3, maxBuffer: 256e6, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', FD_DAILY: '1' } }); return { ok: r.status === 0, out: r.stdout || '', err: (r.stderr || '') + (r.error?.message ?? '') }; };
  const stop = (why) => ({ ok: false, say: [...say, why] }), lines = (s) => s.split('\n').filter(Boolean);
  if (git('symbolic-ref', '--short', 'HEAD').out.trim() !== 'main') return stop('अभी शाखा main नहीं है। कुछ नहीं भेजा।');
  if (git('remote', 'get-url', '--push', 'origin').out.trim() !== home) return stop('GitHub का पता वह नहीं है जो होना चाहिए। कुछ नहीं भेजा।');
  if (lines(git('diff', '--cached', '--name-only').out).length) return stop('कोई बदलाव आधा रखा हुआ है (git add)। पहले उसे पूरा करें। कुछ नहीं भेजा।');
  const got = git('fetch', '--quiet', 'origin', 'main'); if (!got.ok) return stop('GitHub तक नहीं पहुँचा: ' + got.err.trim().slice(0, 200));
  if (Number(git('rev-list', '--count', 'HEAD..FETCH_HEAD').out)) return stop('GitHub पर ऐसा बदलाव है जो इस कंप्यूटर पर नहीं है। पहले उसे देखें। कुछ नहीं भेजा।');
  const there = lines(git('ls-files', '--', ...CONTENT).out).map((f) => CONTENT.find((c) => f === c || f.startsWith(c + '/'))), known = CONTENT.filter((c) => there.includes(c));
  const papers = lines(git('status', '--porcelain').out).filter((l) => PAPER.test(l) && !known.some((c) => l.slice(3).startsWith(c))), changed = commit ? [...(known.length ? lines(git('status', '--porcelain', '--untracked-files=all', '--', ...known).out) : []), ...papers] : [];
  if (changed.length && !dry) {
    git('add', '-A', '--', ...known, ...papers.map((l) => l.slice(3))); const c = git('commit', '-m', `रोज़ का अपडेट: ${day}`); if (!c.ok) { git('reset', '-q'); return stop('सामग्री सहेजी नहीं गई: ' + (c.err || c.out).trim().slice(0, 300)); }
  }
  if (changed.length) say.push(`सामग्री और दस्तावेज़ की ${changed.length} फाइलें ${dry ? 'सहेजी जाएँगी' : 'सहेजीं'}।`);
  const rest = lines(git('status', '--porcelain').out).filter((l) => !dry || !changed.includes(l)); if (rest.length) say.push(`${rest.length} और बदली फाइलें अपने आप नहीं जातीं (प्रोग्राम या नई फाइल): ${rest.slice(0, 5).map((l) => l.slice(3)).join(', ')}`);
  const n = Number(git('rev-list', '--count', 'FETCH_HEAD..HEAD').out); if (!n) return { ok: true, sent: 0, say: [...say, 'GitHub पहले से ताज़ा है।'] };
  // Everything that would become public is looked at once more, commit by commit: what was added and taken away again would be public too.
  const files = [...new Set(lines(git('log', '--format=', '--name-only', 'FETCH_HEAD..HEAD').out))], bad = files.filter((f) => PRIVATE.test(f)); if (bad.length) return stop('निजी फाइल बीच में है, इसलिए रोका: ' + bad.slice(0, 5).join(', '));
  if (SECRET.test(git('log', '-p', '--no-color', '--format=%B', 'FETCH_HEAD..HEAD').out)) return stop('चाबी जैसी कोई चीज़ मिली, इसलिए रोका। Claude को बताएँ।');
  if (dry) return { ok: true, sent: 0, say: [...say, `${n} बदलाव भेजे जाएँगे।`] };
  const p = git('push', 'origin', 'HEAD:refs/heads/main'); if (!p.ok) return stop('GitHub ने नहीं लिया: ' + p.err.trim().slice(0, 300));
  return { ok: true, sent: n, say: [...say, `${n} बदलाव GitHub पर पहुँचे।`] };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dry = process.argv.includes('--dry'), r = daily({ dry, commit: !process.argv.includes('--bhejo') }), text = r.say.join(' ');
  console.log(text);
  if (!dry) { const data = join(TOP, '02-Website/data'); mkdirSync(data, { recursive: true }); appendFileSync(join(data, 'github-daily.log'), `${new Date().toISOString()} ${r.ok ? 'ok' : 'STOP'} ${text}\n`); }
  process.exitCode = r.ok ? 0 : 1;
}
