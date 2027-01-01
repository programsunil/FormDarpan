import { mkdtempSync, mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeMark, identity } from '../tools/publish.mjs';
export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
/** A throwaway copy of the project in the system temp folder; the real content is never touched by tests. */
export function sandbox(t, { posts = [], config = {} } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'portal-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  mkdirSync(join(dir, 'content', 'posts'), { recursive: true });
  cpSync(join(ROOT, 'src'), join(dir, 'src'), { recursive: true });
  cpSync(join(ROOT, 'content', 'pages'), join(dir, 'content', 'pages'), { recursive: true });
  const site = { name: 'TestSite', tagline: 'Only for tests', url: 'https://test-portal.in', ownerName: 'Test Owner', city: 'Patna', email: 'a@test-portal.in', grievanceEmail: 'g@test-portal.in', securityEmail: 's@test-portal.in', hostName: 'Cloudflare', hostPolicy: 'https://www.cloudflare.com/privacypolicy/', policyDate: '26 December 2026', startedYear: 2027, social: { telegram: '' }, googleVerification: '', bingVerification: '', cloudflareAnalyticsToken: '', ads: { mode: 'off', client: '', slots: { postTop: '', postMid: '', postEnd: '' }, extraAdsTxt: [] }, blockAiTraining: true, ...config };
  writeFileSync(join(dir, 'site.config.json'), JSON.stringify(site));
  writeFileSync(join(dir, 'official-domains.json'), JSON.stringify({ domains: [{ domain: 'ibps.in', note: 'test' }] }));
  for (const p of posts) writeFileSync(join(dir, 'content', 'posts', p.slug + '.json'), JSON.stringify(p));
  return dir;
}
export const post = (o = {}) => ({
  slug: 'test-board-clerk', type: 'job', status: 'published', title: 'Test Board Clerk Online Form', subtitle: 'Clerk recruitment of the Test Board', org: 'Test Board', state: 'bihar', quals: ['12th'],
  summary: 'This post was made only for the tests and holds more than forty letters.', totalPosts: 1200,
  dates: { applyStart: '2027-01-01', applyEnd: '2027-01-20', examDate: '2027-03-10' }, age: { min: 18, max: 37, asOn: '2026-08-01' },
  links: [{ kind: 'apply', url: 'https://bpsc.bihar.gov.in/apply' }], sources: [{ name: 'Notice', url: 'https://bpsc.bihar.gov.in/n.pdf' }], checkedOn: '2027-01-02', createdOn: '2027-01-02', updatedOn: '2027-01-02', ...o,
});
export const TODAY = '2027-01-05';
/** The first publish from a computer always asks once; this answers it. `go` takes the options of publish(). */
/** As if run-tests.mjs had just passed on this copy. */
export const tested = (dir) => { mkdirSync(join(dir, 'data'), { recursive: true }); writeFileSync(join(dir, 'data', 'tests.json'), JSON.stringify({ code: codeMark(identity(dir).code) })); };
/** The first real sending asks everything once more; this answers it. */
export const sendYes = (go, dir) => { tested(dir); const r = go({ send: true }); if (r.code !== 2) throw new Error('first sending did not ask: ' + r.code + ' ' + r.text); return go({ send: true, accept: r.key }); };
export const firstYes = (go) => { const r = go({}); if (r.code !== 2 || !/for the first time/.test(r.text)) throw new Error('first publish did not ask: ' + r.code + ' ' + r.text); return go({ accept: r.key }); };
