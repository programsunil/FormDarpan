// Prepares the live website and, with --send, puts it online.
//   node tools/publish.mjs            build for live + scan + write into live/
//   node tools/publish.mjs --send     the same, then send live/ to GitHub, from where the host picks it up
//   --accept <code>                   go on after reading the questions; the code belongs to exactly those questions
// Exit codes: 0 done, 1 stopped by a problem, 2 needs the owner's confirmation.
import { readFileSync, writeFileSync, appendFileSync, existsSync, mkdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { build, writeChanged } from '../build.mjs';
import { scanFiles, sha256 } from '../src/lib/scan.mjs';
import { runGit, compareTree, treeOk, plantedIn, originOf, blob } from './git.mjs';
import { EMPTY, MOVES, codeMark, identity, known as knownMark, movesKnown, walk } from './mark.mjs';
import { createStore } from '../admin/store.mjs';
import { dateEn, todayIST, plain } from '../src/lib/util.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export { codeMark, identity };
const show = (s) => String(s).split(/\r?\n/).map(plain).join('\n'); // git's own words, with any screen commands taken out
const few = (l, n = 12) => l.slice(0, n).join(', ') + (l.length > n ? ` and ${l.length - n} more` : '');

/** "old-post → /result/", for the first sending. */
const oldWays = (root) =>
  few(
    Object.entries(existsSync(join(root, MOVES)) ? JSON.parse(readFileSync(join(root, MOVES), 'utf8')) : {}).map(([a, b]) => `${a} → ${b}`),
    20,
  ) || 'none';
const plainName = (k) =>
  ({ _vacancies: 'Job list', _exams: 'Exam Calendar', _redirects: 'the list of old addresses (redirects.json)' })[k] ?? k;
const differs = (a, b) =>
  [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).sort();
/** The policy text as readers see it, without its date. */
const policyOf = (files, date) =>
  sha256(
    ['privacy-policy', 'cookies-and-ads', 'terms', 'disclaimer', 'copyright']
      .map((s) => /<main[\s\S]*<\/main>/.exec(files.get(`${s}/index.html`)?.toString('utf8') ?? '')?.[0] ?? '')
      .join('')
      .replaceAll(date, ''),
  );

/** Does the name server system know the domain of the site? 'yes', 'no' (never registered, or lapsed), or 'unsure' (no internet). Asked in a program of its own, because publish() goes step by step. */
export function domainState(url, run = spawnSync) {
  const code =
    "require('dns').promises.resolve(process.argv[1], 'SOA').then(() => 'yes', (e) => (e.code === 'ENODATA' ? 'yes' : e.code === 'ENOTFOUND' ? 'no' : 'unsure')).then((x) => process.stdout.write(x))";
  const r = run(process.execPath, ['-e', code, new URL(url).hostname.replace(/^www\./, '')], {
    encoding: 'utf8',
    timeout: 20000,
    windowsHide: true,
  });
  return ['yes', 'no'].includes(r.stdout) ? r.stdout : 'unsure';
}

export function publish({
  root = ROOT,
  send = false,
  accept = '',
  today,
  git = runGit,
  message = 'content update',
  domain = () => 'yes',
} = {}) {
  const out = join(root, 'live'),
    seenFile = join(root, 'data', 'published.json'),
    say = [],
    json = (f, d) => (existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : d),
    stop = (...m) => ({ code: 1, text: [...say, ...m].join('\n') });
  const r = build({ root, out, production: true, write: false, ...(today ? { today } : {}) });
  r.warnings.forEach((w) => say.push('Note: ' + w));
  const site = json(join(root, 'site.config.json')),
    listed = json(join(root, 'official-domains.json'), { domains: [] }).domains.map((d) => d.domain),
    last = json(seenFile, { hosts: [], pages: 0 }),
    seen = send ? (last.release ?? { hosts: [], pages: 0, policy: last.policy }) : last,
    now = identity(root),
    policy = { text: policyOf(r.files, site.policyDate), date: site.policyDate };
  // Two memories: what was prepared last, and what was really sent last. A yes given while preparing does not count for sending.
  const day = dateEn(today ?? todayIST()),
    wrote = json(join(root, 'data', 'posts-seen.json'), {}),
    ways = movesKnown(root),
    first = !seen.settings || !seen.listed || !seen.code || !seen.posts;
  const s = scanFiles(r.files, { site, base: new URL(site.url).origin, listed });
  for (const f of walk(out))
    if (!r.files.has(f) && !json(out + '.build-files.json', []).includes(f))
      s.problems.push(`live/${f}: we did not make this file. See where it came from, then remove it.`);
  if (seen.policy && seen.policy.text !== policy.text && seen.policy.date === policy.date && policy.date !== day)
    s.problems.push(`The privacy or cookie policy has changed, but its date is old. Write this in "Date of the policy" in the Settings of the panel: ${day}`);
  if (seen.posts?._vacancies && !now.posts._vacancies)
    s.problems.push(
      'The file of the job list (content/vacancies.json) was not found, but it was there last time. Bring the backup back with 5-backup-wapas-layen.bat',
    );
  if (seen.posts?._exams && !now.posts._exams)
    s.problems.push('The file of the Exam Calendar (content/exams.json) was not found, but it was there last time. Bring the backup back with 5-backup-wapas-layen.bat');
  if (ways.cur === null && (ways.latest ?? EMPTY) !== EMPTY)
    s.problems.push(
      'The file with the old addresses (content/pages/redirects.json) was not found, but it was there last time. Bring the backup back with 5-backup-wapas-layen.bat',
    );
  if (s.problems.length) return stop('Stopped, nothing went online:', ...s.problems);
  if (r.files.size > 18000)
    say.push(
      `Please note: there are now ${r.files.size} files. The limit of the free plan of Cloudflare is 20,000; prepare to remove very old posts or to change the plan.`,
    );

  const heavy = [...r.files].filter(([f]) => /^assets\/bharti\./.test(f)).map(([, b]) => Math.round(gzipSync(b).length / 1024))[0];
  if (heavy > 450)
    say.push(`Please note: the file of the job list has ${heavy} KB even when packed. It will be slow on a slow phone; the time has come to divide the list by states.`);
  const polite = [
    'esic.gov.in',
    'esic.nic.in',
    'ctet.nic.in',
    'jac.jharkhand.gov.in',
    'rrb.indianrailways.gov.in',
    'rrbapply.gov.in',
  ].filter((h) => [...r.files].some(([f, b]) => /\.(html|json)$/.test(f) && b.includes(h + '/')));
  if (polite.length)
    say.push(
      `Please note: these sites ask for permission before a link: ${polite.join(', ')}. If you do not have the permission or the opinion of a lawyer yet, see the list in 05-Legal.`,
    );

  const untested =
      (first || differs(seen.code, now.code).some((k) => !k.startsWith('content/'))) &&
      json(join(root, 'data', 'tests.json'), {}).code !== codeMark(now.code),
    testWord =
      'Not all tests have run for this program yet. First run 3-sab-test-chalayen.bat and send only when it says "Everything is fine".';
  if (untested && send) return stop('Stopped, nothing went online:', testWord);
  const known = send ? domain(site.url) : 'yes',
    name = new URL(site.url).hostname;
  if (known === 'no')
    return stop(
      'Stopped, nothing went online:',
      `${name} is not registered on the internet. See whether the address in Settings is correct; if it is, wait until the domain works (03-Hosting/04). If it worked before, see whether it has expired.`,
    );
  const origin = originOf(out),
    ask = [],
    fresh = s.hosts.filter((h) => !seen.hosts.includes(h));
  if (fresh.length) ask.push(`These sites are in our pages for the first time. Open each one and make sure it is correct: ${fresh.join(', ')}`);
  if (seen.open > 20 && r.open < seen.open * 0.6)
    ask.push(
      `Open jobs have suddenly become fewer: from ${seen.open} to ${r.open}. If so many ended together because their date passed, it is fine; otherwise look at the job list in the panel`,
    );
  if (seen.pages && r.pages < seen.pages * 0.8 && seen.pages - r.pages > 5) ask.push(`Pages have suddenly become fewer: from ${seen.pages} to ${r.pages}`);
  if (seen.pages && r.pages > seen.pages * 1.5 && r.pages - seen.pages > 60) ask.push(`Pages have suddenly become more: from ${seen.pages} to ${r.pages}`);
  if (first) {
    // Nothing to compare with: the first launch, a new computer, or somebody removed the memory. Then every line that matters is shown.
    const c = site.ads || {};
    ask.push(`You are sending from this computer for the first time, so compare these facts once. If even one line is unknown or wrong, do not go on.
   Address: ${site.url}\n   Owner: ${site.ownerName}, ${site.city}\n   Email: ${[...new Set([site.email, site.grievanceEmail, site.securityEmail])].join(', ')}\n   Ads: ${c.mode === 'live' ? c.client : 'off'}${c.extraAdsTxt?.length ? `, more lines of ads.txt: ${c.extraAdsTxt.join(' / ')}` : ''}
   Social: ${
     Object.values(site.social || {})
       .filter(Boolean)
       .join(', ') || 'none'
   }\n   Counting tool: ${site.cloudflareAnalyticsToken || 'off'}\n   Google and Bing codes: ${[site.googleVerification, site.bingVerification].filter(Boolean).join(', ') || 'none'}\n   Accepted sites outside .gov.in (${listed.length}; such as IBPS and LIC, the full list is in the panel): ${listed.length ? few(listed, 40) : 'none'}\n   Posts (${Object.keys(now.posts).filter((k) => !k.startsWith('_')).length}): ${few(
     Object.keys(now.posts).filter((k) => !k.startsWith('_')),
     40,
   )}\n   Job list: ${now.posts._vacancies ? 'is there, look at some of the top jobs on the page with all government jobs' : 'empty'}\n   Exam Calendar: ${now.posts._exams ? 'is there, open the page and look' : 'empty'}\n   Old addresses that lead somewhere else: ${oldWays(root)}
   Policy and contact pages: with "Open Built Site" in the panel, open and read the contact and complaint page and "About Us"`);
  } else {
    const odd = Object.keys(now.posts).filter(
      (k) => k !== '_redirects' && now.posts[k] !== wrote[k] && now.posts[k] !== seen.posts[k],
    );
    // The list of old addresses is not the one known last: changed or emptied from outside. For sending, a yes given while preparing is not enough.
    const [cur, own, latest, sentOnce] = [ways.cur, ways.own, ways.latest, seen.moves ? seen.moves.cur : knownMark(seen.posts._redirects)].map((x) => x ?? EMPTY);
    if (cur !== latest || (send && cur !== own && cur !== sentOnce)) odd.push('_redirects');
    if (odd.length)
      ask.push(
        `These posts were changed or added from outside the admin panel (it also looks like this after bringing a backup back): ${few(odd.map((k) => plainName(k)))}\nOpen and look at each one. If the change is not yours, do not go on.`,
      );
  }
  if (seen.listed) {
    const more = listed.filter((d) => !seen.listed.includes(d));
    if (more.length) ask.push(`These are new in the list of "Checked sites". Did you add them? ${more.join(', ')}`);
  }
  if (seen.settings) {
    const d = differs(seen.settings, now.settings);
    if (d.length)
      ask.push(
        `These settings have changed since last time. Did you change them?\n${d.map((k) => `   ${k}: ${JSON.stringify(now.settings[k] ?? '') || '(empty)'}`).join('\n')}`,
      );
  }
  if (seen.code) {
    const d = differs(seen.code, now.code);
    if (d.length)
      ask.push(
        `The program of the website or the policy pages have changed: ${few(d)}\nIf you did not change it yourself or through somebody you know, press "Stop" and see the guide in 06-Security.`,
      );
  }
  if (send && seen.origin && origin !== seen.origin)
    ask.push(`The address to send to has changed. Before: ${plain(seen.origin)}\nNow: ${plain(origin)}\nIf you did not change it yourself, do not go on.`);
  // A name is quickly chosen, but until the owner has made the account anybody else may take it, and our readers would land there.
  const channels = Object.entries(site.social || {})
    .filter(([k, u]) => u && u !== seen.settings?.[`social.${k}`])
    .map(([k, u]) => `   ${k}: ${u}`);
  if (send && channels.length)
    ask.push(
      `Readers will see these channels. Open each one in the browser now and look: does it exist, and is it yours? If one does not exist yet, empty its box in Settings.\n${channels.join('\n')}`,
    );
  if (send && first && origin) ask.push(`The site will be sent here: ${plain(origin)}\nThis must be your own GitHub address.`);
  if (send && first)
    ask.push(
      'Before going online for the first time these three things must be done: the trademark search for the name (03-Hosting/01), a talk with a lawyer (05-Legal/01), Windows updates and the lock on the folder (06-Security/01). If even one is left, stop.',
    );
  if (known === 'unsure')
    ask.push(`It could not be found out now whether ${name} works (the internet may be slow or off). Look in the browser, and go on only then.`);
  if (untested) ask.push(testWord);
  const key = sha256(JSON.stringify([ask, now, listed])).slice(0, 12);
  if (ask.length && accept !== key)
    return {
      code: 2,
      key,
      text: [...(accept ? ['Something else has changed since the question was asked, so I am asking again.'] : []), ...ask, ...say].join('\n\n'),
    };

  const w = writeChanged(out, r.files);
  say.push(
    `Live folder ready: ${r.pages} pages, ${r.posts} posts; ${w.written} files changed, ${w.removed} removed. The scan found no trouble.`,
  );
  if (seen.posts) {
    const d = differs(seen.posts, now.posts);
    if (d.length) say.push(`Posts changed since last time: ${few(d.map(plainName), 20)}`);
  }
  const remember = (sent) => {
    mkdirSync(join(root, 'data'), { recursive: true });
    const state = {
      hosts: [...new Set([...seen.hosts, ...s.hosts])],
      pages: r.pages,
      open: r.open,
      listed,
      origin,
      settings: now.settings,
      code: now.code,
      posts: now.posts,
      moves: { cur: ways.cur, own: ways.own, no: ways.no },
      policy: sent ? policy : last.policy,
      at: new Date().toISOString(),
    };
    writeFileSync(seenFile, JSON.stringify({ ...state, sent: sent ? now.posts : last.sent, release: sent ? state : last.release }));
  };
  if (!send) {
    remember(false);
    return { code: 0, text: say.join('\n') };
  }

  if (!existsSync(join(out, '.git'))) return stop('The live folder is not connected to GitHub yet. See the guide in the folder 03-Hosting.');
  const planted = plantedIn(out);
  if (planted.length)
    return stop(
      'Stopped, nothing went online: the git settings of the live folder have something we did not put there:',
      ...planted,
      'See the guide "If you are hacked" in 06-Security.',
    );
  if (git === runGit && !origin)
    return stop('Stopped, nothing went online: the address to send to was not found. Repeat the clone step of the guide in 03-Hosting.');
  createStore(root).backup(json(join(root, 'data', 'prefs.json'), {}).backupDir); // what is about to go out can be brought back, also when it was changed outside the panel
  if (git(['rev-parse', '-q', '--verify', 'HEAD'], out).code) git(['symbolic-ref', 'HEAD', 'refs/heads/main'], out); // a fresh clone may start on another name, but the host listens to main
  const add = git(['add', '-A'], out);
  if (add.code) return stop(show(add.out));
  if (git(['diff', '--cached', '--quiet'], out).code) {
    const c = git(
      [
        'commit',
        '-q',
        '-m',
        String(message)
          .replace(/[\r\n]+/g, ' ')
          .slice(0, 120),
      ],
      out,
    );
    if (c.code) return stop(show(c.out));
  } else say.push('Nothing has changed since last time.');
  // The last look before sending: what git holds must be the scanned files, no more, no less, byte for byte.
  const t = compareTree(git, out, 'HEAD', r.files);
  if (!treeOk(t))
    return stop(
      'Stopped, nothing went online: the files in git are different from the files we checked.',
      ...(t
        ? [
            t.extra.length && `Extra files: ${few(t.extra)}`,
            t.changed.length && `Changed: ${few(t.changed)}`,
            t.missing.length && `Missing: ${few(t.missing)}`,
          ].filter(Boolean)
        : []),
      'Somebody may have tampered with the live folder. See the guide "If you are hacked" in 06-Security.',
    );
  // The branch is named, so a planted rule in live/.git/config cannot send something else.
  const on = (git(['symbolic-ref', '--short', 'HEAD'], out).text ?? '').trim() || 'main';
  if (on !== 'main')
    return stop(
      'The main branch on GitHub is not "main", so nothing was sent. In GitHub → site-live → Settings set the Default branch to main, rename the live folder and repeat the clone step of the guide in 03-Hosting.',
    );
  const p = git(['push', '-u', 'origin', `HEAD:refs/heads/${on}`], out);
  if (p.code)
    return stop(
      'It did not go to GitHub:',
      ...(/rejected|fetch first|non-fast-forward/.test(p.out)
        ? [
            'GitHub has a change that did not go from this computer. If you did not send from another place, somebody may have opened your GitHub account: change the password and see the guide "If you are hacked" in 06-Security.',
          ]
        : []),
      show(p.out),
    );
  if (!treeOk(compareTree(git, out, '@{u}', r.files)))
    return stop('The files that reached GitHub are different from the files we checked. See the guide "If you are hacked" in 06-Security.');
  remember(true);
  // What is online now, for the live check and for the question "which version was up that day". live/ itself may already hold the next one.
  const at = new Date().toISOString(),
    commit = (git(['rev-parse', 'HEAD'], out).text ?? '').trim();
  writeFileSync(
    join(root, 'data', 'sent.json'),
    JSON.stringify({ at, commit, files: Object.fromEntries([...r.files].map(([f, b]) => [f, [sha256(b), blob(b)]])) }),
  );
  appendFileSync(
    join(root, 'data', 'releases.jsonl'),
    JSON.stringify({
      at,
      what: 'sent',
      url: site.url,
      commit,
      pages: r.pages,
      posts: r.posts,
      open: r.open,
      code: codeMark(now.code).slice(0, 12),
      node: process.version,
    }) + '\n',
  );
  say.push(
    /Everything up-to-date/.test(p.out)
      ? 'GitHub already had this same version, so nothing new was sent. If the online site shows an old version (for example after going back), change a post and send again.'
      : 'Sent to GitHub. Press "Check Live Site" after about two minutes.',
  );
  return { code: 0, text: say.join('\n') };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2),
    after = (k) => {
      const i = a.indexOf(k);
      return i >= 0 ? a[i + 1] : undefined;
    };
  try {
    const m = after('--message'),
      r = publish({ domain: domainState, send: a.includes('--send'), accept: after('--accept') ?? '', ...(m ? { message: m } : {}) });
    console.log(r.text);
    if (r.code === 2) console.log(`Confirmation code: ${r.key}`);
    process.exitCode = r.code;
  } catch (e) {
    console.error('The site was not prepared: ' + e.message);
    process.exitCode = 1;
  }
}
