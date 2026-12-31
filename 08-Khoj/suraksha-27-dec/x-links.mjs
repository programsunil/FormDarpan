import test from 'node:test';
import { writeFileSync, existsSync, rmSync, cpSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { publish } from '../tools/publish.mjs';
import { build } from '../build.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { checkPost, cleanPost } from '../src/lib/content.mjs';
import { checkVacancy, cleanVacancy } from '../src/lib/vacancies.mjs';
import { sandbox, post, TODAY, ROOT } from './helpers.mjs';
const cfg = (dir) => JSON.parse(readFileSync(join(dir, 'site.config.json'), 'utf8'));
const go = (t, p, config = {}) => { const dir = sandbox(t, { posts: [p], config }), r = build({ root: dir, out: join(dir, 'live'), production: true, write: false, today: TODAY }), s = scanFiles(r.files, { site: cfg(dir), base: 'https://test-portal.in', listed: ['ibps.in'] }); const h = r.files.get(p.slug + '/index.html').toString(); return { h, hosts: s.hosts, problems: s.problems }; };
const verdict = (p, listed = ['ibps.in']) => { const r = checkPost(cleanPost(p), { today: TODAY, listed }); return { errors: r.errors.length, warn: r.warnings.filter((w) => /लिंक|स्रोत|पता|t\.me|साइट/.test(w)) }; };
test('E another channel or form on a host the owner uses himself', (t) => {
  const social = { telegram: 'https://t.me/formdarpan', youtube: 'https://www.youtube.com/@formdarpan', whatsapp: 'https://whatsapp.com/channel/OURS' };
  const p = post({ body: '[एडमिट कार्ड यहाँ से डाउनलोड करें](https://t.me/fraud_admit_card_bot)', links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply' }, { kind: 'other', label: 'फॉर्म की फीस यहाँ भरें', url: 'https://whatsapp.com/channel/FRAUD' }] });
  console.log('panel verdict:', verdict(p)); let r = go(t, p, { social }); console.log('hosts publish would ask about:', r.hosts, '| problems:', r.problems, '| links on page:', [...r.h.matchAll(/href="(https:\/\/(?:t\.me|whatsapp\.com)[^"]*)"/g)].map((m) => m[1]).join(' '));
  r = go(t, p, { social: { telegram: '' } }); console.log('without own channel it asks:', r.hosts);
});
test('F kinds of links', (t) => {
  for (const [n, u] of [['docs form', 'https://docs.google.com/forms/d/x/viewform'], ['dot host', 'https://bit.ly./abc'], ['three slashes', 'https:///bit.ly/abc'], ['wa.me dot', 'https://wa.me./919999999999'], ['api.whatsapp', 'https://api.whatsapp.com/send?phone=919999999999'], ['label shows other', 'https://ssc-gov-in.example/']]) {
    const body = `[${n === 'label shows other' ? 'https://ssc.gov.in/apply' : 'यहाँ देखें'}](${u})`, a = verdict(post({ body })), b = verdict(post({ links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/a' }, { kind: 'other', label: 'x', url: u }] })); let hosts; try { hosts = go(t, post({ body })).hosts; } catch (e) { hosts = 'build stops: ' + e.message.slice(0, 80); } console.log(n.padEnd(18), 'body: errors', a.errors, 'warnings', a.warn.length, '| link "other": errors', b.errors, 'warnings', b.warn.length, '| asked:', hosts); }
});
test('G blocked, dead and look-alike hosts', (t) => {
  for (const u of ['https://www.upjn.org/x', 'https://a.b.rrcer.com/x', 'https://RRCER.com./x', 'https://zposmanabad.gov.in/x', 'http://onlinebssc.com/x', 'https://apply.onlinebssc.com/x', 'https://ibps.in.evil.example/x', 'https://xibps.in/x', 'https://іbps.in/x', 'https://ibps。in/x', 'https://gov.in.evil.example/x', 'https://evilgov.in/x']) {
    const out = []; for (const [k, p] of Object.entries({ apply: post({ links: [{ kind: 'apply', url: u }] }), other: post({ links: [{ kind: 'other', url: u }] }), source: post({ sources: [{ name: 'n', url: 'https://bpsc.bihar.gov.in/n' }, { name: 'm', url: u }] }), body: post({ body: `[x](${u})` }), practice: post({ practice: [{ q: `[x](${u})`, options: ['1', '2'], answer: 0, why: `[y](${u})` }] }) })) { if (verdict(p).errors) { out.push(k + ': panel stops'); continue; } const r = go(t, p); out.push(k + ': ' + (r.problems.length ? 'scan stops' : r.hosts.length ? 'asks ' + r.hosts : new RegExp('href="' + 'http').test(r.h) && r.h.includes(new URL(u).hostname) ? 'NOT ASKED' : 'no link')); }
    const v = checkVacancy(cleanVacancy({ id: 'a', org: 'aa', orgHi: 'aa', title: 'aa', titleHi: 'aa', state: 'bihar', quals: ['10th'], kind: 'regular', mode: 'online', applyEnd: '2027-01-20', notice: 'https://bpsc.bihar.gov.in/n', apply: u, checkedOn: TODAY }), { today: TODAY, listed: ['ibps.in'] }); console.log(u, '\n   ', out.join(' | '), '| vacancy:', v.errors.length ? 'refused' : 'TAKEN'); }
});
test('H ask-first.json is gone', (t) => {
  const row = { id: 'aiims-x', org: 'AIIMS', orgHi: 'एम्स', title: 'Nurse', titleHi: 'नर्स की भर्ती', state: 'bihar', quals: ['12th'], kind: 'regular', mode: 'online', applyEnd: '2027-01-20', notice: 'https://aiims.edu/n.pdf', apply: '', checkedOn: TODAY };
  const dir = sandbox(t, { posts: [post()] }); writeFileSync(join(dir, 'official-domains.json'), JSON.stringify({ domains: [{ domain: 'aiims.edu', note: 'test note' }] })); writeFileSync(join(dir, 'content/vacancies.json'), JSON.stringify({ updatedOn: '', items: [row] })); const f = join(dir, 'ask-first.json'); cpSync(join(ROOT, 'ask-first.json'), f);
  const run = () => { let r = publish({ root: dir, today: TODAY }); const asked = []; for (let i = 0; i < 3 && r.code === 2; i++) { asked.push(...r.text.split('\n\n').map((x) => x.slice(0, 60))); r = publish({ root: dir, today: TODAY, accept: r.key }); } return { code: r.code, asked, page: readFileSync(join(dir, 'live/sabhi-bharti/index.html'), 'utf8').includes('aiims.edu') }; };
  console.log('with the file:', run()); rmSync(f); console.log('without the file:', run());
});
