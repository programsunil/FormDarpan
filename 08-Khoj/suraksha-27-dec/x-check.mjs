import test from 'node:test';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { build } from '../build.mjs';
import { scanFiles } from '../src/lib/scan.mjs';
import { officialKind, unsafe, movedTo } from '../src/lib/taxonomy.mjs';
import { ROOT, sandbox, post, TODAY } from './helpers.mjs';
test('checker', () => {
  const sites = JSON.parse(readFileSync(join(ROOT, 'official-domains.json'), 'utf8')).domains; const li = (h, o = {}) => ({ dataset: { h, ...o }, firstElementChild: { textContent: 'NAME ' + h } });
  const src = readFileSync(join(ROOT, 'src/assets/check.js'), 'utf8'); let submit; const out = {}, form = { addr: { value: '' }, addEventListener: (n, f) => { submit = f; } };
  vm.runInNewContext(src, { URL, document: { getElementById: (i) => (i === 'check' ? form : out), querySelectorAll: (q) => (q.startsWith('#hosts') ? sites.filter((s) => !unsafe(s.domain)).map((s) => li(s.domain)) : []) } });
  const ask = (v) => { form.addr.value = v; submit({ preventDefault() {} }); return out.textContent; }, listed = sites.map((s) => s.domain); let wrong = 0;
  const tricks = ['https://ssc.gov.in@evil.example', 'ssc.gov.in:443@evil.example', 'ssc.gov.in\\@evil.example', 'https:\\\\evil.example\\ssc.gov.in', 'https://evil.example#.gov.in', 'https://evil.example?.gov.in', 'evil.example/.gov.in', 'ssc.gov.in.evil.example', 'ssc-gov.in', 'evilgov.in', 'https:evil.example/ssc.gov.in', 'ssc.gov.in\tx.evil.example', 'ssc.gov.in%2eevil.example', 'ssc.gov.in%00.evil.example', 'javascript:alert(1)//ssc.gov.in', 'data:text/html,ssc.gov.in', 'http://ssc.gov.in:80:80', 'gov.in', 'ssc.gov.in..', 'ｓｓｃ.gov.in', 'ssc.gov。in', 'https://user:p@ssc.gov.in', '//evil.example/ssc.gov.in', '///evil.example', 'blob:https://ssc.gov.in/x', 'https://ibps.in.evil.example', 'xn--ssc.gov.in'];
  for (const x of tricks) { const said = ask(x), good = /^(This is a government address|This is a checked address)/.test(said); let real = ''; for (const c of [x, 'https://' + x]) { try { const u = new URL(c); if (/^https?:$/.test(u.protocol)) { real = u.hostname; break; } } catch {} } const truth = !!officialKind(real, listed); if (good && !truth) wrong++; console.log((good ? 'OFFICIAL ' : 'no       ') + (good === truth ? '      ' : '(diff)') + JSON.stringify(x).padEnd(42), 'opens:', real); }
  console.log('called official although it is not:', wrong);
});
test('plain text addresses', (t) => {
  const f = 'https://fraud-form.example/pay', dir = sandbox(t, { posts: [post({ summary: `Open ${f} to fill the Form, this post is longer than forty letters.`, howTo: [`Open ${f}`], faq: [{ q: 'Where is the Form', a: f }], practice: [{ q: `[x](${f})`, options: ['1', '2'], answer: 0, why: f }], feeNote: 'https://upjn.org/fee' })] });
  const r = build({ root: dir, out: join(dir, 'live'), production: true, write: false, today: TODAY }), s = scanFiles(r.files, { site: JSON.parse(readFileSync(join(dir, 'site.config.json'))), base: 'https://test-portal.in', listed: ['ibps.in'] }), h = r.files.get('test-board-clerk/index.html').toString();
  console.log('text places on page:', h.split('fraud-form.example').length - 1, '| as a link:', /href="[^"]*fraud-form/.test(h), '| in feed:', r.files.get('feed.xml').toString().includes('fraud-form'), '| asked:', s.hosts, '| problems:', s.problems, '| warnings:', r.warnings.filter((w) => /fraud|upjn/.test(w)));
});
