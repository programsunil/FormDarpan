// The file for shared hosting (.htaccess) and the check of the live site against such a host. No server runs here: the rules are read and their
// patterns are tried on the real list of files; whether a host obeys them shows only the check at the trial address.
import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../build.mjs';
import { headersFor, htaccess, NO_AD_PATHS } from '../src/lib/headers.mjs';
import { checkLive, TRIAL } from '../tools/check-live.mjs';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { sandbox, post, TODAY } from './helpers.mjs';

const make = (t) => { const root = sandbox(t, { posts: [post()] }); return { root, cfg: JSON.parse(readFileSync(join(root, 'site.config.json'), 'utf8')), ...build({ root, write: false, today: TODAY, production: true }) }; }, SITE = 'https://test-portal.in';
/** What the rewrite rules of the file do with one address, in their order, as mod_rewrite reads them in the folder of the site. */
function ask(text, url) {
  const u = new URL(url), path = decodeURIComponent(u.pathname).slice(1), V = { HTTP_HOST: u.host, HTTPS: u.protocol === 'https:' ? 'on' : 'off', 'HTTP:X-Forwarded-Proto': u.protocol.slice(0, -1), REQUEST_URI: u.pathname }, put = (x) => x.replace(/%\{([^}]+)\}/g, (_, k) => V[k]); let conds = [];
  for (const l of text.split('\n')) {
    const c = /^RewriteCond (\S+) (\S+)(?: \[(.+)\])?$/.exec(l), r = /^RewriteRule (\S+) (\S+) \[(.+)\]$/.exec(l); if (c) { const v = put(c[1]); conds.push(c[2].startsWith('!=') ? v !== c[2].slice(2) : c[2][0] === '!' ? !new RegExp(c[2].slice(1)).test(v) : new RegExp(c[2], c[3] === 'NC' ? 'i' : '').test(v)); continue; }
    if (!r) continue; const yes = conds.every(Boolean) && new RegExp(r[1], /NC/.test(r[3]) ? 'i' : '').test(path); conds = []; if (yes) return /\bF\b/.test(r[3]) ? '403' : `${/R=(\d+)/.exec(r[3])[1]} ${put(r[2])}`;
  }
  return 'file';
}
test('shared hosting: one address with https, nothing of ours is refused, and no program or hidden file is ever given out', (t) => {
  const { files, cfg } = make(t), text = files.get('.htaccess').toString();
  for (const f of files.keys()) if (!/^(_headers|_redirects|\.htaccess)$/.test(f)) assert.equal(ask(text, `${SITE}/${f}`), 'file', f);
  for (const f of ['_headers', '_redirects', '.htaccess', '.git/config', '.env', 'x/.git/HEAD', 'default.php', 'evil.php/', 'evil.php/x', 'a/evil.php83', 'E.PHP', 'x.pht', 'x.shtml', 'x.phar', 'cgi/x.pl']) assert.equal(ask(text, `${SITE}/${f}`), '403', f);
  assert.equal(ask(text, 'http://test-portal.in/a/?b=1'), '301 https://test-portal.in/a/'); for (const from of ['http://www.test-portal.in/a/', 'https://www.test-portal.in/a/', 'https://WWW.test-portal.in/a/']) { const to = ask(text, from); assert.equal(to, '301 https://test-portal.in/a/', from); assert.equal(ask(text, to.slice(4)), 'file', 'one jump and no circle'); }
  assert.equal(ask(text, 'http://test-portal.in/.well-known/acme-challenge/abc'), 'file', 'the certificate can be renewed over http'); assert.equal(ask(text, 'http://test-portal.in/.well-known/security.txt'), '301 https://test-portal.in/.well-known/security.txt');
  assert.equal(ask(text, 'https://other-www.test-portal.in/a/'), 'file', 'another name is not www'); assert.doesNotMatch(htaccess({ ...cfg, url: 'https://www.test-portal.in' }), /HTTP_HOST\} \^www/, 'a site that lives on www is not sent away from it');
  assert.match(htaccess(cfg, [['old', '/result/']]), /RewriteRule \^old\/\?\$ \/result\/ \[R=302,L\]/);
});
test('shared hosting: only files whose name changes with their content may be kept for a year, and no condition stands in the way that a server might not know', (t) => {
  const { files } = make(t), text = files.get('.htaccess').toString(), rule = /<FilesMatch "([^"]+)">\nHeader set Cache-Control "public, max-age=31536000, immutable"\n<\/FilesMatch>/.exec(text), fits = new RegExp(rule[1]);
  const long = [...files.keys()].filter((f) => fits.test(f.split('/').pop())), assets = [...files.keys()].filter((f) => f.startsWith('assets/')); assert.ok(assets.length > 3); assert.deepEqual(long.sort(), assets.sort()); assert.equal(text.split('max-age=31536000').length, 2, 'the long time stands there once'); assert.ok(!text.includes('<If '), 'without ads there is no <If>'); assert.match(text, /Header set Cache-Control "no-cache"\n<FilesMatch/);
  assert.ok(text.indexOf('Header onsuccess unset Content-Security-Policy') > 0 && text.indexOf('Header onsuccess unset') < text.indexOf('Header always set Content-Security-Policy')); assert.match(text, /<IfModule LiteSpeed>\nCacheDisable public \/\n<\/IfModule>/); assert.ok(NO_AD_PATHS.length > 3);
});
test('live check on a shared host: its harmless extra rule passes; a foreign one, pages kept for long, a ban for Google and a second address are named', async (t) => {
  const { root, files, cfg } = make(t), live = join(root, 'live'); for (const [f, b] of files) { mkdirSync(dirname(join(live, f)), { recursive: true }); writeFileSync(join(live, f), b); } writeFileSync(live + '.build-files.json', JSON.stringify([...files.keys()]));
  const text = files.get('.htaccess').toString(), host = (o = {}) => async (u, init) => {
    const x = new URL(u), own = o.side?.(x, init?.headers?.['User-Agent'] ?? ''); if (own) return own; const at = x.host.endsWith('test-portal.in') ? u : u.replace(x.host, 'test-portal.in'), said = ask(text, at); if (said.startsWith('301') && !(o.twoAddresses && x.host.startsWith('www.'))) return new Response(null, { status: 301, headers: { Location: said.slice(4) } }); if (o.busy) return new Response('', { status: 429 }); if (o.wall && x.pathname === '/') return new Response('<title>Checking your browser</title>', { headers: headersFor(cfg, '/') }); if (o.robots && x.pathname === '/robots.txt') return new Response(o.robots, { headers: headersFor(cfg, '/') }); if (o.noWww && x.host.startsWith('www.')) throw new Error('no such name');
    const f = x.pathname.replace(/\/$/, '/index.html').slice(1), there = (said === 'file' || (o.twoAddresses && x.host.startsWith('www.'))) && files.has(f), asset = /^\/assets\//.test(x.pathname), h = { ...headersFor(cfg, x.pathname), 'Cache-Control': (there && asset) || o.longFor?.(x.pathname, there) ? 'public, max-age=31536000, immutable' : 'no-cache', ...o.add }; if (o.csp) h['Content-Security-Policy'] = o.csp(h['Content-Security-Policy']);
    return new Response(o.repack && f.endsWith('.png') ? 'webp' : there ? files.get(f) : files.get('404.html'), { status: there ? 200 : said === '403' ? 403 : 404, headers: h });
  }, look = async (o, base) => checkLive({ root, dir: live, fetchFn: host(o), sample: 2, pick: () => 0, ...(base ? { base } : {}) });
  const good = await look(); assert.deepEqual([good.bad, good.note.filter((x) => /www/.test(x))], [[], []]); const says = async (o, re, base) => { const r = await look(o, base); assert.match(r.bad.join('\n'), re); };
  for (const csp of [(v) => `${v}, upgrade-insecure-requests`, (v) => `upgrade-insecure-requests, ${v}`]) assert.deepEqual((await look({ csp })).bad, []); await says({ csp: () => 'upgrade-insecure-requests' }, /Content-Security-Policy/); await says({ csp: (v) => `${v}, script-src *` }, /Content-Security-Policy/);
  await says({ longFor: (p) => p === '/' }, /keep the page for a very long time/); await says({ longFor: (p) => p === '/sw.js' }, /keep the page for a very long time/); await says({ longFor: (p, there) => !there && p.startsWith('/assets/') }, /the answer for a file that does not exist/);
  const ban = { add: { 'X-Robots-Tag': 'noindex' } }, T = 'https://a-b-123.hostingersite.com'; await says(ban, /forbids Google to show the site/); assert.deepEqual((await look(ban, T)).bad, [], 'at the trial address a ban is welcome'); await says({ repack: true }, /\.png \(computer\): different from the file we built/); const again = await look({ repack: true }, T); assert.deepEqual(again.bad, []); assert.match(again.note.join(), /\.png/); await says({ repack: true }, /\.png/, 'https://a.pages.dev');
  const own = 'User-agent: Googlebot\nDisallow: /\n\nUser-agent: *\nAllow: /\n'; assert.deepEqual((await look({ robots: own }, T)).bad, []); await says({ robots: own }, /robots\.txt/); await says({ robots: own.replace('Allow', 'Disallow') }, /robots\.txt/, T); const busy = await look({ busy: true }); assert.ok(busy.bad.some((x) => /429.*not a hack/.test(x))); await says({ wall: true }, /Checking your browser.*CDN is off/s);
  const two = await look({ twoAddresses: true }); assert.deepEqual(two.bad, []); assert.match(two.note.join(), /seen at two addresses/); assert.match((await look({ noWww: true, twoAddresses: true })).note.join(), /www\.test-portal\.in did not open/);
  const casino = () => new Response(null, { status: 301, headers: { Location: 'https://casino.example/' } }), w = (x) => x.host.startsWith('www.');
  await says({ side: (x) => w(x) && casino() }, /www\.test-portal\.in.*site of somebody else.*casino\.example/); await says({ side: (x) => w(x) && new Response('casino') }, /www\.test-portal\.in.*not our page/); await says({ side: (x) => x.protocol === 'http:' && casino() }, /http:\/\/test-portal\.in.*casino\.example/); await says({ side: (x, ua) => x.protocol === 'http:' && /Android/.test(ua) && casino() }, /\(mobile\): leads to the site of somebody else/);
  const bot = await look({ side: (x, ua) => x.protocol === 'https:' && !w(x) && /Googlebot/.test(ua) && new Response('casino<!-- Checking your browser -->') }); assert.match(bot.bad.join('\n'), /\/privacy-policy\/ \(Google itself\)/); assert.doesNotMatch(bot.bad.join('\n'), /does not mean a hack/); assert.equal(bot.ok, false);
  const all = await look({ side: () => new Response('', { status: 429 }) }, T); assert.deepEqual([all.ok, all.unfinished, all.bad.length], [false, true, 1]); const wall = await look({ side: (x) => x.protocol === 'https:' && new Response('Checking your browser', { status: 403 }) }, T); assert.equal(wall.unfinished, true); assert.doesNotMatch(wall.bad.join('\n'), /address must not open|false pages look|CDN is off/);
  const both = await look({ side: (x, ua) => /Googlebot/.test(ua) ? new Response('', { status: 429 }) : x.pathname === '/wp-login.php' && new Response('casino') }); assert.equal(both.unfinished, false, 'a hacker cannot hide behind one 429'); assert.match(both.bad.join('\n'), /wp-login\.php/);
  for (const x of [T, 'https://x.pages.dev']) assert.match(x, TRIAL); for (const x of ['https://hostingersite.com.evil.in', 'http://a.hostingersite.com', 'https://evil.in/a.hostingersite.com', 'https://a.hostingersite.com/x', 'https://formdarpan.com', '']) assert.doesNotMatch(x, TRIAL);
});
